import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, ShieldAlert, RotateCcw } from 'lucide-react';
import { createWorkerSandboxHost } from '../core/bridge/workerSandbox';

const SandboxedModuleView = ({ manifest, bridge }) => {
  const [schema, setSchema] = useState(null);
  const [status, setStatus] = useState('booting');
  const [statusReason, setStatusReason] = useState('');
  const [restartNonce, setRestartNonce] = useState(0);
  const hostRef = useRef(null);

  useEffect(() => {
    setStatus('booting');
    setStatusReason('');
    const host = createWorkerSandboxHost({
      manifest,
      bridge,
      onUiUpdate: (nextSchema) => setSchema(nextSchema),
      onStatusChange: (nextStatus, reason) => {
        setStatus(nextStatus);
        if (reason) setStatusReason(reason);
      },
    });
    hostRef.current = host;
    return () => {
      host.dispose();
      hostRef.current = null;
    };
  }, [manifest, bridge, restartNonce]);

  const dispatch = (actionId, payload = {}) => {
    hostRef.current?.dispatchAction(actionId, payload);
  };

  if (status === 'terminated-timeout' || status === 'terminated-rate-limit' || status === 'error') {
    return (
      <div className="w-full h-full bg-[#040712] flex items-center justify-center p-6 font-mono">
        <div className="max-w-md rounded-2xl bg-rose-950/30 border border-rose-500/40 p-5 space-y-3 text-center">
          <ShieldAlert className="w-8 h-8 text-rose-400 mx-auto" />
          <h2 className="text-sm font-black uppercase text-rose-200">
            Worker Sandbox Circuit-Breaker Triggered
          </h2>
          <p className="text-xs font-sans text-rose-100/80">{statusReason || 'Sandbox terminated.'}</p>
          <button
            type="button"
            onClick={() => setRestartNonce((n) => n + 1)}
            className="px-4 py-2 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/40 border border-cyan-400 text-cyan-100 text-xs font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart Sandboxed Worker</span>
          </button>
        </div>
      </div>
    );
  }

  if (!schema) {
    return (
      <div className="w-full h-full bg-[#040712] flex items-center justify-center font-mono text-xs text-cyan-300">
        Initializing Isolated Web Worker Sandbox for {manifest.name}...
      </div>
    );
  }

  const kpis = schema.nodes.filter((n) => n.type === 'kpi');
  const controls = schema.nodes.filter((n) => n.type !== 'kpi');

  return (
    <div className="min-h-full bg-[#040712] text-slate-100 p-4 md:p-6 font-mono space-y-4 overflow-y-auto">
      <div className="rounded-2xl bg-[#081022] border border-emerald-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>SDK PHASE 2 // ISOLATED WEB WORKER SANDBOX</span>
          </div>
          <h1 className="text-lg font-black text-white mt-0.5">
            {manifest.badge} {schema.title}
          </h1>
          {schema.subtitle && <p className="text-xs font-sans text-slate-400 mt-0.5">{schema.subtitle}</p>}
        </div>
        <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-bold uppercase">
          Zero DOM / Store Access
        </span>
      </div>

      {kpis.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {kpis.map((kpi) => (
            <div key={kpi.id} className="rounded-xl bg-[#081022] border border-white/10 p-3">
              <div className="text-[10px] uppercase text-slate-400">{kpi.label}</div>
              <div className="text-base font-black text-cyan-300 mt-1">
                {kpi.value}
                {kpi.unit ? <span className="text-[11px] font-normal text-slate-400 ml-1">{kpi.unit}</span> : null}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3">
        {controls.map((node) => {
          if (node.type === 'slider') {
            return (
              <div key={node.id} className="rounded-xl bg-[#081022] border border-white/10 p-3 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor={`sb-${node.id}`} className="text-slate-300">
                    {node.label}
                  </label>
                  <strong className="text-cyan-300">
                    {node.value} {node.unit || ''}
                  </strong>
                </div>
                <input
                  id={`sb-${node.id}`}
                  type="range"
                  min={node.min}
                  max={node.max}
                  step={node.step}
                  value={node.value}
                  onChange={(e) => dispatch(node.id, { value: Number(e.target.value) })}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            );
          }

          if (node.type === 'select') {
            return (
              <div key={node.id} className="rounded-xl bg-[#081022] border border-white/10 p-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-300">{node.label}</span>
                <div className="flex flex-wrap gap-1.5">
                  {node.options.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => dispatch(node.id, { value: opt.value })}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        node.value === opt.value
                          ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                          : 'bg-slate-900 border-white/10 text-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          }

          if (node.type === 'telemetry-bar') {
            return (
              <div key={node.id} className="rounded-xl bg-[#081022] border border-white/10 p-3 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">{node.label}</span>
                  <span className="text-emerald-300">{node.detail || `${node.percent}%`}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400" style={{ width: `${node.percent}%` }} />
                </div>
              </div>
            );
          }

          if (node.type === 'notice') {
            const cls =
              node.tone === 'error'
                ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                : node.tone === 'success'
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                : 'bg-slate-900/70 border-white/10 text-slate-300';
            return (
              <div key={node.id} className={`rounded-xl border p-3 text-xs ${cls}`}>
                {node.text}
              </div>
            );
          }

          if (node.type === 'button') {
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => dispatch(node.actionId)}
                className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase cursor-pointer border ${
                  node.variant === 'primary'
                    ? 'bg-emerald-500/25 hover:bg-emerald-500/40 border-emerald-400 text-emerald-100'
                    : 'bg-slate-900 hover:bg-slate-800 border-white/15 text-slate-200'
                }`}
              >
                {node.label}
              </button>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
};

export default SandboxedModuleView;
