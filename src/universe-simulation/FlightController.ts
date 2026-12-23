import * as THREE from 'three';

export interface FlightTelemetry {
  enabled: boolean;
  speed: number;
  yaw: number;
  pitch: number;
  roll: number;
  alignmentDot: number;
  waypointSectorId: string | null;
  waypointLabel: string;
  waypointProgress: number;
  autopilotActive: boolean;
  headingDeg: number;
  waypointBearingDeg: number;
  waypointElevationDeg: number;
  waypointOffscreen: boolean;
}

const STAR_COUNT = 220;
const STAR_BOX_HALF = 42;
const MAX_PITCH = 1.05;
const MAX_ROLL = 0.28;
const AUTOPILOT_DURATION_SEC = 0.85;
const MAX_CRUISE_RADIUS = 420;

/**
 * Ultra-Lightweight Kinematic Ship Steering & 3D Waypoint Beacon Controller.
 *
 * Design budget:
 * - Zero physics engine / zero raycasts / zero per-frame vector allocations
 * - 1 draw call for recycled 220-point star-streak field
 * - 3 low-poly MeshBasicMaterial primitives for the 3D Waypoint Beacon Gate
 * - Clean keyboard + programmatic/HUD controls and guaranteed dispose()
 */
export class FlightController {
  private scene: THREE.Scene;
  private enabled = false;

  // Kinematic orientation & velocity
  private yaw = 0;
  private pitch = 0;
  private roll = 0;
  private speed = 0;
  private manualThrustInput = 0;
  private manualBoostInput = false;

  // Active waypoint & autopilot state
  private waypointSectorId: string | null = null;
  private waypointLabel = '';
  private waypointDir = new THREE.Vector3(0, 0, -1);
  private waypointProgress = 0;
  private alignmentDot = 0;
  private waypointBearingDeg = 0;
  private waypointElevationDeg = 0;
  private waypointOffscreen = false;
  private autopilotActive = false;
  private autopilotElapsed = 0;
  private onArriveCallback: ((sectorId: string) => void) | null = null;
  private oneShotArriveCallback: ((sectorId: string) => void) | null = null;
  private ownsWarpIntensity = false;

  // Zero-allocation scratch math objects
  private readonly _euler = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly _forward = new THREE.Vector3(0, 0, -1);
  private readonly _right = new THREE.Vector3(1, 0, 0);
  private readonly _up = new THREE.Vector3(0, 1, 0);
  private readonly _beaconPos = new THREE.Vector3();

  // Lightweight 3D visuals
  private starField: THREE.Points;
  private starGeometry: THREE.BufferGeometry;
  private starMaterial: THREE.PointsMaterial;
  private beaconGroup: THREE.Group;
  private beaconOuterRing: THREE.Mesh;
  private beaconInnerRing: THREE.Mesh;
  private beaconCore: THREE.Mesh;
  private disposableGeometries: THREE.BufferGeometry[] = [];
  private disposableMaterials: THREE.Material[] = [];

  // Keyboard listener state
  private keys = new Set<string>();
  private keyDownListener: ((e: KeyboardEvent) => void) | null = null;
  private keyUpListener: ((e: KeyboardEvent) => void) | null = null;
  private blurListener: (() => void) | null = null;
  private isDisposed = false;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // 1-draw-call recycled star-streak field
    this.starGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      positions[i * 3] = (Math.random() * 2 - 1) * STAR_BOX_HALF;
      positions[i * 3 + 1] = (Math.random() * 2 - 1) * STAR_BOX_HALF;
      positions[i * 3 + 2] = (Math.random() * 2 - 1) * STAR_BOX_HALF;
    }
    this.starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.starMaterial = new THREE.PointsMaterial({
      color: 0xa5f3fc,
      size: 0.42,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.starField = new THREE.Points(this.starGeometry, this.starMaterial);
    this.starField.frustumCulled = false;
    this.starField.visible = false;
    this.scene.add(this.starField);

    // Low-poly 3D Waypoint Beacon Gate (2 concentric rings + center diamond)
    this.beaconGroup = new THREE.Group();
    this.beaconGroup.visible = false;

    const outerGeo = new THREE.TorusGeometry(2.1, 0.08, 8, 24);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.85,
    });
    this.beaconOuterRing = new THREE.Mesh(outerGeo, outerMat);

    const innerGeo = new THREE.TorusGeometry(1.3, 0.055, 6, 18);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.8,
    });
    this.beaconInnerRing = new THREE.Mesh(innerGeo, innerMat);

    const coreGeo = new THREE.OctahedronGeometry(0.42, 0);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      wireframe: true,
    });
    this.beaconCore = new THREE.Mesh(coreGeo, coreMat);

    this.disposableGeometries.push(this.starGeometry, outerGeo, innerGeo, coreGeo);
    this.disposableMaterials.push(this.starMaterial, outerMat, innerMat, coreMat);

    this.beaconGroup.add(this.beaconOuterRing, this.beaconInnerRing, this.beaconCore);
    this.scene.add(this.beaconGroup);

    this.attachInputListeners();
  }

  private attachInputListeners() {
    if (typeof window === 'undefined') return;

    this.keyDownListener = (e: KeyboardEvent) => {
      if (!this.enabled) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      ) {
        return;
      }
      this.keys.add(e.code);
    };

    this.keyUpListener = (e: KeyboardEvent) => {
      this.keys.delete(e.code);
    };

    this.blurListener = () => {
      this.keys.clear();
      this.manualThrustInput = 0;
      this.manualBoostInput = false;
    };

    window.addEventListener('keydown', this.keyDownListener);
    window.addEventListener('keyup', this.keyUpListener);
    window.addEventListener('blur', this.blurListener);
  }

  public setEnabled(enabled: boolean, camera?: THREE.Camera) {
    const next = Boolean(enabled);
    if (next && !this.enabled && camera) {
      this._euler.setFromQuaternion(camera.quaternion, 'YXZ');
      this.yaw = this._euler.y;
      this.pitch = THREE.MathUtils.clamp(this._euler.x, -MAX_PITCH, MAX_PITCH);
      this.roll = 0;
    }
    this.enabled = next;
    if (!next) {
      this.keys.clear();
      this.manualThrustInput = 0;
      this.manualBoostInput = false;
      this.speed = 0;
      this.roll = 0;
      this.autopilotActive = false;
      this.starField.visible = false;
      this.beaconGroup.visible = false;
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setWaypoint(
    sectorId: string | null,
    direction: [number, number, number] = [0, 0, -1],
    label = '',
    onArrive?: (sectorId: string) => void
  ) {
    const changed = this.waypointSectorId !== sectorId;
    this.waypointSectorId = sectorId;
    this.waypointLabel = label;
    if (Array.isArray(direction) && direction.length === 3) {
      this.waypointDir.set(direction[0], direction[1], direction[2]);
      if (this.waypointDir.lengthSq() < 1e-6) {
        this.waypointDir.set(0, 0, -1);
      } else {
        this.waypointDir.normalize();
      }
    }
    if (onArrive !== undefined) {
      this.onArriveCallback = onArrive;
    }
    if (changed) {
      this.waypointProgress = 0;
      this.autopilotActive = false;
      this.autopilotElapsed = 0;
    }
  }

  public setThrustInput(val: number) {
    this.manualThrustInput = THREE.MathUtils.clamp(val, -1, 2.2);
  }

  public setBoostInput(active: boolean) {
    this.manualBoostInput = Boolean(active);
  }

  public steerBy(dYaw: number, dPitch: number) {
    this.yaw += dYaw;
    this.pitch = THREE.MathUtils.clamp(this.pitch + dPitch, -MAX_PITCH, MAX_PITCH);
  }

  public triggerAutopilotJump(onArrive?: (sectorId: string) => void) {
    if (!this.waypointSectorId) return false;
    this.enabled = true;
    this.autopilotActive = true;
    this.autopilotElapsed = 0;
    this.oneShotArriveCallback = onArrive || null;
    return true;
  }

  public update(deltaSec: number, camera: THREE.PerspectiveCamera, warpPass?: any) {
    if (this.isDisposed) return;

    if (!this.enabled) {
      this.starField.visible = false;
      this.beaconGroup.visible = false;
      if (this.ownsWarpIntensity && warpPass?.uniforms?.intensity) {
        warpPass.uniforms.intensity.value = 0;
        this.ownsWarpIntensity = false;
      }
      return;
    }

    const dt = Math.min(Math.max(deltaSec, 0), 0.1);
    this.starField.visible = true;
    this.beaconGroup.visible = Boolean(this.waypointSectorId);

    let arrivedSectorId: string | null = null;

    if (this.autopilotActive && this.waypointSectorId) {
      const targetYaw = Math.atan2(-this.waypointDir.x, -this.waypointDir.z);
      const targetPitch = Math.asin(THREE.MathUtils.clamp(this.waypointDir.y, -0.95, 0.95));
      const lerpAlpha = Math.min(1, dt * 8);
      this.yaw = lerpAngle(this.yaw, targetYaw, lerpAlpha);
      this.pitch = THREE.MathUtils.lerp(this.pitch, targetPitch, lerpAlpha);
      this.roll = THREE.MathUtils.lerp(this.roll, 0, lerpAlpha);
      this.speed = THREE.MathUtils.lerp(this.speed, 2.2, Math.min(1, dt * 6));

      this.autopilotElapsed += dt;
      this.waypointProgress = Math.min(100, (this.autopilotElapsed / AUTOPILOT_DURATION_SEC) * 100);

      if (warpPass?.uniforms?.intensity) {
        warpPass.uniforms.intensity.value = Math.min(
          0.68,
          0.18 + (this.waypointProgress / 100) * 0.5
        );
        this.ownsWarpIntensity = true;
      }

      if (this.waypointProgress >= 100) {
        arrivedSectorId = this.waypointSectorId;
        this.autopilotActive = false;
        this.autopilotElapsed = 0;
        this.waypointProgress = 0;
        this.manualThrustInput = 0;
        this.speed = 0.12;
        if (warpPass?.uniforms?.intensity) {
          warpPass.uniforms.intensity.value = 0;
          this.ownsWarpIntensity = false;
        }
      }
    } else {
      // Manual keyboard + HUD input
      const yawInput =
        (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) -
        (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0);
      const pitchInput =
        (this.keys.has('KeyQ') ? 1 : 0) - (this.keys.has('KeyE') ? 1 : 0);
      const keyThrust =
        (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
        (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0);
      const isBoost =
        this.manualBoostInput ||
        this.keys.has('ShiftLeft') ||
        this.keys.has('ShiftRight');

      const yawRate = 1.45;
      const pitchRate = 1.15;
      this.yaw += yawInput * yawRate * dt;
      this.pitch = THREE.MathUtils.clamp(
        this.pitch + pitchInput * pitchRate * dt,
        -MAX_PITCH,
        MAX_PITCH
      );
      const targetRoll = THREE.MathUtils.clamp(-yawInput * MAX_ROLL, -MAX_ROLL, MAX_ROLL);
      this.roll = THREE.MathUtils.lerp(this.roll, targetRoll, Math.min(1, dt * 7));

      const combinedThrust = keyThrust !== 0 ? keyThrust : this.manualThrustInput;
      const maxSpeed = isBoost ? 2.2 : 1.0;
      if (combinedThrust > 0) {
        const targetSpeed = Math.min(maxSpeed, Math.max(combinedThrust, isBoost ? 2.2 : 1.0));
        this.speed = THREE.MathUtils.lerp(this.speed, targetSpeed, Math.min(1, dt * 4.5));
      } else if (combinedThrust < 0) {
        this.speed = Math.max(0, this.speed - dt * 2.4);
      } else {
        this.speed = Math.max(0, this.speed - dt * 0.85);
      }
    }

    // Apply orientation and forward velocity to camera
    this._euler.set(this.pitch, this.yaw, this.roll, 'YXZ');
    camera.quaternion.setFromEuler(this._euler);
    this._forward.set(0, 0, -1).applyQuaternion(camera.quaternion).normalize();

    if (this.speed > 0.001) {
      camera.position.addScaledVector(this._forward, this.speed * 14 * dt);
      if (camera.position.lengthSq() > MAX_CRUISE_RADIUS * MAX_CRUISE_RADIUS) {
        camera.position.setLength(MAX_CRUISE_RADIUS);
      }
    }

    this.alignmentDot = this._forward.dot(this.waypointDir);
    this._right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    this._up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    const rightDot = this._right.dot(this.waypointDir);
    const upDot = this._up.dot(this.waypointDir);
    this.waypointBearingDeg = Math.round(
      THREE.MathUtils.radToDeg(Math.atan2(rightDot, this.alignmentDot))
    );
    this.waypointElevationDeg = Math.round(
      THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(upDot, -1, 1)))
    );
    this.waypointOffscreen = Boolean(this.waypointSectorId) && this.alignmentDot < 0.72;

    // Manual beacon approach charging when aligned & cruising
    if (!this.autopilotActive && this.waypointSectorId && !arrivedSectorId) {
      if (this.alignmentDot > 0.9 && this.speed > 0.15) {
        this.waypointProgress = Math.min(
          100,
          this.waypointProgress + dt * (24 + this.speed * 28)
        );
        if (this.waypointProgress >= 100) {
          arrivedSectorId = this.waypointSectorId;
          this.waypointProgress = 0;
        }
      } else if (this.waypointProgress > 0) {
        this.waypointProgress = Math.max(0, this.waypointProgress - dt * 10);
      }

      if (warpPass?.uniforms?.intensity) {
        const warpVal =
          this.speed > 0.2
            ? Math.min(0.45, this.speed * 0.14 + (this.waypointProgress / 100) * 0.25)
            : 0;
        warpPass.uniforms.intensity.value = warpVal;
        this.ownsWarpIntensity = warpVal > 0;
      }
    }

    // Wrap recycled star-streak particles around camera
    this.updateStarField(camera.position);

    // Position & animate 3D Waypoint Beacon Gate
    if (this.beaconGroup.visible) {
      const dist = THREE.MathUtils.lerp(42, 6, this.waypointProgress / 100);
      this._beaconPos.copy(camera.position).addScaledVector(this.waypointDir, dist);
      this.beaconGroup.position.copy(this._beaconPos);
      this.beaconGroup.lookAt(camera.position);
      this.beaconOuterRing.rotation.z += dt * 0.9;
      this.beaconInnerRing.rotation.z -= dt * 1.4;
      this.beaconCore.rotation.y += dt * 1.8;
      this.beaconCore.rotation.x += dt * 1.1;
    }

    if (arrivedSectorId) {
      const oneShot = this.oneShotArriveCallback;
      this.oneShotArriveCallback = null;
      if (oneShot) {
        oneShot(arrivedSectorId);
      } else if (this.onArriveCallback) {
        this.onArriveCallback(arrivedSectorId);
      }
    }
  }

  private updateStarField(camPos: THREE.Vector3) {
    const posAttr = this.starGeometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const span = STAR_BOX_HALF * 2;
    for (let i = 0; i < STAR_COUNT; i++) {
      const ix = i * 3;
      let dx = arr[ix] - camPos.x;
      let dy = arr[ix + 1] - camPos.y;
      let dz = arr[ix + 2] - camPos.z;
      if (dx > STAR_BOX_HALF) arr[ix] -= span;
      else if (dx < -STAR_BOX_HALF) arr[ix] += span;
      if (dy > STAR_BOX_HALF) arr[ix + 1] -= span;
      else if (dy < -STAR_BOX_HALF) arr[ix + 1] += span;
      if (dz > STAR_BOX_HALF) arr[ix + 2] -= span;
      else if (dz < -STAR_BOX_HALF) arr[ix + 2] += span;
    }
    posAttr.needsUpdate = true;
  }

  public getTelemetry(): FlightTelemetry {
    const headingDeg = ((Math.round(-THREE.MathUtils.radToDeg(this.yaw)) % 360) + 360) % 360;
    return {
      enabled: this.enabled,
      speed: Number(this.speed.toFixed(2)),
      yaw: Number(this.yaw.toFixed(3)),
      pitch: Number(this.pitch.toFixed(3)),
      roll: Number(this.roll.toFixed(3)),
      alignmentDot: Number(this.alignmentDot.toFixed(3)),
      waypointSectorId: this.waypointSectorId,
      waypointLabel: this.waypointLabel,
      waypointProgress: Math.round(this.waypointProgress),
      autopilotActive: this.autopilotActive,
      headingDeg,
      waypointBearingDeg: this.waypointBearingDeg,
      waypointElevationDeg: this.waypointElevationDeg,
      waypointOffscreen: this.waypointOffscreen,
    };
  }

  public dispose() {
    this.isDisposed = true;
    this.enabled = false;
    this.keys.clear();

    if (typeof window !== 'undefined') {
      if (this.keyDownListener) window.removeEventListener('keydown', this.keyDownListener);
      if (this.keyUpListener) window.removeEventListener('keyup', this.keyUpListener);
      if (this.blurListener) window.removeEventListener('blur', this.blurListener);
    }
    this.keyDownListener = null;
    this.keyUpListener = null;
    this.blurListener = null;

    this.scene.remove(this.starField);
    this.scene.remove(this.beaconGroup);

    this.disposableGeometries.forEach((g) => g.dispose());
    this.disposableMaterials.forEach((m) => m.dispose());
    this.disposableGeometries = [];
    this.disposableMaterials = [];
  }
}

function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}
