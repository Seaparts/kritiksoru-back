export default function DashboardPage() {
  // 🧪 FAKE DATA (backend bağlanınca burası değişecek)
  const user = {
    phone: "+90 5XX XXX XX XX",
    credits: 9,
    lastQuestions: [
      {
        id: 1,
        text: "2x + 4 = 10 denklemini çöz",
        date: "12 Mayıs 2026",
      },
      {
        id: 2,
        text: "Bir üçgenin iç açıları toplamı kaçtır?",
        date: "11 Mayıs 2026",
      },
    ],
  };

  return (
    <section className="max-w-5xl mx-auto px-6 py-16">
      {/* Başlık */}
      <h1 className="text-3xl font-semibold mb-2">Dashboard</h1>
      <p className="text-gray-500 mb-10">
        Hesabın ve çözümlerin burada.
      </p>

      {/* Kalan Kontör */}
      <div className="bg-white rounded-2xl p-6 shadow-sm mb-10">
        <p className="text-sm text-gray-500">Kalan Kontör</p>
        <p className="text-4xl font-bold mt-2">{user.credits}</p>
      </div>

      {/* Son Sorular */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4">
          Son Çözülen Sorular
        </h2>

        {user.lastQuestions.length === 0 ? (
          <p className="text-gray-500">
            Henüz çözülmüş soru yok.
          </p>
        ) : (
          <ul className="space-y-4">
            {user.lastQuestions.map((q) => (
              <li
                key={q.id}
                className="border rounded-xl p-4 hover:bg-gray-50 transition"
              >
                <p className="font-medium">{q.text}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {q.date}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
