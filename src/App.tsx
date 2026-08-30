/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect, useState } from 'react';
import LandingPage, { LaunchOptions } from './components/landing/LandingPage';
import { LANDING_THEMES, ThemeKey } from './components/landing/landingTheme';

/**
 * The arena pulls in every panel, all seven generators and the animation
 * runtime. Keeping it in its own chunk means a first-time visitor pays for the
 * landing page only, and downloads the arena when they actually launch it.
 */
const Arena = lazy(() => import('./Arena'));

const THEME_VALUES: ThemeKey[] = ['midnight', 'washi', 'nordic', 'cyberpunk'];

function isThemeKey(value: string | null): value is ThemeKey {
  return !!value && (THEME_VALUES as string[]).includes(value);
}

function readSearchParams(): URLSearchParams {
  if (typeof window === 'undefined') return new URLSearchParams();
  return new URLSearchParams(window.location.search);
}

/** Themed placeholder shown while the arena chunk is in flight. */
function ArenaFallback({ theme }: { theme: ThemeKey }) {
  const t = LANDING_THEMES[theme];
  return (
    <div className={`min-h-screen w-full flex flex-col items-center justify-center gap-4 font-sans ${t.page}`}>
      <div className={`h-8 w-8 rounded-full border-b-2 animate-spin ${t.accent}`} style={{ borderBottomColor: 'currentColor' }} />
      <p className={`text-xs font-mono ${t.inkMuted}`}>Loading the arena…</p>
    </div>
  );
}

/* ─────────────────────────── Landing ⇄ Arena router ─────────────────────────
 * The app has no router dependency; a single `app=1` query flag decides which
 * surface renders. Every other param is shared, so a landing-page CTA can deep
 * link into a fully configured arena.
 * ---------------------------------------------------------------------------*/

export default function App() {
  const [inArena, setInArena] = useState<boolean>(() => readSearchParams().get('app') === '1');
  const [landingTheme, setLandingTheme] = useState<ThemeKey>(() => {
    const fromUrl = readSearchParams().get('theme');
    return isThemeKey(fromUrl) ? fromUrl : 'midnight';
  });

  // Browser back / forward moves between the landing page and the arena.
  useEffect(() => {
    const handlePopState = () => {
      setInArena(readSearchParams().get('app') === '1');
      const fromUrl = readSearchParams().get('theme');
      if (isThemeKey(fromUrl)) setLandingTheme(fromUrl);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleThemeChange = (next: ThemeKey) => {
    setLandingTheme(next);
    const params = readSearchParams();
    params.set('theme', next);
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  };

  const handleLaunch = (options: LaunchOptions = {}) => {
    const params = readSearchParams();
    params.set('app', '1');
    params.set('theme', landingTheme);
    if (options.mode) params.set('mode', options.mode);
    if (options.algo) params.set('algo', options.algo);
    if (options.algoA) params.set('algoA', options.algoA);
    if (options.algoB) params.set('algoB', options.algoB);

    // The arena reads the query string once on mount, so it must be written first.
    window.history.pushState(null, '', `${window.location.pathname}?${params.toString()}`);
    window.scrollTo(0, 0);
    setInArena(true);
  };

  const handleExit = () => {
    const fromUrl = readSearchParams().get('theme');
    const nextTheme = isThemeKey(fromUrl) ? fromUrl : landingTheme;
    setLandingTheme(nextTheme);
    window.history.pushState(null, '', `${window.location.pathname}?theme=${nextTheme}`);
    window.scrollTo(0, 0);
    setInArena(false);
  };

  if (inArena) {
    return (
      <Suspense fallback={<ArenaFallback theme={landingTheme} />}>
        <Arena onExit={handleExit} />
      </Suspense>
    );
  }

  return (
    <LandingPage
      theme={landingTheme}
      setTheme={handleThemeChange}
      onLaunch={handleLaunch}
    />
  );
}
