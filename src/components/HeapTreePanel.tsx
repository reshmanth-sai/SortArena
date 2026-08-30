/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { Binary } from 'lucide-react';
import BentoCard from './BentoCard';

interface HeapTreePanelProps {
  array: number[];
  /** Elements at index >= heapSize are already sorted and drop out of the heap. */
  heapSize: number;
  comparing: number[];
  swapping: number[];
  pivot: number | null;
  theme: 'midnight' | 'washi' | 'nordic' | 'cyberpunk';
}

interface NodeLayout {
  index: number;
  value: number;
  depth: number;
  x: number;
  y: number;
  parentX: number | null;
  parentY: number | null;
}

const VIEW_WIDTH = 1000;
const LEVEL_HEIGHT = 96;

/**
 * Draws the array as the binary heap it actually is.
 *
 * Heap Sort's whole trick — that the maximum is always at index 0 — is
 * invisible in a bar chart, because the parent/child relationship lives in the
 * index arithmetic (children of i are 2i+1 and 2i+2), not in adjacency.
 */
export default function HeapTreePanel({
  array,
  heapSize,
  comparing,
  swapping,
  pivot,
  theme,
}: HeapTreePanelProps) {
  const isLight = theme === 'washi';

  const { nodes, height, depth } = useMemo(() => {
    const layout: NodeLayout[] = [];
    const maxDepth = array.length > 0 ? Math.floor(Math.log2(array.length)) : 0;

    array.forEach((value, index) => {
      const d = Math.floor(Math.log2(index + 1));
      const levelStart = Math.pow(2, d) - 1;
      const positionInLevel = index - levelStart;
      const slots = Math.pow(2, d);

      const x = ((positionInLevel + 0.5) / slots) * VIEW_WIDTH;
      const y = d * LEVEL_HEIGHT + LEVEL_HEIGHT / 2;

      let parentX: number | null = null;
      let parentY: number | null = null;
      if (index > 0) {
        const parentIndex = Math.floor((index - 1) / 2);
        const pd = Math.floor(Math.log2(parentIndex + 1));
        const parentLevelStart = Math.pow(2, pd) - 1;
        const parentSlots = Math.pow(2, pd);
        parentX = ((parentIndex - parentLevelStart + 0.5) / parentSlots) * VIEW_WIDTH;
        parentY = pd * LEVEL_HEIGHT + LEVEL_HEIGHT / 2;
      }

      layout.push({ index, value, depth: d, x, y, parentX, parentY });
    });

    return {
      nodes: layout,
      height: (maxDepth + 1) * LEVEL_HEIGHT,
      depth: maxDepth + 1,
    };
  }, [array]);

  const palette = isLight
    ? {
        edge: '#E0D4C9',
        edgeSorted: '#EFE7E0',
        idleFill: '#FAF8F5',
        idleStroke: '#E8DDD5',
        idleText: '#5B4636',
        sortedFill: '#F2EDE8',
        sortedStroke: '#E8DDD5',
        sortedText: '#B3A597',
        compareFill: '#7A9277',
        swapFill: '#D78B95',
        pivotFill: '#B36A42',
        hotText: '#FFFDF9',
      }
    : {
        edge: 'rgba(255,255,255,0.16)',
        edgeSorted: 'rgba(255,255,255,0.05)',
        idleFill: 'rgba(255,255,255,0.05)',
        idleStroke: 'rgba(255,255,255,0.14)',
        idleText: '#e2e8f0',
        sortedFill: 'rgba(255,255,255,0.02)',
        sortedStroke: 'rgba(255,255,255,0.06)',
        sortedText: 'rgba(226,232,240,0.35)',
        compareFill: '#0891b2',
        swapFill: '#e11d48',
        pivotFill: '#d97706',
        hotText: '#ffffff',
      };

  const radius = depth >= 5 ? 20 : depth >= 4 ? 24 : 28;
  const fontSize = depth >= 5 ? 15 : depth >= 4 ? 17 : 19;

  const nodeFill = (node: NodeLayout) => {
    if (node.index >= heapSize) return palette.sortedFill;
    if (swapping.includes(node.index)) return palette.swapFill;
    if (pivot === node.index) return palette.pivotFill;
    if (comparing.includes(node.index)) return palette.compareFill;
    return palette.idleFill;
  };

  const nodeStroke = (node: NodeLayout) => {
    if (node.index >= heapSize) return palette.sortedStroke;
    if (swapping.includes(node.index) || pivot === node.index || comparing.includes(node.index)) {
      return 'transparent';
    }
    return palette.idleStroke;
  };

  const nodeText = (node: NodeLayout) => {
    if (node.index >= heapSize) return palette.sortedText;
    if (swapping.includes(node.index) || pivot === node.index || comparing.includes(node.index)) {
      return palette.hotText;
    }
    return palette.idleText;
  };

  const legendLabel = isLight ? 'text-[#8A7261]' : 'text-slate-400';
  const legendTile = isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-white/[0.02] border-white/5';

  const rootValue = heapSize > 0 ? array[0] : null;

  return (
    <BentoCard
      id="heap-tree-panel"
      title="Heap Structure"
      subtitle="Array indices read as a binary max-heap"
      icon={<Binary size={18} />}
      animateHover={false}
      className="w-full transition-all duration-700 ease-in-out"
      theme={isLight ? 'light' : 'dark'}
      headerAction={
        <div className={`px-3 py-1.5 rounded-lg border text-[11px] font-mono ${legendTile} ${legendLabel}`}>
          heap size <b className={isLight ? 'text-[#B36A42]' : 'text-cyan-400'}>{heapSize}</b>
          <span className="opacity-30"> / </span>
          {array.length}
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
            className="w-full min-w-[420px]"
            style={{ height: 'auto', maxHeight: `${height}px` }}
            role="img"
            aria-label={`Binary heap of ${array.length} elements, live heap size ${heapSize}`}
          >
            {/* Edges first so nodes paint over them */}
            {nodes.map((node) =>
              node.parentX !== null && node.parentY !== null ? (
                <line
                  key={`edge-${node.index}`}
                  x1={node.parentX}
                  y1={node.parentY}
                  x2={node.x}
                  y2={node.y}
                  stroke={node.index >= heapSize ? palette.edgeSorted : palette.edge}
                  strokeWidth={2}
                />
              ) : null,
            )}

            {nodes.map((node) => (
              <g key={`node-${node.index}`}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={radius}
                  fill={nodeFill(node)}
                  stroke={nodeStroke(node)}
                  strokeWidth={2}
                />
                <text
                  x={node.x}
                  y={node.y + fontSize * 0.35}
                  textAnchor="middle"
                  fontSize={fontSize}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={700}
                  fill={nodeText(node)}
                >
                  {node.value}
                </text>
                <text
                  x={node.x}
                  y={node.y + radius + 15}
                  textAnchor="middle"
                  fontSize={11}
                  fontFamily="JetBrains Mono, monospace"
                  fill={isLight ? '#B3A597' : 'rgba(148,163,184,0.7)'}
                >
                  {node.index}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className={`rounded-xl p-3 border text-[11px] leading-relaxed font-mono ${legendTile} ${legendLabel}`}>
          {rootValue !== null ? (
            <>
              Root <b className={isLight ? 'text-[#B36A42]' : 'text-cyan-400'}>{rootValue}</b> is the largest
              value still in the heap. Extract it, shrink the heap by one, sift the replacement back down —
              that is the entire algorithm.
            </>
          ) : (
            <>Heap exhausted — every element has been extracted into its final position.</>
          )}
        </div>
      </div>
    </BentoCard>
  );
}
