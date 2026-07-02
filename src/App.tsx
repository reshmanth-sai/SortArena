/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { Snapshot, AlgorithmType } from './types';
import { QuickSortDefinition, quickSortGenerator } from './algorithms/quicksort';
import { MergeSortDefinition, mergeSortGenerator } from './algorithms/mergesort';
import { BubbleSortDefinition, bubbleSortGenerator } from './algorithms/bubblesort';
import { InsertionSortDefinition, insertionSortGenerator } from './algorithms/insertionsort';
import { SelectionSortDefinition, selectionSortGenerator } from './algorithms/selectionsort';
import { CountingSortDefinition, countingSortGenerator } from './algorithms/countingsort';
import { RadixSortDefinition, radixSortGenerator } from './algorithms/radixsort';
import { generateUniqueArray, parseCustomInput } from './utils/dataEngine';
import BentoCard from './components/BentoCard';
import VisualizerCanvas from './components/VisualizerCanvas';
import ControlsPanel from './components/ControlsPanel';
import CodePanel from './components/CodePanel';
import TelemetryPanel from './components/TelemetryPanel';
import BenchmarkPanel from './components/BenchmarkPanel';
import CallStackPanel from './components/CallStackPanel';
import RecursionTree from './components/RecursionTree';
import AuxiliaryStatePanel from './components/AuxiliaryStatePanel';
import OperationsGraph from './components/OperationsGraph';
import { audioEngine } from './utils/audioEngine';
import {
  Code,
  Layers,
  Award,
  Sparkles,
  Sun,
  Moon,
  Shuffle,
  Monitor,
  Link2
} from 'lucide-react';

// Load state from URL parameters on initialization
const getURLParams = () => {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  return {
    algo: params.get('algo') as AlgorithmType | null,
    algoA: params.get('algoA') as AlgorithmType | null,
    algoB: params.get('algoB') as AlgorithmType | null,
    theme: params.get('theme') as 'midnight' | 'washi' | 'nordic' | 'cyberpunk' | null,
    speed: params.get('speed') ? parseFloat(params.get('speed')!) : null,
    size: params.get('size') ? parseInt(params.get('size')!, 10) : null,
    vector: params.get('vector') || null,
    mode: params.get('mode') as 'single' | 'race' | null,
  };
};

export default function App() {
  const leftColumnRef = useRef<HTMLDivElement>(null);
  const [maxArraySize, setMaxArraySize] = useState<number>(30);
  const [hasInitializedSize, setHasInitializedSize] = useState<boolean>(false);

  const urlParams = useMemo(() => getURLParams(), []);
  
  const parsedVector = useMemo(() => {
    if (urlParams.vector) {
      const parsed = urlParams.vector.split(',').map(n => parseInt(n.trim(), 10)).filter(n => !isNaN(n));
      if (parsed.length >= 3) return parsed;
    }
    return null;
  }, [urlParams.vector]);

  // Custom Data Engine: State and helper functions
  const [arraySize, setArraySize] = useState<number>(parsedVector ? parsedVector.length : (urlParams.size ?? 15));
  const [customDataString, setCustomDataString] = useState<string>(urlParams.vector ?? '');
  const [appMode, setAppMode] = useState<'single' | 'race'>(urlParams.mode ?? 'single');
  const [algoA, setAlgoA] = useState<AlgorithmType>(urlParams.algoA ?? 'quicksort');
  const [algoB, setAlgoB] = useState<AlgorithmType>(urlParams.algoB ?? 'bubblesort');

  // Audio Engine State: starts muted by default
  const [isMuted, setIsMuted] = useState<boolean>(true);

  // Master array containing current initial data
  const [initialArray, setInitialArray] = useState<number[]>(parsedVector ?? []);

  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleToggleMute = () => {
    // Lazily boot or restore the web audio context API session
    audioEngine.init();
    setIsMuted((prev) => !prev);
  };

  const handleArraySizeChange = (newSize: number) => {
    setArraySize(newSize);
    setCustomDataString('');
    setInitialArray(generateUniqueArray(newSize, 10, 100));
  };

  const handleCustomDataChange = (val: string) => {
    setCustomDataString(val);
    const parsed = parseCustomInput(val);
    if (parsed) {
      setInitialArray(parsed);
      setArraySize(parsed.length);
    } else if (val === '') {
      setInitialArray(generateUniqueArray(arraySize, 10, 100));
    }
  };

  const handleReorderElement = (fromIdx: number, toIdx: number) => {
    setIsPlaying(false);
    setCustomDataString(''); // Exit custom array mode
    setInitialArray((prev) => {
      const next = [...prev];
      const [removed] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, removed);
      return next;
    });
  };

  // Recalculate max array size based on left column width using ResizeObserver
  useEffect(() => {
    if (!leftColumnRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const containerWidth = entry.contentRect.width;
        const padding = 48; // padding of stage bento card (px-6/p-6 is 24px * 2)
        const minBarWidth = 20; // min width per bar + gap for legibility
        
        let availableWidth = containerWidth - padding;
        if (appMode === 'race') {
          availableWidth = (availableWidth - 24) / 2; // Subtract space/gap between arenas
        }
        
        const calculatedMax = Math.max(5, Math.floor(availableWidth / minBarWidth));
        const roundedMax = Math.max(5, Math.floor(calculatedMax / 5) * 5);
        
        setMaxArraySize(roundedMax);
      }
    });

    observer.observe(leftColumnRef.current);
    return () => {
      observer.disconnect();
    };
  }, [appMode]);

  useEffect(() => {
    if (arraySize > maxArraySize) {
      setArraySize(maxArraySize);
      setInitialArray((prev) => prev.slice(0, maxArraySize));
    }
  }, [maxArraySize, arraySize]);

  useEffect(() => {
    if (!hasInitializedSize && maxArraySize > 5) {
      if (parsedVector) {
        const vectorToUse = parsedVector.slice(0, maxArraySize);
        setInitialArray(vectorToUse);
        setArraySize(vectorToUse.length);
        setCustomDataString(vectorToUse.join(', '));
      } else if (urlParams.size) {
        const size = Math.min(urlParams.size, maxArraySize);
        setArraySize(size);
        setInitialArray(generateUniqueArray(size, 10, 100));
      } else {
        setArraySize(maxArraySize);
        setInitialArray(generateUniqueArray(maxArraySize, 10, 100));
      }
      setHasInitializedSize(true);
    }
  }, [maxArraySize, hasInitializedSize, parsedVector, urlParams.size, urlParams.vector]);

  // Snapshots for all running algorithms
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [snapshotsA, setSnapshotsA] = useState<Snapshot[]>([]);
  const [snapshotsB, setSnapshotsB] = useState<Snapshot[]>([]);

  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(urlParams.speed ?? 1); // 0.5x, 1x, 2x, 5x
  const [activeAlgorithm, setActiveAlgorithm] = useState<AlgorithmType>(urlParams.algo ?? 'quicksort');
  
  // Theme state: midnight | washi | nordic | cyberpunk
  const [theme, setTheme] = useState<'midnight' | 'washi' | 'nordic' | 'cyberpunk'>(urlParams.theme ?? 'midnight');

  // Audio Synthesizer custom waveform selection state
  const [waveform, setWaveform] = useState<OscillatorType>('sine');

  useEffect(() => {
    audioEngine.waveform = waveform;
  }, [waveform]);

  // Synchronize state back to browser URL query string
  useEffect(() => {
    if (typeof window === 'undefined' || initialArray.length === 0) return;

    const params = new URLSearchParams();
    params.set('algo', activeAlgorithm);
    params.set('mode', appMode);
    params.set('algoA', algoA);
    params.set('algoB', algoB);
    params.set('theme', theme);
    params.set('speed', speedMultiplier.toString());
    params.set('size', arraySize.toString());
    params.set('vector', initialArray.join(','));

    const newRelativePathQuery = window.location.pathname + '?' + params.toString();
    window.history.replaceState(null, '', newRelativePathQuery);
  }, [activeAlgorithm, appMode, algoA, algoB, theme, speedMultiplier, arraySize, initialArray]);

  // Audio Synthesizer custom scale selection state
  const [audioScale, setAudioScale] = useState<string>('continuous');

  useEffect(() => {
    audioEngine.scale = audioScale;
  }, [audioScale]);
  
  // System theme preference sync state
  const [syncWithSystem, setSyncWithSystem] = useState<boolean>(false);

  // Sync theme with system media query preference
  useEffect(() => {
    if (!syncWithSystem) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setTheme(mediaQuery.matches ? 'midnight' : 'washi');

    const handleSystemThemeChange = (e: MediaQueryListEvent) => {
      setTheme(e.matches ? 'midnight' : 'washi');
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
    };
  }, [syncWithSystem]);

  // Sync mode tags with DOM body for page-level scrollbar/background optimization
  useEffect(() => {
    document.body.className = '';
    if (theme === 'washi') {
      document.body.classList.add('light-theme', 'bg-[#FAF8F5]');
    } else if (theme === 'nordic') {
      document.body.classList.add('dark-theme', 'bg-[#0b132b]');
    } else if (theme === 'cyberpunk') {
      document.body.classList.add('dark-theme', 'bg-[#0a051b]');
    } else {
      document.body.classList.add('dark-theme', 'bg-[#030712]');
    }
  }, [theme]);

  // Pre-calculate full sequence traces on original vectors
  useEffect(() => {
    if (initialArray.length === 0) return;

    const populateElementIds = (snapshots: Snapshot[]): Snapshot[] => {
      if (snapshots.length === 0) return snapshots;

      // Assign initial IDs at step 0
      let prevElements = snapshots[0].array.map((val, idx) => ({
        value: val,
        id: `el-${idx}`
      }));

      snapshots[0].elementIds = prevElements.map(e => e.id);

      for (let k = 1; k < snapshots.length; k++) {
        const nextArray = snapshots[k].array;
        
        // Group previous elements by value to map them stably
        const pools: Record<number, { value: number; id: string }[]> = {};
        for (const item of prevElements) {
          if (!pools[item.value]) pools[item.value] = [];
          pools[item.value].push(item);
        }

        const nextElements = nextArray.map((val, idx) => {
          const pool = pools[val];
          if (pool && pool.length > 0) {
            return pool.shift()!;
          }
          return { value: val, id: `new-${k}-${idx}` };
        });

        snapshots[k].elementIds = nextElements.map(e => e.id);
        prevElements = nextElements;
      }

      return snapshots;
    };

    const runGenerator = (algo: AlgorithmType, arr: number[]): Snapshot[] => {
      const generator = 
        algo === 'quicksort' ? quickSortGenerator(arr) :
        algo === 'mergesort' ? mergeSortGenerator(arr) :
        algo === 'bubblesort' ? bubbleSortGenerator(arr) :
        algo === 'insertionsort' ? insertionSortGenerator(arr) :
        algo === 'selectionsort' ? selectionSortGenerator(arr) :
        algo === 'countingsort' ? countingSortGenerator(arr) :
        radixSortGenerator(arr);
      
      const steps: Snapshot[] = [];
      let result = generator.next();
      while (!result.done) {
        if (result.value) {
          steps.push(result.value);
        }
        result = generator.next();
      }
      return steps;
    };

    if (appMode === 'single') {
      const steps = populateElementIds(runGenerator(activeAlgorithm, initialArray));
      setSnapshots(steps);
      setSnapshotsA([]);
      setSnapshotsB([]);
    } else {
      const stepsA = populateElementIds(runGenerator(algoA, initialArray));
      const stepsB = populateElementIds(runGenerator(algoB, initialArray));
      setSnapshotsA(stepsA);
      setSnapshotsB(stepsB);
      setSnapshots([]);
    }

    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [initialArray, appMode, activeAlgorithm, algoA, algoB]);

  // Compute dynamic pace intervals
  const playbackDelay = useMemo(() => {
    return Math.round(500 / speedMultiplier);
  }, [speedMultiplier]);

  // Unified sequence step totalizer
  const totalSteps = useMemo(() => {
    if (appMode === 'single') {
      return snapshots.length;
    } else {
      return Math.max(snapshotsA.length, snapshotsB.length);
    }
  }, [appMode, snapshots, snapshotsA, snapshotsB]);

  // Chronometer Ticking auto runner
  useEffect(() => {
    let timerId: NodeJS.Timeout | null = null;
    
    if (isPlaying) {
      timerId = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev < totalSteps - 1) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            return prev;
          }
        });
      }, playbackDelay);
    }

    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [isPlaying, totalSteps, playbackDelay]);

  // Extract relevant live states
  const activeSnapshot = useMemo<Snapshot | null>(() => {
    if (appMode !== 'single' || snapshots.length === 0) return null;
    return snapshots[Math.min(currentStepIndex, snapshots.length - 1)];
  }, [appMode, snapshots, currentStepIndex]);

  const activeSnapshotA = useMemo<Snapshot | null>(() => {
    if (appMode !== 'race' || snapshotsA.length === 0) return null;
    return snapshotsA[Math.min(currentStepIndex, snapshotsA.length - 1)];
  }, [appMode, snapshotsA, currentStepIndex]);

  const activeSnapshotB = useMemo<Snapshot | null>(() => {
    if (appMode !== 'race' || snapshotsB.length === 0) return null;
    return snapshotsB[Math.min(currentStepIndex, snapshotsB.length - 1)];
  }, [appMode, snapshotsB, currentStepIndex]);

  // Audio Engine Step-by-Step Player Coupling
  useEffect(() => {
    if (isMuted || !isPlaying) return;

    const maxVal = initialArray.length > 0 ? Math.max(...initialArray) : 100;

    if (appMode === 'single') {
      const snap = activeSnapshot;
      if (!snap) return;

      if (snap.swapping.length > 0) {
        snap.swapping.forEach(idx => {
          const val = snap.array[idx];
          if (val !== undefined) {
            audioEngine.playNote(val, maxVal, 'swap');
          }
        });
      } else if (snap.comparing.length > 0) {
        snap.comparing.forEach(idx => {
          const val = snap.array[idx];
          if (val !== undefined) {
            audioEngine.playNote(val, maxVal, 'compare');
          }
        });
      }
    } else {
      // Race Mode: trigger audio blips from active Track A or B snapshots
      const snapA = activeSnapshotA;
      const snapB = activeSnapshotB;

      if (snapA) {
        if (snapA.swapping.length > 0) {
          const val = snapA.array[snapA.swapping[0]];
          if (val !== undefined) audioEngine.playNote(val, maxVal, 'swap');
        } else if (snapA.comparing.length > 0) {
          const val = snapA.array[snapA.comparing[0]];
          if (val !== undefined) audioEngine.playNote(val, maxVal, 'compare');
        }
      }

      if (snapB) {
        if (snapB.swapping.length > 0) {
          const val = snapB.array[snapB.swapping[0]];
          if (val !== undefined) audioEngine.playNote(val, maxVal, 'swap');
        } else if (snapB.comparing.length > 0) {
          const val = snapB.array[snapB.comparing[0]];
          if (val !== undefined) audioEngine.playNote(val, maxVal, 'compare');
        }
      }
    }
  }, [currentStepIndex, isPlaying, isMuted, appMode, activeSnapshot, activeSnapshotA, activeSnapshotB, initialArray]);

  // Scrubber control triggers
  const handleNext = () => {
    setIsPlaying(false);
    if (currentStepIndex < totalSteps - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setIsPlaying(false);
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  };

  // Keyboard Navigation Bindings (Global space, arrows, R)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      const activeType = (document.activeElement as HTMLInputElement | null)?.type;
      
      const isInputFocused =
        activeTag === 'TEXTAREA' ||
        (activeTag === 'INPUT' && activeType === 'text') ||
        document.activeElement?.hasAttribute('contenteditable');

      // Do not trigger global controls when text inputs are focused
      if (isInputFocused) return;

      switch (e.key) {
        case ' ': // Space: play / pause
          e.preventDefault();
          setIsPlaying((prev) => !prev);
          break;
        case 'ArrowLeft': // Step backward
          e.preventDefault();
          handlePrev();
          break;
        case 'ArrowRight': // Step forward
          e.preventDefault();
          handleNext();
          break;
        case 'r':
        case 'R': // Reset
          e.preventDefault();
          handleReset();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [totalSteps, currentStepIndex]);

  const handleShuffle = () => {
    setCustomDataString('');
    setInitialArray(generateUniqueArray(arraySize, 10, 100));
  };

  const handleStepChange = (step: number) => {
    setIsPlaying(false);
    setCurrentStepIndex(Math.max(0, Math.min(step, totalSteps - 1)));
  };

  const handleExportSnapshots = () => {
    const exportData = {
      exportTimestamp: new Date().toISOString(),
      appMode,
      activeAlgorithm: appMode === 'single' ? activeAlgorithm : undefined,
      algoTrackA: appMode === 'race' ? algoA : undefined,
      algoTrackB: appMode === 'race' ? algoB : undefined,
      initialArray,
      snapshots: appMode === 'single' ? snapshots : undefined,
      snapshotsTrackA: appMode === 'race' ? snapshotsA : undefined,
      snapshotsTrackB: appMode === 'race' ? snapshotsB : undefined,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const algoSuffix = appMode === 'single' ? activeAlgorithm : `${algoA}_vs_${algoB}`;
    link.download = `algorithm_snapshots_${appMode}_${algoSuffix}_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activePseudocode = useMemo(() => {
    if (activeAlgorithm === 'quicksort') return QuickSortDefinition.pseudocode;
    if (activeAlgorithm === 'mergesort') return MergeSortDefinition.pseudocode;
    if (activeAlgorithm === 'bubblesort') return BubbleSortDefinition.pseudocode;
    if (activeAlgorithm === 'insertionsort') return InsertionSortDefinition.pseudocode;
    if (activeAlgorithm === 'selectionsort') return SelectionSortDefinition.pseudocode;
    if (activeAlgorithm === 'countingsort') return CountingSortDefinition.pseudocode;
    return RadixSortDefinition.pseudocode;
  }, [activeAlgorithm]);

  // Helper to compute operational counts (compares & swaps) up to current index
  const getStats = (steps: Snapshot[], currentIndex: number) => {
    let compares = 0;
    let swaps = 0;
    
    for (let i = 0; i <= currentIndex && i < steps.length; i++) {
      const snap = steps[i];
      const prevSnap = i > 0 ? steps[i - 1] : null;
      
      if (snap.comparing.length > 0) {
        if (!prevSnap || prevSnap.comparing.length === 0 || prevSnap.comparing.join(',') !== snap.comparing.join(',')) {
          compares++;
        }
      }
      if (snap.swapping.length > 0) {
        if (!prevSnap || prevSnap.swapping.length === 0 || prevSnap.swapping.join(',') !== snap.swapping.join(',')) {
          swaps++;
        }
      }
    }
    return { compares, swaps };
  };

  const statsSingle = useMemo(() => getStats(snapshots, currentStepIndex), [snapshots, currentStepIndex]);
  const statsA = useMemo(() => getStats(snapshotsA, currentStepIndex), [snapshotsA, currentStepIndex]);
  const statsB = useMemo(() => getStats(snapshotsB, currentStepIndex), [snapshotsB, currentStepIndex]);

  const isLight = theme === 'washi';

  // Aesthetic CSS map properties
  const getThemeAesthetics = () => {
    switch (theme) {
      case 'washi':
        return {
          mainWrapperClass: 'bg-gradient-to-br from-[#FAF8F5] to-[#F7E7EA] text-[#5B4636]',
          borderClass: 'border-[#E8DDD5]',
          headerBadgeClass: 'bg-[#7A9277]/10 border-[#7A9277]/20 text-[#5A7157]',
          commentaryCardClass: 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636]',
          stepTagClass: 'bg-[#B36A42]/10 border-[#B36A42]/20 text-[#B36A42]',
          tipsContainerClass: 'bg-[#B36A42]/5 border-[#B36A42]/10 text-[#8A7261]',
          subHeaderTextColor: 'text-[#8A7261]'
        };
      case 'nordic':
        return {
          mainWrapperClass: 'bg-[#0b132b] text-slate-100',
          borderClass: 'border-sky-500/10',
          headerBadgeClass: 'bg-sky-500/10 border-sky-500/20 text-sky-400',
          commentaryCardClass: 'bg-slate-900/40 border-sky-500/10 text-slate-300',
          stepTagClass: 'bg-sky-500/10 border-sky-500/20 text-sky-400',
          tipsContainerClass: 'bg-teal-500/5 border-teal-500/10 text-slate-400',
          subHeaderTextColor: 'text-slate-400'
        };
      case 'cyberpunk':
        return {
          mainWrapperClass: 'bg-[#0a051b] text-purple-100',
          borderClass: 'border-pink-500/15',
          headerBadgeClass: 'bg-pink-500/10 border-pink-500/20 text-pink-400',
          commentaryCardClass: 'bg-[#0a051b]/40 border-pink-500/15 text-purple-300',
          stepTagClass: 'bg-yellow-400/10 border-yellow-400/20 text-yellow-400',
          tipsContainerClass: 'bg-pink-500/5 border-pink-500/10 text-purple-300',
          subHeaderTextColor: 'text-purple-400'
        };
      case 'midnight':
      default:
        return {
          mainWrapperClass: 'bg-[#030712] text-slate-100',
          borderClass: 'border-white/5',
          headerBadgeClass: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400',
          commentaryCardClass: 'bg-slate-900/40 border-white/5 text-slate-300',
          stepTagClass: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400',
          tipsContainerClass: 'bg-indigo-500/5 border-indigo-500/10 text-slate-400',
          subHeaderTextColor: 'text-slate-400'
        };
    }
  };

  const {
    mainWrapperClass,
    borderClass,
    headerBadgeClass,
    commentaryCardClass,
    stepTagClass,
    tipsContainerClass,
    subHeaderTextColor
  } = getThemeAesthetics();

  return (
    <div 
      className={`min-h-screen w-full font-sans transition-all duration-700 ease-in-out ${mainWrapperClass}`}
      id="root-layout"
    >
      {/* 🌌 Atmospheric drifting graphic canvases */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" id="aurora-canopy">
        {theme === 'washi' ? (
          <>
            <div className="absolute top-[8%] left-[10%] w-[38vw] h-[38vw] rounded-full bg-[#7A9277]/10 blur-[120px] animate-drift" />
            <div className="absolute bottom-[10%] right-[8%] w-[48vw] h-[48vw] rounded-full bg-[#D78B95]/10 blur-[130px] animate-drift" />
            <div className="absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[30vw] h-[30vw] rounded-full bg-[#B36A42]/5 blur-[100px] animate-drift" />
          </>
        ) : theme === 'nordic' ? (
          <>
            <div className="absolute top-[10%] left-[12%] w-[45vw] h-[45vw] rounded-full bg-sky-950/20 blur-[130px] animate-float-1" />
            <div className="absolute bottom-[13%] right-[10%] w-[55vw] h-[55vw] rounded-full bg-teal-950/20 blur-[140px] animate-float-2" />
            <div className="absolute top-[45%] left-[40%] -translate-x-1/2 -translate-y-1/2 w-[35vw] h-[35vw] rounded-full bg-slate-900/20 blur-[110px] animate-float-3" />
          </>
        ) : theme === 'cyberpunk' ? (
          <>
            <div className="absolute top-[10%] left-[12%] w-[45vw] h-[45vw] rounded-full bg-pink-950/15 blur-[130px] animate-float-1" />
            <div className="absolute bottom-[13%] right-[10%] w-[55vw] h-[55vw] rounded-full bg-purple-950/15 blur-[140px] animate-float-2" />
            <div className="absolute top-[45%] left-[40%] -translate-x-1/2 -translate-y-1/2 w-[35vw] h-[35vw] rounded-full bg-fuchsia-950/10 blur-[110px] animate-float-3" />
          </>
        ) : (
          <>
            <div className="absolute top-[10%] left-[12%] w-[45vw] h-[45vw] rounded-full bg-cyan-950/25 blur-[130px] animate-float-1" />
            <div className="absolute bottom-[13%] right-[10%] w-[55vw] h-[55vw] rounded-full bg-purple-950/25 blur-[140px] animate-float-2" />
            <div className="absolute top-[45%] left-[40%] -translate-x-1/2 -translate-y-1/2 w-[35vw] h-[35vw] rounded-full bg-indigo-950/20 blur-[110px] animate-float-3" />
          </>
        )}
      </div>

      {/* 2. Main content wrapper (no overflow properties to preserve sticky mechanics) */}
      <main className="relative z-10 max-w-screen-2xl mx-auto p-4 lg:p-8 transition-all duration-700 ease-in-out flex flex-col justify-between min-h-screen">
        
        <div>
          {/* Primary Navigation / Header Panel */}
          <header className={`w-full mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b ${borderClass} pb-5`}>
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl border ${isLight ? 'bg-[#B36A42]/10 border-[#B36A42]/20 text-[#B36A42]' : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'}`}>
                <Layers size={22} className="stroke-[2.5]" />
              </div>
              <div className="flex flex-col items-start">
                <h1 className="text-2xl md:text-3.5xl font-extrabold font-display-sans tracking-tight select-none">
                  <span className={isLight ? 'text-[#5B4636]' : 'text-slate-100'}>Sort</span>
                  <span className={`bg-gradient-to-r ${isLight ? 'from-[#B36A42] to-[#D78B95]' : 'from-cyan-400 via-indigo-400 to-pink-400'} bg-clip-text text-transparent`}>
                    Clash
                  </span>
                </h1>
              </div>
            </div>

            {/* Dynamic Controls Header Cluster */}
            <div className="flex items-center gap-3 self-center sm:self-auto">
              {/* Themes Switcher Button */}
              {/* Themes Preset Switcher */}
              <div className="flex items-center gap-1.5 p-1.5 rounded-xl border border-zinc-200 dark:border-white/5 bg-black/10">
                {(['midnight', 'washi', 'nordic', 'cyberpunk'] as const).map((t) => {
                  let bg = '';
                  let title = '';
                  if (t === 'midnight') { bg = 'bg-[#030712] border-cyan-400/50'; title = 'Midnight Obsidian'; }
                  else if (t === 'washi') { bg = 'bg-[#FAF8F5] border-[#B36A42]/50'; title = 'Japanese Washi'; }
                  else if (t === 'nordic') { bg = 'bg-[#0b132b] border-sky-400/50'; title = 'Nordic Frost'; }
                  else if (t === 'cyberpunk') { bg = 'bg-[#0a051b] border-pink-500/50'; title = 'Cyberpunk Neon'; }
                  
                  const isActive = theme === t;
                  return (
                    <button
                      key={t}
                      onClick={() => setTheme(t)}
                      className={`w-5 h-5 rounded-full border transition-all duration-300 cursor-pointer ${bg} ${
                        isActive ? 'scale-110 shadow-lg ring-1 ring-white/20' : 'opacity-40 hover:opacity-80 scale-90'
                      }`}
                      title={title}
                    />
                  );
                })}
              </div>

              {/* Shuffle Button */}
              <button
                id="regenerate-top-btn"
                onClick={handleShuffle}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all duration-700 ease-in-out active:scale-95 cursor-pointer ${
                  isLight
                    ? 'shadow-xs border-[#E8DDD5] bg-[#FFFDF9] text-[#5B4636] hover:bg-[#FAF8F5]'
                    : 'shadow-md border-white/10 bg-black/40 text-slate-100 hover:bg-white/5'
                }`}
              >
                <Shuffle size={13} className="stroke-[2.5]" />
                Shuffle Vector
              </button>

              {/* Copy Shareable Link Button */}
              <button
                id="copy-share-btn"
                onClick={handleShare}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all duration-700 ease-in-out active:scale-95 cursor-pointer ${
                  copiedShare
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                    : isLight
                    ? 'shadow-xs border-[#E8DDD5] bg-[#FFFDF9] text-[#5B4636] hover:bg-[#FAF8F5]'
                    : 'shadow-md border-white/10 bg-black/40 text-slate-100 hover:bg-white/5'
                }`}
              >
                <Link2 size={13} className="stroke-[2.5]" />
                {copiedShare ? 'Link Copied!' : 'Share State'}
              </button>
            </div>
          </header>

          <div className="flex flex-col lg:flex-row gap-8 items-start w-full mt-8">
                      {/* LEFT COLUMN: The Sticky Visualizer Stage */}
            <div ref={leftColumnRef} className="w-full lg:w-7/12 xl:w-2/3 lg:sticky lg:top-8 self-start flex flex-col gap-6">
              {appMode === 'single' ? (
                <>
                  <BentoCard
                    id="stage-panel"
                    title="Vector Arena"
                    subtitle={`${activeAlgorithm === 'quicksort' ? 'QuickSort' : activeAlgorithm === 'mergesort' ? 'Merge Sort' : activeAlgorithm === 'bubblesort' ? 'Bubble Sort' : activeAlgorithm === 'insertionsort' ? 'Insertion Sort' : activeAlgorithm === 'selectionsort' ? 'Selection Sort' : activeAlgorithm === 'countingsort' ? 'Counting Sort' : 'Radix Sort'} Analysis`}
                    className="w-full min-h-[460px] flex flex-col justify-between transition-all duration-700 ease-in-out"
                    icon={<Layers size={18} />}
                    animateHover={false}
                    theme={theme === 'washi' ? 'light' : 'dark'}
                    headerAction={
                      <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-mono ${
                        isLight ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#8A7261]' : 'bg-black/40 border-white/5 text-slate-400'
                      }`}>
                        <span className="opacity-65 font-medium">Trace Frame:</span>
                        <span className={`font-extrabold ${isLight ? 'text-[#B36A42]' : 'text-cyan-400'}`}>{currentStepIndex + 1}</span>
                        <span className="opacity-30">/</span>
                        <span>{totalSteps}</span>
                      </div>
                    }
                  >
                    {activeSnapshot ? (
                      <div className="flex-1 flex flex-col justify-between h-full">
                        {/* Dynamic canvas rendering bars */}
                        <div className="flex-1 flex flex-col justify-center">
                          <VisualizerCanvas 
                            key={`${activeAlgorithm}-${initialArray.join(',')}`}
                            snapshot={activeSnapshot} 
                            arrayLength={initialArray.length}
                            theme={theme}
                            algorithm={activeAlgorithm}
                            onReorderElement={handleReorderElement}
                            onPause={() => setIsPlaying(false)}
                          />
                        </div>

                        {/* Incremental state Commentary */}
                        <div 
                          className={`mt-4 rounded-xl p-4 border transition-colors duration-300 flex items-start gap-3.5 ${commentaryCardClass}`}
                          id="stage-active-commentary"
                        >
                          <div className={`p-1 px-2 rounded text-[9px] font-mono font-extrabold uppercase mt-0.5 whitespace-nowrap shrink-0 border ${stepTagClass}`}>
                            Step {currentStepIndex + 1}
                          </div>
                          <p className="text-xs sm:text-sm font-mono leading-relaxed font-semibold">
                            {activeSnapshot.description}
                          </p>
                        </div>

                      </div>
                    ) : (
                      <div className={`flex-1 flex flex-col items-center justify-center p-8 ${isLight ? 'text-[#8A7261]' : 'text-slate-400'}`}>
                        <div className={`animate-spin rounded-full h-8 w-8 border-b-2 mb-2 ${isLight ? 'border-[#B36A42]' : 'border-cyan-500'}`} />
                        <p className="text-xs font-mono opacity-80">Precalculating sorting steps...</p>
                      </div>
                    )}
                  </BentoCard>

                  {(activeAlgorithm === 'quicksort' || activeAlgorithm === 'mergesort') && (
                    <RecursionTree
                      callStack={activeSnapshot ? activeSnapshot.callStack : []}
                      theme={theme}
                      algorithm={activeAlgorithm}
                    />
                  )}

                  {activeAlgorithm !== 'quicksort' && activeAlgorithm !== 'mergesort' && (
                    <AuxiliaryStatePanel
                      auxiliaryState={activeSnapshot ? activeSnapshot.auxiliaryState : undefined}
                      theme={theme}
                      algorithm={activeAlgorithm}
                      comparing={activeSnapshot ? activeSnapshot.comparing : []}
                      swapping={activeSnapshot ? activeSnapshot.swapping : []}
                      array={activeSnapshot ? activeSnapshot.array : []}
                    />
                  )}
                </>
              ) : (
                /* SIDE BY SIDE RACE MODE SPLIT CORES */
                <BentoCard
                  id="stage-panel-race"
                  title="Computational Race Grid"
                  subtitle="Side-by-Side Step Comparison Arena"
                  className="w-full min-h-[460px] flex flex-col justify-between transition-all duration-700 ease-in-out"
                  icon={<Layers size={18} />}
                  animateHover={false}
                  theme={theme === 'washi' ? 'light' : 'dark'}
                  headerAction={
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-mono ${
                      isLight ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#8A7261]' : 'bg-black/40 border-white/5 text-slate-400'
                    }`}>
                      <span className="opacity-65 font-medium">Synced Point:</span>
                      <span className={`font-extrabold ${isLight ? 'text-[#B36A42]' : 'text-cyan-400'}`}>{currentStepIndex + 1}</span>
                      <span className="opacity-30">/</span>
                      <span>{totalSteps}</span>
                    </div>
                  }
                >
                  <div className="flex-1 flex flex-col gap-6 md:gap-8 h-full">
                    {/* Dual Arena Splits */}
                    <div className="flex flex-col xl:flex-row gap-6 flex-1 items-stretch">
                      
                      {/* Track A */}
                      <div className={`flex-1 w-full xl:w-1/2 flex flex-col gap-3 p-4 rounded-xl border transition-all duration-700 ease-in-out ${isLight ? 'bg-[#FAF8F5]/80 border-[#E8DDD5]' : 'bg-black/20 border-white/5'}`}>
                        <div className="flex justify-between items-center px-1 font-mono">
                          <span className={`text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-[#5B4636]' : 'text-cyan-400'}`}>
                            Track A: {algoA === 'quicksort' ? 'QuickSort' : algoA === 'mergesort' ? 'Merge Sort' : algoA === 'bubblesort' ? 'Bubble Sort' : algoA === 'insertionsort' ? 'Insertion Sort' : 'Selection Sort'}
                          </span>
                          <span className="text-[10px] opacity-70">
                            Step {Math.min(currentStepIndex + 1, snapshotsA.length)} of {snapshotsA.length}
                          </span>
                        </div>
                        {activeSnapshotA ? (
                          <div className="flex-1 flex flex-col justify-between h-full">
                            <div className="flex-1 flex flex-col justify-center min-h-[160px]">
                              <VisualizerCanvas 
                                key={`${algoA}-${initialArray.join(',')}`}
                                snapshot={activeSnapshotA} 
                                arrayLength={initialArray.length}
                                theme={theme}
                                algorithm={algoA}
                                onReorderElement={handleReorderElement}
                                onPause={() => setIsPlaying(false)}
                              />
                            </div>
                            <div className={`mt-2 rounded-xl p-2.5 border font-mono text-[9px] sm:text-[10px] leading-relaxed select-none ${commentaryCardClass}`}>
                              {activeSnapshotA.description}
                            </div>
                          </div>
                        ) : (
                          <div className="flex-1 flex items-center justify-center opacity-40 text-xs font-mono">
                            Track A settled and sorted.
                          </div>
                        )}
                      </div>

                      {/* Track B */}
                      <div className={`flex-1 w-full xl:w-1/2 flex flex-col gap-3 p-4 rounded-xl border transition-all duration-700 ease-in-out ${isLight ? 'bg-[#FAF8F5]/80 border-[#E8DDD5]' : 'bg-black/20 border-white/5'}`}>
                        <div className="flex justify-between items-center px-1 font-mono">
                          <span className={`text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-[#5B4636]' : 'text-indigo-400'}`}>
                            Track B: {algoB === 'quicksort' ? 'QuickSort' : algoB === 'mergesort' ? 'Merge Sort' : algoB === 'bubblesort' ? 'Bubble Sort' : algoB === 'insertionsort' ? 'Insertion Sort' : 'Selection Sort'}
                          </span>
                          <span className="text-[10px] opacity-70">
                            Step {Math.min(currentStepIndex + 1, snapshotsB.length)} of {snapshotsB.length}
                          </span>
                        </div>
                        {activeSnapshotB ? (
                          <div className="flex-1 flex flex-col justify-between h-full">
                            <div className="flex-1 flex flex-col justify-center min-h-[160px]">
                              <VisualizerCanvas 
                                key={`${algoB}-${initialArray.join(',')}`}
                                snapshot={activeSnapshotB} 
                                arrayLength={initialArray.length}
                                theme={theme}
                                algorithm={algoB}
                                onReorderElement={handleReorderElement}
                                onPause={() => setIsPlaying(false)}
                              />
                            </div>
                            <div className={`mt-2 rounded-xl p-2.5 border font-mono text-[9px] sm:text-[10px] leading-relaxed select-none ${commentaryCardClass}`}>
                              {activeSnapshotB.description}
                            </div>
                          </div>
                        ) : (
                          <div className="flex-1 flex items-center justify-center opacity-40 text-xs font-mono">
                            Track B settled and sorted.
                          </div>
                        )}
                      </div>

                    </div>

                    {/* Verdict Indicator panel */}
                    <div className={`rounded-xl p-3 border font-mono text-xs leading-relaxed flex items-center gap-2.5 ${tipsContainerClass}`}>
                      <Sparkles size={14} className={isLight ? 'text-[#B36A42]' : 'text-amber-400'} />
                      <span>
                        {snapshotsA.length === snapshotsB.length ? (
                          `Computational Tie! Both algorithms resolved state operations in identical ${snapshotsA.length} execution state frames.`
                        ) : snapshotsA.length < snapshotsB.length ? (
                          <span><strong>Winner: Track A ({algoA === 'quicksort' ? 'QuickSort' : algoA === 'mergesort' ? 'Merge Sort' : algoA === 'bubblesort' ? 'Bubble Sort' : algoA === 'insertionsort' ? 'Insertion Sort' : 'Selection Sort'})</strong> completed sorting in <strong>{snapshotsA.length}</strong> operational state frames, outperforming Track B (sorted in <strong>{snapshotsB.length}</strong> states).</span>
                        ) : (
                          <span><strong>Winner: Track B ({algoB === 'quicksort' ? 'QuickSort' : algoB === 'mergesort' ? 'Merge Sort' : algoB === 'bubblesort' ? 'Bubble Sort' : algoB === 'insertionsort' ? 'Insertion Sort' : 'Selection Sort'})</strong> completed sorting in <strong>{snapshotsB.length}</strong> operational state frames, outperforming Track A (sorted in <strong>{snapshotsA.length}</strong> states).</span>
                        )}
                      </span>
                    </div>

                  </div>
                </BentoCard>
              )}
            </div>

            {/* RIGHT COLUMN: The Scrolling Controls */}
            <div className="w-full lg:w-5/12 xl:w-1/3 flex flex-col gap-6">
              <ControlsPanel
                currentStepIndex={currentStepIndex}
                totalSteps={totalSteps}
                isPlaying={isPlaying}
                setIsPlaying={setIsPlaying}
                speedMultiplier={speedMultiplier}
                setSpeedMultiplier={setSpeedMultiplier}
                onPrev={handlePrev}
                onNext={handleNext}
                onReset={handleReset}
                onShuffle={handleShuffle}
                onStepChange={handleStepChange}
                theme={theme}
                arraySize={arraySize}
                setArraySize={handleArraySizeChange}
                customDataString={customDataString}
                setCustomDataString={handleCustomDataChange}
                maxArraySize={maxArraySize}
                appMode={appMode}
                setAppMode={setAppMode}
                activeAlgorithm={activeAlgorithm}
                onChangeAlgorithm={setActiveAlgorithm}
                algoA={algoA}
                setAlgoA={setAlgoA}
                algoB={algoB}
                setAlgoB={setAlgoB}
                isMuted={isMuted}
                onToggleMute={handleToggleMute}
                waveform={waveform}
                setWaveform={setWaveform}
                audioScale={audioScale}
                setAudioScale={setAudioScale}
                onExportSnapshots={handleExportSnapshots}
              />

              {/* Operations Ticker Panel */}
              <BentoCard
                id="operations-ticker-panel"
                title="Operations Ticker"
                subtitle="Real-time execution operation counts"
                icon={<Sparkles size={18} />}
                theme={theme === 'washi' ? 'light' : 'dark'}
                animateHover={false}
                className="w-full"
              >
                {appMode === 'single' ? (
                  <div className="grid grid-cols-2 gap-4 text-center font-mono">
                    <div className={`p-4 rounded-xl border ${isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-white/[0.02] border-white/5'}`}>
                      <div className="text-[10px] uppercase tracking-wider opacity-65">Comparisons</div>
                      <div className={`text-2xl sm:text-3xl font-extrabold mt-1.5 ${isLight ? 'text-[#7A9277]' : 'text-cyan-400'}`}>
                        {statsSingle.compares}
                      </div>
                    </div>
                    <div className={`p-4 rounded-xl border ${isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-white/[0.02] border-white/5'}`}>
                      <div className="text-[10px] uppercase tracking-wider opacity-65">Swaps / Writes</div>
                      <div className={`text-2xl sm:text-3xl font-extrabold mt-1.5 ${isLight ? 'text-[#D78B95]' : 'text-rose-400'}`}>
                        {statsSingle.swaps}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 font-mono text-xs">
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className={`p-3 rounded-xl border ${isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-white/[0.02] border-white/5'}`}>
                        <div className="text-[9px] uppercase tracking-wider opacity-65 text-cyan-400 font-bold">Track A Compares</div>
                        <div className="text-xl sm:text-2xl font-extrabold mt-1 text-cyan-400">
                          {statsA.compares}
                        </div>
                      </div>
                      <div className={`p-3 rounded-xl border ${isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-white/[0.02] border-white/5'}`}>
                        <div className="text-[9px] uppercase tracking-wider opacity-65 text-cyan-400 font-bold">Track A Swaps</div>
                        <div className="text-xl sm:text-2xl font-extrabold mt-1 text-cyan-400">
                          {statsA.swaps}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className={`p-3 rounded-xl border ${isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-white/[0.02] border-white/5'}`}>
                        <div className="text-[9px] uppercase tracking-wider opacity-65 text-indigo-400 font-bold">Track B Compares</div>
                        <div className="text-xl sm:text-2xl font-extrabold mt-1 text-indigo-400">
                          {statsB.compares}
                        </div>
                      </div>
                      <div className={`p-3 rounded-xl border ${isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-white/[0.02] border-white/5'}`}>
                        <div className="text-[9px] uppercase tracking-wider opacity-65 text-indigo-400 font-bold">Track B Swaps</div>
                        <div className="text-xl sm:text-2xl font-extrabold mt-1 text-indigo-400">
                          {statsB.swaps}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </BentoCard>

              <OperationsGraph
                snapshots={snapshots}
                snapshotsA={snapshotsA}
                snapshotsB={snapshotsB}
                currentStepIndex={currentStepIndex}
                appMode={appMode}
                theme={theme}
              />

              <TelemetryPanel
                appMode={appMode}
                activeAlgorithm={activeAlgorithm}
                algoA={algoA}
                algoB={algoB}
                theme={theme}
              />

              <BenchmarkPanel
                activeAlgorithm={activeAlgorithm}
                appMode={appMode}
                algoA={algoA}
                algoB={algoB}
                theme={theme}
              />

              {appMode === 'single' && (
                <>
                  <BentoCard
                    id="blueprint-panel"
                    title="Algorithm Blueprint"
                    subtitle="Pseudocode Trace Highlighter"
                    icon={<Code size={18} />}
                    animateHover={false}
                    className="w-full transition-all duration-700 ease-in-out"
                    theme={theme === 'washi' ? 'light' : 'dark'}
                  >
                    <div className="flex flex-col gap-4">
                      <CodePanel
                        code={activePseudocode}
                        activeLine={activeSnapshot ? activeSnapshot.lineNumber : 0}
                        theme={theme === 'washi' ? 'light' : 'dark'}
                      />

                      {/* Informative advice trace pill box */}
                      <div 
                        className={`rounded-xl p-3 border text-[11px] leading-relaxed font-mono flex items-start gap-2 transition-colors duration-300 ${tipsContainerClass}`}
                        id="logic-tip"
                      >
                        <Award size={14} className={`mt-0.5 shrink-0 ${isLight ? 'text-[#B36A42]' : 'text-indigo-400'}`} />
                        <span>
                          {activeAlgorithm === 'quicksort'
                            ? "The partition isolates left elements smaller than pivot values and right elements larger than pivot values with O(1) in-place memory complexity."
                            : activeAlgorithm === 'mergesort'
                            ? "Merge Sort recursively splits the array into single-element sub-arrays, then combines them back together while stably maintaining relative element sequence."
                            : activeAlgorithm === 'bubblesort'
                            ? "Bubble Sort repeatedly passes through elements, swapping adjacent disordered elements iteratively."
                            : activeAlgorithm === 'insertionsort'
                            ? "Insertion Sort inserts each element into its proper place within the already sorted part of the array, resembling the sorting of a hand of playing cards."
                            : activeAlgorithm === 'selectionsort'
                            ? "Selection Sort divides the list into sorted and unsorted segments, repeatedly finding the minimum element to advance the sorted section."
                            : activeAlgorithm === 'countingsort'
                            ? "Counting Sort counts element occurrences to calculate their sorted position, running in linear time."
                            : "Radix Sort sorts elements digit by digit, sorting keys from least significant to most significant place value."}
                        </span>
                      </div>
                    </div>
                  </BentoCard>

                  <CallStackPanel
                    callStack={activeSnapshot ? activeSnapshot.callStack : []}
                    theme={theme === 'washi' ? 'light' : 'dark'}
                  />
                </>
              )}

            </div>

          </div>
        </div>

        {/* Decorative footer tagline */}
        <footer className={`relative z-10 w-full mt-8 pt-5 border-t flex items-center justify-center text-[11px] font-mono transition-colors duration-300 ${isLight ? 'border-[#E8DDD5] text-[#8A7261]' : 'border-white/5 text-slate-500'}`}>
          <div className="text-center">
            <span>SortClash &mdash; Visualize sorting algorithms in real time.</span>
          </div>
        </footer>

      </main>
    </div>
  );
}
