export const EarthVertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;
  uniform float time;
  uniform float evolution;
  
  void main() {
    vUv = uv;
    vLocalPos = position;
    vec3 pos = position;
    
    if (evolution < 0.4) {
      float distortion = sin(pos.y * 10.0 + time * 2.0) * cos(pos.x * 10.0 + time * 1.5) * 0.01;
      pos += normal * distortion;
    }

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vPosition = worldPosition.xyz;
    vNormal = normalize(vec3(modelMatrix * vec4(normal, 0.0)));
    vViewDir = normalize(cameraPosition - vPosition);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const EarthFragmentShader = `
  uniform float time;
  uniform float seedTime;
  uniform float evolution;
  uniform float uIceFraction;
  uniform float uCivLights;
  uniform float uO2Atm;
  uniform float uCO2Atm;
  uniform vec3 sunPosition;
  uniform vec4 impacts[5]; 

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;

  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}

  float snoise(vec3 v){ 
    const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
    const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy) );
    vec3 x0 = v - i + dot(i, C.xxx) ;
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min( g.xyz, l.zxy );
    vec3 i2 = max( g.xyz, l.zxy );
    vec3 x1 = x0 - i1 + 1.0 * C.xxx;
    vec3 x2 = x0 - i2 + 2.0 * C.xxx;
    vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
    i = mod(i, 289.0 ); 
    vec4 p = permute( permute( permute( 
               i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
             + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) 
             + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
    float n_ = 1.0/7.0;
    vec3  ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z *ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_ );
    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4( x.xy, y.xy );
    vec4 b1 = vec4( x.zw, y.zw );
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
    vec3 p0 = vec3(a0.xy,h.x);
    vec3 p1 = vec3(a0.zw,h.y);
    vec3 p2 = vec3(a1.xy,h.z);
    vec3 p3 = vec3(a1.zw,h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), 
                                  dot(p2,x2), dot(p3,x3) ) );
  }

  float fbm(vec3 x) {
    float v = 0.0; float a = 0.5; vec3 shift = vec3(100.0);
    for (int i = 0; i < 6; ++i) { v += a * snoise(x); x = x * 2.0 + shift; a *= 0.5; }
    return v;
  }

  void main() {
    vec3 pos = normalize(vLocalPos);
    vec3 lightDir = normalize(sunPosition - vPosition);
    float diff = max(dot(vNormal, lightDir), 0.0);
    float ambient = 0.05;
    
    vec3 finalColor = vec3(0.0);
    float emissive = 0.0;
    float roughness = 0.8;

    if (evolution < 0.4) {
      float flowSpeed = time * 0.15;
      float n1 = snoise(pos * 2.5 + vec3(0.0, flowSpeed, 0.0));
      float n2 = snoise(pos * 5.0 - vec3(flowSpeed * 0.5, flowSpeed * 0.2, 0.0));
      float n3 = snoise(pos * 10.0 + vec3(0.0, 0.0, flowSpeed * 0.8));
      float combinedNoise = (n1 * 0.5 + n2 * 0.3 + n3 * 0.2) * 0.5 + 0.5;
      float lavaMask = smoothstep(0.45, 0.65, combinedNoise);
      float pulse = sin(time * 0.5 + combinedNoise * 10.0) * 0.1 + 0.9;
      vec3 colorLava = mix(vec3(0.6, 0.05, 0.0), vec3(1.0, 0.4, 0.0), combinedNoise) * pulse;
      vec3 colorCrust = vec3(0.06, 0.05, 0.04);
      finalColor = mix(colorCrust, colorLava, lavaMask);
      emissive = lavaMask * 3.5;
      roughness = mix(0.95, 0.2, lavaMask);
      for(int i=0; i<5; i++) {
        float d = distance(pos, normalize(impacts[i].xyz));
        if (d < 0.12) {
            float force = impacts[i].w * (1.0 - smoothstep(0.0, 0.12, d));
            finalColor = mix(finalColor, vec3(1.2, 1.0, 0.6), force);
            emissive += force * 8.0;
        }
      }
    } else {
      float lifeRatio = clamp((evolution - 0.4) / 0.6, 0.0, 1.0);
      float noiseVal = fbm(pos * 3.0) * 0.5 + 0.5;
      float lat = abs(pos.y);
      float snowballFactor = clamp(uIceFraction, 0.0, 1.0);
      if (noiseVal < 0.5) {
        vec3 waterColor = mix(vec3(0.02, 0.08, 0.2), vec3(0.05, 0.15, 0.35), smoothstep(0.3, 0.5, noiseVal));
        finalColor = mix(waterColor, vec3(0.95, 0.98, 1.0), snowballFactor);
        roughness = mix(0.15, 0.05, snowballFactor);
      } else {
        float snowLine = mix(0.95, 0.72, lifeRatio) + (fbm(pos*12.0)*0.04);
        snowLine = mix(snowLine, 0.0, snowballFactor);
        if (lat > snowLine) {
          finalColor = vec3(0.98, 0.98, 1.0);
          roughness = 0.95;
        } else {
          vec3 aridColor = vec3(0.55, 0.45, 0.3);
          vec3 lushColor = mix(vec3(0.08, 0.22, 0.05), vec3(0.04, 0.18, 0.04), lat * 1.8);
          
          if (seedTime > 0.0) {
              float seedProgress = clamp((time - seedTime) * 0.4, 0.0, 1.0);
              float growthNoise = fbm(pos * 10.0 + time * 0.1);
              float growthMask = smoothstep(seedProgress - 0.1, seedProgress, growthNoise * 0.5 + (1.0 - lat) * 0.5);
              finalColor = mix(aridColor, lushColor, lifeRatio * growthMask);
          } else {
              finalColor = mix(aridColor, lushColor, lifeRatio);
          }
          roughness = 1.0;
        }
      }
    }

    vec3 halfDir = normalize(lightDir + vViewDir);
    float spec = pow(max(dot(vNormal, halfDir), 0.0), 64.0);
    vec3 specularColor = vec3(0.4) * (1.0 - roughness);
    vec3 lighting = (diff + ambient) * finalColor;
    vec3 reflection = specularColor * spec * diff;
    vec3 emission = finalColor * emissive;

    // Anthropocene Night-Side Civilization City Lights (gated strictly by physical uCivLights)
    if (uCivLights > 0.01) {
      float nightMask = smoothstep(0.08, -0.25, dot(vNormal, lightDir));
      float landNoise = fbm(pos * 3.0) * 0.5 + 0.5;
      float urbanCluster = smoothstep(0.64, 0.78, snoise(pos * 28.0) * 0.5 + 0.5);
      float cityMask = step(0.51, landNoise) * (1.0 - smoothstep(0.55, 0.72, abs(pos.y))) * urbanCluster * nightMask * clamp(uCivLights, 0.0, 1.0);
      emission += vec3(1.0, 0.78, 0.38) * cityMask * 1.45;
    }

    // Polar Magnetospheric Aurora Borealis / Australis Curtains
    if (evolution > 0.55) {
      float lat = abs(pos.y);
      float auroraBand = smoothstep(0.70, 0.80, lat) * (1.0 - smoothstep(0.84, 0.94, lat));
      float curtain = smoothstep(0.35, 0.85, snoise(vec3(pos.x * 9.0 + time * 0.25, pos.y * 4.0, pos.z * 9.0 - time * 0.18)) * 0.5 + 0.5);
      float nightBoost = mix(0.25, 1.0, smoothstep(0.2, -0.35, dot(vNormal, lightDir)));
      vec3 auroraCol = mix(vec3(0.08, 0.95, 0.58), vec3(0.52, 0.25, 1.0), smoothstep(0.76, 0.86, lat));
      emission += auroraCol * auroraBand * curtain * nightBoost * 0.65;
    }
    
    // Physical Rayleigh-Tinted Limb Fresnel
    float rim = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 4.0);
    vec3 rimColor = mix(vec3(0.22, 0.58, 1.0), vec3(1.0, 0.42, 0.16), 1.0 - diff) * rim * diff * evolution;
    
    gl_FragColor = vec4(lighting + emission + reflection + rimColor, 1.0);
  }
`;

export const AtmosphereVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  void main() {
    vNormal = normalize(vec3(modelMatrix * vec4(normal, 0.0)));
    vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    vViewDir = normalize(cameraPosition - vPosition);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const AtmosphereFragmentShader = `
  uniform vec3 sunPosition;
  uniform float evolution;
  uniform float uO2Atm;
  uniform float uCO2Atm;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewDir);
    vec3 lightDir = normalize(sunPosition - vPosition);
    
    float dotNL = dot(normal, lightDir);
    float viewDotNormal = dot(viewDir, normal);
    
    float rim = 1.0 - abs(viewDotNormal);
    float intensity = pow(clamp(rim, 0.0, 1.0), 6.0);
    
    // Physical Rayleigh + Henyey-Greenstein Mie Atmospheric Phase Functions
    float cosTheta = dot(-viewDir, lightDir);
    float rayleighPhase = 0.75 * (1.0 + cosTheta * cosTheta);
    float g = 0.76;
    float g2 = g * g;
    float miePhase = (1.0 - g2) / (4.0 * 3.14159 * pow(max(0.05, 1.0 + g2 - 2.0 * g * cosTheta), 1.5));

    vec3 anoxicHaze = vec3(0.24, 0.52, 0.48);
    vec3 oxyRayleigh = vec3(0.18, 0.48, 1.0);
    vec3 betaRayleigh = mix(anoxicHaze, oxyRayleigh, clamp(uO2Atm, 0.0, 1.0)) * rayleighPhase;
    vec3 orangeSunset = vec3(1.0, 0.42, 0.12);
    vec3 spaceBlack = vec3(0.01, 0.02, 0.05);
    
    float sunsetFactor = clamp(1.0 - abs(dotNL + 0.15) * 2.2, 0.0, 1.0);
    vec3 scatterColor = mix(betaRayleigh, orangeSunset, sunsetFactor * 0.85);
    scatterColor += orangeSunset * clamp(miePhase * 0.25, 0.0, 1.2) * (0.35 + sunsetFactor);
    
    float thickness = mix(0.25, 1.55, smoothstep(0.0, 0.5, evolution)) + clamp(uCO2Atm, 0.0, 1.5) * 0.18;
    float shadow = smoothstep(-0.38, 0.35, dotNL);
    
    vec3 finalColor = mix(spaceBlack, scatterColor, shadow);
    gl_FragColor = vec4(finalColor, intensity * shadow * thickness);
  }
`;
