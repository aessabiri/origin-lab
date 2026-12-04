import React, { useEffect, useRef } from 'react';
import { useBioStore } from '../../store';
import { useBioSimulation } from '../../hooks/useBioSimulation';
import { usePlanetaryStore } from '../../../store/planetaryStore';
import { useStore } from '../../../store';
import { cosmicAudio } from '../../../utils/cosmicAudioBus';

const DIET_META = {
  2: { label: 'Phototroph', color: '#10b981', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' },
  0: { label: 'Chemo / Herbivore', color: '#38bdf8', badge: 'bg-sky-500/20 text-sky-300 border-sky-400/40' },
  1: { label: 'Predator', color: '#f43f5e', badge: 'bg-rose-500/20 text-rose-300 border-rose-400/40' },
};

function createStarterColony(worldSize) {
  const cx = (worldSize?.width || 800) / 2;
  const cy = (worldSize?.height || 800) / 2;
  const agents = [];
  const specs = [
    { diet: 2, count: 6, color: '#10b981', radius: 11, speed: 1.1, sense: 90, metabolism: 0.08 },
    { diet: 0, count: 5, color: '#38bdf8', radius: 12, speed: 1.8, sense: 135, metabolism: 0.11 },
    { diet: 1, count: 3, color: '#f43f5e', radius: 16, speed: 1.5, sense: 150, metabolism: 0.14 },
  ];

  let idx = 0;
  for (const spec of specs) {
    for (let i = 0; i < spec.count; i++) {
      const angle = (idx / 14) * Math.PI * 2 + Math.random() * 0.4;
      const r = 60 + Math.random() * 210;
      agents.push({
        id: `microbe-${spec.diet}-${idx}-${Date.now()}`,
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        radius: spec.radius + (Math.random() - 0.5) * 2,
        energy: 155 + Math.random() * 45,
        color: spec.color,
        genome: {
          diet: spec.diet,
          speed: Number((spec.speed + (Math.random() - 0.5) * 0.3).toFixed(2)),
          sense: Math.round(spec.sense + (Math.random() - 0.5) * 25),
          metabolism: spec.metabolism,
        },
      });
      idx++;
    }
  }

  const foodItems = Array.from({ length: 24 }).map((_, i) => {
    const a = Math.random() * Math.PI * 2;
    const dist = Math.sqrt(Math.random()) * 320;
    return {
      id: `init-food-${i}-${Date.now()}`,
      x: cx + Math.cos(a) * dist,
      y: cy + Math.sin(a) * dist,
      energy: 20,
      eaten: false,
    };
  });

  return { agents, foodItems };
}

const DarwinianPetriDish = () => {
  const canvasRef = useRef(null);
  const agents = useBioStore((s) => s.agents) || [];
  const foodItems = useBioStore((s) => s.foodItems) || [];
  const toxins = useBioStore((s) => s.toxins) || [];
  const soup = useBioStore((s) => s.soup) || { glucose: 0, aminoAcids: 0, lipids: 0 };
  const worldSize = useBioStore((s) => s.worldSize) || { width: 800, height: 800 };
  const environment = useBioStore((s) => s.environment) || { temperature: 37, nutrients: 80, radiation: 0 };
  const stressTrial = useBioStore((s) => s.stressTrial) || { active: false, certified: false, message: '' };
  const isRunning = useBioStore((s) => s.isRunning);
  const selectedAgentId = useBioStore((s) => s.selectedAgentId);

  const toggleRunning = useBioStore((s) => s.toggleRunning);
  const setIsRunning = useBioStore((s) => s.setIsRunning);
  const setAgents = useBioStore((s) => s.setAgents);
  const setFoodItems = useBioStore((s) => s.setFoodItems);
  const setToxins = useBioStore((s) => s.setToxins);
  const updateSoup = useBioStore((s) => s.updateSoup);
  const setSelectedAgentId = useBioStore((s) => s.setSelectedAgentId);
  const startStressTrial = useBioStore((s) => s.startStressTrial);

  // Mount the live 2D Darwinian simulation engine
  useBioSimulation();

  const handleInoculateColony = () => {
    const { agents: starterAgents, foodItems: starterFood } = createStarterColony(worldSize);
    setAgents(starterAgents);
    setFoodItems(starterFood);
    setToxins([]);
    updateSoup({ glucose: Math.max(120, soup.glucose || 0) });
    setIsRunning(true);
    cosmicAudio.playPulse(480);
  };

  // Auto-inoculate on first open if dish is empty, and pause cleanly on unmount
  useEffect(() => {
    if ((useBioStore.getState().agents || []).length === 0) {
      const { agents: starterAgents, foodItems: starterFood } = createStarterColony(
        useBioStore.getState().worldSize
      );
      useBioStore.getState().setAgents(starterAgents);
      useBioStore.getState().setFoodItems(starterFood);
      useBioStore.getState().updateSoup({ glucose: Math.max(120, useBioStore.getState().soup?.glucose || 0) });
      useBioStore.getState().setIsRunning(true);
    }
    return () => {
      useBioStore.getState().setIsRunning(false);
    };
  }, []);

  // 2D Dark-Field Microscopy Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext?.('2d');
    if (!ctx) return;

    const W = worldSize.width || 800;
    const H = worldSize.height || 800;
    const cx = W / 2;
    const cy = H / 2;
    const dishR = Math.min(W, H) / 2 - 14;

    ctx.clearRect(0, 0, W, H);

    // Dark-field petri dish fluid background
    const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, dishR);
    grad.addColorStop(0, '#091a2a');
    grad.addColorStop(0.75, '#050c17');
    grad.addColorStop(1, '#02050b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, dishR, 0, Math.PI * 2);
    ctx.fill();

    // Subtle microscopy reticle
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, dishR, 0, Math.PI * 2);
    ctx.arc(cx, cy, dishR * 0.65, 0, Math.PI * 2);
    ctx.arc(cx, cy, dishR * 0.32, 0, Math.PI * 2);
    ctx.moveTo(cx - dishR, cy);
    ctx.lineTo(cx + dishR, cy);
    ctx.moveTo(cx, cy - dishR);
    ctx.lineTo(cx, cy + dishR);
    ctx.stroke();

    // Toxins
    toxins.forEach((t) => {
      ctx.fillStyle = 'rgba(168, 85, 247, 0.16)';
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.radius || 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Nutrient Glucose Granules
    ctx.fillStyle = '#34d399';
    foodItems.forEach((f) => {
      if (f.eaten) return;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Living Microbial Agents
    agents.forEach((a) => {
      if (a.energy <= 0) return;
      const diet = a.genome?.diet ?? 0;
      const baseColor = DIET_META[diet]?.color || a.color || '#38bdf8';
      const r = a.radius || 10;

      // Flagellum / velocity tail
      const vx = a.vx || 0;
      const vy = a.vy || 0;
      ctx.strokeStyle = baseColor;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(a.x - vx * 7, a.y - vy * 7);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Cell body & membrane
      ctx.fillStyle = baseColor;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(a.x, a.y, r + 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.92;
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.arc(a.x, a.y, r, 0, Math.PI * 2);
      ctx.fill();

      // Inner nucleus / organelle dot
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(a.x, a.y, Math.max(2.2, r * 0.32), 0, Math.PI * 2);
      ctx.fill();

      // Selected ring
      if (a.id === selectedAgentId) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(a.x, a.y, r + 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  }, [agents, foodItems, toxins, worldSize, selectedAgentId]);

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = (worldSize.width || 800) / Math.max(1, rect.width);
    const scaleY = (worldSize.height || 800) / Math.max(1, rect.height);
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    let closest = null;
    let bestD2 = 30 * 30;
    for (const a of agents) {
      if (a.energy <= 0) continue;
      const d2 = (a.x - x) ** 2 + (a.y - y) ** 2;
      if (d2 < bestD2) {
        bestD2 = d2;
        closest = a;
      }
    }
    setSelectedAgentId(closest ? closest.id : null);
  };

  const livingAgents = agents.filter((a) => a.energy > 0);
  const photoCount = livingAgents.filter((a) => a.genome?.diet === 2).length;
  const herbCount = livingAgents.filter((a) => a.genome?.diet === 0).length;
  const carnCount = livingAgents.filter((a) => a.genome?.diet === 1).length;
  const selectedAgent = livingAgents.find((a) => a.id === selectedAgentId) || livingAgents[0] || null;

  const handleSeedFittestToEarth = () => {
    if (livingAgents.length === 0) return;
    const fittest = [...livingAgents].sort(
      (a, b) =>
        (b.energy + (b.genome?.speed || 1) * 25 + (b.genome?.sense || 100) * 0.2) -
        (a.energy + (a.genome?.speed || 1) * 25 + (a.genome?.sense || 100) * 0.2)
    )[0];

    const diet = fittest.genome?.diet ?? 2;
    const fitnessScore = Math.min(
      100,
      Math.round(70 + (fittest.genome?.speed || 1) * 8 + (stressTrial.certified ? 15 : 0))
    );
    const organism = {
      name: `Darwinian LUCA (${DIET_META[diet]?.label || 'Protocell'})`,
      traits: {
        phototroph: diet === 2 || photoCount > 0,
        chemotroph: true,
        fitness: fitnessScore,
      },
      genome: fittest.genome,
    };

    usePlanetaryStore.getState().seedPlanet(organism);
    cosmicAudio.playSynthesisChord();
    useStore
      .getState()
      .showMessage(`🌍 Seeded evolved ${organism.name} (Fitness ${fitnessScore}%) into Earth's Archean Ocean!`);
  };

  return (
    <div
      data-testid="darwinian-petri-dish"
      className="col-span-12 grid grid-cols-12 gap-3 min-h-0 h-full"
    >
      {/* Left 8 Cols: Dark-Field Microscopy Canvas */}
      <div className="col-span-12 lg:col-span-8 bg-[#050a14] rounded-2xl border border-emerald-500/30 p-3 flex flex-col items-center justify-center relative min-h-[380px] overflow-hidden">
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/70 border border-emerald-500/30 font-mono text-[9px] text-emerald-300 font-bold uppercase tracking-wider">
          🔬 DARWINIAN MICROBIAL PETRI DISH • {livingAgents.length} LIVING CELLS
        </div>
        <div className="absolute top-3 right-3 flex items-center gap-2 px-2.5 py-1 rounded-lg bg-black/70 border border-white/10 font-mono text-[9px]">
          <span className="text-emerald-300">● Photo {photoCount}</span>
          <span className="text-sky-300">● Herb {herbCount}</span>
          <span className="text-rose-300">● Pred {carnCount}</span>
        </div>

        <canvas
          ref={canvasRef}
          width={worldSize.width || 800}
          height={worldSize.height || 800}
          onClick={handleCanvasClick}
          className="w-full max-w-[540px] aspect-square cursor-crosshair rounded-full"
        />

        <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center text-[9px] font-mono text-slate-400 pointer-events-none">
          <span>Temp: {environment.temperature}°C • Nutrients: {environment.nutrients}% • UV: {environment.radiation}%</span>
          <span>Glucose Soup: <strong className="text-emerald-300">{Math.round(soup.glucose || 0)}</strong></span>
        </div>
      </div>

      {/* Right 4 Cols: Darwinian Selection Controls & Genome Inspector */}
      <div className="col-span-12 lg:col-span-4 bg-[#090f1d] rounded-2xl border border-cyan-500/25 p-4 flex flex-col gap-3 overflow-y-auto custom-scrollbar">
        <div>
          <h3 className="text-xs font-mono font-black text-emerald-300 uppercase tracking-widest">
            Emergent Natural Selection
          </h3>
          <p className="text-[10px] font-mono text-slate-400 mt-0.5">
            Live O(N) spatial-hash foraging, predation, and mitosis with random trait mutations.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={toggleRunning}
            className={`px-3 py-2 rounded-xl font-mono text-[10px] font-bold uppercase border cursor-pointer transition-all ${
              isRunning
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
            }`}
          >
            {isRunning ? '⏸ Pause Dish' : '▶ Run Dish'}
          </button>
          <button
            type="button"
            onClick={handleInoculateColony}
            className="px-3 py-2 rounded-xl font-mono text-[10px] font-bold uppercase border bg-cyan-500/15 border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
          >
            🧬 Inoculate Colony
          </button>
          <button
            type="button"
            onClick={() => updateSoup({ glucose: (soup.glucose || 0) + 50 })}
            className="px-3 py-2 rounded-xl font-mono text-[10px] font-bold uppercase border bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60 cursor-pointer"
          >
            🍬 +50 Glucose
          </button>
          <button
            type="button"
            onClick={() =>
              setToxins([
                ...toxins,
                {
                  id: `tox-${Date.now()}`,
                  x: 240 + Math.random() * 320,
                  y: 240 + Math.random() * 320,
                  radius: 42,
                },
              ])
            }
            className="px-3 py-2 rounded-xl font-mono text-[10px] font-bold uppercase border bg-purple-950/60 border-purple-500/40 text-purple-300 hover:bg-purple-900/60 cursor-pointer"
          >
            ☢️ +Toxin Pressure
          </button>
        </div>

        {/* 30s Bioreactor Stress Trial */}
        <div className="p-3 rounded-xl bg-[#050a14] border border-amber-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-amber-300 uppercase">
              🔥 30s Stress Certification
            </span>
            {stressTrial.certified && (
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[8.5px] font-mono font-bold">
                CERTIFIED ✓
              </span>
            )}
          </div>
          <div className="text-[9.5px] font-mono text-slate-300">{stressTrial.message}</div>
          <button
            type="button"
            onClick={startStressTrial}
            disabled={stressTrial.active || livingAgents.length === 0}
            className="w-full py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 border border-amber-400/50 text-amber-200 font-mono text-[10px] font-bold uppercase cursor-pointer"
          >
            {stressTrial.active ? 'Trial Running...' : 'Start Thermal / UV / Starvation Trial'}
          </button>
        </div>

        {/* Selected Microbe Genome Telemetry */}
        {selectedAgent && (
          <div className="p-3 rounded-xl bg-[#050a14] border border-cyan-500/25 space-y-1.5 font-mono text-[10px]">
            <div className="flex items-center justify-between">
              <span className="text-cyan-300 font-bold uppercase">Inspected Genotype</span>
              <span className={`px-1.5 py-0.5 rounded border text-[8.5px] font-bold ${DIET_META[selectedAgent.genome?.diet ?? 0]?.badge}`}>
                {DIET_META[selectedAgent.genome?.diet ?? 0]?.label}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-slate-300 text-[9.5px]">
              <div>Speed: <strong className="text-white">{(selectedAgent.genome?.speed || 1).toFixed(2)}</strong></div>
              <div>Sense: <strong className="text-white">{Math.round(selectedAgent.genome?.sense || 100)} µm</strong></div>
              <div>BMR: <strong className="text-white">{(selectedAgent.genome?.metabolism || 0.1).toFixed(2)}</strong></div>
              <div>ATP: <strong className="text-emerald-300">{Math.round(selectedAgent.energy)}</strong></div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleSeedFittestToEarth}
          disabled={livingAgents.length === 0}
          className="mt-auto w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-mono font-black text-[10px] uppercase tracking-wider shadow-lg hover:brightness-110 disabled:opacity-40 cursor-pointer"
        >
          🌍 Seed Fittest Survivor to Earth
        </button>
      </div>
    </div>
  );
};

export default DarwinianPetriDish;
