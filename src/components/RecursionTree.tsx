/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import BentoCard from './BentoCard';
import { GitBranch } from 'lucide-react';
import { motion } from 'motion/react';

interface TreeNode {
  label: string;
  low: number;
  high: number;
  isActive: boolean;
  isActivePath: boolean;
  isLeft: boolean;
  children: TreeNode[];
}

interface RecursionTreeProps {
  callStack: string[];
  theme: 'midnight' | 'washi' | 'nordic' | 'cyberpunk';
  algorithm: string;
}

export default function RecursionTree({ callStack, theme, algorithm }: RecursionTreeProps) {
  const treeData = useMemo(() => {
    if (callStack.length === 0) return null;

    const parsedFrames = callStack
      .map((frame) => {
        const match = frame.match(/(?:quickSort|mergeSort)\((\d+),\s*(\d+)\)/i);
        if (match) {
          return {
            name: frame.startsWith('quick') ? 'Quick' : 'Merge',
            low: parseInt(match[1]),
            high: parseInt(match[2]),
          };
        }
        return null;
      })
      .filter(Boolean) as { name: string; low: number; high: number }[];

    if (parsedFrames.length === 0) return null;

    // Build the tree nodes based on the stack
    const rootNode: TreeNode = {
      label: `${parsedFrames[0].low}..${parsedFrames[0].high}`,
      low: parsedFrames[0].low,
      high: parsedFrames[0].high,
      isActive: parsedFrames.length === 1,
      isActivePath: true,
      isLeft: true,
      children: [],
    };

    let current = rootNode;
    for (let i = 1; i < parsedFrames.length; i++) {
      const frame = parsedFrames[i];
      const isLeft = frame.low === current.low;

      const activeChild: TreeNode = {
        label: `${frame.low}..${frame.high}`,
        low: frame.low,
        high: frame.high,
        isActive: i === parsedFrames.length - 1,
        isActivePath: true,
        isLeft,
        children: [],
      };

      // Add a sibling node for visual completeness
      let sibling: TreeNode | null = null;
      if (isLeft) {
        // Sibling is right side
        const sibLow = frame.high + 1;
        if (sibLow <= current.high) {
          sibling = {
            label: `${sibLow}..${current.high}`,
            low: sibLow,
            high: current.high,
            isActive: false,
            isActivePath: false,
            isLeft: false,
            children: [],
          };
        }
      } else {
        // Sibling is left side
        const sibHigh = frame.low - 1;
        if (sibHigh >= current.low) {
          sibling = {
            label: `${current.low}..${sibHigh}`,
            low: current.low,
            high: sibHigh,
            isActive: false,
            isActivePath: false,
            isLeft: true,
            children: [],
          };
        }
      }

      if (isLeft) {
        current.children = sibling ? [activeChild, sibling] : [activeChild];
      } else {
        current.children = sibling ? [sibling, activeChild] : [activeChild];
      }

      current = activeChild;
    }

    return rootNode;
  }, [callStack]);

  if (!treeData) {
    return null;
  }

  // Define theme-dependent classes
  const getThemeClasses = () => {
    switch (theme) {
      case 'washi':
        return {
          activeNode: 'bg-[#B36A42] text-white border-[#8D4A27] shadow-[0_2px_8px_rgba(179,106,66,0.25)]',
          inactiveNode: 'bg-stone-100 border-stone-200 text-stone-500',
          connector: 'border-stone-300',
          activeConnector: 'border-[#B36A42]',
        };
      case 'nordic':
        return {
          activeNode: 'bg-sky-500/20 text-sky-300 border-sky-400/50 shadow-[0_0_12px_rgba(56,189,248,0.2)]',
          inactiveNode: 'bg-slate-800/40 border-slate-700/30 text-slate-500',
          connector: 'border-slate-700',
          activeConnector: 'border-sky-400',
        };
      case 'cyberpunk':
        return {
          activeNode: 'bg-yellow-400/20 text-yellow-300 border-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.25)]',
          inactiveNode: 'bg-purple-950/20 border-purple-900/35 text-purple-600',
          connector: 'border-purple-900/60',
          activeConnector: 'border-yellow-400',
        };
      case 'midnight':
      default:
        return {
          activeNode: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-[0_0_12px_rgba(6,182,212,0.2)]',
          inactiveNode: 'bg-white/[0.02] border-white/5 text-slate-500',
          connector: 'border-white/10',
          activeConnector: 'border-cyan-400',
        };
    }
  };

  const colors = getThemeClasses();

  const renderNode = (node: TreeNode): React.ReactNode => {
    const hasActiveChild = node.children.some(c => c.isActivePath);

    return (
      <div className="flex flex-col items-center select-none" key={`${node.low}-${node.high}`}>
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={node.isActive ? {
            scale: [1, 1.05, 1],
            opacity: 1,
            boxShadow: theme === 'washi'
              ? '0 0 10px rgba(179,106,66,0.3)'
              : theme === 'cyberpunk'
              ? '0 0 15px rgba(250,204,21,0.5)'
              : theme === 'nordic'
              ? '0 0 15px rgba(56,189,248,0.5)'
              : '0 0 15px rgba(6,182,212,0.5)'
          } : {
            scale: 1,
            opacity: 1,
            boxShadow: '0 0 0px rgba(0,0,0,0)'
          }}
          transition={node.isActive ? {
            repeat: Infinity,
            duration: 2,
            ease: "easeInOut"
          } : {
            type: 'spring',
            stiffness: 300,
            damping: 25
          }}
          className={`px-3 py-1.5 rounded-lg text-[10px] font-mono border font-bold flex flex-col items-center gap-0.5 ${
            node.isActive ? colors.activeNode : colors.inactiveNode
          }`}
        >
          <span>{node.label}</span>
          <span className="text-[8px] opacity-60 font-semibold">
            N = {node.high - node.low + 1}
          </span>
        </motion.div>
        {node.children.length > 0 && (
          <div className="flex flex-col items-center w-full mt-2">
            {/* Vertical connector line going down from parent */}
            <div className={`h-3 w-[2px] ${
              hasActiveChild
                ? `border-l-2 ${colors.activeConnector}`
                : `border-l border-dashed ${colors.connector}`
            }`} />
            
            {/* Children row */}
            <div className="flex flex-row justify-center gap-8 relative pt-3">
              {node.children.map((child, childIdx) => {
                const isLeftChild = childIdx === 0;
                const isRightChild = childIdx === 1;
                const hasTwoChildren = node.children.length === 2;

                return (
                  <div key={`${child.low}-${child.high}`} className="flex flex-col items-center relative">
                    {/* Vertical connector line rising above child */}
                    <div className={`absolute -top-3 h-3 w-[2px] left-1/2 -translate-x-1/2 ${
                      child.isActivePath
                        ? `border-l-2 ${colors.activeConnector}`
                        : `border-l border-dashed ${colors.connector}`
                    }`} />
                    
                    {/* Horizontal connector line linking child to the center gap */}
                    {hasTwoChildren && isLeftChild && (
                      <div className={`absolute -top-3 left-1/2 right-[-16px] h-[2px] ${
                        child.isActivePath
                          ? `border-t-2 ${colors.activeConnector}`
                          : `border-t border-dashed ${colors.connector}`
                      }`} />
                    )}
                    
                    {hasTwoChildren && isRightChild && (
                      <div className={`absolute -top-3 left-[-16px] right-1/2 h-[2px] ${
                        child.isActivePath
                          ? `border-t-2 ${colors.activeConnector}`
                          : `border-t border-dashed ${colors.connector}`
                      }`} />
                    )}

                    {renderNode(child)}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <BentoCard
      id="recursion-tree-panel"
      title="Recursion Tree"
      subtitle="Visualizing divide-and-conquer partition ranges"
      icon={<GitBranch size={18} />}
      theme={theme === 'washi' ? 'light' : 'dark'}
      animateHover={false}
      className="w-full"
    >
      <div className="flex justify-center py-4 overflow-x-auto w-full min-h-[120px]">
        {renderNode(treeData)}
      </div>
    </BentoCard>
  );
}
