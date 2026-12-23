import { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { CREATOR_STACK, FAQ_ITEMS, HERO_CONFIG, NEWS_UPDATES } from '../data/games';
import { nexusAudio } from '../utils/audio';
import type { PageRoute } from './Navbar';

/* ============================================================================
 * ABOUT PAGE — Creator profile for Tamanna Prakash & platform craft
 * ============================================================================ */

export function AboutPage({ onNavigate }: { onNavigate: (page: PageRoute) => void }) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="relative bg-[#0A0A0D] pb-20">
      {/* Seamlessly Merged Editorial Top Banner */}
      <div className="relative flex min-h-[380px] items-end overflow-hidden pt-24 pb-12 sm:min-h-[420px]">
        {!heroImgFailed ? (
          <img
            src={HERO_CONFIG.heroBackdropImage}
            alt="Obsidian architectural sanctuary"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
          />
        ) : null}
        <div aria-hidden="true" className="hero-backdrop-merge pointer-events-none absolute inset-0" />

        <div className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-8">
          <p className="font-mono text-[10px] font-medium tracking-[0.28em] text-[#C9B38C] uppercase">
            Creator &amp; Vision
          </p>
          <h1 className="font-display mt-3 text-3xl font-semibold tracking-[0.08em] text-[#F5F2EB] uppercase sm:text-5xl">
            Tamanna <span className="text-[#C9B38C]">Prakash</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm font-light leading-relaxed text-[#E6D5B8]/82 sm:text-base">
            Class 10 AI student, web developer, and game designer crafting browser-based arcade,
            3D, narrative, and AI-powered experiences for desktop and iPad.
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <div className="gold-emerald-rule mb-12 h-[1px] opacity-75" />

        {/* Editorial Biography */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="font-mono text-[10px] tracking-[0.24em] text-[#4DB6AC] uppercase">
              Independent Studio
            </div>
            <p className="font-display mt-2 text-xl font-semibold tracking-[0.08em] text-[#F5F2EB]">
              NEXUS ARCADE
            </p>
            <p className="font-mono mt-2 text-[11px] leading-relaxed text-[#9C978E]">
              Instant Browser Play · Desktop &amp; iPad · Handcam &amp; AI Systems
            </p>
          </div>

          <div className="space-y-5 text-sm font-light leading-relaxed text-[#9C978E] sm:text-base md:col-span-8">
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
          </div>
        </div>

        {/* Technology Stack Grid */}
        <div className="mt-16">
          <h2 className="font-display mb-6 text-xl font-semibold tracking-[0.12em] text-[#F5F2EB] uppercase">
            Technical Stack
          </h2>
          <div className="grid grid-cols-2 gap-px bg-[#26A69A]/20 sm:grid-cols-4">
            {CREATOR_STACK.map((item) => (
              <div key={item.name} className="bg-[#0A0A0D] px-5 py-6 transition-colors hover:bg-[#121216]">
                <div className="font-display text-sm font-semibold tracking-[0.08em] text-[#E6D5B8]">
                  {item.name}
                </div>
                <div className="font-mono mt-1.5 text-[10px] tracking-[0.16em] text-[#4DB6AC]/85 uppercase">
                  {item.role}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14">
          <button
            type="button"
            onClick={() => {
              nexusAudio.playClick();
              onNavigate('games');
            }}
            className="font-mono group inline-flex min-h-[46px] cursor-pointer items-center gap-3 border border-[#C9B38C]/60 bg-[#0A0A0D] px-7 text-[11px] font-medium tracking-[0.2em] text-[#E6D5B8] uppercase transition-all hover:border-[#26A69A] hover:bg-[#C9B38C] hover:text-[#0A0A0D] hover:shadow-[0_0_20px_rgba(38,166,154,0.34)]"
          >
            Explore Games Library
            <ArrowRight className="h-3.5 w-3.5 text-[#4DB6AC] transition-colors group-hover:text-[#0A0A0D]" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * UPDATES PAGE — Refined editorial release timeline
 * ============================================================================ */

export function UpdatesPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-5 pt-28 pb-20 sm:px-8">
      <div className="border-b border-[#C9B38C]/18 pb-8">
        <p className="font-mono text-[10px] font-medium tracking-[0.28em] text-[#C9B38C] uppercase">
          Development Log
        </p>
        <h1 className="font-display mt-2.5 text-3xl font-semibold tracking-[0.1em] text-[#F5F2EB] uppercase sm:text-5xl">
          Updates &amp; Releases
        </h1>
      </div>

      <div className="divide-y divide-[#26A69A]/18">
        {NEWS_UPDATES.map((item) => (
          <article key={item.id} className="py-9">
            <div className="font-mono flex flex-wrap items-center gap-2.5 text-[10px] tracking-[0.2em] uppercase">
              <span className="text-[#E6D5B8]">{item.release}</span>
              <span aria-hidden="true" className="text-[#26A69A]/70">
                ·
              </span>
              <span className="badge-emerald-tag rounded-full px-2.5 py-0.5 text-[9.5px]">{item.category}</span>
              <span aria-hidden="true" className="text-[#26A69A]/70">
                ·
              </span>
              <span className="text-[#9C978E]">{item.date}</span>
            </div>
            <h2 className="font-display mt-3 text-xl font-semibold tracking-[0.04em] text-[#F5F2EB] sm:text-2xl">
              {item.title}
            </h2>
            <p className="mt-3 max-w-3xl text-sm font-light leading-relaxed text-[#9C978E] sm:text-[15px]">
              {item.summary}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * FAQ PAGE — Minimal obsidian & gold hairline accordion
 * ============================================================================ */

export function FaqPage() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <div className="mx-auto w-full max-w-4xl px-5 pt-28 pb-20 sm:px-8">
      <div className="border-b border-[#26A69A]/25 pb-8">
        <p className="font-mono text-[10px] font-medium tracking-[0.28em] text-[#4DB6AC] uppercase">
          Guidance
        </p>
        <h1 className="font-display mt-2.5 text-3xl font-semibold tracking-[0.1em] text-[#F5F2EB] uppercase sm:text-5xl">
          Frequently Asked
        </h1>
      </div>

      <div className="divide-y divide-[#26A69A]/18 border-b border-[#26A69A]/18">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => {
                  nexusAudio.playClick();
                  setOpenId(isOpen ? null : item.id);
                }}
                className="flex min-h-[68px] w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-base font-normal text-[#F5F2EB] transition-colors hover:text-[#E6D5B8]"
              >
                <span className="font-display text-sm tracking-[0.04em] sm:text-base">
                  {item.question}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#4DB6AC] transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#26A69A]' : ''
                  }`}
                />
              </button>
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-200 ${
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
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * FOOTER — Quiet obsidian & champagne-gold footer (no Contact / no Leaderboard)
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
    <footer className="relative z-10 border-t border-[#26A69A]/22 bg-[#0A0A0D] px-5 py-10 sm:px-8">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-6 md:flex-row">
        <div className="text-center md:text-left">
          <button
            type="button"
            onClick={() => {
              nexusAudio.playClick();
              onNavigate('home');
            }}
            className="font-display cursor-pointer text-sm font-semibold tracking-[0.22em] text-[#F5F2EB] uppercase"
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
              className="font-mono cursor-pointer text-[10px] tracking-[0.2em] text-[#9C978E] uppercase transition-colors hover:text-[#4DB6AC]"
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </footer>
  );
}
