import * as THREE from 'three';

export function addEmitterBaseAndBeam(rig, parentGroup, localPos, hexColor) {
  const emitterGroup = new THREE.Group();
  emitterGroup.position.copy(localPos);

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.056, 0.014, 24),
    rig.trimMat
  );
  emitterGroup.add(pad);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.0035, 8, 28),
    new THREE.MeshBasicMaterial({ color: hexColor, transparent: true, opacity: 0.78 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.009;
  emitterGroup.add(ring);

  const coneBeam = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.16, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: hexColor,
      transparent: true,
      opacity: 0.075,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  coneBeam.rotation.x = Math.PI;
  coneBeam.position.y = 0.08;
  coneBeam.raycast = () => {};
  emitterGroup.add(coneBeam);

  parentGroup.add(emitterGroup);
  return emitterGroup;
}

export function registerHoloHitProxy(rig, parent, radius, userData) {
  const proxy = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 10, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  proxy.userData = { isCockpitHologram: true, ...userData };
  parent.add(proxy);
  rig.interactiveHolograms.push(proxy);
}

export function buildCockpitHolograms(rig) {
  // 1. LEFT CONSOLE: 3D Bohr Quantum Atom + 3D Molecular Crystal Lattice
  const atomEmitter = addEmitterBaseAndBeam(
    rig,
    rig.leftWing,
    new THREE.Vector3(-0.165, 0.295, -0.005),
    0x38bdf8
  );
  const atomGroup = new THREE.Group();
  atomGroup.position.y = 0.105;
  const nucleus = new THREE.Mesh(
    new THREE.SphereGeometry(0.02, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  );
  atomGroup.add(nucleus);

  const electronPivots = [];
  for (let i = 0; i < 3; i++) {
    const orbitPivot = new THREE.Group();
    orbitPivot.rotation.set(0.75 + i * 0.65, i * 1.05, i * 0.45);
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.0022, 6, 36),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending
      })
    );
    orbitPivot.add(orbitRing);

    const electron = new THREE.Mesh(
      new THREE.SphereGeometry(0.0075, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    orbitPivot.add(electron);
    electronPivots.push({ pivot: orbitPivot, electron, radius: 0.068, speed: 2.2 + i * 0.8 });
    atomGroup.add(orbitPivot);
  }
  registerHoloHitProxy(rig, atomGroup, 0.085, {
    id: 'holo_particle',
    action: 'launch_lab',
    targetView: 'particle',
    consoleSide: 'left',
    icon: '⚛️',
    shortTitle: 'PHYSICS',
    label: 'Physics Lab'
  });
  atomEmitter.add(atomGroup);

  const chemEmitter = addEmitterBaseAndBeam(
    rig,
    rig.leftWing,
    new THREE.Vector3(0.165, 0.295, -0.005),
    0x34d399
  );
  const latticeGroup = new THREE.Group();
  latticeGroup.position.y = 0.105;
  const latticeCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.056, 0),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    })
  );
  latticeGroup.add(latticeCore);
  const innerAtom = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.85 })
  );
  latticeGroup.add(innerAtom);
  registerHoloHitProxy(rig, latticeGroup, 0.085, {
    id: 'holo_chemistry',
    action: 'launch_lab',
    targetView: 'chemistry',
    consoleSide: 'left',
    icon: '⚗️',
    shortTitle: 'CHEMISTRY',
    label: 'Chemistry Lab'
  });
  chemEmitter.add(latticeGroup);

  // 2. CENTER PEDESTAL: 3D Holographic Planet Orrery Projector
  const orreryEmitter = addEmitterBaseAndBeam(
    rig,
    rig.centerPedestal,
    new THREE.Vector3(0, 0.255, -0.005),
    0xc084fc
  );
  const orreryGroup = new THREE.Group();
  orreryGroup.position.y = 0.1;
  const holoPlanetWire = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 16, 12),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending
    })
  );
  orreryGroup.add(holoPlanetWire);

  const holoPlanetRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.082, 0.0025, 6, 36),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending
    })
  );
  holoPlanetRing.rotation.x = Math.PI * 0.42;
  orreryGroup.add(holoPlanetRing);

  const holoProbe = new THREE.Mesh(
    new THREE.SphereGeometry(0.009, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  orreryGroup.add(holoProbe);
  registerHoloHitProxy(rig, orreryGroup, 0.09, {
    id: 'holo_planet_orrery',
    action: 'cycle_planet_or_era',
    consoleSide: 'center',
    icon: '🪐',
    shortTitle: 'SCAN WORLD',
    label: 'Cycle World / Era'
  });
  orreryEmitter.add(orreryGroup);

  // 3. RIGHT CONSOLE: 3D DNA Double Helix + Beating Cardiac Core + Biosphere Shell
  const bioEmitter = addEmitterBaseAndBeam(
    rig,
    rig.rightWing,
    new THREE.Vector3(-0.21, 0.295, -0.005),
    0x2dd4bf
  );
  const dnaGroup = new THREE.Group();
  dnaGroup.position.y = 0.105;
  const rungGeo = new THREE.CylinderGeometry(0.002, 0.002, 0.052, 6);
  const nucGeo = new THREE.SphereGeometry(0.006, 8, 8);
  const strandMatA = new THREE.MeshBasicMaterial({ color: 0x2dd4bf });
  const strandMatB = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (let i = 0; i < 8; i++) {
    const y = (i - 3.5) * 0.017;
    const angle = i * 0.75;
    const dx = Math.cos(angle) * 0.026;
    const dz = Math.sin(angle) * 0.026;
    const n1 = new THREE.Mesh(nucGeo, strandMatA);
    n1.position.set(dx, y, dz);
    dnaGroup.add(n1);
    const n2 = new THREE.Mesh(nucGeo, strandMatB);
    n2.position.set(-dx, y, -dz);
    dnaGroup.add(n2);
    const rung = new THREE.Mesh(rungGeo, strandMatA);
    rung.position.set(0, y, 0);
    rung.rotation.z = Math.PI / 2;
    rung.rotation.y = -angle;
    dnaGroup.add(rung);
  }
  registerHoloHitProxy(rig, dnaGroup, 0.08, {
    id: 'holo_biology',
    action: 'launch_lab',
    targetView: 'biology',
    consoleSide: 'right',
    icon: '🧬',
    shortTitle: 'BIOLOGY',
    label: 'Biology Lab'
  });
  bioEmitter.add(dnaGroup);

  const anatEmitter = addEmitterBaseAndBeam(
    rig,
    rig.rightWing,
    new THREE.Vector3(0.0, 0.295, -0.005),
    0xf43f5e
  );
  const heartGroup = new THREE.Group();
  heartGroup.position.y = 0.105;
  const heartCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.036, 1),
    new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      wireframe: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending
    })
  );
  heartGroup.add(heartCore);
  registerHoloHitProxy(rig, heartGroup, 0.08, {
    id: 'holo_anatomy',
    action: 'launch_lab',
    targetView: 'anatomy',
    consoleSide: 'right',
    icon: '🫀',
    shortTitle: 'ANATOMY',
    label: 'Anatomy Lab'
  });
  anatEmitter.add(heartGroup);

  const planetEmitter = addEmitterBaseAndBeam(
    rig,
    rig.rightWing,
    new THREE.Vector3(0.21, 0.295, -0.005),
    0x60a5fa
  );
  const domeGroup = new THREE.Group();
  domeGroup.position.y = 0.095;
  const bioDome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.05, 1),
    new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending
    })
  );
  domeGroup.add(bioDome);
  registerHoloHitProxy(rig, domeGroup, 0.08, {
    id: 'holo_planetary',
    action: 'launch_lab',
    targetView: 'planetary',
    consoleSide: 'right',
    icon: '🌍',
    shortTitle: 'PLANET',
    label: 'Planetary Biosphere'
  });
  planetEmitter.add(domeGroup);

  return {
    atomGroup,
    electronPivots,
    latticeGroup,
    orreryGroup,
    holoPlanetWire,
    holoProbe,
    dnaGroup,
    heartGroup,
    domeGroup
  };
}

export function animateCockpitHolograms(rig, dt) {
  const { holoRig, screenAnimTime, pendingTelemetry } = rig;
  if (holoRig.atomGroup) {
    holoRig.atomGroup.rotation.y += dt * 0.55;
    holoRig.electronPivots?.forEach((ep, i) => {
      const ang = screenAnimTime * ep.speed + i * 2.1;
      ep.electron.position.set(Math.cos(ang) * ep.radius, Math.sin(ang) * ep.radius, 0);
    });
  }
  if (holoRig.latticeGroup) {
    holoRig.latticeGroup.rotation.y -= dt * 0.85;
    holoRig.latticeGroup.rotation.x = Math.sin(screenAnimTime * 0.9) * 0.35;
  }
  if (holoRig.orreryGroup) {
    holoRig.holoPlanetWire.rotation.y += dt * 0.65;
    const habit = pendingTelemetry?.targetPlanet?.habitabilityScore ?? 88;
    holoRig.holoPlanetWire.material.color.setHex(habit > 50 ? 0x34d399 : 0xfb923c);
    const pAng = screenAnimTime * 1.8;
    holoRig.holoProbe.position.set(
      Math.cos(pAng) * 0.082,
      0.01 * Math.sin(pAng),
      Math.sin(pAng) * 0.082
    );
  }
  if (holoRig.dnaGroup) {
    holoRig.dnaGroup.rotation.y += dt * 1.45;
  }
  if (holoRig.heartGroup) {
    const pulse = 1.0 + Math.pow(Math.max(0, Math.sin(screenAnimTime * 4.5)), 8) * 0.24;
    holoRig.heartGroup.scale.setScalar(pulse);
    holoRig.heartGroup.rotation.y += dt * 0.5;
  }
  if (holoRig.domeGroup) {
    holoRig.domeGroup.rotation.y -= dt * 0.45;
  }
}
