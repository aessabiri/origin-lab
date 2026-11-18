export const AbstractVoidVertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vPosition = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vViewDir = normalize(worldPos.xyz - cameraPosition);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const AbstractVoidFragmentShader = `
  uniform float time;
  uniform float symmetryCharge;
  uniform float discoveryFactor;
  uniform float vortexStrength;
  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.23));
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
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.07 + vec3(time * 0.04, -time * 0.03, time * 0.05);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vPosition);
    float twist = sin(dir.y * 5.0 + time * 0.25) * (0.45 + symmetryCharge * 0.8 + vortexStrength * 0.6);
    float ct = cos(twist);
    float st = sin(twist);
    vec3 warped = vec3(
      dir.x * ct - dir.z * st,
      dir.y + cos(dir.x * 3.0 - time * 0.2) * 0.25,
      dir.x * st + dir.z * ct
    );

    float foam1 = fbm(warped * 3.5 + vec3(0.0, time * 0.06, -time * 0.04));
    float foam2 = fbm(warped * 7.2 - vec3(time * 0.08, 0.0, foam1 * 1.3));

    float calabiA = abs(sin(warped.x * 11.0 + foam1 * 6.28 + time * 0.35) * cos(warped.y * 9.0 - foam2 * 5.0));
    float ribbon = smoothstep(0.06, 0.0, abs(calabiA - 0.42)) * 0.55;

    float latBase = max(0.0001, sin(dot(warped, vec3(7.0, 11.0, 13.0)) + time * 0.5 + foam2 * 3.0));
    float lattice = pow(latBase, 14.0);

    vec3 deepMetaViolet = vec3(0.015, 0.005, 0.045);
    vec3 abyssTeal = vec3(0.005, 0.032, 0.042);
    vec3 phaseMagenta = vec3(0.42, 0.06, 0.62);
    vec3 tachyonicCyan = vec3(0.05, 0.58, 0.78);
    vec3 antiVoidGold = vec3(0.75, 0.46, 0.12);

    vec3 color = mix(deepMetaViolet, abyssTeal, foam1);
    color += mix(phaseMagenta, tachyonicCyan, foam2) * ribbon * (0.5 + discoveryFactor * 0.45);
    color += tachyonicCyan * lattice * 0.32;

    float invPulse = smoothstep(0.68, 0.82, foam2);
    color = mix(color, vec3(0.85, 0.82, 0.95) - color * 0.8, invPulse * (0.1 + symmetryCharge * 0.28));
    color += antiVoidGold * pow(max(0.0001, foam2 - 0.55), 2.0) * symmetryCharge * 1.4;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const MultiverseVertexShader = `
  varying vec2 vUv;
  varying vec3 vViewDir;
  varying vec3 vPosition;
  varying vec3 vWorldNormal;
  void main() {
    vUv = uv;
    vPosition = position;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vViewDir = normalize(worldPos.xyz - cameraPosition);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const MultiverseFragmentShader = `
  uniform float time;
  uniform float collapseFocus;
  uniform float vortexStrength;
  uniform float discoveryFactor;
  uniform float energyIntensity;
  uniform float symmetryCharge;

  varying vec2 vUv;
  varying vec3 vViewDir;
  varying vec3 vPosition;
  varying vec3 vWorldNormal;

  float map(vec3 p) {
    vec3 z = p;
    float dr = 1.0;
    float r = 0.0;
    float power = 8.0 + symmetryCharge * 10.0 + 1.5 * sin(time * 0.35);
    for (int i = 0; i < 6; i++) {
      r = max(length(z), 0.0001);
      if (r > 2.2) break;
      float theta = acos(clamp(z.z / r, -1.0, 1.0));
      float phi = atan(z.y, z.x);
      dr = pow(max(r, 0.0001), power - 1.0) * power * dr + 1.0;
      float zr = pow(max(r, 0.0001), power);
      theta = theta * power;
      phi = phi * power + symmetryCharge * 1.25;
      z = zr * vec3(sin(theta) * cos(phi), sin(phi) * sin(theta), cos(theta));
      z += p;
    }
    return 0.5 * log(max(r, 0.0001)) * r / max(dr, 0.0001);
  }

  vec3 getNormal(vec3 p) {
    float h = 0.0025;
    vec2 k = vec2(1.0, -1.0);
    return normalize(
      k.xyy * map(p + k.xyy * h) +
      k.yyx * map(p + k.yyx * h) +
      k.yxy * map(p + k.yxy * h) +
      k.xxx * map(p + k.xxx * h)
    );
  }

  void main() {
    vec3 viewRay = normalize(vViewDir);
    vec3 nWorld = normalize(vWorldNormal);
    float fresnelRim = pow(max(0.0001, 1.0 - abs(dot(nWorld, -viewRay))), 2.6);
    float horizonReveal = smoothstep(0.22, 0.85, discoveryFactor);

    // Outer sphere skips expensive fractal raymarching when still far away in cosmic void
    if (horizonReveal < 0.02) {
      vec3 outerHorizon = vec3(0.004, 0.002, 0.012) + vec3(0.28, 0.08, 0.65) * fresnelRim * 0.85;
      gl_FragColor = vec4(outerHorizon, 0.98);
      return;
    }

    float angY = vortexStrength * 4.5 + time * 0.22 + symmetryCharge * 2.2;
    float angX = time * 0.14 + symmetryCharge * 0.7;
    mat2 rotY = mat2(cos(angY), -sin(angY), sin(angY), cos(angY));
    mat2 rotX = mat2(cos(angX), -sin(angX), sin(angX), cos(angX));

    vec3 rd = viewRay;
    rd.xz *= rotY;
    rd.yz *= rotX;

    vec3 ro = vec3(0.0, 0.0, 1.95) - vec3(0.0, 0.0, collapseFocus * 1.15);
    ro.xz *= rotY;
    ro.yz *= rotX;

    float t = 0.0;
    float maxD = 3.6;
    float minDist = 1.0;
    int steps = 0;

    // 40-step adaptive Mandelbulb raymarch with early bounding bailout for locked 60 FPS
    for (int i = 0; i < 40; i++) {
      vec3 p = ro + rd * t;
      if (length(p) > 2.5 && t > 1.8) break;
      float d = map(p);
      minDist = min(minDist, abs(d));
      if (d < 0.003 || t > maxD) break;
      t += d * 0.9;
      steps = i;
    }

    vec3 fractalCol = vec3(0.0);
    if (t < maxD) {
      vec3 p = ro + rd * t;
      vec3 n = getNormal(p);
      vec3 l = normalize(vec3(3.0, 4.0, 3.0) - p);
      float diff = max(dot(n, l), 0.0);
      float mFresnel = pow(max(0.0001, 1.0 - max(dot(n, -rd), 0.0)), 3.0);
      float stepGlow = float(steps) / 40.0;

      vec3 coldPalette = 0.5 + 0.5 * cos(time * 0.3 + p.xyx * 2.6 + vec3(0.2, 2.0, 4.1));
      vec3 chargePalette = mix(vec3(0.1, 0.72, 0.96), vec3(0.95, 0.42, 0.14), 0.5 + 0.5 * sin(length(p) * 9.0 - time * 4.0));
      vec3 baseCol = mix(coldPalette, chargePalette, symmetryCharge * 0.65);

      fractalCol = baseCol * (diff * 0.95 + 0.12);
      fractalCol += vec3(0.2, 0.7, 0.95) * mFresnel * (0.75 + symmetryCharge * 0.6);
      fractalCol += vec3(0.85, 0.28, 0.65) * stepGlow * (0.45 + energyIntensity * 0.45);
      fractalCol += vec3(0.95, 0.75, 0.4) * exp(-minDist * 18.0) * symmetryCharge * 0.45;
    } else {
      float aura = exp(-minDist * 8.0);
      fractalCol = mix(vec3(0.08, 0.02, 0.18), vec3(0.1, 0.65, 0.95), aura) * (0.35 + aura * 0.75 + symmetryCharge * 0.35);
    }

    fractalCol = min(fractalCol, vec3(0.82));
    vec3 blackHorizonCol = vec3(0.004, 0.002, 0.012) + mix(vec3(0.28, 0.08, 0.65), vec3(0.1, 0.78, 0.95), symmetryCharge) * fresnelRim * 0.85;

    vec3 finalCol = mix(blackHorizonCol, fractalCol, horizonReveal);
    float finalFade = 1.0 - smoothstep(0.95, 1.0, collapseFocus);
    float alpha = mix(0.98, 0.94, horizonReveal) * finalFade;

    gl_FragColor = vec4(finalCol * finalFade, alpha);
  }
`;

export const InflationCoreVertexShader = `
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;
  void main() {
    vLocalPos = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const InflationCoreFragmentShader = `
  uniform float time;
  uniform float cooling;
  uniform float opacity;
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 nPos = normalize(vLocalPos);
    float boil = noise(nPos * 5.5 + vec3(time * 0.9, -time * 0.7, time * 0.6)) * 0.6
               + noise(nPos * 12.0 - vec3(time * 1.4, time * 1.1, 0.0)) * 0.4;

    float fresnel = pow(max(0.0001, 1.0 - max(dot(vNormal, vViewDir), 0.0)), 1.9);

    vec3 planckBlueWhite = vec3(0.88, 0.96, 1.0);
    vec3 electroweakViolet = vec3(0.65, 0.28, 1.0);
    vec3 quarkAmber = vec3(0.95, 0.36, 0.12);

    vec3 col = mix(planckBlueWhite, electroweakViolet, smoothstep(0.0, 0.45, cooling));
    col = mix(col, quarkAmber, smoothstep(0.4, 1.0, cooling));

    col = col * (0.45 + boil * 0.65) + vec3(0.45, 0.85, 1.0) * fresnel * (1.0 - cooling * 0.65);
    float alpha = clamp((0.35 + boil * 0.5 + fresnel * 0.45) * opacity, 0.0, 0.88);
    gl_FragColor = vec4(min(col, vec3(0.95)), alpha);
  }
`;

export const GravitationalWaveVertexShader = `
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;
  void main() {
    vLocalPos = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const GravitationalWaveFragmentShader = `
  uniform float time;
  uniform vec3 color;
  uniform float opacity;
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;

  void main() {
    // Only illuminate the thin grazing Fresnel spacetime boundary; center stays crystal clear
    float rim = pow(max(0.0001, 1.0 - abs(dot(vNormal, vViewDir))), 3.4);
    float ripple = 0.65 + 0.35 * sin(vLocalPos.y * 14.0 + time * 4.5 + vLocalPos.x * 8.0);
    float alpha = clamp(rim * ripple * opacity, 0.0, 0.85);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(color * (0.85 + rim * 0.45), alpha);
  }
`;

export const BeaconVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const BeaconFragmentShader = `
  uniform float time;
  uniform float intensity;
  varying vec2 vUv;
  void main() {
    float flare = exp(-abs(vUv.y - 0.5) * 18.0);
    float pulse = sin(vUv.x * 18.0 - time * 12.0) * 0.5 + 0.5;
    vec3 col = vec3(0.05, 0.95, 0.85) * flare * (0.35 + pulse * 0.65) * intensity;
    float alpha = clamp(flare * pulse * intensity * 0.75, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;
