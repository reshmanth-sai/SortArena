/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Design tokens for the marketing surface.
 *
 * The arena (App.tsx) resolves its palette inline per component. The landing
 * page has far more surfaces, so it resolves one token object per theme and
 * threads it down. Every value here is a COMPLETE literal class string —
 * Tailwind v4 scans source text, so tokens must never be assembled from
 * fragments at runtime.
 */

export type ThemeKey = 'midnight' | 'washi' | 'nordic' | 'cyberpunk';

export interface LandingTokens {
  /** Human label used in the theme switcher tooltip / aria-label. */
  label: string;
  /** Swatch button fill. */
  swatch: string;
  /** Classes applied to <body> so the page-level scrollbar matches. */
  bodyClasses: string[];
  /** Root wrapper: background + base text colour. */
  page: string;
  /** Primary / secondary / tertiary text. */
  ink: string;
  inkMuted: string;
  inkFaint: string;
  /** Hairline dividers. */
  hairline: string;
  /** Glass panel: background + border + shadow. */
  panel: string;
  /** Quieter tile nested inside a panel. */
  tile: string;
  /** Accent text colour. */
  accent: string;
  /** Accent chip: background + border + text. */
  chip: string;
  /** Gradient used for the "Clash" wordmark and headline highlights. */
  wordmark: string;
  /** Solid primary call to action. */
  ctaPrimary: string;
  /** Outlined secondary call to action. */
  ctaGhost: string;
  /** Sticky nav backdrop. */
  nav: string;
  /** Dotted graph-paper texture behind the hero demo. */
  grid: string;
  /** Subtle contrast band used to break the page into rhythm sections. */
  band: string;
  /** Fill of the scroll-progress indicator. */
  progress: string;
  /** Ambient background orbs, reusing the arena's drift animations. */
  orbs: string[];
  /** Bar colours for the live hero demo (inline styles, so raw CSS values). */
  demo: {
    idle: string;
    idleBorder: string;
    compare: string;
    swap: string;
    pivot: string;
    sorted: string;
    trackLine: string;
  };
}

export const LANDING_THEMES: Record<ThemeKey, LandingTokens> = {
  midnight: {
    label: 'Midnight Obsidian',
    swatch: 'bg-[#030712] border-cyan-400/50',
    bodyClasses: ['dark-theme', 'bg-[#030712]'],
    page: 'bg-[#030712] text-slate-100',
    ink: 'text-slate-100',
    inkMuted: 'text-slate-400',
    inkFaint: 'text-slate-500',
    hairline: 'border-white/10',
    panel: 'border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl',
    tile: 'border-white/5 bg-white/[0.02]',
    accent: 'text-cyan-400',
    chip: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-300',
    wordmark: 'from-cyan-400 via-indigo-400 to-pink-400',
    ctaPrimary:
      'bg-gradient-to-r from-cyan-500 to-indigo-500 text-white border-cyan-400/40 shadow-[0_8px_30px_rgba(6,182,212,0.35)] hover:from-cyan-400 hover:to-indigo-400',
    ctaGhost: 'border-white/15 bg-white/[0.03] text-slate-100 hover:bg-white/[0.07]',
    nav: 'border-white/10 bg-[#030712]/80 backdrop-blur-xl',
    grid: 'bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:20px_20px]',
    band: 'bg-white/[0.015] border-y border-white/[0.06]',
    progress: 'bg-gradient-to-r from-cyan-400 to-indigo-400',
    orbs: [
      'absolute top-[-10%] left-[8%] w-[45vw] h-[45vw] rounded-full bg-cyan-950/30 blur-[130px] animate-float-1',
      'absolute top-[35%] right-[4%] w-[50vw] h-[50vw] rounded-full bg-purple-950/30 blur-[140px] animate-float-2',
      'absolute bottom-[2%] left-[30%] w-[38vw] h-[38vw] rounded-full bg-indigo-950/25 blur-[110px] animate-float-3',
    ],
    demo: {
      idle: 'rgba(6,182,212,0.12)',
      idleBorder: 'rgba(6,182,212,0.25)',
      compare: 'linear-gradient(to top, #0891b2, #34d399)',
      swap: 'linear-gradient(to top, #e11d48, #ec4899)',
      pivot: 'linear-gradient(to top, #d97706, #fbbf24)',
      sorted: 'linear-gradient(to top, #0e7490, #22d3ee)',
      trackLine: 'rgba(255,255,255,0.06)',
    },
  },

  washi: {
    label: 'Japanese Washi',
    swatch: 'bg-[#FAF8F5] border-[#B36A42]/50',
    bodyClasses: ['light-theme', 'bg-[#FAF8F5]'],
    page: 'bg-gradient-to-br from-[#FAF8F5] to-[#F7E7EA] text-[#5B4636]',
    ink: 'text-[#5B4636]',
    inkMuted: 'text-[#8A7261]',
    inkFaint: 'text-[#A2907E]',
    hairline: 'border-[#E8DDD5]',
    panel: 'border-[#E8DDD5] bg-[#FFFDF9] shadow-[0_4px_25px_rgba(80,60,40,0.06)] backdrop-blur-md',
    tile: 'border-[#E8DDD5] bg-[#FAF8F5]',
    accent: 'text-[#B36A42]',
    chip: 'bg-[#7A9277]/10 border-[#7A9277]/25 text-[#5A7157]',
    wordmark: 'from-[#B36A42] to-[#D78B95]',
    ctaPrimary:
      'bg-[#B36A42] text-[#FFFDF9] border-[#8D4A27] shadow-[0_8px_24px_rgba(179,106,66,0.28)] hover:bg-[#9E5A36]',
    ctaGhost: 'border-[#E8DDD5] bg-[#FFFDF9] text-[#5B4636] hover:bg-[#F5EFE8]',
    nav: 'border-[#E8DDD5] bg-[#FAF8F5]/85 backdrop-blur-xl',
    grid: 'bg-[radial-gradient(#8a726115_1px,transparent_1px)] [background-size:16px_16px]',
    band: 'bg-[#FFFDF9]/70 border-y border-[#E8DDD5]',
    progress: 'bg-gradient-to-r from-[#B36A42] to-[#D78B95]',
    orbs: [
      'absolute top-[-8%] left-[10%] w-[38vw] h-[38vw] rounded-full bg-[#7A9277]/10 blur-[120px] animate-drift',
      'absolute top-[40%] right-[6%] w-[46vw] h-[46vw] rounded-full bg-[#D78B95]/12 blur-[130px] animate-drift',
      'absolute bottom-[4%] left-[35%] w-[30vw] h-[30vw] rounded-full bg-[#B36A42]/8 blur-[100px] animate-drift',
    ],
    demo: {
      idle: 'rgba(168,162,158,0.28)',
      idleBorder: 'rgba(168,162,158,0.4)',
      compare: 'linear-gradient(to top, #5A7157, #7A9277)',
      swap: 'linear-gradient(to top, #B9707C, #D78B95)',
      pivot: 'linear-gradient(to top, #8D4A27, #B36A42)',
      sorted: 'linear-gradient(to top, #6D8569, #93A98F)',
      trackLine: 'rgba(138,114,97,0.12)',
    },
  },

  nordic: {
    label: 'Nordic Frost',
    swatch: 'bg-[#0b132b] border-sky-400/50',
    bodyClasses: ['dark-theme', 'bg-[#0b132b]'],
    page: 'bg-[#0b132b] text-slate-100',
    ink: 'text-slate-100',
    inkMuted: 'text-slate-400',
    inkFaint: 'text-slate-500',
    hairline: 'border-sky-500/15',
    panel: 'border-sky-500/15 bg-slate-950/40 backdrop-blur-xl shadow-2xl',
    tile: 'border-sky-500/10 bg-sky-500/[0.03]',
    accent: 'text-sky-400',
    chip: 'bg-sky-500/10 border-sky-500/25 text-sky-300',
    wordmark: 'from-sky-400 via-teal-300 to-indigo-400',
    ctaPrimary:
      'bg-gradient-to-r from-sky-500 to-teal-500 text-[#04101f] border-sky-300/40 shadow-[0_8px_30px_rgba(56,189,248,0.3)] hover:from-sky-400 hover:to-teal-400',
    ctaGhost: 'border-sky-500/25 bg-sky-500/[0.04] text-slate-100 hover:bg-sky-500/10',
    nav: 'border-sky-500/15 bg-[#0b132b]/85 backdrop-blur-xl',
    grid: 'bg-[radial-gradient(#7dd3fc10_1px,transparent_1px)] [background-size:20px_20px]',
    band: 'bg-sky-500/[0.02] border-y border-sky-500/10',
    progress: 'bg-gradient-to-r from-sky-400 to-teal-300',
    orbs: [
      'absolute top-[-10%] left-[10%] w-[45vw] h-[45vw] rounded-full bg-sky-950/30 blur-[130px] animate-float-1',
      'absolute top-[38%] right-[5%] w-[52vw] h-[52vw] rounded-full bg-teal-950/30 blur-[140px] animate-float-2',
      'absolute bottom-[3%] left-[32%] w-[35vw] h-[35vw] rounded-full bg-slate-900/40 blur-[110px] animate-float-3',
    ],
    demo: {
      idle: 'rgba(56,189,248,0.1)',
      idleBorder: 'rgba(56,189,248,0.22)',
      compare: 'linear-gradient(to top, #0284c7, #2dd4bf)',
      swap: 'linear-gradient(to top, #e2e8f0, #f8fafc)',
      pivot: 'linear-gradient(to top, #7c3aed, #a855f7)',
      sorted: 'linear-gradient(to top, #0369a1, #38bdf8)',
      trackLine: 'rgba(125,211,252,0.08)',
    },
  },

  cyberpunk: {
    label: 'Cyberpunk Neon',
    swatch: 'bg-[#0a051b] border-pink-500/50',
    bodyClasses: ['dark-theme', 'bg-[#0a051b]'],
    page: 'bg-[#0a051b] text-purple-100',
    ink: 'text-purple-50',
    inkMuted: 'text-purple-300',
    inkFaint: 'text-purple-400/70',
    hairline: 'border-pink-500/20',
    panel: 'border-pink-500/20 bg-[#0a051b]/60 backdrop-blur-xl shadow-2xl',
    tile: 'border-pink-500/10 bg-purple-500/[0.04]',
    accent: 'text-pink-400',
    chip: 'bg-pink-500/10 border-pink-500/25 text-pink-300',
    wordmark: 'from-yellow-300 via-pink-400 to-blue-400',
    ctaPrimary:
      'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-pink-400/50 shadow-[0_8px_30px_rgba(236,72,153,0.4)] hover:from-pink-400 hover:to-purple-500',
    ctaGhost: 'border-pink-500/25 bg-pink-500/[0.05] text-purple-100 hover:bg-pink-500/10',
    nav: 'border-pink-500/20 bg-[#0a051b]/85 backdrop-blur-xl',
    grid: 'bg-[radial-gradient(#f472b615_1px,transparent_1px)] [background-size:20px_20px]',
    band: 'bg-purple-500/[0.03] border-y border-pink-500/10',
    progress: 'bg-gradient-to-r from-pink-400 to-purple-400',
    orbs: [
      'absolute top-[-10%] left-[10%] w-[45vw] h-[45vw] rounded-full bg-pink-950/25 blur-[130px] animate-float-1',
      'absolute top-[38%] right-[5%] w-[52vw] h-[52vw] rounded-full bg-purple-950/25 blur-[140px] animate-float-2',
      'absolute bottom-[3%] left-[32%] w-[35vw] h-[35vw] rounded-full bg-fuchsia-950/20 blur-[110px] animate-float-3',
    ],
    demo: {
      idle: 'rgba(168,85,247,0.12)',
      idleBorder: 'rgba(168,85,247,0.25)',
      compare: 'linear-gradient(to top, #7c3aed, #3b82f6)',
      swap: 'linear-gradient(to top, #db2777, #f472b6)',
      pivot: 'linear-gradient(to top, #eab308, #fde047)',
      sorted: 'linear-gradient(to top, #a21caf, #e879f9)',
      trackLine: 'rgba(244,114,182,0.1)',
    },
  },
};

export const THEME_KEYS: ThemeKey[] = ['midnight', 'washi', 'nordic', 'cyberpunk'];
