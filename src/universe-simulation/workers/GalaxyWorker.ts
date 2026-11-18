/**
 * Web Worker for procedural 4-arm Grand-Design Spiral Galaxy generation.
 * Offloads mathematical star distributions for disk & barred triaxial bulge.
 */

self.onmessage = (e: MessageEvent) => {
  const { config, starCount, coreCount } = e.data;

  // 1. Generate Disk & 4-Arm Spiral Density Wave Stars
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const starSiz = new Float32Array(starCount);
  const starProx = new Float32Array(starCount);

  const innerCol = { r: 1.0, g: 0.84, b: 0.52 }; // Warm G/K inner disk
  const midCol = { r: 0.94, g: 0.96, b: 1.0 };   // Young white-blue arm ridges
  const outerCol = { r: 0.42, g: 0.72, b: 1.0 }; // Hot O/B outer spiral arms

  for (let i = 0; i < starCount; i++) {
    const i3 = i * 3;
    // Bias radial density smoothly from core out to radius
    const radius = Math.pow(Math.random(), 0.82) * config.radius;
    const spinAngle = Math.log(1.0 + radius * 0.45) * config.spin * 1.45;
    const branchAngle = ((i % config.branches) / config.branches) * Math.PI * 2;

    const scatterScale = config.randomness * (0.35 * config.radius + radius);
    const randomX =
      Math.pow(Math.random(), config.randomnessPower) *
      (Math.random() < 0.5 ? 1 : -1) *
      scatterScale;
    const randomZ =
      Math.pow(Math.random(), config.randomnessPower) *
      (Math.random() < 0.5 ? 1 : -1) *
      scatterScale;
    const verticalDisp = (Math.random() - 0.5) * (1.25 / (radius * 0.25 + 1.0));

    starPos[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
    starPos[i3 + 1] = verticalDisp;
    starPos[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

    const t = radius / config.radius;
    if (t < 0.38) {
      const k = t / 0.38;
      starCol[i3] = innerCol.r + (midCol.r - innerCol.r) * k;
      starCol[i3 + 1] = innerCol.g + (midCol.g - innerCol.g) * k;
      starCol[i3 + 2] = innerCol.b + (midCol.b - innerCol.b) * k;
    } else {
      const k = (t - 0.38) / 0.62;
      starCol[i3] = midCol.r + (outerCol.r - midCol.r) * k;
      starCol[i3 + 1] = midCol.g + (outerCol.g - midCol.g) * k;
      starCol[i3 + 2] = midCol.b + (outerCol.b - midCol.b) * k;
    }

    starSiz[i] = 0.35 + Math.pow(Math.random(), 2.2) * 1.35;
    const radialScatter = (Math.abs(randomX) + Math.abs(randomZ)) / Math.max(scatterScale, 0.001);
    starProx[i] = Math.max(0.0, 1.0 - radialScatter);
  }

  // 2. Generate Barred Triaxial Galactic Bulge Stars
  const corePos = new Float32Array(coreCount * 3);
  const coreCol = new Float32Array(coreCount * 3);
  const coreSiz = new Float32Array(coreCount);
  for (let i = 0; i < coreCount; i++) {
    const i3 = i * 3;
    const r = 0.85 + Math.pow(Math.random(), 1.6) * (config.coreRadius - 0.85);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    // Subtle triaxial bar elongation along X
    corePos[i3] = r * Math.sin(phi) * Math.cos(theta) * 1.45;
    corePos[i3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.52;
    corePos[i3 + 2] = r * Math.cos(phi) * 0.85;

    const mix = Math.random();
    coreCol[i3] = 1.0;
    coreCol[i3 + 1] = 0.92 - mix * 0.28;
    coreCol[i3 + 2] = 0.68 - mix * 0.42;
    coreSiz[i] = 0.3 + Math.random() * 0.65;
  }

  self.postMessage(
    {
      starPos,
      starCol,
      starSiz,
      starProx,
      corePos,
      coreCol,
      coreSiz
    },
    [
      starPos.buffer,
      starCol.buffer,
      starSiz.buffer,
      starProx.buffer,
      corePos.buffer,
      coreCol.buffer,
      coreSiz.buffer
    ] as any
  );
};
