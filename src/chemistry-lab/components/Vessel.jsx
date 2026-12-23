import React, { useEffect, useMemo, useState } from 'react';
import { useChemistryStore } from '../store';
import { MATTER_DEFINITIONS } from '../../constants/matterRegistry';
import { VESSEL_STATS } from '../data/constants';
import { calculatePH, calculateMixtureColor, calculatePrecipitates, calculateMultiPhase, resolveStoichiometricDose } from '../logic/chemistry';
import QuantityModal from './QuantityModal';
import Condenser from './Condenser';
import VesselVisuals from './VesselVisuals';
import VesselControls from './VesselControls';
import VesselMonitor from './VesselMonitor';

const Vessel = ({ id, hasTempControl, hasPressureControl, hasCondenser }) => {
  const vessel = useChemistryStore(state => state.vessels[id]);
  const addToVessel = useChemistryStore(state => state.addToVessel);
  const bottleVessel = useChemistryStore(state => state.bottleVessel);
  const repairVessel = useChemistryStore(state => state.repairVessel);
  const upgradeVessel = useChemistryStore(state => state.upgradeVessel);
  const selectedVesselId = useChemistryStore(state => state.selectedVesselId);
  const setSelectedVesselId = useChemistryStore(state => state.setSelectedVesselId);
  const quickDoseMode = useChemistryStore(state => state.quickDoseMode);
  const use3DGlassware = useChemistryStore(state => state.use3DGlassware);
  const buretteTitrant = useChemistryStore(state => state.buretteTitrant);
  const setBuretteTitrant = useChemistryStore(state => state.setBuretteTitrant);
  const dripTitrant = useChemistryStore(state => state.dripTitrant);
  const pourVesselInto = useChemistryStore(state => state.pourVesselInto);
  const vesselsMap = useChemistryStore(state => state.vessels);

  const pourTargets = useMemo(
    () =>
      Object.values(vesselsMap || {}).filter(
        (v) => v && v.id !== id && v.status !== 'broken' && v.isOpen
      ),
    [vesselsMap, id]
  );

  const isSelected = selectedVesselId === id;

  const [modalState, setModalState] = useState({ isOpen: false, chemicalId: null });
  const [showUpgradeMenu, setShowUpgradeMenu] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [pourTargetId, setPourTargetId] = useState(pourTargets[0]?.id || '');

  useEffect(() => {
    if (pourTargets.length === 0) {
      if (pourTargetId) setPourTargetId('');
    } else if (!pourTargets.some((t) => t.id === pourTargetId)) {
      setPourTargetId(pourTargets[0].id);
    }
  }, [pourTargets, pourTargetId]);
  
  const currentStats = VESSEL_STATS[vessel?.type || (id === 'chamber' ? 'reinforced' : 'glass')] || VESSEL_STATS.glass;

  if (!vessel) return null;

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (vessel.status === 'broken') return;
    if (!vessel.isOpen) return; 
    let chemicalId = e.dataTransfer.getData('chemicalId');
    if (!chemicalId) {
      const rawText = e.dataTransfer.getData('text/plain');
      if (rawText) {
        try {
          const parsed = JSON.parse(rawText);
          if (parsed?.type && MATTER_DEFINITIONS[parsed.type]) {
            chemicalId = parsed.type;
          }
        } catch {
          const trimmed = rawText.trim();
          if (MATTER_DEFINITIONS[trimmed]) {
            chemicalId = trimmed;
          }
        }
      }
    }
    if (chemicalId) {
      setSelectedVesselId(id);
      if (quickDoseMode === 'custom') {
        setModalState({ isOpen: true, chemicalId });
      } else {
        const amt =
          quickDoseMode === 'stoich'
            ? resolveStoichiometricDose(vessel.contents, chemicalId, 25)
            : Number(quickDoseMode) || 25;
        addToVessel(id, chemicalId, amt);
      }
    }
  };

  const handleConfirmPour = (amount) => {
    if (modalState.chemicalId) {
      addToVessel(id, modalState.chemicalId, amount);
    }
    setModalState({ isOpen: false, chemicalId: null });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const multiPhase = useMemo(() => {
    return calculateMultiPhase(vessel.contents || {}, vessel.temp, vessel.pressure);
  }, [vessel.contents, vessel.temp, vessel.pressure]);

  const totalVolume = Object.values(vessel.contents || {}).reduce((a, b) => a + b, 0);
  const fillPercentage = Math.min((totalVolume / (vessel.maxVol || 500)) * 100, 100);

  const phValue = multiPhase.phValue;
  const hasPrecipitate = multiPhase.hasPrecipitate;
  const fluidColor = multiPhase.aqueousColor;

  // Dynamic naming logic
  const mixtureName = useMemo(() => {
    if (hasPrecipitate) return 'Saturated / Precipitate';
    
    const entries = Object.entries(vessel.contents || {});
    if (entries.length === 0) return 'Empty Vessel';
    
    const sorted = entries.sort((a, b) => b[1] - a[1]);
    const dominantId = sorted[0][0];
    const dominant = MATTER_DEFINITIONS[dominantId];
    if (!dominant) return 'Unknown Substance';

    let effectiveState = dominant.state;
    if (dominant.meltingPoint !== undefined) {
      effectiveState = vessel.temp < dominant.meltingPoint ? 'solid' : 'liquid';
    }
    if (dominant.boilingPoint !== undefined && vessel.temp >= dominant.boilingPoint) {
      effectiveState = 'gas';
    }

    if (dominantId === 'water' && entries.length > 1 && effectiveState === 'liquid') {
      const soluteId = sorted[1][0];
      const solute = MATTER_DEFINITIONS[soluteId];
      return `Aq. ${solute?.name || 'Solution'}`;
    }
    
    if (effectiveState === 'solid') return `${dominant.name} (Solid)`;
    if (effectiveState === 'gas') return `${dominant.name} (Vapor)`;
    return `${dominant.name} Mix`;
  }, [vessel.contents, vessel.temp, hasPrecipitate]);

  const handleBottle = () => {
    bottleVessel(id);
  };

  // --- CRITICAL FAILURE DISPLAY ---
  if (vessel.status === 'broken') {
    return (
      <div className="flex flex-col items-center gap-4 p-6 bg-[#1a080c]/90 backdrop-blur-xl rounded-3xl border-2 border-rose-500/50 shadow-[0_0_40px_rgba(244,63,94,0.3)] min-w-[240px] h-[480px] justify-center relative overflow-hidden animate-fade-in">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(244,63,94,0.15)_0,transparent_70%)] pointer-events-none" />
        
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/40 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(244,63,94,0.4)] animate-bounce">
          💥
        </div>

        <div className="text-center space-y-1 relative z-10">
          <div className="text-rose-400 font-mono font-black text-xs tracking-widest uppercase">
            STRUCTURAL BREACH
          </div>
          <p className="text-[11px] text-slate-400 font-sans max-w-[200px] leading-snug">
            Vessel ruptured due to {vessel.pressure > currentStats.maxPress ? 'overpressure' : 'thermal shock'}.
          </p>
        </div>

        <div className="flex flex-col gap-2 w-full max-w-[180px] relative z-10 mt-2">
          <button 
            onClick={() => repairVessel(id)}
            className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-mono font-bold transition-all border border-slate-600 hover:border-slate-400 active:scale-95 shadow-lg"
          >
            Reconstruct Glassware
          </button>
          
          <button 
            onClick={() => setShowUpgradeMenu(true)}
            className="w-full py-2 px-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white rounded-xl text-xs font-mono font-black transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] active:scale-95"
          >
            Upgrade Alloy ⚙️
          </button>
        </div>

        {/* Upgrade Selection Modal */}
        {showUpgradeMenu && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md" onClick={() => setShowUpgradeMenu(false)}>
            <div className="bg-[#0b101f] p-6 rounded-3xl border border-slate-700 w-80 shadow-2xl space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="text-sm font-mono font-black uppercase text-slate-200">Select Apparatus Material</h3>
                <button onClick={() => setShowUpgradeMenu(false)} className="text-slate-400 hover:text-white">✕</button>
              </div>
              <div className="space-y-2">
                {Object.entries(VESSEL_STATS).map(([typeKey, stat]) => (
                  <button
                    key={typeKey}
                    onClick={() => { upgradeVessel(id, typeKey); setShowUpgradeMenu(false); }}
                    className="w-full text-left p-3 rounded-xl border border-slate-800 hover:border-emerald-500/50 bg-[#070d18] hover:bg-[#0c1628] transition-all flex flex-col gap-1"
                  >
                    <div className="font-bold text-xs text-slate-200">{stat.name}</div>
                    <div className="text-[10px] font-mono text-slate-500 flex justify-between">
                      <span>Max {stat.maxTemp}°C</span>
                      <span>Max {stat.maxPress} atm</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <QuantityModal 
        isOpen={modalState.isOpen}
        onClose={() => setModalState({ isOpen: false, chemicalId: null })}
        onConfirm={handleConfirmPour}
        chemicalName={MATTER_DEFINITIONS[modalState.chemicalId]?.name || 'Chemical'}
      />
      
      {/* Vessel Configuration / Upgrade Modal */}
      {showUpgradeMenu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md" onClick={() => setShowUpgradeMenu(false)}>
          <div className="bg-[#0c1222] p-6 rounded-3xl border border-emerald-500/30 w-88 shadow-[0_20px_60px_rgba(0,0,0,0.9)] space-y-4 animate-scale-up" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-100">Vessel Configuration</h3>
                <span className="text-[10px] text-slate-400">Upgrade material tolerances</span>
              </div>
              <button onClick={() => setShowUpgradeMenu(false)} className="text-slate-400 hover:text-white p-1">✕</button>
            </div>

            <div className="space-y-2.5">
              {Object.entries(VESSEL_STATS).map(([typeKey, stat]) => {
                const isSelected = (vessel.type || 'glass') === typeKey;
                return (
                  <button
                    key={typeKey}
                    onClick={() => { upgradeVessel(id, typeKey); setShowUpgradeMenu(false); }}
                    className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all relative overflow-hidden ${
                      isSelected 
                        ? 'bg-emerald-500/10 border-emerald-400/80 shadow-[0_0_15px_rgba(16,185,129,0.2)]' 
                        : 'bg-[#070c18] border-slate-800 hover:border-slate-600 hover:bg-[#0c1527]'
                    }`}
                  >
                    <div className="flex justify-between items-center relative z-10">
                      <span className={`font-mono font-bold text-xs ${isSelected ? 'text-emerald-300' : 'text-slate-200'}`}>
                        {stat.name}
                      </span>
                      {isSelected && <span className="text-emerald-400 text-xs font-black">ACTIVE</span>}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 mt-2 grid grid-cols-2 gap-2 relative z-10">
                      <span className="flex items-center gap-1">🌡️ Max: {stat.maxTemp}°C</span>
                      <span className="flex items-center gap-1">⏲️ Max: {stat.maxPress} atm</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      
      <div className="flex flex-col items-center gap-1.5 relative select-none">
        
        {/* Top Digital Telemetry Monitor */}
        <VesselMonitor 
          id={id}
          vessel={vessel}
          totalVolume={totalVolume}
          phValue={phValue}
          mixtureName={mixtureName}
          isSelected={isSelected}
          isCompact={!isSelected && Object.keys(vesselsMap || {}).length > 1}
          onConfigure={() => setShowUpgradeMenu(true)}
        />

        {/* Cable Connector Line */}
        <div className="w-1 h-3 bg-gradient-to-b from-slate-700 to-slate-800 z-0" />

        {/* Main Station Pedestal & Vessel Shell */}
        <div 
          onClick={() => setSelectedVesselId(id)}
          className={`flex flex-col items-center gap-3 p-4 bg-[#0a1020]/90 backdrop-blur-2xl rounded-3xl border-2 transition-all duration-300 shadow-[0_15px_40px_rgba(0,0,0,0.7)] min-w-[240px] z-10 relative group cursor-pointer ${
            isDragOver 
              ? 'border-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.4)] bg-[#0d1830]' 
              : isSelected
              ? 'border-cyan-400/70 shadow-[0_0_24px_rgba(34,211,238,0.2)]'
              : 'border-slate-800 hover:border-slate-700'
          }`}
        >
          
          {/* Reaction Glassware Area */}
          <div className={`flex items-end ${hasCondenser ? 'min-w-[210px] pr-10' : ''}`}>
            
            <div 
              className="relative w-36 h-44 z-10 flex items-center justify-center"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              
              {/* Glassware Procedural Visuals */}
              <VesselVisuals 
                variant={vessel.variant || 'flask'} 
                fillPercentage={fillPercentage} 
                fluidColor={fluidColor}
                hasPrecipitate={hasPrecipitate}
                temp={vessel.temp}
                activeVisual={vessel.activeVisual}
                multiPhase={multiPhase}
                isSelected={isSelected}
                use3DGlassware={use3DGlassware}
              >
                {/* Floating Harvest / Bottle Action Overlay */}
                {totalVolume > 0 && vessel.isOpen && (
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex flex-col items-center justify-center gap-2 pointer-events-auto backdrop-blur-[1px]">
                    <button 
                      onClick={handleBottle}
                      className="px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white text-[11px] font-mono font-black rounded-xl shadow-xl transform hover:scale-105 active:scale-95 transition-all border border-emerald-300/40"
                    >
                      BOTTLE SAMPLE ⚗️
                    </button>
                    {pourTargets.length > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          pourVesselInto(id, pourTargets[0].id, 0.5);
                        }}
                        className="px-3 py-1 bg-cyan-600/90 hover:bg-cyan-500 text-white text-[10px] font-mono font-bold rounded-lg shadow-lg border border-cyan-300/40 transition-all active:scale-95"
                        title={`Pour 50% into ${pourTargets[0].name}`}
                      >
                        🫗 Pour → {pourTargets[0].name.split(' ')[0]}
                      </button>
                    )}
                    <span className="text-[9px] font-mono text-emerald-200">
                      Yield: {Math.round(totalVolume)} mL
                    </span>
                  </div>
                )}
              </VesselVisuals>

              {/* Drag-over Reagent Guide */}
              {isDragOver && (
                <div className="absolute inset-0 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-500/10 flex items-center justify-center pointer-events-none animate-pulse">
                  <span className="text-[11px] font-mono font-black text-emerald-300 bg-[#060b17]/90 px-3 py-1 rounded-full border border-emerald-400/50">
                    DROP TO POUR
                  </span>
                </div>
              )}

            </div>
            
            {/* Attached Distillation Condenser */}
            {hasCondenser && <Condenser />}
          </div>

          {/* Compact Precision Titration Burette Strip (Selected Open Vessel) */}
          {isSelected && vessel.isOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded-xl bg-[#050a16] border border-cyan-500/25 px-2.5 py-1.5 flex items-center justify-between gap-1.5 text-[9.5px] font-mono"
            >
              <select
                aria-label="Titration Burette Titrant"
                value={buretteTitrant}
                onChange={(e) => setBuretteTitrant(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-1.5 py-0.5 text-[9.5px] text-cyan-200 cursor-pointer"
              >
                <option value="sodium-hydroxide">NaOH (Base)</option>
                <option value="hydrochloric-acid">HCl (Acid)</option>
                <option value="ammonia">NH₃ (Weak)</option>
              </select>
              <button
                type="button"
                onClick={() => dripTitrant(id, 2)}
                className="px-2 py-0.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-200 font-bold cursor-pointer"
                title="Drip 2 mL titrant from precision burette"
              >
                💧 +2mL
              </button>
              <button
                type="button"
                onClick={() => addToVessel(id, 'bromothymol-blue', 1)}
                className="px-1.5 py-0.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 font-bold cursor-pointer"
                title="Add Bromothymol Blue pH indicator"
              >
                +Ind
              </button>
            </div>
          )}

          {/* Touch-Friendly Harvest & Vessel-to-Vessel Transfer Bar */}
          {isSelected && vessel.isOpen && totalVolume > 0 && (
            <div
              aria-label="Vessel Transfer Controls"
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded-xl bg-[#050a16] border border-emerald-500/25 px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-1.5 text-[9.5px] font-mono"
            >
              <button
                type="button"
                onClick={handleBottle}
                className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-200 font-bold cursor-pointer"
                title={`Harvest ${Math.round(totalVolume)} mL into Universal Ledger`}
              >
                ⚗️ Bottle
              </button>
              {pourTargets.length > 0 && (
                <div className="flex items-center gap-1 min-w-0">
                  {pourTargets.length > 1 ? (
                    <select
                      aria-label="Pour Destination Vessel"
                      value={pourTargetId || pourTargets[0].id}
                      onChange={(e) => setPourTargetId(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-1 py-0.5 text-[9px] text-cyan-200 max-w-[92px] cursor-pointer"
                    >
                      {pourTargets.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-[9px] text-slate-400 truncate max-w-[64px]">
                      → {pourTargets[0].name.split(' ')[0]}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => pourVesselInto(id, pourTargetId || pourTargets[0].id, 0.5)}
                    className="px-1.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-200 font-bold cursor-pointer"
                    title="Transfer 50% of mixture"
                  >
                    🫗 50%
                  </button>
                  <button
                    type="button"
                    onClick={() => pourVesselInto(id, pourTargetId || pourTargets[0].id, 1.0)}
                    className="px-1.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/50 text-sky-200 font-bold cursor-pointer"
                    title="Transfer 100% of mixture"
                  >
                    All
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Bottom Hardware Controls Console (Full controls on selected or single vessel; compact summary on unselected multi-vessel benches) */}
          {isSelected || Object.keys(vesselsMap || {}).length <= 1 ? (
            <VesselControls 
              id={id}
              hasTempControl={hasTempControl}
              hasPressureControl={hasPressureControl}
              vessel={vessel}
              currentStats={currentStats}
            />
          ) : (
            <div className="w-full px-3 py-2 rounded-xl bg-[#040811] border border-white/[0.08] flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
              <span>{Math.round(vessel.temp ?? 20)}°C · {(vessel.pressure ?? 1).toFixed(1)} atm</span>
              <span className="text-cyan-300 font-bold">Click to control →</span>
            </div>
          )}
        </div>

      </div>
    </>
  );
};

export default React.memo(Vessel);