export const PlasmaSkyVertexShader = `
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const PlasmaSkyFragmentShader = `
  uniform float time;
  varying vec3 vLocalPos;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.13, 0.29, 0.41));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0.0, 0.0, 0.0)), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
      mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.08 + vec3(time * 0.07, -time * 0.05, time * 0.06);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vLocalPos);
    float f1 = fbm(dir * 3.4 + vec3(time * 0.08, -time * 0.04, 0.0));
    float f2 = fbm(dir * 7.6 - vec3(0.0, time * 0.1, f1 * 1.4));

    // Domain-warped superfluid QCD filament caustic ridges
    float caustic = pow(max(0.0001, 1.0 - abs(sin(f1 * 6.2831 + f2 * 3.14) )), 3.0);

    // Concentric Baryon Acoustic Oscillation (BAO) sound-horizon interference waves
    float theta = acos(clamp(dir.y, -1.0, 1.0));
    float phi = atan(dir.z, dir.x);
    float bao = pow(max(0.0001, 0.5 + 0.5 * sin(theta * 9.0 + sin(phi * 4.0) * 1.6 - time * 1.4)), 4.0);

    vec3 deepVoidCrimson = vec3(0.045, 0.006, 0.065);
    vec3 quarkCrimson = vec3(0.42, 0.07, 0.14);
    vec3 gluonViolet = vec3(0.24, 0.06, 0.45);
    vec3 cherenkovBlue = vec3(0.05, 0.36, 0.62);
    vec3 photonGold = vec3(0.72, 0.48, 0.16);

    vec3 col = mix(deepVoidCrimson, quarkCrimson, smoothstep(0.28, 0.78, f1));
    col = mix(col, gluonViolet, smoothstep(0.35, 0.85, f2) * 0.65);
    col += mix(cherenkovBlue, photonGold, caustic) * caustic * 0.36;
    col += mix(cherenkovBlue, photonGold, 0.4) * bao * smoothstep(0.4, 0.88, f2) * 0.28;

    gl_FragColor = vec4(min(col, vec3(0.72)), 1.0);
  }
`;

export const PlasmaVertexShader = `
  attribute float size;
  attribute float seed;
  varying vec3 vColor;
  varying float vEnergy;
  varying float vSeed;
  uniform float time;

  void main() {
    vColor = color;
    vSeed = seed;

    // Coherent 3D Toroidal Magnetohydrodynamic (MHD) Superfluid Flow around Z-axis furnace
    float rXZ = max(length(position.xz), 0.1);
    float majorR = 26.0;
    float tubeOffset = rXZ - majorR;
    float poloidalAng = atan(position.y, tubeOffset) + time * (0.55 + seed * 0.35);
    float minorR = length(vec2(tubeOffset, position.y));

    float flowXZ = majorR + cos(poloidalAng) * minorR;
    float flowY = sin(poloidalAng) * minorR;

    float baseAzimuth = atan(position.z, position.x) + time * (0.18 + seed * 0.12 + 3.0 / (rXZ + 8.0));
    vec3 mhdPos = vec3(
      cos(baseAzimuth) * flowXZ + sin(time * 1.4 + seed * 12.0) * 1.4,
      flowY + cos(time * 1.2 + position.x * 0.15) * 1.2,
      sin(baseAzimuth) * flowXZ + sin(time * 1.5 + seed * 8.0) * 1.4
    );

    vec4 mvPosition = modelViewMatrix * vec4(mhdPos, 1.0);
    vEnergy = 0.5 + 0.5 * sin(time * 5.0 + seed * 24.0 + rXZ * 0.2);

    float isHadronNode = step(0.86, seed);
    gl_PointSize = clamp(
      size * mix(1.0, 1.5 + vEnergy * 0.35, isHadronNode) * (95.0 / max(-mvPosition.z, 5.0)),
      1.5,
      7.5
    );
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const PlasmaFragmentShader = `
  varying vec3 vColor;
  varying float vEnergy;
  varying float vSeed;
  uniform sampler2D pointTexture;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = exp(-dist * 10.0);
    float halo = 1.0 - smoothstep(0.05, 0.5, dist);
    float isHadronNode = step(0.86, vSeed);

    vec3 coreWhite = vec3(1.0, 0.94, 0.82);
    vec3 col = mix(vColor, coreWhite, core * (0.45 + isHadronNode * 0.45) + vEnergy * 0.2);
    float intensity = 0.55 + core * 0.65 + isHadronNode * 0.35;

    gl_FragColor = vec4(col * intensity, halo * 0.52);
  }
`;

export const ConfinementBubbleVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const ConfinementBubbleFragmentShader = `
  uniform float time;
  uniform float pulse;
  uniform vec3 rimColor;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float fresnel = pow(max(0.0001, 1.0 - max(dot(vNormal, vViewDir), 0.0)), 2.8);
    float alpha = clamp(fresnel * (0.35 + pulse * 0.45), 0.0, 0.78);
    if (alpha < 0.01) discard;
    vec3 col = mix(rimColor, vec3(1.0, 0.88, 0.55), pulse * 0.6);
    gl_FragColor = vec4(col, alpha);
  }
`;
