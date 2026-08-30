# 🌌 SortClash

**SortClash** is a state-of-the-art, interactive sorting algorithm visualizer designed to bring computational complexity to life. Built with a premium, responsive glassmorphic dashboard design, it lets students and developers visualize, compare, and hear sorting processes in real time.

---

## 🚀 Key Features

### 0. Stability, Made Observable
Repeated values are tagged `a`, `b`, `c` in input order and tracked by identity
through the entire trace. If the tags still read alphabetically at the end, the
sort preserved the relative order of equal keys — and if they do not, you just
watched why stability matters. Element identity comes from the generators
themselves, so it survives merging, shifting and bucket writeback.

### 1. Dynamic Visualizations Arena
* **Classic Solo Mode**: Focus on a single sorting algorithm, tracking pointer movements, state descriptions, and dynamic memory allocations step-by-step.
* **Side-by-Side Race Mode**: Synced computational race tracks to compare execution timelines, swap frequencies, and space/time efficiencies of any two algorithms side-by-side.

### 2. Context-Specific State Pointers
Unlike standard visualizers that only show bars, SortClash updates live auxiliary state panels:
* **Radix Buckets**: Stacked numbers flow progressively into Radix digit columns ($0-9$). Highlights active digit places (ones, tens, hundreds) on values while dimming others.
* **Frequency Maps**: A responsive frequency tracking grid for Counting Sort, automatically glowing when items are counted or placed.
* **Loop State Telemetry**: Live telemetry pill cards tracking outer passes ($i$), inner loops ($j$), minimum values ($minIdx$), or insertion values ($key$) with smooth progress indicators.

### 3. Audio Synth Audibilization
* Listen to the sound of sorting with a built-in synthesizer.
* Customize the audio footprint using **Sine, Triangle, Sawtooth, or Square** waveforms, adjusted by pitch scales (continuous or stepped) and execution speed.

### 4. Persistent URL Sharing Sync
* Automatically serializes the visualizer's state (algorithms, array vector, speed, theme, mode) in the address bar.
* Share specific sorting edge cases or race sync points instantly using the **Share State** copy button.

### 5. Extended Preset Vectors Library
* Benchmark algorithms against custom comma-separated vectors or standard presets:
  * 🎲 **Random**: Shuffled Fisher-Yates vector of distinct values.
  * ⬆️ **Sorted**: Already ascending — the best case for Insertion and Bubble, the worst for QuickSort.
  * 🔄 **Reversed**: Descending values, maximum inversions.
  * 📈 **Nearly Sorted**: Mostly ordered with a single transposition.
  * 💎 **Few Unique**: Three repeating values — the clearest stability demo.
  * ⚖️ **All Equal**: Every key identical, the degenerate partitioning case.
  * 🪚 **Sawtooth**: Pre-grouped ascending segments.
  * 📐 **Pyramid**: Symmetric rise and fall (bell curve).
  * 🏔️ **Double Peak**: Symmetrical double hills, every value repeated.

Plus a **worst case** button that loads the exact arrangement the selected
algorithm handles least well, with a sentence explaining why it hurts.

---

## 🎨 Creative Themes
Switch between four custom dark/light aesthetic modes designed for maximum visual engagement:
* 🌌 **Midnight**: A deep space dark mode with neon cyan highlights and glowing indicators.
* 🍵 **Washi**: A warm, organic light theme inspired by traditional Japanese tea paper, using matcha green, sakura pink, and terracotta accents.
* ❄️ **Nordic**: A clean, arctic blue-grey dark theme featuring cold cyan and clean titanium details.
* ⚡ **Cyberpunk**: A high-contrast neon-purple dark theme with glowing yellow, magenta, and blue components.

---

## 📂 Codebase Tour
```bash
SortClash/
├── src/
│   ├── algorithms/       # generator-based sorting implementations
│   │   ├── index.ts      # registry: definitions, generators, metadata
│   │   ├── heapsort.ts
│   │   ├── bubblesort.ts
│   │   ├── countingsort.ts
│   │   ├── insertionsort.ts
│   │   ├── mergesort.ts
│   │   ├── quicksort.ts
│   │   ├── radixsort.ts
│   │   └── selectionsort.ts
│   ├── components/       # modular React layout components
│   │   ├── AuxiliaryStatePanel.tsx # Counts, Radix columns, and loop telemetries
│   │   ├── VisualizerCanvas.tsx     # Vector arena rendering bars and labels
│   │   ├── ControlsPanel.tsx        # Preset, size, speed, and audio controllers
│   │   ├── BentoCard.tsx            # Styled glassmorphic container cards
│   │   └── RecursionTree.tsx        # Binary tree for divide-and-conquer splits
│   │   ├── HeapTreePanel.tsx        # Array drawn as the binary heap it is
│   │   ├── StabilityPanel.tsx       # Tagged duplicates + stability verdict
│   │   ├── ShortcutsOverlay.tsx     # Keyboard reference, opened with `?`
│   │   └── landing/                 # Marketing surface
│   │       ├── LandingPage.tsx      # Hero, features, algorithm table, FAQ
│   │       ├── LandingHeroDemo.tsx  # Self-running trace in the hero
│   │       └── landingTheme.ts      # Per-theme design tokens
│   ├── utils/
│   │   ├── audioEngine.ts  # Web Audio API Synth player
│   │   ├── dataEngine.ts   # Vector generators, presets, worst cases
│   │   ├── sortTrace.ts    # Trace runner, counters, stability detection
│   │   └── useReducedMotion.ts # prefers-reduced-motion hook
│   ├── App.tsx             # Landing ⇄ arena router (lazy-loads the arena)
│   ├── Arena.tsx           # Core application coordinator & URL sync
│   ├── types.ts            # Type definitions and interfaces
│   └── main.tsx            # DOM mounting entrypoint
└── package.json
```

---

## 🚪 Routing

There is no router dependency. A single `app=1` query flag decides which surface renders:

| URL | Renders |
| --- | --- |
| `/` | Landing page |
| `/?theme=washi` | Landing page, Washi theme |
| `/?app=1&algo=radixsort` | Arena, Radix Sort in solo mode |
| `/?app=1&mode=race&algoA=quicksort&algoB=bubblesort` | Arena, race mode |

Landing-page CTAs write the query string, then mount the arena — which reads the params
once on mount. The arena lives in its own lazily-loaded chunk, so a first-time visitor
downloads the landing page only (~79 kB gzip) and pays for the arena (~71 kB gzip) when
they launch it. Browser back and forward move between the two surfaces.

---

## ⌨️ Keyboard

| Key | Action |
| --- | --- |
| `Space` | Play / pause |
| `←` `→` | Step one frame |
| `R` | Reset to frame 1 |
| `?` | Open the shortcut reference |

Shortcuts are suppressed while a text field is focused.

---

## 🛠️ Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Spin Up Dev Server
```bash
npm run dev
```
Open `http://localhost:3000` in your web browser.

### 3. Check Types
```bash
npm run lint
```

### 4. Run the Algorithm Tests
```bash
npm test
```
Drains all eight generators across seven inputs and asserts sortedness, multiset
preservation, pseudocode line bounds, element-identity survival and stability
claims — 544 checks, no test framework required.

### 5. Build Production Bundle
```bash
npm run build
```

### Regenerating the social image
`public/og.jpg` is rendered from `public/og.svg`. After editing the SVG:
```bash
qlmanage -t -s 1200 -o /tmp/og public/og.svg && sips --cropToHeightWidth 630 1200 /tmp/og/og.svg.png --out /tmp/og/crop.png && sips -s format jpeg -s formatOptions 90 /tmp/og/crop.png --out public/og.jpg
```