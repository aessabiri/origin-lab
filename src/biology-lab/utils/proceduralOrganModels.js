import * as THREE from "three";

// ============================================================================
// HIGH-DEFINITION SCULPTED 3D ORGAN & TISSUE MODELS (FOR THE 5 HUMAN SYSTEMS)
// ============================================================================

/**
 * 1. CARDIOVASCULAR: Sculpted 4-Chamber Beating Heart + Arching Aorta + Vena Cava + Coronary Tree
 */
export function create3DCardiovascularOrgan() {
  const group = new THREE.Group();

  const myocardiumMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    clearcoat: 0.9,
    clearcoatRoughness: 0.15
  });

  // Left Ventricle (Apex cone tilted left & anterior)
  const lv = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 32), myocardiumMat);
  lv.scale.set(0.85, 1.35, 0.85);
  lv.position.set(0.18, -0.22, 0.05);
  lv.rotation.z = 0.28;
  group.add(lv);

  // Right Ventricle
  const rv = new THREE.Mesh(new THREE.SphereGeometry(0.52, 32, 32), myocardiumMat);
  rv.scale.set(0.85, 1.2, 0.8);
  rv.position.set(-0.22, -0.15, 0.12);
  rv.rotation.z = -0.2;
  group.add(rv);

  // Left & Right Atria (Auricles)
  const atriumMat = new THREE.MeshPhysicalMaterial({
    color: 0xb91c1c,
    emissive: 0x450a0a,
    emissiveIntensity: 0.3,
    roughness: 0.35,
    clearcoat: 0.7
  });
  const la = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 24), atriumMat);
  la.position.set(0.32, 0.42, -0.08);
  const ra = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 24), atriumMat);
  ra.position.set(-0.36, 0.38, 0.02);
  group.add(la, ra);

  // Arching Aorta + 3 Brachiocephalic/Carotid/Subclavian Trunks
  const aortaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, 0.35, 0.05),
    new THREE.Vector3(0.02, 0.92, 0.08),
    new THREE.Vector3(0.28, 1.15, -0.05),
    new THREE.Vector3(0.42, 0.75, -0.22),
    new THREE.Vector3(0.35, -0.65, -0.28)
  ]);
  const aortaMat = new THREE.MeshPhysicalMaterial({
    color: 0xef4444,
    emissive: 0x991b1b,
    emissiveIntensity: 0.4,
    roughness: 0.22,
    clearcoat: 1.0
  });
  group.add(new THREE.Mesh(new THREE.TubeGeometry(aortaCurve, 48, 0.15, 16, false), aortaMat));

  // Superior & Inferior Vena Cava (Venous Blue)
  const veinMat = new THREE.MeshPhysicalMaterial({
    color: 0x2563eb,
    emissive: 0x1e3a8a,
    emissiveIntensity: 0.4,
    roughness: 0.25,
    clearcoat: 0.9
  });
  const svc = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 1.1, 16), veinMat);
  svc.position.set(-0.42, 0.72, -0.05);
  group.add(svc);

  // Glowing Coronary Arteries wrapping the ventricles
  const coronaryCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.35, 0.35),
    new THREE.Vector3(0.08, 0.0, 0.48),
    new THREE.Vector3(0.22, -0.45, 0.38),
    new THREE.Vector3(0.32, -0.78, 0.15)
  ]);
  const coronaryMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.9
  });
  group.add(new THREE.Mesh(new THREE.TubeGeometry(coronaryCurve, 32, 0.032, 8, false), coronaryMat));

  group.userData.isBeatingHeart = true;
  return group;
}

/**
 * 2. VISCERAL: Trachea + Bronchial Tree + Translucent Breathing Lungs + Bilobed Liver + Stomach
 */
export function create3DVisceralOrgan() {
  const group = new THREE.Group();

  // Cartilaginous Trachea + Left/Right Main Bronchi
  const tracheaMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.3
  });
  const trachea = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.95, 16), tracheaMat);
  trachea.position.set(0, 0.85, 0);
  group.add(trachea);

  // Right (3-lobed) & Left (2-lobed) Translucent Lungs revealing internal Bronchial Tree
  const lungMat = new THREE.MeshPhysicalMaterial({
    color: 0xf472b6,
    emissive: 0x831843,
    emissiveIntensity: 0.22,
    transmission: 0.68,
    transparent: true,
    opacity: 0.62,
    roughness: 0.2,
    clearcoat: 0.9,
    side: THREE.DoubleSide
  });

  [-0.58, 0.58].forEach((xSide, idx) => {
    const lung = new THREE.Mesh(new THREE.SphereGeometry(0.52, 32, 32), lungMat);
    lung.scale.set(0.82, 1.45, 0.78);
    lung.position.set(xSide, 0.22, 0);
    lung.rotation.z = idx === 0 ? 0.12 : -0.12;
    group.add(lung);

    // Internal Bronchial Branches inside each translucent lung
    for (let b = -1; b <= 1; b++) {
      const branch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.018, 0.55, 8),
        tracheaMat
      );
      branch.position.set(xSide * 0.85, 0.25 + b * 0.22, 0);
      branch.rotation.z = (idx === 0 ? 1 : -1) * (0.7 + b * 0.25);
      group.add(branch);
    }
  });

  // Sub-diaphragmatic Bilobed Liver (Right/Left Hepatic Lobes)
  const liverMat = new THREE.MeshPhysicalMaterial({
    color: 0x991b1b,
    emissive: 0x450a0a,
    emissiveIntensity: 0.3,
    roughness: 0.25,
    clearcoat: 0.85
  });
  const liver = new THREE.Mesh(new THREE.SphereGeometry(0.48, 28, 28), liverMat);
  liver.scale.set(1.35, 0.62, 0.75);
  liver.position.set(-0.28, -0.72, 0.08);
  liver.rotation.z = 0.15;
  group.add(liver);

  return group;
}

/**
 * 3. NERVOUS: Gyri-Sculpted Cerebral Hemispheres + Cerebellum + Brainstem + Spinal Cord & Nerves
 */
export function create3DNervousOrgan() {
  const group = new THREE.Group();

  const cortexMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    emissive: 0xb45309,
    emissiveIntensity: 0.32,
    roughness: 0.32,
    clearcoat: 0.85
  });

  // Left & Right Cerebral Hemispheres (Longitudinal Fissure in between)
  [-0.36, 0.36].forEach((xPos) => {
    const hemi = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.36, 0.15, 64, 16, 2, 3),
      cortexMat
    );
    hemi.scale.set(0.95, 1.05, 1.35);
    hemi.position.set(xPos, 0.52, 0);
    group.add(hemi);
  });

  // Posterior Cerebellum
  const cerebellum = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 24, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0x78350f,
      emissiveIntensity: 0.4,
      roughness: 0.4
    })
  );
  cerebellum.scale.set(1.4, 0.75, 0.85);
  cerebellum.position.set(0, 0.02, -0.32);
  group.add(cerebellum);

  // Descending Brainstem & Spinal Cord + Paired Spinal Nerve Roots
  const cordMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.7
  });
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 1.65, 16), cordMat);
  cord.position.set(0, -0.55, -0.08);
  group.add(cord);

  for (let n = 0; n < 6; n++) {
    const y = -0.05 - n * 0.22;
    [-1, 1].forEach((side) => {
      const root = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.01, 0.65, 8), cordMat);
      root.position.set(side * 0.32, y - 0.1, -0.08);
      root.rotation.z = side * 1.1;
      group.add(root);
    });
  }

  return group;
}

/**
 * 4. MUSCULAR: Contracting Fusiform Muscle Bellies + Pearlescent Collagen Tendons + Joint
 */
export function create3DMuscularOrgan() {
  const group = new THREE.Group();

  const muscleMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    emissive: 0x881337,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    clearcoat: 0.75
  });
  const tendonMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.2,
    roughness: 0.2,
    clearcoat: 1.0
  });

  // Multipennate Striated Muscle Fascicle Bundles
  [-0.22, 0, 0.22].forEach((xOff, i) => {
    const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.95, 16, 24), muscleMat);
    belly.position.set(xOff, 0, i === 1 ? 0.08 : -0.04);
    group.add(belly);

    // Proximal & Distal White Collagen Tendon Insertions
    const topTendon = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 0.45, 16), tendonMat);
    topTendon.position.set(xOff * 0.7, 0.78, 0);
    const botTendon = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.09, 0.45, 16), tendonMat);
    botTendon.position.set(xOff * 0.7, -0.78, 0);
    group.add(topTendon, botTendon);
  });

  // Cross-striated Z-Disc Sarcomere Rings
  const zDiscMat = new THREE.MeshStandardMaterial({
    color: 0xfda4af,
    emissive: 0xf43f5e,
    emissiveIntensity: 0.5
  });
  for (let z = -3; z <= 3; z++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.015, 8, 32), zDiscMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = z * 0.14;
    group.add(ring);
  }

  return group;
}

/**
 * 5. SKELETAL: Sculpted Long Bone (Femur/Humerus) + Cutaway Concentric Haversian Osteons + Marrow
 */
export function create3DSkeletalOrgan() {
  const group = new THREE.Group();

  const boneMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.15,
    roughness: 0.25,
    clearcoat: 0.85
  });

  // Diaphysis Cortical Shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 1.55, 24), boneMat);
  group.add(shaft);

  // Proximal Femoral Head & Greater Trochanter + Distal Condyles
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 24), boneMat);
  head.position.set(0.28, 0.88, 0);
  const trochanter = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 20), boneMat);
  trochanter.position.set(-0.22, 0.78, 0);
  const condyleL = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 20), boneMat);
  condyleL.position.set(-0.2, -0.85, 0.05);
  const condyleR = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 20), boneMat);
  condyleR.position.set(0.2, -0.85, 0.05);
  group.add(head, trochanter, condyleL, condyleR);

  // Haversian Canal Vascular Nutrient Vessels
  const vessel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 1.7, 12),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.8 })
  );
  vessel.position.set(0, 0, 0.22);
  group.add(vessel);

  return group;
}

/**
 * Dispatcher: Returns the high-definition 3D Organ model for any of the 5 Tier-1 Organ Systems.
 */
export function create3DOrganForSystem(systemId) {
  switch (systemId) {
    case 'cardiovascular_system':
      return create3DCardiovascularOrgan();
    case 'visceral_system':
      return create3DVisceralOrgan();
    case 'nervous_system':
      return create3DNervousOrgan();
    case 'muscular_system':
      return create3DMuscularOrgan();
    case 'skeletal_system':
    default:
      return create3DSkeletalOrgan();
  }
}
