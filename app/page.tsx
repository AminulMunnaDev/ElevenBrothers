import Image from "next/image";

export default function Home() {
  return (
    <>
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-brand-navy-dark/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="11 Brothers FC crest" width={40} height={40} />
            <span className="font-heading text-lg tracking-wide text-white">
              11 BROTHERS FC
            </span>
          </div>
          <div className="hidden gap-8 text-sm font-medium text-white/70 md:flex">
            <a href="#about" className="transition hover:text-brand-gold">About</a>
            <a href="/squad" className="transition hover:text-brand-gold">Squad</a>
            <a href="/players" className="transition hover:text-brand-gold">Players</a>
            <a href="/venues" className="transition hover:text-brand-gold">Venues</a>
          </div>
          <a
            href="#join"
            className="rounded-sm bg-brand-gold px-4 py-2 text-sm font-semibold text-brand-navy-dark transition hover:bg-brand-gold-light"
          >
            Join the Club
          </a>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-brand-navy-dark via-brand-navy to-brand-navy-dark">
          {/* Watermark "11" */}
          <span
            aria-hidden
            className="pointer-events-none absolute -right-10 top-1/2 -translate-y-1/2 select-none font-heading text-[28rem] font-bold leading-none text-white/[0.03]"
          >
            11
          </span>

          <div className="relative mx-auto flex max-w-6xl flex-col items-center px-6 py-28 text-center">
            <Image
              src="/logo.png"
              alt="11 Brothers FC crest"
              width={140}
              height={140}
              className="mb-8 drop-shadow-[0_0_25px_rgba(30,79,216,0.5)]"
              priority
            />
            <h1 className="font-heading text-5xl font-bold uppercase tracking-wide text-white sm:text-6xl">
              Eleven Brothers,
              <br />
              <span className="text-brand-gold">One Badge</span>
            </h1>
            <p className="mt-6 max-w-xl text-balance text-white/70">
              Built on the pitch and off it — 11 Brothers FC is a football club
              rooted in loyalty, discipline, and the belief that every player
              stands stronger beside his brothers.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <a
                href="#fixtures"
                className="rounded-sm bg-brand-gold px-6 py-3 font-semibold text-brand-navy-dark transition hover:bg-brand-gold-light"
              >
                See Fixtures
              </a>
              <a
                href="#about"
                className="rounded-sm border border-white/20 px-6 py-3 font-semibold text-white transition hover:border-brand-blue-light hover:text-brand-blue-light"
              >
                Our Story
              </a>
            </div>
          </div>

          {/* Pitch line divider */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-brand-gold to-transparent" />
        </section>

        {/* Stats strip */}
        <section className="border-b border-white/10 bg-brand-navy-dark">
          <div className="mx-auto grid max-w-4xl grid-cols-1 divide-y divide-white/10 px-6 py-10 text-center sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="px-4 py-4 sm:py-0">
              <p className="font-heading text-3xl font-bold text-brand-gold">2024</p>
              <p className="mt-1 text-sm uppercase tracking-wider text-white/50">Founded</p>
            </div>
            <div className="px-4 py-4 sm:py-0">
              <p className="font-heading text-3xl font-bold text-brand-gold">11</p>
              <p className="mt-1 text-sm uppercase tracking-wider text-white/50">Founding Members</p>
            </div>
            <div className="px-4 py-4 sm:py-0">
              <p className="font-heading text-3xl font-bold text-brand-gold">1</p>
              <p className="mt-1 text-sm uppercase tracking-wider text-white/50">Home Ground</p>
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="bg-white">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 py-24 md:grid-cols-2">
            <div>
              <p className="font-heading text-sm font-semibold uppercase tracking-widest text-brand-blue">
                Our Story
              </p>
              <h2 className="mt-3 font-heading text-3xl font-bold text-brand-navy-dark sm:text-4xl">
                More than a team
              </h2>
              <p className="mt-5 text-brand-navy-dark/70">
                11 Brothers FC started as a group of friends who treated the
                pitch like family. Today that same spirit runs through every
                training session, every matchday, and every player who wears
                the crest — a shield built on trust, and a star earned through
                effort.
              </p>
            </div>
            <div className="flex justify-center">
              <Image
                src="/logo.png"
                alt="11 Brothers FC crest"
                width={220}
                height={220}
              />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="bg-brand-navy-dark">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 py-12 text-center">
          <Image src="/logo.png" alt="11 Brothers FC crest" width={48} height={48} />
          <p className="font-heading text-sm uppercase tracking-widest text-white/60">
            11 Brothers FC
          </p>
          <p className="text-xs text-white/40">
            &copy; {new Date().getFullYear()} 11 Brothers FC. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}