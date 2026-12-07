import type { SandboxUiSchema } from '../../core/bridge/types';

export interface OrbitalState {
  centralBody: 'Earth' | 'Mars' | 'Europa';
  parkingAltitudeKm: number;
  targetAltitudeKm: number;
  statusText: string;
  statusTone: 'info' | 'success' | 'error';
  tapesCompiled: number;
}

const BODIES = {
  Earth: { mu: 398600.4418, radiusKm: 6371 },
  Mars: { mu: 42828.37, radiusKm: 3389.5 },
  Europa: { mu: 3202.7, radiusKm: 1560.8 },
};

export function computeHohmannTransfer(
  bodyKey: keyof typeof BODIES,
  parkingAltKm: number,
  targetAltKm: number
) {
  const body = BODIES[bodyKey] || BODIES.Earth;
  const r1 = body.radiusKm + Math.max(100, parkingAltKm);
  const r2 = body.radiusKm + Math.max(200, targetAltKm);
  const aTransfer = 0.5 * (r1 + r2);

  const vCirc1 = Math.sqrt(body.mu / r1);
  const vCirc2 = Math.sqrt(body.mu / r2);
  const vTrans1 = Math.sqrt(body.mu * (2 / r1 - 1 / aTransfer));
  const vTrans2 = Math.sqrt(body.mu * (2 / r2 - 1 / aTransfer));

  const dv1 = Math.abs(vTrans1 - vCirc1);
  const dv2 = Math.abs(vCirc2 - vTrans2);
  const totalDv = dv1 + dv2;
  const vEscape = Math.sqrt((2 * body.mu) / r1);
  const transferHours = (Math.PI * Math.sqrt(Math.pow(aTransfer, 3) / body.mu)) / 3600;

  return {
    vCirc1: Number(vCirc1.toFixed(2)),
    vEscape: Number(vEscape.toFixed(2)),
    dv1: Number(dv1.toFixed(2)),
    dv2: Number(dv2.toFixed(2)),
    totalDv: Number(totalDv.toFixed(2)),
    transferHours: Number(transferHours.toFixed(2)),
  };
}

export function attachOrbitalKernel(ctx: {
  postMessage: (msg: unknown) => void;
  onMessage: (handler: (msg: unknown) => void) => void;
}) {
  let state: OrbitalState = {
    centralBody: 'Earth',
    parkingAltitudeKm: 400,
    targetAltitudeKm: 35786,
    statusText: 'Ready: Computes Vis-Viva & Hohmann Δv inside an isolated Web Worker.',
    statusTone: 'info',
    tapesCompiled: 0,
  };

  let reqSeq = 1;
  const pendingRpc = new Map<string, (res: { ok: boolean; result?: any; error?: string }) => void>();

  const callRpc = (method: string, args: Record<string, unknown> = {}) =>
    new Promise<{ ok: boolean; result?: any; error?: string }>((resolve) => {
      const reqId = `orb_${reqSeq++}`;
      pendingRpc.set(reqId, resolve);
      ctx.postMessage({ type: 'RPC_REQ', reqId, method, args });
    });

  const renderUi = () => {
    const calc = computeHohmannTransfer(
      state.centralBody,
      state.parkingAltitudeKm,
      state.targetAltitudeKm
    );
    const schema: SandboxUiSchema = {
      title: 'Keplerian Orbital & Vis-Viva Telemetry Solver',
      subtitle:
        'Runs 100% inside a Phase 2 Web Worker Sandbox — communicates with Origin Lab exclusively via capability-checked postMessage RPC.',
      nodes: [
        { type: 'kpi', id: 'v_circ', label: 'Parking Velocity', value: String(calc.vCirc1), unit: 'km/s' },
        { type: 'kpi', id: 'v_esc', label: 'Escape Velocity', value: String(calc.vEscape), unit: 'km/s' },
        { type: 'kpi', id: 'dv_tot', label: 'Hohmann Total Δv', value: String(calc.totalDv), unit: 'km/s' },
        { type: 'kpi', id: 't_half', label: 'Transfer Time', value: String(calc.transferHours), unit: 'hr' },
        {
          type: 'select',
          id: 'set_body',
          label: 'Central Gravitational Body',
          value: state.centralBody,
          options: [
            { value: 'Earth', label: 'Earth' },
            { value: 'Mars', label: 'Mars' },
            { value: 'Europa', label: 'Europa' },
          ],
        },
        {
          type: 'slider',
          id: 'set_parking',
          label: 'Parking Orbit Altitude',
          min: 200,
          max: 2000,
          step: 50,
          value: state.parkingAltitudeKm,
          unit: 'km',
        },
        {
          type: 'slider',
          id: 'set_target',
          label: 'Target Orbit Altitude',
          min: 1000,
          max: 42000,
          step: 500,
          value: state.targetAltitudeKm,
          unit: 'km',
        },
        {
          type: 'telemetry-bar',
          id: 'dv_split',
          label: 'Burn 1 vs Burn 2 Δv Ratio',
          percent: calc.totalDv > 0 ? Math.round((calc.dv1 / calc.totalDv) * 100) : 50,
          detail: `Δv1 ${calc.dv1} km/s • Δv2 ${calc.dv2} km/s`,
        },
        { type: 'notice', id: 'status', text: state.statusText, tone: state.statusTone },
        {
          type: 'button',
          id: 'compile_ephemeris',
          actionId: 'compile_ephemeris',
          label: `Compile Kepler Ephemeris Tape (Built: ${state.tapesCompiled})`,
          variant: 'primary',
        },
      ],
    };
    ctx.postMessage({ type: 'UI_RENDER', schema });
  };

  ctx.onMessage(async (raw: any) => {
    if (!raw || typeof raw !== 'object') return;
    if (raw.type === 'RPC_RES' && typeof raw.reqId === 'string') {
      const resolver = pendingRpc.get(raw.reqId);
      if (resolver) {
        pendingRpc.delete(raw.reqId);
        resolver({ ok: Boolean(raw.ok), result: raw.result, error: raw.error });
      }
      return;
    }

    if (raw.type === 'INIT') {
      if (raw.savedState && typeof raw.savedState === 'object') {
        state = { ...state, ...raw.savedState };
      }
      renderUi();
      return;
    }

    if (raw.type === 'ACTION') {
      if (raw.actionId === 'set_body' && raw.payload?.value in BODIES) {
        state = { ...state, centralBody: raw.payload.value };
        await callRpc('save.setState', { state });
        renderUi();
      } else if (raw.actionId === 'set_parking') {
        state = { ...state, parkingAltitudeKm: Number(raw.payload?.value) || 400 };
        await callRpc('save.setState', { state });
        renderUi();
      } else if (raw.actionId === 'set_target') {
        state = { ...state, targetAltitudeKm: Number(raw.payload?.value) || 35786 };
        await callRpc('save.setState', { state });
        renderUi();
      } else if (raw.actionId === 'compile_ephemeris') {
        const consumed = await callRpc('ledger.consumeBatch', {
          inputs: [{ category: 'artifacts', type: 'starship-cpu-lab.guidance_cpu_ic', amount: 1 }],
        });
        if (!consumed.ok || !consumed.result) {
          state = {
            ...state,
            statusText:
              'Need 1× starship-cpu-lab.guidance_cpu_ic (fabricate in Guidance CPU Lab or switch to Sandbox).',
            statusTone: 'error',
          };
          renderUi();
          return;
        }
        const calc = computeHohmannTransfer(
          state.centralBody,
          state.parkingAltitudeKm,
          state.targetAltitudeKm
        );
        const emitted = await callRpc('ledger.emitArtifact', {
          artifactId: 'orbital-mechanics-worker.kepler_ephemeris_tape',
          amount: 1,
          metadata: { centralBody: state.centralBody, totalDvKmS: calc.totalDv },
        });
        if (emitted.ok) {
          state = {
            ...state,
            tapesCompiled: state.tapesCompiled + 1,
            statusText: `Compiled ${emitted.result} (${state.centralBody} Hohmann Δv = ${calc.totalDv} km/s).`,
            statusTone: 'success',
          };
          await callRpc('audio.playChime', { freq: 880, duration: 0.14 });
          await callRpc('save.setState', { state });
        }
        renderUi();
      }
    }
  });
}
