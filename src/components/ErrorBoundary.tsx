/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Top-level safety net. Most crashes here originate from a hand-edited or
 * stale share link (an invalid `algo`, a garbage `speed`), so the recovery
 * action clears the query string rather than just offering to retry.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  // This project has no @types/react installed, so TS falls back to inferring
  // React's types straight from its untyped JS bundle — which loses the
  // `props` instance member entirely. `declare` asserts the type without
  // re-emitting an assignment, so it doesn't clobber what `super(props)`
  // sets at runtime.
  declare props: ErrorBoundaryProps;
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: { componentStack: string }) {
    console.error('SortClash crashed:', error, info.componentStack);
  }

  handleReset = () => {
    window.location.href = window.location.pathname;
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center gap-4 bg-[#030712] text-slate-200 font-sans text-center px-6">
          <p className="text-lg font-semibold">Something went wrong.</p>
          <p className="text-sm text-slate-400 max-w-sm">
            The link you followed may point at an invalid state. Resetting clears the URL and starts fresh.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="px-4 py-2 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/30 transition-colors"
          >
            Reset SortClash
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
