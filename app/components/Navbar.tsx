import Image from "next/image";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-brand-navy-dark/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="/" className="flex items-center gap-3">
          <Image src="/logo.png" alt="11 Brothers FC crest" width={40} height={40} />
          <span className="font-heading text-lg tracking-wide text-white">
            11 BROTHERS FC
          </span>
        </a>
        <div className="hidden gap-8 text-sm font-medium text-white/70 md:flex">
          <a href="/#about" className="transition hover:text-brand-gold">About</a>
          <a href="/squad" className="transition hover:text-brand-gold">Squad</a>
          <a href="/players" className="transition hover:text-brand-gold">Players</a>
          <a href="/fixtures" className="transition hover:text-brand-gold">Fixtures</a>
          <a href="/gallery" className="transition hover:text-brand-gold">Gallery</a>
          <a href="/venues" className="transition hover:text-brand-gold">Venues</a>
        </div>
        <a
          href="/join"
          className="rounded-sm bg-brand-gold px-4 py-2 text-sm font-semibold text-brand-navy-dark transition hover:bg-brand-gold-light"
        >
          Join the Club
        </a>
      </nav>
    </header>
  );
}