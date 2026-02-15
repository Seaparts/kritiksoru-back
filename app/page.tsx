"use client";

import { useState } from "react";
import { askQuestion } from "../services/api";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const handleSend = async () => {
    try {
      const data = await askQuestion(
        "+905551112233",
        question
      );
      setAnswer(data.whatsapp_reply);
    } catch (error) {
      console.error(error);
      setAnswer("⚠️ Backend'e bağlanılamadı");
    }
  };

  return (
    <main style={{ padding: 40 }}>
      <h1>Backend Test</h1>

      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        rows={4}
        style={{ width: "100%", marginBottom: 10 }}
        placeholder="Soruyu yaz..."
      />

      <button onClick={handleSend}>
        Gönder
      </button>

      <pre style={{ marginTop: 20 }}>
        {answer}
      </pre>
    </main>
  );
}
