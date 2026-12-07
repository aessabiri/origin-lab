import React, { Component, Suspense, lazy, useEffect, useMemo } from 'react';
import { Puzzle, Rocket, AlertTriangle } from 'lucide-react';
import { useStore } from '../store.js';
import { getModuleById } from '../core/bridge/moduleRegistry';
import { createModuleBridge } from '../core/bridge/createModuleBridge';
import SandboxedModuleView from './SandboxedModuleView.jsx';

class ModuleErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected module runtime error.',
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.moduleId !== this.props.moduleId && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full bg-[#03060e] flex items-center justify-center p-6 font-mono">
          <div className="max-w-md rounded-2xl bg-rose-950/30 border border-rose-500/40 p-5 space-y-3 text-center">
            <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto" />
            <h2 className="text-sm font-bold uppercase text-rose-200">
              Module Sandbox Isolated a Runtime Error
            </h2>
            <p className="text-xs font-sans text-rose-100/80">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={this.props.onReturnToCockpit}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase cursor-pointer"
            >
              Return to Starship Bridge
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const CommunityModuleHost = ({ moduleId }) => {
  const setCurrentView = useStore((s) => s.setCurrentView);
  const setIsDeckMapOpen = useStore((s) => s.setIsDeckMapOpen);

  const manifest = useMemo(() => getModuleById(moduleId), [moduleId]);

  const bridgeHandle = useMemo(() => {
    if (!manifest) return null;
    return createModuleBridge(manifest);
  }, [manifest]);

  const isWorkerSandbox = manifest?.executionMode === 'worker-sandbox';

  const LazyModuleComponent = useMemo(() => {
    if (!manifest || isWorkerSandbox || typeof manifest.entryPoint !== 'function') return null;
    return lazy(manifest.entryPoint);
  }, [manifest, isWorkerSandbox]);

  useEffect(() => {
    return () => {
      bridgeHandle?.dispose();
    };
  }, [bridgeHandle]);

  if (!manifest || !bridgeHandle || (!isWorkerSandbox && !LazyModuleComponent)) {
    return (
      <div className="w-full h-full bg-[#03060e] flex flex-col items-center justify-center gap-3 font-mono text-slate-300 p-6">
        <Puzzle className="w-8 h-8 text-cyan-400" />
        <p className="text-xs uppercase tracking-wider">
          Module &ldquo;{moduleId}&rdquo; is not registered in the Payload Expansion Bay.
        </p>
        <button
          type="button"
          onClick={() => setCurrentView('universe')}
          className="px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-xs font-bold uppercase cursor-pointer"
        >
          Return to Bridge
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-[#03060e] overflow-hidden">
      <div className="h-9 px-3 bg-[#060b17] border-b border-cyan-500/25 flex items-center justify-between gap-2 font-mono text-[10px] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-bold uppercase">
            {isWorkerSandbox ? '🔒 WORKER SANDBOX' : '🧩 Payload Module'}
          </span>
          <span className="font-bold text-white truncate">
            {manifest.badge} {manifest.name}
          </span>
          <span className="text-slate-500 hidden sm:inline">v{manifest.version}</span>
        </div>
        <button
          type="button"
          onClick={() => setIsDeckMapOpen(true)}
          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-slate-300 hover:text-cyan-200 flex items-center gap-1 cursor-pointer shrink-0"
        >
          <Rocket className="w-3 h-3" />
          <span>Decks &amp; Modules</span>
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">
        <ModuleErrorBoundary
          moduleId={manifest.id}
          onReturnToCockpit={() => setCurrentView('universe')}
        >
          {isWorkerSandbox ? (
            <SandboxedModuleView manifest={bridgeHandle.manifest} bridge={bridgeHandle.bridge} />
          ) : (
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center font-mono text-xs text-cyan-300">
                  Loading {manifest.name}...
                </div>
              }
            >
              <LazyModuleComponent manifest={bridgeHandle.manifest} bridge={bridgeHandle.bridge} />
            </Suspense>
          )}
        </ModuleErrorBoundary>
      </div>
    </div>
  );
};

export default CommunityModuleHost;
