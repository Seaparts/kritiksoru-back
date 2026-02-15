// ==========================
// Core imports
// ==========================
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const OpenAI = require('openai');
const Tesseract = require('tesseract.js');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

// ==========================
// ENV CHECK
// ==========================
const OPENAI_KEY = process.env.OPENAI_API_KEY;
console.log("OPENAI KEY VAR MI:", !!OPENAI_KEY);

if (!OPENAI_KEY) {
  console.error("❌ OPENAI_API_KEY tanımlı değil");
  process.exit(1);
}

// ==========================
// OpenAI Client
// ==========================
const openai = new OpenAI({
  apiKey: OPENAI_KEY
});

// ==========================
// Database
// ==========================
const db = new sqlite3.Database('./database.db');

// ==========================
// Utils
// ==========================
function normalizePhone(phone) {
  if (!phone) return null;

  let p = phone.replace(/\s+/g, '').replace(/-/g, '');

  if (p.startsWith('0')) p = '+90' + p.slice(1);
  else if (p.startsWith('90')) p = '+90' + p.slice(2);
  else if (!p.startsWith('+')) p = '+90' + p;

  return p;
}

async function downloadImage(url) {
  const dir = path.join(__dirname, 'images');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);

  const filePath = path.join(dir, `img_${Date.now()}.jpg`);

  const response = await axios({
    url,
    method: 'GET',
    responseType: 'stream'
  });

  await new Promise((resolve, reject) => {
    const stream = fs.createWriteStream(filePath);
    response.data.pipe(stream);
    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  return filePath;
}

async function extractTextFromImage(imagePath) {
  const result = await Tesseract.recognize(imagePath, 'eng');
  return result.data.text || '';
}

// ==========================
// OpenAI helpers
// ==========================
async function countQuestions(text) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4.1-mini',
    messages: [
      { role: 'system', content: 'Sadece sayı yaz. Açıklama yok.' },
      { role: 'user', content: `Bu metinde kaç ayrı soru var?\n\n"${text}"` }
    ],
    max_tokens: 5
  });

  const n = parseInt(response.choices[0].message.content.trim(), 10);
  return isNaN(n) ? 0 : n;
}

async function solveQuestion(question) {
  // ⚠️ Şimdilik MOCK — sonraki adımda gerçek OpenAI çözüm bağlanacak
  return `📘 (Mock çözüm)\n\nSoru:\n"${question}"\n\nBu bir test cevabıdır.`;
}

// ==========================
// WhatsApp Webhook (TEK GİRİŞ)
// ==========================
app.post('/webhook/whatsapp', async (req, res) => {
  const { from, message, image_url } = req.body;

  if (!from || (!message && !image_url)) {
    return res.status(400).json({
      whatsapp_reply: "⚠️ Geçersiz istek"
    });
  }

  const phone = normalizePhone(from);

  // 1️⃣ Kullanıcıyı bul
  db.get(
    `SELECT id, credits FROM users WHERE phone = ?`,
    [phone],
    async (err, user) => {
      if (err || !user) {
        return res.json({
          whatsapp_reply: "❌ Üyelik bulunamadı."
        });
      }

      if (user.credits < 1) {
        return res.json({
          whatsapp_reply: "⚠️ Kontörünüz bitti."
        });
      }

      let questionText = '';

      // ==========================
      // FOTOĞRAF AKIŞI
      // ==========================
      if (image_url) {
        try {
          const imgPath = await downloadImage(image_url);
          const ocrText = await extractTextFromImage(imgPath);

          if (!ocrText || ocrText.trim().length < 10) {
            return res.json({
              whatsapp_reply: "⚠️ Görselden okunabilir soru bulunamadı. Kontör düşülmedi."
            });
          }

          const qCount = await countQuestions(ocrText);

          if (qCount === 0) {
            return res.json({
              whatsapp_reply: "⚠️ Görselde çözülebilir soru yok. Kontör düşülmedi."
            });
          }

          if (qCount > 1) {
            return res.json({
              whatsapp_reply:
                "⚠️ Birden fazla soru tespit edildi.\n\n" +
                "ℹ️ Lütfen soruları *tek tek* gönderin.\n" +
                "🔋 Kontörünüzden düşülmedi."
            });
          }

          questionText = ocrText.trim();

        } catch (e) {
          console.error("OCR HATA:", e.message);
          return res.json({
            whatsapp_reply: "⚠️ OCR sırasında hata oluştu. Kontör düşülmedi."
          });
        }
      }

      // ==========================
      // METİN AKIŞI
      // ==========================
      if (message) {
        questionText = message.trim();
      }

      // ==========================
      // ÇÖZÜM
      // ==========================
      let solution;
      try {
        solution = await solveQuestion(questionText);
      } catch (e) {
        return res.json({
          whatsapp_reply: "⚠️ Sistem yoğun. Kontör düşülmedi."
        });
      }

      // ==========================
      // KONTÖR DÜŞ
      // ==========================
      db.run(
        `UPDATE users SET credits = credits - 1 WHERE id = ?`,
        [user.id]
      );

      return res.json({
        whatsapp_reply:
          `✅ Çözüm:\n\n${solution}\n\n🔋 Kalan kontör: ${user.credits - 1}`
      });
    }
  );
});

// ==========================
// Health check
// ==========================
app.get('/', (req, res) => {
  res.send('Server çalışıyor 🚀');
});

// ==========================
// Server start
// ==========================
app.listen(3000, () => {
  console.log('Server 3000 portunda çalışıyor');
});
