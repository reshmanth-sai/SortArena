# 🌌 SortClash

**SortClash** is a state-of-the-art, interactive sorting algorithm visualizer designed to bring computational complexity to life. Built with a premium, responsive glassmorphic dashboard design, it lets students and developers visualize, compare, and hear sorting processes in real time.

---

## 🚀 Key Features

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
  * 🎲 **Random**: Shuffled fisher-yates vector.
  * 🔄 **Reversed**: Descending values (worst-case scenario).
  * 📈 **Nearly Sorted**: Mostly ordered values with slight perturbations.
  * 💎 **Few Unique**: Values clustered around a few repeating items.
  * 🪚 **Sawtooth Wave**: Pre-grouped ascending segments.
  * 📐 **Pyramid**: Symmetric rise and fall (bell curve).
  * 🏔️ **Double Peak**: Symmetrical double hills with duplicate values (ideal for testing stable sorting).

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
AuroraFlow-Visualizer/
├── src/
│   ├── algorithms/       # generator-based sorting implementations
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
│   ├── utils/
│   │   ├── audioEngine.ts  # Web Audio API Synth player
│   │   └── dataEngine.ts   # Custom vector generators & parsers
│   ├── App.tsx             # Core application coordinator & URL sync
│   ├── types.ts            # Type definitions and interfaces
│   └── main.tsx            # DOM mounting entrypoint
└── package.json
```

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

### 4. Build Production Bundle
```bash
npm run build
```