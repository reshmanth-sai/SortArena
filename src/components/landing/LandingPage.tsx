/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Fragment, ReactNode, useEffect, useState } from 'react';
import {
  Layers,
  Swords,
  Code,
  GitBranch,
  Boxes,
  Volume2,
  ListFilter,
  Share2,
  Download,
  ArrowRight,
  ArrowUpRight,
  Check,
  Keyboard,
  Sparkles,
  Gauge,
  Timer,
  Cpu,
  MousePointerClick,
  ChevronDown,
  Activity,
  Scale,
  Flame,
  Binary,
} from 'lucide-react';
import { AlgorithmType } from '../../types';
import { ALGORITHMS, ALGORITHM_ORDER } from '../../algorithms';
import LandingHeroDemo from './LandingHeroDemo';
import CTAButton from './CTAButton';
import { Reveal, RevealRow } from './Reveal';
import { LANDING_THEMES, THEME_KEYS, ThemeKey, LandingTokens } from './landingTheme';

export interface LaunchOptions {
  algo?: AlgorithmType;
  mode?: 'single' | 'race';
  algoA?: AlgorithmType;
  algoB?: AlgorithmType;
}

interface LandingPageProps {
  theme: ThemeKey;
  setTheme: (theme: ThemeKey) => void;
  onLaunch: (options?: LaunchOptions) => void;
}

const NAV_SECTIONS = [
  { id: 'features', label: 'Features' },
  { id: 'modes', label: 'Modes' },
  { id: 'algorithms', label: 'Algorithms' },
  { id: 'faq', label: 'FAQ' },
];

/** One-line summaries of what each roster entry is for, shown in the table. */
const ROSTER_BLURBS: Record<AlgorithmType, string> = {
  quicksort: 'Partition around a pivot, recurse both halves.',
  mergesort: 'Split to single elements, merge back in order.',
  heapsort: 'Extract the heap root, sift the replacement down.',
  insertionsort: 'Shift each key left into the sorted prefix.',
  selectionsort: 'Find the minimum, swap it into position.',
  bubblesort: 'Bubble adjacent inversions toward the end.',
  countingsort: 'Count occurrences, derive positions directly.',
  radixsort: 'Bucket by digit, least significant first.',
};

interface Feature {
  icon: typeof Timer;
  title: string;
  body: string;
  /** Wide cards carry the two ideas the product is actually built around. */
  wide?: boolean;
  /** A small, literal demonstration of the feature — not decoration standing in for it. */
  visual?: (t: LandingTokens) => ReactNode;
}

const FEATURES: Feature[] = [
  {
    icon: Timer,
    title: 'Frame-accurate traces, not animations',
    body: 'Every algorithm is a generator that yields a real snapshot at each decision point — the array, the comparison indices, the pivot, the call stack and the executing pseudocode line. Scrub, step and rewind through actual execution states. Element identity is tracked through the whole trace, so a bar moves rather than blinking out and back.',
    wide: true,
    visual: (t) => (
      <div
        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border font-mono text-[10px] ${t.tile} ${t.inkMuted}`}
      >
        <span className={t.accent}>{'{'}</span>
        <span>compare: [4, 7], swap: [], pivot: 9</span>
        <span className={t.accent}>{'}'}</span>
      </div>
    ),
  },
  {
    icon: Swords,
    title: 'Head-to-head races',
    body: 'Two algorithms, one identical vector, one synced clock. Watch QuickSort finish while Bubble Sort is still on its third pass.',
  },
  {
    icon: Code,
    title: 'Pseudocode that follows along',
    body: 'The executing line highlights as the array moves, so the code and the picture never drift apart.',
  },
  {
    icon: Scale,
    title: 'Stability, made visible',
    body: 'Repeated values get tagged a, b, c in input order. If the tags still read alphabetically at the end, the sort was stable — and if they do not, you just watched why that matters.',
    wide: true,
    visual: (t) => (
      <div className="inline-flex items-center gap-1.5">
        {['a', 'b', 'a'].map((tag, i) => (
          <span
            key={i}
            className={`inline-flex items-center justify-center w-6 h-6 rounded-lg border text-[11px] font-mono font-bold ${t.chip}`}
          >
            {tag}
          </span>
        ))}
        <ArrowRight size={12} className={`stroke-[2.5] mx-1 ${t.inkFaint}`} />
        <span className={`text-[10px] font-mono ${t.inkFaint}`}>still a, b, a — stable</span>
      </div>
    ),
  },
  {
    icon: GitBranch,
    title: 'Recursion tree & call stack',
    body: 'For QuickSort and Merge Sort, see frames pile up and unwind — the part of recursion bar charts always hide.',
  },
  {
    icon: Binary,
    title: 'The heap, drawn as a heap',
    body: 'Heap Sort renders the array as the binary tree its index arithmetic implies, with the sorted tail falling away.',
  },
  {
    icon: Boxes,
    title: 'Auxiliary state, not just bars',
    body: 'Radix digit buckets, Counting Sort frequency maps, and live loop variables (i, j, minIdx, key) each get their own panel.',
  },
  {
    icon: Volume2,
    title: 'Hear the sort',
    body: 'A built-in Web Audio synth maps values to pitch. Sine, triangle, sawtooth or square; continuous or stepped scales.',
  },
  {
    icon: Flame,
    title: 'One-click worst cases',
    body: 'Load the exact arrangement that makes the selected algorithm suffer, with a sentence explaining why it hurts.',
  },
  {
    icon: Share2,
    title: 'The URL is the save file',
    body: 'Algorithm, vector, speed, mode and theme all serialise into the address bar, so a link reproduces exactly what you were looking at.',
  },
];

const FAQ = [
  {
    q: 'Do I need an account or an install?',
    a: 'No. SortClash is a static client-side app. Nothing is uploaded, nothing is stored on a server, and there is no sign-up wall.',
  },
  {
    q: 'Are the visualizations real or pre-rendered?',
    a: 'Real. Each algorithm is implemented as a JavaScript generator that yields a snapshot of the array, the comparison indices, the swap indices, the pivot, the call stack and the executing pseudocode line. The UI simply replays those snapshots, and a test suite checks every algorithm against seven inputs on each build.',
  },
  {
    q: 'Can I use my own array?',
    a: 'Yes — paste a comma-separated list of positive integers, drag bars into a specific order, or load a preset built to expose a particular behaviour. Duplicates are preserved, which is what makes the stability view possible.',
  },
  {
    q: 'Can I use this in a class or a talk?',
    a: 'That is what the share link and the JSON export are for. The link reproduces the exact configuration; the export dumps the full snapshot trace so you can build slides or grade against it. Keyboard shortcuts mean you never have to touch the mouse mid-lecture.',
  },
  {
    q: 'Which algorithms are covered?',
    a: 'QuickSort, Merge Sort, Heap Sort, Insertion Sort, Selection Sort, Bubble Sort, Counting Sort and Radix Sort — six comparison sorts and two distribution sorts.',
  },
];

export default function LandingPage({ theme, setTheme, onLaunch }: LandingPageProps) {
  const t = LANDING_THEMES[theme];
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeSection, setActiveSection] = useState<string>('');
  const [scrollProgress, setScrollProgress] = useState(0);

  // Keep the page-level scrollbar and overscroll colour in sync with the theme.
  useEffect(() => {
    document.body.className = '';
    t.bodyClasses.forEach((cls) => document.body.classList.add(cls));
  }, [t]);

  // Reading progress, so a long page still tells you where you are.
  useEffect(() => {
    const onScroll = () => {
      const scrollable = document.body.scrollHeight - window.innerHeight;
      setScrollProgress(scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll spy for the nav.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );

    NAV_SECTIONS.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  const sectionHeading = `mt-3 text-3xl sm:text-4xl font-extrabold font-display-sans tracking-tight ${t.ink}`;
  const shell = 'max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8';

  const themeSwitcher = (
    <div className={`flex items-center gap-1.5 p-1.5 rounded-xl border ${t.tile}`}>
      {THEME_KEYS.map((key) => {
        const isActive = theme === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => setTheme(key)}
            title={LANDING_THEMES[key].label}
            aria-label={`Switch to the ${LANDING_THEMES[key].label} theme`}
            aria-pressed={isActive}
            className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border cursor-pointer transition-all duration-300 ${
              LANDING_THEMES[key].swatch
            } ${isActive ? 'scale-110 shadow-lg ring-1 ring-white/25' : 'opacity-40 hover:opacity-80 scale-90'}`}
          />
        );
      })}
    </div>
  );

  return (
    <div className={`relative min-h-screen w-full font-sans ${t.page}`} id="landing-root">
      {/* Ambient atmosphere, shared with the arena */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
        {t.orbs.map((cls, i) => (
          <div key={i} className={cls} />
        ))}
      </div>

      <a
        href="#hero"
        className={`sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:rounded-xl focus:border ${t.ctaGhost}`}
      >
        Skip to content
      </a>

      {/* ───────────────────────── NAV ───────────────────────── */}
      <header className={`sticky top-0 z-40 w-full border-b ${t.nav}`}>
        <div
          className={`absolute bottom-0 left-0 h-px ${t.progress} transition-[width] duration-150`}
          style={{ width: `${scrollProgress * 100}%` }}
          aria-hidden="true"
        />
        <nav className={`${shell} h-16 flex items-center justify-between gap-3`}>
          <a href="#hero" className="flex items-center gap-2.5 shrink-0 no-underline">
            <span className={`p-2 rounded-xl border ${t.chip}`}>
              <Layers size={18} className="stroke-[2.5]" />
            </span>
            <span className="text-lg font-extrabold font-display-sans tracking-tight">
              <span className={t.ink}>Sort</span>
              <span className={`bg-gradient-to-r ${t.wordmark} bg-clip-text text-transparent`}>Clash</span>
            </span>
          </a>

          <div className={`hidden md:flex items-center gap-6 text-xs font-semibold ${t.inkMuted}`}>
            {NAV_SECTIONS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={activeSection === id ? 'true' : undefined}
                className={`no-underline transition-opacity ${
                  activeSection === id ? `${t.accent} opacity-100` : 'hover:opacity-70'
                }`}
              >
                {label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {themeSwitcher}
            <div className="hidden sm:block">
              <CTAButton
                tokens={t}
                size="md"
                onClick={() => onLaunch()}
                icon={<ArrowRight size={14} className="stroke-[2.5]" />}
              >
                Launch Arena
              </CTAButton>
            </div>
          </div>
        </nav>
      </header>

      <main className="relative z-10">
        {/* ───────────────────────── HERO ───────────────────────── */}
        <section id="hero" className={`${shell} pt-10 pb-16 lg:pt-20 lg:pb-24`}>
          {/* Explicit placement on large screens: headline and copy stack in the
              left column while the demo spans both rows on the right. On phones
              the demo jumps ahead of the supporting copy, so the product is
              visible without scrolling past a paragraph. */}
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-14 lg:items-center">
            <div className="order-1 lg:col-start-1 lg:row-start-1 flex flex-col">
              <h1
                className={`text-[2.15rem] leading-[1.08] sm:text-5xl lg:text-6xl font-extrabold font-display-sans tracking-tight ${t.ink}`}
              >
                Stop reading about sorting.
                <br />
                <span className={`bg-gradient-to-r ${t.wordmark} bg-clip-text text-transparent`}>
                  Watch it happen.
                </span>
              </h1>
            </div>

            <div className="order-2 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center">
              <LandingHeroDemo tokens={t} onLaunch={(algo) => onLaunch({ mode: 'single', algo })} />
            </div>

            <div className="order-3 lg:col-start-1 lg:row-start-2">
              <p className={`text-base sm:text-lg leading-relaxed max-w-xl ${t.inkMuted}`}>
                Eight classic algorithms traced frame by frame — every compare, every swap, every recursive
                call — with side-by-side races, live auxiliary state, and a synth that lets you{' '}
                <em>hear</em> an array find its order.
              </p>

              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <CTAButton
                  tokens={t}
                  size="lg"
                  onClick={() => onLaunch({ mode: 'single', algo: 'quicksort' })}
                  icon={<ArrowRight size={16} className="stroke-[2.5]" />}
                >
                  Launch the Arena
                </CTAButton>
                <CTAButton
                  tokens={t}
                  variant="ghost"
                  size="lg"
                  onClick={() => onLaunch({ mode: 'race', algoA: 'quicksort', algoB: 'bubblesort' })}
                  icon={<Swords size={16} className="stroke-[2.5]" />}
                  iconPosition="left"
                >
                  Race Quick vs Bubble
                </CTAButton>
              </div>
            </div>
          </div>
        </section>

        {/* ───────────────────────── STAT BAND ───────────────────────── */}
        <section className={t.band}>
          <div className={`${shell} py-8`}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
              {[
                { value: '8', label: 'Sorting algorithms', icon: Cpu },
                { value: '2', label: 'Solo & race modes', icon: Swords },
                { value: '4', label: 'Full-app themes', icon: Sparkles },
                { value: '0', label: 'Bytes sent to a server', icon: Gauge },
              ].map(({ value, label, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3.5">
                  <Icon size={20} className={`stroke-[2] shrink-0 ${t.accent}`} />
                  <div>
                    <div className={`text-2xl font-extrabold font-display-sans leading-none ${t.ink}`}>{value}</div>
                    <div className={`text-[11px] font-mono mt-1 ${t.inkFaint}`}>{label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────────────────── FEATURES ───────────────────────── */}
        <section id="features" className={`${shell} py-16 lg:py-24 scroll-mt-16`}>
          <div className="max-w-2xl">
            <h2 className={sectionHeading}>
              Most visualizers show you bars.
              <br />
              This one shows you the algorithm.
            </h2>
            <p className={`mt-4 text-sm sm:text-base leading-relaxed ${t.inkMuted}`}>
              Bars tell you that something moved. They do not tell you why. SortClash surfaces the state the
              algorithm is actually reasoning about — the pivot, the call stack, the digit bucket, the loop
              counter — beside the array, on the same frame.
            </p>
          </div>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map(({ icon: Icon, title, body, wide, visual }, i) => (
              <Reveal
                key={title}
                delay={(i % 4) * 0.06}
                className={`rounded-2xl border p-6 ${t.panel} ${wide ? 'sm:col-span-2' : ''}`}
              >
                <span className={`inline-flex p-2.5 rounded-xl border ${t.chip}`}>
                  <Icon size={18} className="stroke-[2.2]" />
                </span>
                <h3
                  className={`mt-4 font-bold font-display-sans tracking-tight ${t.ink} ${
                    wide ? 'text-base' : 'text-sm'
                  }`}
                >
                  {title}
                </h3>
                <p className={`mt-2 text-xs leading-relaxed ${t.inkMuted}`}>{body}</p>
                {visual && <div className="mt-4">{visual(t)}</div>}
              </Reveal>
            ))}
          </div>
        </section>

        {/* ───────────────────────── MODES ───────────────────────── */}
        <section id="modes" className={`${t.band} scroll-mt-16`}>
          <div className={`${shell} py-16 lg:py-24`}>
            <div className="max-w-2xl">
              <h2 className={sectionHeading}>Study one. Or make two fight.</h2>
            </div>

            <div className="mt-10 grid lg:grid-cols-2 gap-5">
              {[
                {
                  icon: Layers,
                  kicker: 'Solo mode',
                  title: 'Full instrumentation on a single algorithm',
                  points: [
                    'Pointer, pivot and swap highlighting on every frame',
                    'Pseudocode panel with the live executing line',
                    'Recursion tree, call stack, or a real binary heap view',
                    'Radix buckets, counting maps, loop telemetry and a stability check',
                  ],
                  cta: 'Open solo mode',
                  action: () => onLaunch({ mode: 'single', algo: 'quicksort' }),
                },
                {
                  icon: Swords,
                  kicker: 'Race mode',
                  title: 'Two algorithms, one vector, one clock',
                  points: [
                    'Identical starting array so the comparison is honest',
                    'Per-track compare and swap counters, updated live',
                    'An operations graph that plots both cost curves together',
                    'Complexity telemetry side by side, best / average / worst',
                  ],
                  cta: 'Open race mode',
                  action: () => onLaunch({ mode: 'race', algoA: 'quicksort', algoB: 'bubblesort' }),
                },
              ].map(({ icon: Icon, kicker, title, points, cta, action }) => (
                <div key={kicker} className={`rounded-2xl border p-7 flex flex-col ${t.panel}`}>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex p-2.5 rounded-xl border ${t.chip}`}>
                      <Icon size={18} className="stroke-[2.2]" />
                    </span>
                    <h3 className={`text-lg font-bold font-display-sans tracking-tight ${t.ink}`}>{kicker}</h3>
                  </div>

                  <p className={`mt-4 text-sm font-semibold leading-snug ${t.inkMuted}`}>{title}</p>

                  <ul className="mt-5 flex flex-col gap-3 flex-1">
                    {points.map((point) => (
                      <li key={point} className={`flex items-start gap-3 text-xs leading-relaxed ${t.inkMuted}`}>
                        <Check size={14} className={`mt-0.5 shrink-0 stroke-[3] ${t.accent}`} />
                        {point}
                      </li>
                    ))}
                  </ul>

                  <CTAButton
                    tokens={t}
                    variant="ghost"
                    onClick={action}
                    icon={<ArrowUpRight size={14} className="stroke-[2.5]" />}
                    className="mt-7"
                  >
                    {cta}
                  </CTAButton>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────────────────── ALGORITHM ROSTER ───────────────────────── */}
        <section id="algorithms" className={`${shell} py-16 lg:py-24 scroll-mt-16`}>
          <div className="max-w-2xl">
            <h2 className={sectionHeading}>Eight algorithms, one click away</h2>
            <p className={`mt-4 text-sm leading-relaxed ${t.inkMuted}`}>
              Complexity figures come from the same definitions the arena runs on, so the reference table
              and the running visualization can never disagree.
            </p>
          </div>

          {/* Desktop: a real table. Mobile: cards, because a 900px-wide table
              behind a horizontal scrollbar is not a reference anyone reads. */}
          <div className={`mt-10 rounded-2xl border overflow-hidden hidden md:block ${t.panel}`}>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b ${t.hairline}`}>
                  {['Algorithm', 'Strategy', 'Best', 'Average', 'Worst', 'Space', 'Stable', ''].map((h) => (
                    <th
                      key={h}
                      scope="col"
                      className={`px-4 py-4 text-[10px] font-mono uppercase tracking-[0.15em] font-bold ${t.inkFaint}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ALGORITHM_ORDER.map((id, i) => {
                  const { definition, method, stable } = ALGORITHMS[id];
                  return (
                    <RevealRow key={id} delay={i * 0.04} className={`border-b last:border-b-0 ${t.hairline}`}>
                      <td className="px-4 py-4 align-top">
                        <div className={`text-sm font-bold font-display-sans ${t.ink}`}>{definition.name}</div>
                        <div className={`text-[11px] mt-1 max-w-[230px] ${t.inkFaint}`}>{ROSTER_BLURBS[id]}</div>
                      </td>
                      <td className={`px-4 py-4 text-xs font-mono align-top ${t.inkMuted}`}>{method}</td>
                      <td className={`px-4 py-4 text-xs font-mono align-top ${t.accent}`}>
                        {definition.complexity.best}
                      </td>
                      <td className={`px-4 py-4 text-xs font-mono align-top ${t.inkMuted}`}>
                        {definition.complexity.average}
                      </td>
                      <td className={`px-4 py-4 text-xs font-mono align-top ${t.inkMuted}`}>
                        {definition.complexity.worst}
                      </td>
                      <td className={`px-4 py-4 text-xs font-mono align-top ${t.inkMuted}`}>
                        {definition.complexity.space}
                      </td>
                      <td className="px-4 py-4 align-top">
                        <span
                          className={`inline-block px-2 py-1 rounded-lg border text-[10px] font-mono font-bold ${
                            stable ? t.chip : `${t.tile} ${t.inkFaint}`
                          }`}
                        >
                          {stable ? 'stable' : 'unstable'}
                        </span>
                      </td>
                      <td className="px-4 py-4 align-top text-right">
                        <CTAButton
                          tokens={t}
                          variant="ghost"
                          size="sm"
                          onClick={() => onLaunch({ mode: 'single', algo: id })}
                          aria-label={`Visualize ${definition.name} in the arena`}
                          icon={<ArrowUpRight size={12} className="stroke-[2.5]" />}
                          className="whitespace-nowrap"
                        >
                          Visualize
                        </CTAButton>
                      </td>
                    </RevealRow>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-8 grid gap-3 md:hidden">
            {ALGORITHM_ORDER.map((id) => {
              const { definition, method, stable } = ALGORITHMS[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onLaunch({ mode: 'single', algo: id })}
                  className={`rounded-2xl border p-5 text-left cursor-pointer active:scale-[0.99] ${t.panel}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className={`text-sm font-bold font-display-sans ${t.ink}`}>{definition.name}</div>
                      <div className={`text-[11px] mt-1 ${t.inkFaint}`}>{ROSTER_BLURBS[id]}</div>
                    </div>
                    <ArrowUpRight size={16} className={`shrink-0 stroke-[2.5] ${t.accent}`} />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    <span className={`px-2 py-1 rounded-lg border text-[10px] font-mono ${t.tile} ${t.inkMuted}`}>
                      {method}
                    </span>
                    <span className={`px-2 py-1 rounded-lg border text-[10px] font-mono ${t.tile} ${t.inkMuted}`}>
                      avg {definition.complexity.average}
                    </span>
                    <span className={`px-2 py-1 rounded-lg border text-[10px] font-mono ${t.tile} ${t.inkMuted}`}>
                      worst {definition.complexity.worst}
                    </span>
                    <span className={`px-2 py-1 rounded-lg border text-[10px] font-mono ${t.tile} ${t.inkMuted}`}>
                      space {definition.complexity.space}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold ${
                        stable ? t.chip : `${t.tile} ${t.inkFaint}`
                      }`}
                    >
                      {stable ? 'stable' : 'unstable'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ───────────────────────── HOW IT WORKS ───────────────────────── */}
        <section className={t.band}>
          <div className={`${shell} py-16 lg:py-24`}>
            <div className="max-w-2xl">
              <h2 className={sectionHeading}>Three moves, start to insight</h2>
            </div>

            <div className="mt-10 flex flex-col md:grid md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center gap-5">
              {[
                {
                  icon: ListFilter,
                  title: 'Shape the vector',
                  body: 'Slide the array size, shuffle a fresh set, paste your own values, drag individual bars, or load a preset — sorted, reversed, few unique, all equal, sawtooth, pyramid, double peak.',
                },
                {
                  icon: MousePointerClick,
                  title: 'Pick your fighters',
                  body: 'One algorithm for full instrumentation, or two for a synced race. Switching is instant — the trace is recomputed against the same starting vector, so the comparison stays fair.',
                },
                {
                  icon: Activity,
                  title: 'Drive the trace',
                  body: 'Play, pause, step frame by frame, scrub the timeline, or change speed from 0.5× to 5×. Unmute to hear the comparisons. Export the whole trace as JSON when you are done.',
                },
              ].map(({ icon: Icon, title, body }, i, steps) => (
                <Fragment key={title}>
                  <div className={`rounded-2xl border p-7 ${t.panel}`}>
                    <span className={`inline-flex p-2.5 rounded-xl border ${t.chip}`}>
                      <Icon size={18} className="stroke-[2.2]" />
                    </span>
                    <h3 className={`mt-5 text-base font-bold font-display-sans tracking-tight ${t.ink}`}>{title}</h3>
                    <p className={`mt-2 text-xs leading-relaxed ${t.inkMuted}`}>{body}</p>
                  </div>
                  {i < steps.length - 1 && (
                    <div className="hidden md:flex items-center justify-center" aria-hidden="true">
                      <ArrowRight size={18} className={`stroke-[2] ${t.inkFaint}`} />
                    </div>
                  )}
                </Fragment>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────────────────── KEYBOARD + SHARE ───────────────────────── */}
        <section className={`${shell} py-16 lg:py-24`}>
          <div className="grid lg:grid-cols-2 gap-5">
            <div className={`rounded-2xl border p-7 ${t.panel}`}>
              <div className="flex items-center gap-3">
                <span className={`inline-flex p-2.5 rounded-xl border ${t.chip}`}>
                  <Keyboard size={18} className="stroke-[2.2]" />
                </span>
                <h3 className={`text-base font-bold font-display-sans tracking-tight ${t.ink}`}>
                  Built for the keyboard
                </h3>
              </div>
              <p className={`mt-4 text-xs leading-relaxed ${t.inkMuted}`}>
                Presenting to a room? Never touch the mouse. Press{' '}
                <kbd className={`px-1.5 py-0.5 rounded-lg border font-mono text-[10px] ${t.tile}`}>?</kbd> inside the
                arena for the full list.
              </p>
              <div className="mt-5 grid sm:grid-cols-2 gap-2.5">
                {[
                  { keys: ['Space'], label: 'Play / pause' },
                  { keys: ['←', '→'], label: 'Step one frame' },
                  { keys: ['R'], label: 'Reset to frame 1' },
                  { keys: ['?'], label: 'Shortcut reference' },
                ].map(({ keys, label }) => (
                  <div
                    key={label}
                    className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border ${t.tile}`}
                  >
                    <span className={`text-[11px] font-mono ${t.inkMuted}`}>{label}</span>
                    <span className="flex items-center gap-1">
                      {keys.map((k) => (
                        <kbd key={k} className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold ${t.chip}`}>
                          {k}
                        </kbd>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className={`rounded-2xl border p-7 flex flex-col ${t.panel}`}>
              <div className="flex items-center gap-3">
                <span className={`inline-flex p-2.5 rounded-xl border ${t.chip}`}>
                  <Share2 size={18} className="stroke-[2.2]" />
                </span>
                <h3 className={`text-base font-bold font-display-sans tracking-tight ${t.ink}`}>
                  Every state is a link
                </h3>
              </div>
              <p className={`mt-4 text-xs leading-relaxed ${t.inkMuted}`}>
                The address bar is the source of truth. Algorithm, mode, vector, speed and theme all
                serialise, so a link reproduces exactly what you were looking at.
              </p>

              <pre
                className={`mt-5 rounded-xl border p-4 text-[10px] sm:text-[11px] font-mono leading-relaxed overflow-x-auto ${t.tile} ${t.inkMuted}`}
              >
{`?app=1&mode=race
&algoA=heapsort&algoB=quicksort
&vector=42,17,93,8,61,35,77
&speed=2&theme=midnight`}
              </pre>

              <div className={`mt-5 flex items-center gap-2 text-[11px] font-mono ${t.inkFaint}`}>
                <Download size={13} className="stroke-[2.5]" />
                Need the raw data? Export the full snapshot trace as JSON.
              </div>
            </div>
          </div>
        </section>

        {/* ───────────────────────── FAQ ───────────────────────── */}
        <section id="faq" className={`${t.band} scroll-mt-16`}>
          <div className={`${shell} py-16 lg:py-24`}>
            <div className="grid lg:grid-cols-[minmax(0,22rem)_1fr] gap-10 lg:gap-16">
              <div>
                <h2 className={sectionHeading}>Before you click launch</h2>
                <p className={`mt-4 text-sm leading-relaxed ${t.inkMuted}`}>
                  Everything here runs on your machine. Nothing to sign up for, nothing to uninstall.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {FAQ.map(({ q, a }, i) => {
                  const isOpen = openFaq === i;
                  return (
                    <div key={q} className={`rounded-2xl border overflow-hidden ${t.panel}`}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : i)}
                        aria-expanded={isOpen}
                        className={`w-full flex items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer ${t.ink}`}
                      >
                        <span className="text-sm font-bold font-display-sans tracking-tight">{q}</span>
                        <ChevronDown
                          size={16}
                          className={`shrink-0 stroke-[2.5] transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          } ${t.accent}`}
                        />
                      </button>
                      {isOpen && <p className={`px-6 pb-6 -mt-1 text-xs leading-relaxed ${t.inkMuted}`}>{a}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ───────────────────────── FINAL CTA ───────────────────────── */}
        <section className={`${shell} py-16 lg:py-24`}>
          <div className={`relative rounded-3xl border overflow-hidden px-6 py-14 sm:px-12 sm:py-20 text-center ${t.panel}`}>
            <div className={`absolute inset-0 pointer-events-none ${t.grid}`} aria-hidden="true" />
            <div className="relative">
              <h2
                className={`text-3xl sm:text-5xl font-extrabold font-display-sans tracking-tight leading-[1.08] ${t.ink}`}
              >
                The array is waiting.
                <br />
                <span className={`bg-gradient-to-r ${t.wordmark} bg-clip-text text-transparent`}>
                  Go break something.
                </span>
              </h2>
              <p className={`mt-5 text-sm sm:text-base max-w-lg mx-auto leading-relaxed ${t.inkMuted}`}>
                Feed QuickSort an already-sorted array and watch it degrade to O(n²). One button loads that
                exact vector. The lesson takes thirty seconds here and a whole lecture anywhere else.
              </p>
              <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center">
                <CTAButton
                  tokens={t}
                  size="lg"
                  onClick={() => onLaunch({ mode: 'single', algo: 'quicksort' })}
                  icon={<ArrowRight size={16} className="stroke-[2.5]" />}
                >
                  Launch the Arena
                </CTAButton>
                <CTAButton
                  tokens={t}
                  variant="ghost"
                  size="lg"
                  onClick={() => onLaunch({ mode: 'race', algoA: 'heapsort', algoB: 'quicksort' })}
                  icon={<Swords size={16} className="stroke-[2.5]" />}
                  iconPosition="left"
                >
                  Heap vs Quick
                </CTAButton>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ───────────────────────── FOOTER ───────────────────────── */}
      <footer className={`relative z-10 border-t ${t.hairline} pb-20 sm:pb-0`}>
        <div className={`${shell} py-10 flex flex-col sm:flex-row items-center justify-between gap-5`}>
          <div className="flex items-center gap-2.5">
            <span className={`p-1.5 rounded-lg border ${t.chip}`}>
              <Layers size={14} className="stroke-[2.5]" />
            </span>
            <span className={`text-xs font-mono ${t.inkFaint}`}>
              SortClash — visualize sorting algorithms in real time.
            </span>
          </div>

          <div className={`flex items-center gap-5 text-[11px] font-mono ${t.inkFaint}`}>
            {NAV_SECTIONS.map(({ id, label }) => (
              <a key={id} href={`#${id}`} className="hover:opacity-70 no-underline">
                {label}
              </a>
            ))}
            <button type="button" onClick={() => onLaunch()} className="hover:opacity-70 cursor-pointer">
              Arena
            </button>
          </div>
        </div>
      </footer>

      {/* Persistent CTA on phones, where the nav button is hidden */}
      <div className={`sm:hidden fixed bottom-0 inset-x-0 z-40 px-4 py-3 border-t ${t.nav}`}>
        <CTAButton
          tokens={t}
          size="lg"
          fullWidth
          onClick={() => onLaunch()}
          icon={<ArrowRight size={16} className="stroke-[2.5]" />}
        >
          Launch the Arena
        </CTAButton>
      </div>
    </div>
  );
}
