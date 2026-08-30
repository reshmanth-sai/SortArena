# SortClash — recommendations

Four passes so far. Everything in **Done** is implemented, verified and building;
everything below it is still open, ordered by value-per-hour.

---

## Done

### 1. Duplicates are preserved ✅
`parseCustomInput` ended with `Array.from(new Set(parsed))`, so `5, 5, 3` became
`[5, 3]` — and the "Few Unique" preset (three repeating values) silently collapsed
to a **three-element array**. The `Set` is gone. Duplicates now flow through the
whole pipeline, which is what made the stability view possible.

### 2. Element identity is tracked by the algorithms ✅
Identity used to be reconstructed after the fact by matching values between
frames. That works for pure-swap sorts and fails for everything else: mid-merge,
mid-shift and mid-writeback the array legitimately holds a stale copy, so the
matcher minted fresh keys and bars remounted instead of moving.

Each generator now mutates an `ids` array in lockstep with its own writes, and
[`runGenerator`](src/utils/sortTrace.ts) samples it at every yield. Transient
repeats collapse to a positional ghost key so React never sees a duplicate. Merge,
Insertion, Counting and Radix animate properly for the first time, and the
stability verdict is computed rather than assumed.

### 3. Counters are prefix sums ✅
`getStats` re-walked the whole snapshot list on every frame — O(frames²) per
playback. `buildRunningStats` computes both series once per trace; reads are O(1).

### 4. Worst-case button ✅
One click loads the arrangement that makes the selected algorithm work hardest,
with a sentence explaining why. For the input-insensitive sorts it says so
outright, which is its own lesson.

### 5. Playback is frame-driven ✅
`setInterval(…, 500 / speed)` asked for a 100 ms tick at 5× and never got it.
Playback now runs on `requestAnimationFrame` with a time accumulator: accurate
pacing, and no work at all while the tab is hidden.

### 6. Test harness ✅
`npm test` drains all eight generators across seven inputs — 544 assertions
covering sortedness, multiset preservation, pseudocode line bounds, per-frame key
uniqueness, end-to-end element identity, and stability claims. It found three real
bugs on first run.

### 7. Heap Sort, with a heap view ✅
An eighth algorithm, plus a panel that draws the array as the binary tree its
index arithmetic implies, with the sorted tail falling away as the heap shrinks.

### 8. Wrong copy fixed ✅
The memory-complexity card showed Bubble Sort's blurb for every algorithm except
QuickSort and Merge Sort. QuickSort and Selection Sort both announced that the
array was "stably sorted" — neither is stable.

### 9. Clipped control fixed ✅
The algorithm selector was a horizontal scroller with the scrollbar suppressed, so
on a 1440px screen two algorithms were simply invisible. Now a grid.

### 10. Social image and static shell ✅
`public/og.jpg` (1200×630) is generated from `public/og.svg`; `index.html` carries
the full Open Graph and Twitter card block and a static content shell for crawlers
that do not run JavaScript. React removes the shell on mount.

### 11. Dead dependencies removed ✅
`@google/genai`, `express`, `dotenv` and `@types/express` were installed and
imported by nothing.

### 12. Malformed algorithm URL params no longer crash the app ✅
`getURLParams` (`Arena.tsx`) cast `algo`/`algoA`/`algoB` straight from the query
string to `AlgorithmType` with no runtime check. `/?app=1&algo=foo` threw
`TypeError: Cannot read properties of undefined (reading 'definition')` and
white-screened — confirmed live, with no way to recover short of hand-editing the
URL. Both params are now validated against the real algorithm roster and fall
back to QuickSort, and a top-level `ErrorBoundary` (`src/components/ErrorBoundary.tsx`)
now wraps the whole app as a backstop with a one-click reset.

### 13. An oversized vector can no longer freeze the tab on load ✅
`parseCustomInput` enforced a minimum length but no maximum, and the `vector` URL
param fed `initialArray` — and from there `computeTrace` — synchronously on the
first render, before the `maxArraySize`-clamping effect ever got a chance to run.
A `?vector=` with a few thousand values against Bubble/Insertion/Selection would
have hung the tab on load; the same path was reachable by pasting a long vector
into the custom-input field. Both are now capped to `MAX_VECTOR_LENGTH` (300)
at parse time, in `dataEngine.ts`.

### 14. A non-numeric `speed` param no longer silently breaks playback ✅
A garbage `speed` value parsed to `NaN`; `frameDuration = 500 / speedMultiplier`
became `NaN`, so the rAF accumulator's `>=` check never tripped — Play did
nothing, with no error and no visible reason why. `getURLParams` now falls back
to the default speed unless the parsed value is finite and positive.

### 15. Cleanup: dead imports and dead dependencies ✅
Unused imports the compiler doesn't catch (`noUnusedLocals` isn't set) are gone:
`useEffect` in `VisualizerCanvas.tsx`, `useMemo`/`Zap`/`Box` in
`TelemetryPanel.tsx`, `Play` in `BenchmarkPanel.tsx`, `Sparkles`/`ListFilter` in
`ControlsPanel.tsx`. `package.json` no longer lists `vite` in both `dependencies`
and `devDependencies`, and `autoprefixer`/`esbuild` — unreferenced anywhere,
same class of dead weight as item 11 — are gone too.

### 26. Landing page: eyebrows removed, hero simplified, one radius scale ✅
Fourth pass, a design polish informed by an independent design-taste-frontend
audit. Every small-caps kicker label above a section heading is gone ("What
makes it different", "Two ways to run it", "The roster", "How it works",
"Questions") — the headings carry their own weight now. The hero drops from
five text elements to three: the "8 algorithms · 2 modes · 0 setup" chip and
the "No account · No install · 100% in-browser" strip are both gone (the same
claim already opens the FAQ, so nothing was actually lost). The Modes section's
"Solo mode"/"Race mode" kickers are now the real card headings instead of a
label sitting above a different bolded sentence. "How it works" drops its
faded `01/02/03` numerals in favor of a connecting arrow between the three
steps on desktop. One radius scale is now locked and applied everywhere it was
touched — cards `rounded-2xl` (the final-CTA panel's `rounded-3xl` is the one
documented exception), buttons/pills `rounded-xl`, small inline badges/tags/kbd
`rounded-lg`, true circles `rounded-full` — which also meant sweeping every
remaining `rounded-md` and bare `rounded` badge in `VisualizerCanvas.tsx`,
`CodePanel.tsx`, `StabilityPanel.tsx` and `ShortcutsOverlay.tsx` to match.

### 27. One `CTAButton`, scroll-reveal motion, real feature visuals ✅
The eight hand-rolled button call sites in `LandingPage.tsx` (nav, hero ×2,
mode cards ×2, roster, final CTA ×2, mobile sticky) now go through
[`CTAButton.tsx`](src/components/landing/CTAButton.tsx) — one primitive with
`primary`/`ghost` variants and three sizes, reading the same `landingTheme.ts`
tokens the page already had. The feature grid and the algorithm-roster table
rows now reveal on scroll via [`Reveal.tsx`](src/components/landing/Reveal.tsx)
— a plain IntersectionObserver + CSS transition, not Motion: Motion is
otherwise only ever pulled in by the lazily-loaded arena chunk, and importing
it into the landing page (the app's eager bundle) for two scroll reveals
measurably added ~40kb gzip to the critical path before this was caught and
reverted mid-pass. `index.css`'s existing `prefers-reduced-motion` block
already neutralizes the transition, so there was nothing extra to wire up.
The two "wide" feature cards ("Frame-accurate traces", "Stability, made
visible") each got a small, literal visual of the feature they describe (a
tiny snapshot-shaped code excerpt; a tiny a/b/a tag row) instead of repeating
the icon-title-body template at double width.

**Scoped out, not done:** `BentoCard.tsx` (the arena's card primitive) and the
new `CTAButton` were deliberately not extended to the arena side
(`Arena.tsx`'s top-bar buttons, `ControlsPanel.tsx`'s tabs). `BentoCard` only
resolves a binary light/dark palette; the landing page drives four full theme
palettes (including Nordic and Cyberpunk, which `BentoCard` has no tokens
for at all). Unifying them for real means teaching `BentoCard` the full
`LandingTokens` shape — a real refactor, not a polish-pass line item — so for
now their radius/padding/shadow language is aligned by convention rather than
by shared code. Worth doing once the arena needs a fifth theme or the drift
between the two card implementations actually causes a bug.

---

## Open — worth doing next

### 16. Announce the trace to screen readers, mid-playback
The `aria-live` region is literally emptied while `isPlaying` is true
(`Arena.tsx:851-855`), so a screen reader gets nothing at all during playback —
not a flood, silence. A throttled announcer (say, one utterance per second,
describing the most recent settled operation) would make continuous playback
followable without sight.

### 17. Do not rely on colour alone
Compare / swap / pivot each carry a text annotation above the bar already, which
covers most of it. The remaining gap is the bar fills themselves and the legend:
add a second channel — a stripe, a dot pattern, a caret — so the states survive
deuteranopia and a bad projector.

### 18. `ControlsPanel.tsx` form controls have no accessible names
The array-size slider, custom-vector textbox, playback scrubber, race-mode
algorithm selects, waveform/scale selects, and speed slider each pair a real
input with a visually adjacent `<span>` that isn't programmatically associated —
a screen reader hears "slider" or "combobox" with no label. Distinct from items
16/17's gaps; needs `aria-label` or a proper `<label htmlFor>` per control.

### 19. Bar drag-to-reorder has no keyboard equivalent
`VisualizerCanvas.tsx` makes bars draggable but gives them no `tabIndex`,
`onKeyDown`, or `role` — reordering elements is mouse/touch-only right now.

### 20. The same algorithm logic now exists in three places that can drift apart
The tested generators in `src/algorithms/*.ts`, a hand-rolled timing-only
reimplementation of all 8 sorts in `BenchmarkPanel.tsx` (not covered by
`scripts/verify-algorithms.ts`), and a second reimplementation of the
compare/swap counting logic in `OperationsGraph.tsx` that duplicates
`buildRunningStats` (`sortTrace.ts`) — the exact thing item 3 centralized. Worth
either deleting the duplicates in favor of timing/reading the real generators, or
adding coverage for them.

### 21. Absolute OG URLs
`og:image` is relative, which Facebook, LinkedIn and Slack resolve fine but
Twitter does not. Once there is a real domain, swap in the absolute form and add
`<link rel="canonical">`. The comment in `index.html` marks the spot.

### 22. Prerender the landing page properly
The static shell covers no-JS crawlers with a hand-written summary, which will
drift from the app over time. `vite-ssg` or a small `renderToStaticMarkup` step
against the single landing route would keep it honest, at the cost of a build
step.

### 23. Split `src/Arena.tsx`
Still ~1200 lines, and now the only oversized file. Trace computation moved out
already; extracting the URL sync and the playback controller into
`src/hooks/` would roughly halve what remains.

### 24. Compact vector encoding
Sixty elements makes for a long share link. Base36 plus delta-encoding would keep
URLs tidy without changing the format's readability much.

### 25. Minor perf and SEO polish
No component is wrapped in `React.memo`, so `VisualizerCanvas`/`TelemetryPanel`/
`BenchmarkPanel` all re-render on unrelated parent state changes — harmless at
the current array-size cap, worth revisiting if that cap ever moves.
`index.html` has no JSON-LD structured data, a low-effort SEO addition that pairs
with the per-algorithm-pages idea below. `ControlsPanel.tsx`, `BenchmarkPanel.tsx`,
`HeapTreePanel.tsx`, `StabilityPanel.tsx`, and `OperationsGraph.tsx` have zero
responsive-breakpoint classes, unlike the rest of the app — nothing actually
breaks at 375px today, but it's an inconsistency worth closing.

---

## Where this could go

- **More than two race tracks.** The layout is already a grid; three or four
  columns is a CSS change plus a state-shape change, and "all eight at once" is a
  screenshot people share.
- **Timeline bookmarks.** Mark frame 214 as "pivot lands", share the link, jump
  straight there mid-lecture.
- **Logical stepping.** Some yields are narration rather than operations. A "step
  by operation" toggle would make `→` mean one comparison rather than one frame.
- **Shell Sort and Tim Sort.** Shell Sort makes gap sequences visible; Tim Sort
  would show why real runtimes fall back to Insertion Sort on small runs.
- **Per-algorithm pages.** `/quicksort`, `/heap-sort` — the roster table is real
  SEO surface, and each page is a deep link into the arena wrapped in prose.
- **Shareable benchmark results.** `BenchmarkPanel` already computes exact timing
  across three scales; let a run be linked or exported the way trace state already
  is, instead of living and dying in one tab.
- **A narrated mode.** Web Speech API reading the existing per-frame description
  text aloud — reuses copy that's already written, complements the audio synth,
  and doubles as a real fix for item 16's silent-during-playback gap.
- **A colorblind-safe palette toggle.** Pairs directly with item 17 — a second
  visual channel that's opt-in rather than always-on.
- **"Predict the outcome" mode.** Guess the compare/swap count before running,
  reveal after — a classroom-ready gamification of what `BenchmarkPanel` already
  measures.
- **GIF/video export of a run.** Sits next to the existing "Export Snapshots JSON"
  as a shareable, watchable format instead of raw data.
- **A pseudocode language toggle.** Python/C++/Java alongside the current
  pseudocode, for classrooms that teach in a specific language.
