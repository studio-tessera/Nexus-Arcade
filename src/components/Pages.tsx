import { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { CREATOR_STACK, FAQ_ITEMS, HERO_CONFIG, NEWS_UPDATES } from '../data/games';
import { nexusAudio } from '../utils/audio';
import type { PageRoute } from './Navbar';
import { ScrollReveal } from './ScrollReveal';

/* ============================================================================
 * ABOUT PAGE — Creator profile for Tamanna Prakash & platform craft
 * ============================================================================ */

export function AboutPage({ onNavigate }: { onNavigate: (page: PageRoute) => void }) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="relative overflow-hidden bg-[#0A0A0D] pb-20">
      {/* Seamlessly Merged Editorial Top Banner with drifting aurora */}
      <div className="relative flex min-h-[380px] items-end overflow-hidden pt-24 pb-12 sm:min-h-[420px]">
        {!heroImgFailed ? (
          <img
            src={HERO_CONFIG.heroBackdropImage}
            alt="Obsidian architectural sanctuary"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="animate-hero-breathe pointer-events-none absolute inset-0 h-full w-full object-cover opacity-72"
          />
        ) : null}
        <div
          aria-hidden="true"
          className="animate-aurora-1 pointer-events-none absolute -top-20 left-[10%] h-72 w-72 rounded-full bg-[#7E57A6]/24 blur-[90px]"
        />
        <div
          aria-hidden="true"
          className="animate-aurora-2 pointer-events-none absolute right-[8%] bottom-0 h-64 w-64 rounded-full bg-[#C9B38C]/18 blur-[90px]"
        />
        <div aria-hidden="true" className="hero-backdrop-merge pointer-events-none absolute inset-0" />

        <div className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-8">
          <ScrollReveal variant="left">
            <p className="font-mono text-[10px] font-medium tracking-[0.28em] text-[#A584C8] uppercase">
              Creator &amp; Vision
            </p>
            <h1 className="font-display mt-3 text-3xl font-semibold tracking-[0.08em] text-[#F5F2EB] uppercase sm:text-5xl">
              Tamanna <span className="text-[#C9B38C]">Prakash</span>
            </h1>
          </ScrollReveal>
          <ScrollReveal variant="up" delayMs={120}>
            <p className="mt-4 max-w-2xl text-sm font-light leading-relaxed text-[#E6D5B8]/88 sm:text-base">
              I’m Tamanna Prakash, a technology enthusiast with a strong interest in game
              development, artificial intelligence, and web technologies. I enjoy designing and
              developing interactive digital experiences, experimenting with emerging technologies,
              and transforming creative concepts into functional projects. I’m passionate about
              innovation, problem-solving, and continuously expanding my technical skills.
            </p>
          </ScrollReveal>
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <div className="gold-emerald-rule beam-divider mb-12 h-[1px] opacity-85" />

        {/* Editorial Biography */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <ScrollReveal variant="left" className="md:col-span-4">
            <div className="font-mono text-[10px] tracking-[0.24em] text-[#A584C8] uppercase">
              Independent Studio
            </div>
            <p className="font-display mt-2 text-xl font-semibold tracking-[0.08em] text-[#F5F2EB]">
              NEXUS ARCADE
            </p>
            <p className="font-mono mt-2 text-[11px] leading-relaxed text-[#9C978E]">
              Instant Browser Play · Desktop &amp; iPad · Handcam &amp; AI Systems
            </p>
          </ScrollReveal>

          <ScrollReveal variant="right" delayMs={100} className="space-y-5 text-sm font-light leading-relaxed text-[#9C978E] sm:text-base md:col-span-8">
            <p className="text-[#F5F2EB]">
              NEXUS ARCADE unites fast arcade classics, mythological action duels, 3D flight
              sandboxes, branching interactive fiction, and computer-vision games like Air Hockey
              with MediaPipe hand tracking.
            </p>
            <p>
              Every experience is engineered around immediate browser accessibility, graceful
              control adaptation across keyboards, touchscreens, and webcams, and refined visual
              presentation free from clutter.
            </p>
          </ScrollReveal>
        </div>

        {/* Technology Stack Grid */}
        <div className="mt-16">
          <ScrollReveal variant="left">
            <h2 className="font-display mb-6 text-xl font-semibold tracking-[0.12em] text-[#F5F2EB] uppercase">
              Technical Stack
            </h2>
          </ScrollReveal>
          <div className="grid grid-cols-2 gap-px bg-[#7E57A6]/25 sm:grid-cols-4">
            {CREATOR_STACK.map((item, idx) => (
              <ScrollReveal key={item.name} variant="zoom" delayMs={idx * 70}>
                <div className="card-shine-hover group h-full bg-[#0A0A0D] px-5 py-6 transition-all duration-300 hover:-translate-y-1 hover:bg-[#14111a] hover:shadow-[0_12px_30px_rgba(126,87,166,0.28)]">
                  <div className="font-display text-sm font-semibold tracking-[0.08em] text-[#E6D5B8] transition-colors group-hover:text-[#F5F2EB]">
                    {item.name}
                  </div>
                  <div className="font-mono mt-1.5 text-[10px] tracking-[0.16em] text-[#A584C8]/90 uppercase">
                    {item.role}
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>

        <ScrollReveal variant="up" delayMs={140} className="mt-14">
          <button
            type="button"
            onClick={() => {
              nexusAudio.playClick();
              onNavigate('games');
            }}
            className="font-mono btn-kinetic group inline-flex min-h-[46px] cursor-pointer items-center gap-3 border border-[#C9B38C]/60 bg-[#0A0A0D] px-7 text-[11px] font-medium tracking-[0.2em] text-[#E6D5B8] uppercase hover:border-[#7E57A6] hover:bg-[#C9B38C] hover:text-[#0A0A0D] hover:shadow-[0_0_24px_rgba(126,87,166,0.44)]"
          >
            Explore Games Library
            <ArrowRight className="animate-arrow-nudge h-3.5 w-3.5 text-[#A584C8] transition-colors group-hover:text-[#0A0A0D]" />
          </button>
        </ScrollReveal>
      </div>
    </div>
  );
}

/* ============================================================================
 * UPDATES PAGE — Animated editorial release timeline with pulsing nodes
 * ============================================================================ */

export function UpdatesPage() {
  return (
    <div className="relative mx-auto w-full max-w-4xl px-5 pt-28 pb-20 sm:px-8">
      <div
        aria-hidden="true"
        className="animate-aurora-1 pointer-events-none absolute top-24 right-0 h-72 w-72 rounded-full bg-[#7E57A6]/18 blur-[100px]"
      />
      <ScrollReveal variant="left">
        <div className="border-b border-[#7E57A6]/25 pb-8">
          <p className="font-mono text-[10px] font-medium tracking-[0.28em] text-[#A584C8] uppercase">
            Development Log
          </p>
          <h1 className="font-display mt-2.5 text-3xl font-semibold tracking-[0.1em] text-[#F5F2EB] uppercase sm:text-5xl">
            Updates &amp; Releases
          </h1>
        </div>
      </ScrollReveal>

      <div className="relative mt-6 space-y-2 border-l border-[#7E57A6]/30 pl-7 sm:pl-10">
        {NEWS_UPDATES.map((item, idx) => (
          <ScrollReveal key={item.id} variant="left" delayMs={idx * 90}>
            <article className="card-shine-hover group relative rounded-sm border border-transparent p-5 transition-all duration-300 hover:border-[#7E57A6]/45 hover:bg-[#121018]/75 hover:shadow-[0_12px_32px_rgba(126,87,166,0.18)]">
              <span
                aria-hidden="true"
                className="animate-timeline-node absolute top-7 -left-[34px] h-2.5 w-2.5 rounded-full bg-[#A584C8] sm:-left-[46px]"
              />
              <div className="font-mono flex flex-wrap items-center gap-2.5 text-[10px] tracking-[0.2em] uppercase">
                <span className="text-[#E6D5B8]">{item.release}</span>
                <span aria-hidden="true" className="text-[#7E57A6]/70">
                  ·
                </span>
                <span className="badge-emerald-tag rounded-full px-2.5 py-0.5 text-[9.5px]">{item.category}</span>
                <span aria-hidden="true" className="text-[#7E57A6]/70">
                  ·
                </span>
                <span className="text-[#9C978E]">{item.date}</span>
              </div>
              <h2 className="font-display mt-3 text-xl font-semibold tracking-[0.04em] text-[#F5F2EB] transition-colors group-hover:text-[#E6D5B8] sm:text-2xl">
                {item.title}
              </h2>
              <p className="mt-3 max-w-3xl text-sm font-light leading-relaxed text-[#9C978E] sm:text-[15px]">
                {item.summary}
              </p>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * FAQ PAGE — Animated obsidian & purple hairline accordion
 * ============================================================================ */

export function FaqPage() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <div className="relative mx-auto w-full max-w-4xl px-5 pt-28 pb-20 sm:px-8">
      <div
        aria-hidden="true"
        className="animate-aurora-2 pointer-events-none absolute top-28 left-0 h-72 w-72 rounded-full bg-[#7E57A6]/16 blur-[100px]"
      />
      <ScrollReveal variant="left">
        <div className="border-b border-[#7E57A6]/25 pb-8">
          <p className="font-mono text-[10px] font-medium tracking-[0.28em] text-[#A584C8] uppercase">
            Guidance
          </p>
          <h1 className="font-display mt-2.5 text-3xl font-semibold tracking-[0.1em] text-[#F5F2EB] uppercase sm:text-5xl">
            Frequently Asked
          </h1>
        </div>
      </ScrollReveal>

      <div className="divide-y divide-[#7E57A6]/18 border-b border-[#7E57A6]/18">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openId === item.id;
          return (
            <ScrollReveal key={item.id} variant="up" delayMs={idx * 65}>
              <div className={`transition-colors duration-300 ${isOpen ? 'bg-[#121018]/55 px-4 -mx-4' : ''}`}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => {
                    nexusAudio.playClick();
                    setOpenId(isOpen ? null : item.id);
                  }}
                  className="flex min-h-[68px] w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-base font-normal text-[#F5F2EB] transition-all hover:translate-x-1 hover:text-[#E6D5B8]"
                >
                  <span className="font-display text-sm tracking-[0.04em] sm:text-base">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#A584C8] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'rotate-180 scale-110 text-[#7E57A6]' : ''
                    }`}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-6 text-sm font-light leading-relaxed text-[#9C978E] sm:text-[15px]">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * FOOTER — Obsidian & gold footer with animated top beam divider
 * ============================================================================ */

export function SiteFooter({ onNavigate }: { onNavigate: (page: PageRoute) => void }) {
  const nav: { id: PageRoute; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'games', label: 'Games' },
    { id: 'about', label: 'About' },
    { id: 'updates', label: 'Updates' },
    { id: 'faq', label: 'FAQ' },
  ];

  return (
    <footer className="relative z-10 bg-[#0A0A0D] px-5 py-10 sm:px-8">
      <div aria-hidden="true" className="gold-emerald-rule beam-divider pointer-events-none absolute top-0 right-0 left-0 h-[1px] opacity-80" />
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-6 md:flex-row">
        <div className="text-center md:text-left">
          <button
            type="button"
            onClick={() => {
              nexusAudio.playClick();
              onNavigate('home');
            }}
            className="font-display cursor-pointer text-sm font-semibold tracking-[0.22em] text-[#F5F2EB] uppercase transition-transform duration-200 hover:scale-105"
          >
            NEXUS <span className="text-[#C9B38C]">ARCADE</span>
          </button>
          <p className="font-mono mt-1.5 text-[10px] tracking-[0.18em] text-[#9C978E] uppercase">
            © {new Date().getFullYear()} NEXUS ARCADE · Tamanna Prakash
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap justify-center gap-x-7 gap-y-2">
          {nav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                nexusAudio.playClick();
                onNavigate(item.id);
              }}
              className="font-mono group relative cursor-pointer pb-1 text-[10px] tracking-[0.2em] text-[#9C978E] uppercase transition-colors hover:text-[#A584C8]"
            >
              {item.label}
              <span className="absolute right-0 bottom-0 left-0 h-[1px] origin-left scale-x-0 bg-[#A584C8] transition-transform duration-300 group-hover:scale-x-100" />
            </button>
          ))}
        </nav>
      </div>
    </footer>
  );
}
