"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface NightValleyBackgroundProps {
  isHoveringCTA: boolean;
  onReady?: () => void;
}

const FLOWER_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aKind;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uCameraZ;
  uniform float uDepth;
  uniform float uHover;
  uniform vec2 uMouse;
  uniform float uAspect;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vGlow;
  varying float vKind;
  varying float vPhase;

  float valleyHeight(float x, float z) {
    float bank = smoothstep(1.5, 22.0, abs(x)) * 5.4;
    float roll = sin(z * 0.08 + x * 0.14) * 0.65 + cos(z * 0.045 - x * 0.09) * 0.45;
    return bank + roll - 1.2;
  }

  void main() {
    float wrappedZ = mod(position.z - uCameraZ + uDepth * 0.5, uDepth) - uDepth * 0.5;
    float worldZ = uCameraZ + wrappedZ;
    float worldX = position.x;
    float worldY = valleyHeight(worldX, worldZ) + position.y;

    // Gentle breeze sway
    float sway = sin(uTime * 1.15 + aPhase + worldZ * 0.12) * 0.12;
    worldX += sway;

    // Hover dispersion outward into floating glowing particles
    vec3 dir = normalize(vec3(worldX, max(worldY + 1.5, 0.4), wrappedZ - 2.0) + vec3(0.0001));
    worldX += dir.x * uHover * (2.6 + sin(aPhase * 3.1) * 1.4);
    worldY += uHover * (1.2 + abs(cos(aPhase * 2.3)) * 2.2);
    wrappedZ += dir.z * uHover * 1.5;

    vec4 mvPosition = modelViewMatrix * vec4(worldX, worldY, wrappedZ + uCameraZ, 1.0);
    vec4 projected = projectionMatrix * mvPosition;

    // Screen-space mouse repulsion & cursor proximity glow
    vec2 ndc = projected.xy / max(projected.w, 0.0001);
    vec2 diff = ndc - uMouse;
    diff.x *= uAspect;
    float mouseDist = length(diff);
    float pushStrength = smoothstep(0.42, 0.0, mouseDist);
    vec2 pushDir = mouseDist > 0.0001 ? normalize(diff) : vec2(0.0, 1.0);
    projected.xy += pushDir * pushStrength * 0.22 * projected.w;

    gl_Position = projected;

    // Bloom growth as flowers approach the camera, leaves grow slightly further back
    float dist = -mvPosition.z;
    float bloom = aKind < 0.5
      ? smoothstep(62.0, 7.0, dist)
      : smoothstep(75.0, 14.0, dist) * 0.85;
    float nearFade = smoothstep(0.8, 3.2, dist);
    float farFade = smoothstep(68.0, 22.0, dist);

    float twinkle = 0.84 + 0.16 * sin(uTime * 1.8 + aPhase * 5.0);
    float hoverScale = 1.0 + uHover * 0.45;

    gl_PointSize = aSize * (0.28 + 0.88 * bloom) * hoverScale * uPixelRatio * (18.0 / max(dist, 1.5));
    gl_PointSize = clamp(gl_PointSize, 1.5, 58.0 * uPixelRatio);

    vColor = aColor;
    vAlpha = nearFade * farFade * twinkle * (aKind < 0.5 ? 0.95 : 0.62);
    vGlow = pushStrength;
    vKind = aKind;
    vPhase = aPhase;
  }
`;

const FLOWER_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vGlow;
  varying float vKind;
  varying float vPhase;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float r = length(uv) * 2.0;
    if (r > 1.0) discard;

    float angle = atan(uv.y, uv.x) + vPhase;

    float shape;
    if (vKind < 0.5) {
      // 5-petal luminous flower silhouette + warm core
      float petals = 0.72 + 0.28 * cos(angle * 5.0);
      float outer = smoothstep(petals, petals * 0.18, r);
      float core = smoothstep(0.32, 0.0, r) * 0.65;
      shape = clamp(outer + core, 0.0, 1.0);
    } else {
      // Elongated soft leaf / fern frond sprite
      float leaf = smoothstep(0.88, 0.12, length(vec2(uv.x * 1.35, uv.y * 0.85)) * 2.0);
      shape = leaf;
    }

    vec3 glowTint = mix(vColor, vec3(0.96, 0.94, 0.89), vGlow * 0.75 + smoothstep(0.28, 0.0, r) * 0.35);
    float alpha = shape * vAlpha * (1.0 + vGlow * 0.45);
    gl_FragColor = vec4(glowTint, alpha);
  }
`;

const DUST_VERTEX_SHADER = `
  attribute float aPhase;
  uniform float uTime;
  uniform float uCameraZ;
  uniform float uDepth;
  uniform float uPixelRatio;

  varying float vAlpha;

  void main() {
    float wrappedZ = mod(position.z - uCameraZ + uDepth * 0.5, uDepth) - uDepth * 0.5;
    float x = position.x + sin(uTime * 0.5 + aPhase) * 0.6;
    float y = position.y + cos(uTime * 0.4 + aPhase * 1.3) * 0.45;
    vec4 mv = modelViewMatrix * vec4(x, y, wrappedZ + uCameraZ, 1.0);
    gl_Position = projectionMatrix * mv;

    float dist = -mv.z;
    gl_PointSize = (10.0 * uPixelRatio) / max(dist, 2.0);
    vAlpha = smoothstep(1.0, 4.0, dist) * smoothstep(55.0, 12.0, dist) * (0.35 + 0.25 * sin(uTime + aPhase * 4.0));
  }
`;

const DUST_FRAGMENT_SHADER = `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float a = smoothstep(1.0, 0.0, d) * vAlpha;
    gl_FragColor = vec4(0.96, 0.94, 0.89, a);
  }
`;

export default function NightValleyBackground({
  isHoveringCTA,
  onReady,
}: NightValleyBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hoverTargetRef = useRef(0);
  const [vignetteStrength, setVignetteStrength] = useState(0);

  useEffect(() => {
    hoverTargetRef.current = isHoveringCTA ? 1 : 0;
  }, [isHoveringCTA]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      onReady?.();
      return;
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 1);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      58,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );

    const DEPTH = 96;
    const FLOWER_COUNT = 7500;

    // Seeded pseudo-random for consistent, balanced valley distribution
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const positions = new Float32Array(FLOWER_COUNT * 3);
    const sizes = new Float32Array(FLOWER_COUNT);
    const phases = new Float32Array(FLOWER_COUNT);
    const kinds = new Float32Array(FLOWER_COUNT);
    const colors = new Float32Array(FLOWER_COUNT * 3);

    const palette = [
      new THREE.Color("#f5efe2"), // warm cream
      new THREE.Color("#d9e4ff"), // moonlit ice blue
      new THREE.Color("#60a5fa"), // electric sky blue
      new THREE.Color("#818cf8"), // indigo blossom
      new THREE.Color("#c4b5fd"), // soft night lavender
      new THREE.Color("#fde68a"), // warm pollen gold
    ];
    const leafPalette = [
      new THREE.Color("#0f2926"),
      new THREE.Color("#133834"),
      new THREE.Color("#172554"),
    ];

    for (let i = 0; i < FLOWER_COUNT; i++) {
      const i3 = i * 3;
      const isLeaf = rand() > 0.62;
      // Leave a gentle central path open near the camera floor, scatter more densely along banks
      const side = rand() > 0.5 ? 1 : -1;
      const spread = Math.pow(rand(), 0.72) * 24.0;
      positions[i3] = side * (0.4 + spread);
      positions[i3 + 1] = (rand() - 0.25) * 0.45;
      positions[i3 + 2] = (rand() - 0.5) * DEPTH;

      sizes[i] = isLeaf ? 1.6 + rand() * 2.2 : 1.3 + rand() * 2.4;
      phases[i] = rand() * Math.PI * 2;
      kinds[i] = isLeaf ? 1.0 : 0.0;

      const c = isLeaf
        ? leafPalette[Math.floor(rand() * leafPalette.length)]
        : palette[Math.floor(rand() * palette.length)];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const flowerGeo = new THREE.BufferGeometry();
    flowerGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    flowerGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    flowerGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    flowerGeo.setAttribute("aKind", new THREE.BufferAttribute(kinds, 1));
    flowerGeo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const flowerUniforms = {
      uTime: { value: 0 },
      uCameraZ: { value: 0 },
      uDepth: { value: DEPTH },
      uHover: { value: 0 },
      uMouse: { value: new THREE.Vector2(99, 99) },
      uAspect: { value: window.innerWidth / window.innerHeight },
      uPixelRatio: { value: pixelRatio },
    };

    const flowerMat = new THREE.ShaderMaterial({
      vertexShader: FLOWER_VERTEX_SHADER,
      fragmentShader: FLOWER_FRAGMENT_SHADER,
      uniforms: flowerUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const flowerPoints = new THREE.Points(flowerGeo, flowerMat);
    flowerPoints.frustumCulled = false;
    scene.add(flowerPoints);

    // Floating dust particles
    const DUST_COUNT = 650;
    const dustPos = new Float32Array(DUST_COUNT * 3);
    const dustPhase = new Float32Array(DUST_COUNT);
    for (let i = 0; i < DUST_COUNT; i++) {
      dustPos[i * 3] = (rand() - 0.5) * 32;
      dustPos[i * 3 + 1] = -0.5 + rand() * 8.5;
      dustPos[i * 3 + 2] = (rand() - 0.5) * DEPTH;
      dustPhase[i] = rand() * Math.PI * 2;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute("aPhase", new THREE.BufferAttribute(dustPhase, 1));

    const dustUniforms = {
      uTime: { value: 0 },
      uCameraZ: { value: 0 },
      uDepth: { value: DEPTH },
      uPixelRatio: { value: pixelRatio },
    };

    const dustMat = new THREE.ShaderMaterial({
      vertexShader: DUST_VERTEX_SHADER,
      fragmentShader: DUST_FRAGMENT_SHADER,
      uniforms: dustUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const dustPoints = new THREE.Points(dustGeo, dustMat);
    dustPoints.frustumCulled = false;
    scene.add(dustPoints);

    const mouseTarget = new THREE.Vector2(0, 0);
    const mouseNdc = new THREE.Vector2(99, 99);
    let scrollVelocity = 0;
    let lastTouchY: number | null = null;
    let camZ = 0;
    let lastTime = performance.now();
    let rafId = 0;
    let readyFired = false;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseTarget.set(nx, ny);
      mouseNdc.set(nx, ny);
    };

    const onWheel = (e: WheelEvent) => {
      scrollVelocity = THREE.MathUtils.clamp(
        scrollVelocity + e.deltaY * 0.012,
        -18,
        24
      );
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) lastTouchY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches[0] || lastTouchY === null) return;
      const dy = lastTouchY - e.touches[0].clientY;
      lastTouchY = e.touches[0].clientY;
      scrollVelocity = THREE.MathUtils.clamp(
        scrollVelocity + dy * 0.16,
        -20,
        24
      );
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      flowerUniforms.uAspect.value = w / h;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("resize", onResize);

    const smoothCamTilt = new THREE.Vector2(0, 0);

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const hover = THREE.MathUtils.lerp(
        flowerUniforms.uHover.value,
        hoverTargetRef.current,
        1 - Math.exp(-dt * 4.5)
      );
      flowerUniforms.uHover.value = hover;

      // Idle drift + virtual scroll velocity, eased smoothly on hover
      scrollVelocity *= Math.exp(-dt * 3.8);
      const baseDrift = 2.1;
      const speed = (baseDrift + scrollVelocity) * (1 - hover * 0.9);
      camZ -= speed * dt;

      const t = now * 0.001;
      flowerUniforms.uTime.value = t;
      flowerUniforms.uCameraZ.value = camZ;
      flowerUniforms.uMouse.value.lerp(mouseNdc, 1 - Math.exp(-dt * 8.0));

      dustUniforms.uTime.value = t;
      dustUniforms.uCameraZ.value = camZ;

      smoothCamTilt.lerp(mouseTarget, 1 - Math.exp(-dt * 3.0));

      const pathX = Math.sin(camZ * 0.035) * 1.4;
      const pathY = 1.65 + Math.sin(camZ * 0.05) * 0.28;
      camera.position.set(
        pathX + smoothCamTilt.x * 0.45,
        pathY + smoothCamTilt.y * 0.25,
        camZ
      );
      camera.lookAt(
        pathX + smoothCamTilt.x * 0.9,
        pathY - 0.35 + smoothCamTilt.y * 0.4,
        camZ - 12
      );

      // Tighten vignette subtly with velocity
      const speedRatio = Math.min(Math.abs(scrollVelocity) / 16, 1);
      setVignetteStrength((prev) =>
        Math.abs(prev - speedRatio) > 0.02 ? speedRatio : prev
      );

      renderer.render(scene, camera);

      if (!readyFired) {
        readyFired = true;
        onReady?.();
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);
      flowerGeo.dispose();
      flowerMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
    };
  }, [onReady]);

  const vignetteSpread = 62 - vignetteStrength * 14;

  return (
    <div id="valley" aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
      <div ref={containerRef} className="js-canvas-container absolute inset-0" />
      <div
        className="absolute inset-0 transition-all duration-300"
        style={{
          background: `radial-gradient(circle at 50% 50%, transparent ${vignetteSpread * 0.45}%, rgba(0,0,0,0.68) 100%)`,
        }}
      />
    </div>
  );
}
