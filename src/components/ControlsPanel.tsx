/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw, Shuffle, Activity, Sparkles, Sliders, ListFilter, Volume2, VolumeX, Download } from 'lucide-react';
import BentoCard from './BentoCard';
import { AlgorithmType } from '../types';

interface ControlsPanelProps {
  currentStepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  speedMultiplier: number;
  setSpeedMultiplier: (speed: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
  onShuffle: () => void;
  onStepChange: (step: number) => void;
  theme: 'midnight' | 'washi' | 'nordic' | 'cyberpunk';
  
  // Custom Data Engine:
  arraySize: number;
  setArraySize: (size: number) => void;
  customDataString: string;
  setCustomDataString: (val: string) => void;
  maxArraySize: number;
  
  // App Mode State:
  appMode: 'single' | 'race';
  setAppMode: (mode: 'single' | 'race') => void;
  
  // Algorithms:
  activeAlgorithm: AlgorithmType;
  onChangeAlgorithm: (algo: AlgorithmType) => void;
  
  algoA: AlgorithmType;
  setAlgoA: (algo: AlgorithmType) => void;
  algoB: AlgorithmType;
  setAlgoB: (algo: AlgorithmType) => void;

  // Audio:
  isMuted: boolean;
  onToggleMute: () => void;
  waveform: OscillatorType;
  setWaveform: (waveform: OscillatorType) => void;
  audioScale: string;
  setAudioScale: (scale: string) => void;

  // Snapshots Exporting Action:
  onExportSnapshots: () => void;
}

export default function ControlsPanel({
  currentStepIndex,
  totalSteps,
  isPlaying,
  setIsPlaying,
  speedMultiplier,
  setSpeedMultiplier,
  onPrev,
  onNext,
  onReset,
  onShuffle,
  onStepChange,
  theme,
  arraySize,
  setArraySize,
  customDataString,
  setCustomDataString,
  maxArraySize,
  appMode,
  setAppMode,
  activeAlgorithm,
  onChangeAlgorithm,
  algoA,
  setAlgoA,
  algoB,
  setAlgoB,
  isMuted,
  onToggleMute,
  waveform,
  setWaveform,
  audioScale,
  setAudioScale,
  onExportSnapshots
}: ControlsPanelProps) {
  const isLight = theme === 'washi';
  const percentage = totalSteps > 1 ? ((currentStepIndex / (totalSteps - 1)) * 100).toFixed(0) : '0';

  // Local state to keep track of the slider value during drag to avoid performance chokes
  const [localSize, setLocalSize] = useState(arraySize);

  // Sync local size when arraySize prop changes from elsewhere (like URL params loading)
  useEffect(() => {
    setLocalSize(arraySize);
  }, [arraySize]);

  // Debounce the array size updates to prevent heavy generator execution on every pixel of dragging
  useEffect(() => {
    const handler = setTimeout(() => {
      if (localSize !== arraySize) {
        setArraySize(localSize);
      }
    }, 120); // 120ms debounce window

    return () => {
      clearTimeout(handler);
    };
  }, [localSize, arraySize, setArraySize]);

  // Theme aesthetic variables
  const containerTextStyle = isLight ? 'text-[#5B4636]' : 'text-slate-100';
  const subTextStyle = isLight ? 'text-[#8A7261]' : 'text-slate-400';
  const accentTextStyle = isLight ? 'text-[#B36A42]' : 'text-cyan-400';
  const pillBackdropStyle = isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-black/25 border-white/5';
  
  // Input fields styles
  const inputStyle = isLight
    ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636] placeholder-[#8A7261]/40 focus:ring-1 focus:ring-[#B36A42] focus:border-[#B36A42]'
    : 'bg-black/40 border-white/10 text-slate-100 placeholder-slate-500 focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500';

  const selectStyle = isLight
    ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636] focus:ring-1 focus:ring-[#B36A42] focus:border-[#B36A42]'
    : 'bg-black/40 border-white/10 text-slate-100 focus:ring-1 focus:ring-cyan-400 focus:border-cyan-400';

  // Custom styled step buttons
  const stepBtnStyle = isLight
    ? 'text-[#8A7261] hover:text-[#5B4636] hover:bg-[#FFFDF9] hover:border hover:border-[#E8DDD5]'
    : 'text-slate-400 hover:text-white hover:bg-white/5';

  // Dynamic colors for the majestic Play/Pause buttons
  let playButtonStyle = '';
  if (isLight) {
    playButtonStyle = isPlaying
      ? 'bg-gradient-to-r from-[#D78B95] to-[#C2737D] border-[#B9707C] text-white shadow-md'
      : 'bg-gradient-to-r from-[#B36A42] to-[#99552E] border-[#8D4A27] text-white shadow-md hover:brightness-105 active:scale-95';
  } else {
    // Dark Space Theme Play Styling
    playButtonStyle = isPlaying
      ? 'bg-gradient-to-r from-amber-500 to-orange-600 border-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.2)]'
      : 'bg-gradient-to-r from-cyan-500 to-indigo-600 border-cyan-500 text-slate-900 shadow-[0_0_15px_rgba(6,182,212,0.25)] font-bold';
  }

  // Active speed multiplier bubble selections
  const speedPillActiveStyle = isLight
    ? 'bg-[#FFFDF9] text-[#B36A42] border-[#E8DDD5] shadow-xs font-semibold'
    : 'bg-white/10 text-cyan-400 border-white/10 shadow-inner font-semibold';

  // Mode active status style
  const modeActiveStyle = isLight
    ? 'bg-[#FFFDF9] text-[#B36A42] border-[#E8DDD5] font-semibold shadow-xs'
    : 'bg-white/10 text-cyan-400 border-white/10 font-bold shadow-inner';
  
  const modeInactiveStyle = isLight
    ? 'text-[#8A7261]/70 hover:text-[#5B4636]'
    : 'text-slate-400 hover:text-white';

  const isRaceMode = appMode === 'race';

  return (
    <BentoCard
      id="controls-panel"
      title="Engine Controls"
      subtitle="Execution Sequence & Tempo"
      icon={<Activity size={18} />}
      animateHover={false}
      theme={isLight ? 'light' : 'dark'}
    >
      <div className={`flex flex-col gap-6 font-sans transition-colors duration-500 ${containerTextStyle}`}>
        
        {/* Toggle between Single Mode & Race Mode */}
        <div className="flex flex-col gap-2">
          <span className={`font-mono uppercase tracking-wider text-[10px] font-medium transition-colors duration-500 ${subTextStyle}`}>
            Framework Mode:
          </span>
          <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border transition-all duration-500 ${pillBackdropStyle}`}>
            <button
               id="mode-switch-single"
               onClick={() => setAppMode('single')}
               className={`py-2 px-3 rounded-lg text-xs font-semibold text-center transition-all duration-300 ${
                 !isRaceMode ? modeActiveStyle : modeInactiveStyle
               }`}
            >
              Classic Solo
            </button>
            <button
               id="mode-switch-race"
               onClick={() => setAppMode('race')}
               className={`py-2 px-3 rounded-lg text-xs font-semibold text-center transition-all duration-300 ${
                 isRaceMode ? modeActiveStyle : modeInactiveStyle
               }`}
            >
              Side-by-Side Race
            </button>
          </div>
        </div>

        {/* Dynamic Solver Selectors */}
        {!isRaceMode ? (
          /* SINGLE SOLVER TAB SWAPPER */
          <div className="flex flex-col gap-2">
            <span className={`font-mono uppercase tracking-wider text-[10px] font-medium transition-colors duration-500 ${subTextStyle}`}>
              Active Algorithm:
            </span>
            <div 
              className={`flex flex-row overflow-x-auto gap-1 p-1 rounded-xl border transition-all duration-500 no-scrollbar ${pillBackdropStyle}`}
              style={{ scrollbarWidth: 'none' }}
            >
              {(['quicksort', 'mergesort', 'bubblesort', 'insertionsort', 'selectionsort', 'countingsort', 'radixsort'] as const).map((algo) => {
                const isActive = activeAlgorithm === algo;
                const algoNames = {
                  quicksort: 'Quick',
                  mergesort: 'Merge',
                  bubblesort: 'Bubble',
                  insertionsort: 'Insert',
                  selectionsort: 'Select',
                  countingsort: 'Counting',
                  radixsort: 'Radix'
                };
                return (
                  <button
                    key={algo}
                    id={`solver-tabs-${algo}`}
                    onClick={() => onChangeAlgorithm(algo)}
                    className={`py-1.5 px-3 rounded-lg text-[10px] font-semibold text-center transition-all duration-300 shrink-0 flex-1 min-w-[72px] cursor-pointer ${
                      isActive ? modeActiveStyle : modeInactiveStyle
                    }`}
                  >
                    {algoNames[algo]}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* TRIPLE SELECT FOR RACE MODE TRACKS */
          <div className="flex flex-col gap-3">
            <span className={`font-mono uppercase tracking-wider text-[10px] font-medium transition-colors duration-500 ${subTextStyle}`}>
              Race Track Competitors:
            </span>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <span className={`text-[9px] font-mono uppercase ${subTextStyle}`}>Track A (Left):</span>
                <select
                  id="rack-a-selector"
                  value={algoA}
                  onChange={(e) => setAlgoA(e.target.value as any)}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium outline-hidden font-mono border transition-all duration-500 ${selectStyle}`}
                >
                  <option value="quicksort">QuickSort</option>
                  <option value="mergesort">Merge Sort</option>
                  <option value="bubblesort">Bubble Sort</option>
                  <option value="insertionsort">Insertion Sort</option>
                  <option value="selectionsort">Selection Sort</option>
                  <option value="countingsort">Counting Sort</option>
                  <option value="radixsort">Radix Sort</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <span className={`text-[9px] font-mono uppercase ${subTextStyle}`}>Track B (Right):</span>
                <select
                  id="rack-b-selector"
                  value={algoB}
                  onChange={(e) => setAlgoB(e.target.value as any)}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium outline-hidden font-mono border transition-all duration-500 ${selectStyle}`}
                >
                  <option value="quicksort">QuickSort</option>
                  <option value="mergesort">Merge Sort</option>
                  <option value="bubblesort">Bubble Sort</option>
                  <option value="insertionsort">Insertion Sort</option>
                  <option value="selectionsort">Selection Sort</option>
                  <option value="countingsort">Counting Sort</option>
                  <option value="radixsort">Radix Sort</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* CUSTOM DATA ENGINE PANEL */}
        <div className="flex flex-col gap-3 border-t border-b border-dashed border-zinc-200 dark:border-zinc-800 py-3.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold tracking-wider">
            <Sliders size={12} className={isLight ? 'text-[#B36A42]' : 'text-cyan-400'} />
            <span className={isLight ? 'text-[#5B4636]' : 'text-slate-300'}>Custom Matrix Engine</span>
          </div>

          <div className={`flex flex-col gap-2 ${isLight ? 'light-slider' : 'dark-slider'}`}>
            {/* Input range slider for Array size selection */}
            <div className="flex justify-between items-center text-[10px] font-mono">
              <span className={subTextStyle}>Array size ({localSize} elements):</span>
              <span className={`font-semibold ${accentTextStyle}`}>{localSize}</span>
            </div>
            <input
              id="array-size-selector-range"
              type="range"
              min={5}
              max={maxArraySize}
              step={1}
              value={localSize}
              onChange={(e) => {
                setLocalSize(Number(e.target.value));
              }}
              className="accent-[#7A9277] h-2 w-full bg-zinc-300 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className={`text-[10px] font-mono ${subTextStyle}`}>
              Custom comma-separated variables (replaces random):
            </span>
            <input
              id="custom-vector-input"
              type="text"
              value={customDataString}
              onChange={(e) => setCustomDataString(e.target.value)}
              placeholder="e.g. 45, 12, 89, 23, 7, 56"
              className={`px-3 py-1.5 rounded-lg text-xs font-mono outline-hidden border transition-all duration-500 ${inputStyle}`}
            />
          </div>

          {/* Preset options */}
          <div className="flex flex-col gap-1 mt-0.5">
            <span className={`text-[9px] font-mono uppercase tracking-wider ${subTextStyle}`}>Presets:</span>
            <div className="flex gap-1.5 flex-wrap">
              <button
                onClick={() => {
                  const arr = Array.from({ length: arraySize }, (_, i) => 10 + (arraySize - i) * 3);
                  setCustomDataString(arr.join(', '));
                }}
                className={`px-2 py-1 rounded text-[9px] font-mono font-bold border transition-all cursor-pointer ${
                  isLight 
                    ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636] hover:bg-[#FAF8F5]/80' 
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                Reversed
              </button>
              <button
                onClick={() => {
                  const arr = Array.from({ length: arraySize }, (_, i) => 10 + i * 3);
                  if (arr.length > 3) {
                    const temp = arr[2];
                    arr[2] = arr[3];
                    arr[3] = temp;
                  }
                  setCustomDataString(arr.join(', '));
                }}
                className={`px-2 py-1 rounded text-[9px] font-mono font-bold border transition-all cursor-pointer ${
                  isLight 
                    ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636] hover:bg-[#FAF8F5]/80' 
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                Nearly Sorted
              </button>
              <button
                onClick={() => {
                  const arr = Array.from({ length: arraySize }, (_, i) => 10 + (i % 3) * 15);
                  setCustomDataString(arr.join(', '));
                }}
                className={`px-2 py-1 rounded text-[9px] font-mono font-bold border transition-all cursor-pointer ${
                  isLight 
                    ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636] hover:bg-[#FAF8F5]/80' 
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                Few Unique
              </button>
              <button
                onClick={() => {
                  const segments = 3;
                  const segmentSize = Math.ceil(arraySize / segments);
                  const arr = Array.from({ length: arraySize }, (_, i) => {
                    const segmentIndex = Math.floor(i / segmentSize);
                    return 15 + (i % segmentSize) * 8 + segmentIndex * 4;
                  });
                  setCustomDataString(arr.join(', '));
                }}
                className={`px-2 py-1 rounded text-[9px] font-mono font-bold border transition-all cursor-pointer ${
                  isLight 
                    ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636] hover:bg-[#FAF8F5]/80' 
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                Sawtooth
              </button>
              <button
                onClick={() => {
                  const mid = Math.floor(arraySize / 2);
                  const arr = Array.from({ length: arraySize }, (_, i) => {
                    const distFromMid = Math.abs(i - mid);
                    return 95 - distFromMid * 5;
                  });
                  setCustomDataString(arr.join(', '));
                }}
                className={`px-2 py-1 rounded text-[9px] font-mono font-bold border transition-all cursor-pointer ${
                  isLight 
                    ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636] hover:bg-[#FAF8F5]/80' 
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                Pyramid
              </button>
              <button
                onClick={() => {
                  const halfSize = Math.floor(arraySize / 2);
                  const arr = Array.from({ length: arraySize }, (_, i) => {
                    const isSecondHalf = i >= halfSize;
                    const subIdx = isSecondHalf ? i - halfSize : i;
                    const subLength = isSecondHalf ? arraySize - halfSize : halfSize;
                    const mid = Math.floor(subLength / 2);
                    const distFromMid = Math.abs(subIdx - mid);
                    return 85 - distFromMid * 7;
                  });
                  setCustomDataString(arr.join(', '));
                }}
                className={`px-2 py-1 rounded text-[9px] font-mono font-bold border transition-all cursor-pointer ${
                  isLight 
                    ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636] hover:bg-[#FAF8F5]/80' 
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                Double Peak
              </button>
              <button
                onClick={() => {
                  setCustomDataString('');
                }}
                className={`px-2 py-1 rounded text-[9px] font-mono font-bold border transition-all cursor-pointer ${
                  isLight 
                    ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636] hover:bg-[#FAF8F5]/80' 
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                Random
              </button>
            </div>
          </div>
        </div>

        {/* Playback Range Scrubber (Slide Deck style) */}
        <div className={`flex flex-col gap-2.5 ${isLight ? 'light-slider' : 'dark-slider'}`}>
          <div className="flex justify-between items-center text-xs font-mono">
            <span className={`uppercase tracking-wider text-[10px] font-medium transition-colors duration-500 ${subTextStyle}`}>
              Sequence Scrubber:
            </span>
            <span className={`font-bold transition-all duration-500 ${accentTextStyle}`}>
              {percentage}% ({currentStepIndex + 1}/{totalSteps})
            </span>
          </div>
          
          <input
            id="playback-range-scrubber"
            type="range"
            min={0}
            max={Math.max(0, totalSteps - 1)}
            value={currentStepIndex}
            onChange={(e) => onStepChange(Number(e.target.value))}
            className="accent-[#7A9277] h-2 w-full bg-zinc-300 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Buttons tray segment */}
        <div className={`grid grid-cols-6 items-center gap-1 p-1.5 rounded-xl border shadow-xs transition-all duration-500 ${pillBackdropStyle}`}>
          {/* Reset Button */}
          <button
            id="btn-playback-reset"
            onClick={onReset}
            disabled={currentStepIndex === 0}
            className={`flex justify-center items-center py-2.5 rounded-lg disabled:opacity-30 disabled:pointer-events-none transition-all duration-500 ${stepBtnStyle}`}
            title="Reset to Index 0"
          >
            <RotateCcw size={16} />
          </button>

          {/* Stepping Backward */}
          <button
            id="btn-playback-prev"
            onClick={onPrev}
            disabled={currentStepIndex === 0}
            className={`flex justify-center items-center py-2.5 rounded-lg disabled:opacity-30 disabled:pointer-events-none transition-all duration-500 ${stepBtnStyle}`}
            title="Step Back"
          >
            <ChevronLeft size={18} />
          </button>

          {/* Majestic Center Play triggers */}
          <button
            id="btn-playback-play"
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex justify-center items-center py-3 rounded-lg text-xs font-bold border transition-all duration-500 ${playButtonStyle}`}
            title={isPlaying ? 'Pause simulation track' : 'Auto run algorithms'}
          >
            {isPlaying ? (
              <Pause size={14} className="fill-white stroke-none" />
            ) : (
              <Play size={14} className={isLight ? 'fill-white stroke-none' : 'fill-slate-900 stroke-none'} />
            )}
          </button>

          {/* Stepping Forward */}
          <button
            id="btn-playback-next"
            onClick={onNext}
            disabled={currentStepIndex === totalSteps - 1}
            className={`flex justify-center items-center py-2.5 rounded-lg disabled:opacity-30 disabled:pointer-events-none transition-all duration-500 ${stepBtnStyle}`}
            title="Step Forward"
          >
            <ChevronRight size={18} />
          </button>

          {/* Shuffle Trigger */}
          <button
            id="btn-playback-shuffle"
            onClick={onShuffle}
            className={`flex justify-center items-center py-2.5 rounded-lg transition-all duration-500 ${stepBtnStyle}`}
            title="Shuffle/Recreate Values"
          >
            <Shuffle size={14} />
          </button>

          {/* Audio Engine Trigger */}
          <button
            id="btn-playback-audio"
            onClick={onToggleMute}
            className={`flex justify-center items-center py-2.5 rounded-lg transition-all duration-500 ${
              !isMuted 
                ? (isLight ? 'text-[#B36A42] bg-[#B36A42]/10 hover:bg-[#B36A42]/15' : 'text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/15')
                : stepBtnStyle
            }`}
            title={isMuted ? 'Unmute Audio Engine' : 'Mute Audio Engine'}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>

        {/* Audio Synthesizer Waveform Selectors */}
        <div className="flex items-center justify-between gap-3 text-[10.5px] font-mono border-t border-dashed border-zinc-200 dark:border-zinc-800/40 pt-3">
          <span className={subTextStyle}>Synth Waveform:</span>
          <select
            id="synth-waveform-selector"
            value={waveform}
            onChange={(e) => setWaveform(e.target.value as OscillatorType)}
            className={`px-2 py-1 rounded-lg text-[10.5px] font-medium outline-hidden font-mono border transition-all duration-500 ${selectStyle}`}
          >
            <option value="sine">Sine</option>
            <option value="triangle">Triangle</option>
            <option value="sawtooth">Sawtooth</option>
            <option value="square">Square</option>
          </select>
        </div>

        {/* Audio Synthesizer Scale Selectors */}
        <div className="flex items-center justify-between gap-3 text-[10.5px] font-mono border-b border-dashed border-zinc-200 dark:border-zinc-800/40 pb-3">
          <span className={subTextStyle}>Synth Scale:</span>
          <select
            id="synth-scale-selector"
            value={audioScale}
            onChange={(e) => setAudioScale(e.target.value)}
            className={`px-2 py-1 rounded-lg text-[10.5px] font-medium outline-hidden font-mono border transition-all duration-500 ${selectStyle}`}
          >
            <option value="continuous">Continuous Pitch</option>
            <option value="pentatonicMajor">Pentatonic Major</option>
            <option value="pentatonicMinor">Pentatonic Minor</option>
            <option value="phrygian">Phrygian Mode</option>
            <option value="major">Major Scale</option>
            <option value="chromatic">Chromatic Scale</option>
          </select>
        </div>

        {/* Tempo Controller preset buttons */}
        <div className="flex flex-col gap-2">
          <span className={`font-mono uppercase tracking-wider text-[10px] font-medium transition-colors duration-500 ${subTextStyle}`}>
            Execution Tempo:
          </span>
          <div className={`grid grid-cols-4 gap-1.5 p-1 rounded-xl border transition-all duration-500 ${pillBackdropStyle}`}>
            {[0.5, 1, 2, 5].map((speed) => {
              const isActive = speedMultiplier === speed;
              return (
                <button
                  key={speed}
                  id={`btn-speed-${speed}`}
                  onClick={() => setSpeedMultiplier(speed)}
                  className={`py-1.5 rounded-lg text-xs font-mono transition-all duration-500 ${
                    isActive ? speedPillActiveStyle : `${subTextStyle} hover:text-white`
                  }`}
                >
                  {speed}x
                </button>
              );
            })}
          </div>
          {/* Speed range slider */}
          <div className={`flex flex-col gap-1.5 mt-1 ${isLight ? 'light-slider' : 'dark-slider'}`}>
            <input
              id="playback-speed-slider"
              type="range"
              min={0.1}
              max={10.0}
              step={0.1}
              value={speedMultiplier}
              onChange={(e) => setSpeedMultiplier(Number(e.target.value))}
              className="accent-[#7A9277] h-1.5 w-full bg-zinc-300 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-zinc-400">
              <span>0.1x (Slow)</span>
              <span className={`font-bold ${accentTextStyle}`}>{speedMultiplier.toFixed(1)}x</span>
              <span>10.0x (Fast)</span>
            </div>
          </div>
        </div>

        {/* Theoretical complexity summary block */}
        <div className={`border p-3 rounded-xl text-[11px] leading-relaxed transition-colors duration-500 ${
          isLight ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#81634b]' : 'bg-black/20 border-white/5 text-slate-400'
        }`}>
          {!isRaceMode ? (
            activeAlgorithm === 'quicksort' ? (
              <>
                <div className="flex justify-between items-center font-mono uppercase text-[9px] mb-1 font-bold">
                  <span className={isLight ? 'text-[#5B4636]' : 'text-slate-200'}>Auxiliary Depth</span>
                  <span className={isLight ? 'text-[#B36A42]' : 'text-emerald-400'}>O(log N) Space</span>
                </div>
                <p className="font-mono text-[10px] transition-all duration-500">
                  Stack memory is beautifully partitioned natively into O(log n) recursive frames during partition tree walks.
                </p>
              </>
            ) : activeAlgorithm === 'mergesort' ? (
              <>
                <div className="flex justify-between items-center font-mono uppercase text-[9px] mb-1 font-bold">
                  <span className={isLight ? 'text-[#5B4636]' : 'text-slate-200'}>Merge Complexity</span>
                  <span className={isLight ? 'text-[#B36A42]' : 'text-emerald-400'}>O(N) Auxiliary Space</span>
                </div>
                <p className="font-mono text-[10px] transition-all duration-700">
                  Requires temporary arrays during combining step, maintaining sub-array sizes proportional to total elements.
                </p>
              </>
            ) : (
              <>
                <div className="flex justify-between items-center font-mono uppercase text-[9px] mb-1 font-bold">
                  <span className={isLight ? 'text-[#5B4636]' : 'text-slate-200'}>Bubble Space</span>
                  <span className={isLight ? 'text-[#B36A42]' : 'text-emerald-400'}>O(1) In-Place</span>
                </div>
                <p className="font-mono text-[10px] transition-all duration-700">
                  Performs local swap sweeps. Simple algorithm that has O(n²) comparisons, optimizing early via swapped check flags.
                </p>
              </>
            )
          ) : (
            <>
              <div className="flex justify-between items-center font-mono uppercase text-[9px] mb-1 font-bold">
                <span className={isLight ? 'text-[#5B4636]' : 'text-slate-200'}>Race Tracking</span>
                <span className={isLight ? 'text-[#B36A42]' : 'text-indigo-400'}>Compare Solvers</span>
              </div>
              <p className="font-mono text-[10px] transition-all duration-700">
                Observe step-efficiency of competitors sorting identical arrays in real time. Compare step totals to discover optimal computational properties.
              </p>
            </>
          )}
        </div>

        {/* Export Snapshots Record */}
        <button
          id="btn-export-snapshots"
          onClick={onExportSnapshots}
          className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider border transition-all duration-300 ${
            isLight
              ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636] hover:bg-[#FFFDF9] hover:border-[#B36A42]'
              : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 hover:border-cyan-500/30'
          }`}
          title="Export snapshots record list as local JSON file for further offline research"
        >
          <Download size={14} className={isLight ? 'text-[#B36A42]' : 'text-cyan-400'} />
          Export Snapshots JSON
        </button>

      </div>
    </BentoCard>
  );
}
