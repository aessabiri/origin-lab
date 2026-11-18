export const GalaxyVertexShader = `
  attribute float size;
  attribute float armProximity;
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vProximity;
  uniform float time;

  void main() {
    vColor = color;
    vProximity = armProximity;

    // Differential galactic rotation curve: inner core sweeps faster than outer disk
    float radialDist = length(position.xz);
    float diffAngle = time * (0.14 / pow(radialDist * 0.16 + 0.55, 0.55));
    float cs = cos(diffAngle);
    float sn = sin(diffAngle);
    vec3 rotPos = vec3(
      position.x * cs - position.z * sn,
      position.y,
      position.x * sn + position.z * cs
    );

    vec4 mvPosition = modelViewMatrix * vec4(rotPos, 1.0);

    float t = time * 1.8;
    float twinkleBase = max(0.0001, sin(t + radialDist * 0.35 + position.x * 0.7) * 0.5 + 0.5);
    vTwinkle = pow(twinkleBase, 3.0);

    gl_PointSize = clamp(size * (110.0 / max(-mvPosition.z, 1.0)) * (0.82 + vTwinkle * 0.35), 1.0, 5.5);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const GalaxyFragmentShader = `
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vProximity;
  uniform sampler2D pointTexture;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = exp(-dist * 9.0);
    float halo = 1.0 - smoothstep(0.0, 0.5, dist);
    float alpha = clamp(core * 0.65 + halo * 0.38, 0.0, 1.0);

    vec3 hotBlue = vec3(0.58, 0.82, 1.0);
    vec3 baseColor = mix(vColor, hotBlue, vProximity * 0.45);
    float intensity = 0.36 + core * 0.42 + (vTwinkle * 0.45) * vProximity;

    gl_FragColor = vec4(baseColor * intensity, alpha * 0.22);
  }
`;
