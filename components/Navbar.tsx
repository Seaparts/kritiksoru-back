import Link from "next/link";

export default function Navbar() {
  return (
    <header className="w-full bg-red-600 text-white text-center p-4">
      NAVBAR TEST
    </header>
  );
}

export default function Navbar() {
  return (
    <header className="w-full border-b border-neutral-800 bg-black">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        
        {/* Logo / App name */}
        <Link href="/" className="text-lg font-semibold text-white">
          SoruÇöz
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-6">
          <Link
            href="/packages"
            className="text-sm text-gray-300 hover:text-white transition"
          >
            Paketler
          </Link>
        </nav>
      </div>
    </header>
  );
}
