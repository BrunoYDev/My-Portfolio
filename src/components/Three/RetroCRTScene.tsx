"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface RetroCRTSceneProps {
  channel: number;
  className?: string;
}

function drawCrtChannel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  channel: number,
  t: number,
  staticIntensity: number
) {
  // Deep phosphor glass base
  ctx.fillStyle = "#071012";
  ctx.fillRect(0, 0, w, h);

  if (channel === 0) {
    // CH-01: ORBITAL RADAR & TELEMETRY
    const cx = w * 0.5;
    const cy = h * 0.52;
    const maxR = Math.min(w, h) * 0.36;

    // Subtle radar grid
    ctx.strokeStyle = "rgba(41, 227, 184, 0.22)";
    ctx.lineWidth = 1.5;
    for (let r = 1; r <= 4; r++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (maxR * r) / 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - maxR - 12, cy);
    ctx.lineTo(cx + maxR + 12, cy);
    ctx.moveTo(cx, cy - maxR - 12);
    ctx.lineTo(cx, cy + maxR + 12);
    ctx.stroke();

    // Sweeping radar wedge
    const angle = (t * 1.4) % (Math.PI * 2);
    const sweepGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, maxR);
    sweepGrad.addColorStop(0, "rgba(41, 227, 184, 0.48)");
    sweepGrad.addColorStop(1, "rgba(41, 227, 184, 0.04)");
    ctx.fillStyle = sweepGrad;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, maxR, angle - 0.65, angle);
    ctx.closePath();
    ctx.fill();

    // Leading radar beam
    ctx.strokeStyle = "#29e3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
    ctx.stroke();

    // Target blips
    const blips = [
      { a: 0.9, r: 0.55, label: "SAT-01" },
      { a: 2.6, r: 0.78, label: "LAB-04" },
      { a: 4.5, r: 0.42, label: "AI-CORE" },
    ];
    for (const b of blips) {
      const bx = cx + Math.cos(b.a) * maxR * b.r;
      const by = cy + Math.sin(b.a) * maxR * b.r;
      const pulse = 0.55 + 0.45 * Math.sin(t * 4 + b.a);
      ctx.fillStyle = `rgba(255, 179, 44, ${pulse})`;
      ctx.beginPath();
      ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "bold 12px monospace";
      ctx.fillStyle = "rgba(255, 179, 44, 0.85)";
      ctx.fillText(b.label, bx + 8, by + 4);
    }

    // Header HUD
    ctx.font = "bold 15px monospace";
    ctx.fillStyle = "#29e3b8";
    ctx.fillText("CH-01 // ORBITAL TELEMETRY", 22, 32);
    ctx.fillStyle = "#ffb32c";
    ctx.fillText(`ALT 412.6 KM  AZ ${Math.floor((angle * 180) / Math.PI)}°`, 22, h - 22);
  } else if (channel === 1) {
    // CH-02: AI SWARM ORCHESTRATION GRAPH
    ctx.fillStyle = "#120c08";
    ctx.fillRect(0, 0, w, h);

    const nodes = [
      { x: w * 0.5, y: h * 0.5, label: "ORCHESTRATOR", color: "#ff4f1f", r: 22 },
      { x: w * 0.22, y: h * 0.3, label: "SUPERVISOR", color: "#ffb32c", r: 15 },
      { x: w * 0.78, y: h * 0.3, label: "GAME DEV", color: "#29e3b8", r: 15 },
      { x: w * 0.22, y: h * 0.74, label: "TECH ART", color: "#ffb32c", r: 15 },
      { x: w * 0.78, y: h * 0.74, label: "VISUAL QA", color: "#29e3b8", r: 15 },
    ];

    // Links & moving data pulses
    for (let i = 1; i < nodes.length; i++) {
      const n0 = nodes[0];
      const n1 = nodes[i];
      ctx.strokeStyle = "rgba(255, 179, 44, 0.32)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(n0.x, n0.y);
      ctx.lineTo(n1.x, n1.y);
      ctx.stroke();

      const prog = (t * 0.8 + i * 0.23) % 1;
      const px = n0.x + (n1.x - n0.x) * prog;
      const py = n0.y + (n1.y - n0.y) * prog;
      ctx.fillStyle = "#ff4f1f";
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ring connecting outer agents
    ctx.strokeStyle = "rgba(41, 227, 184, 0.22)";
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(nodes[1].x, nodes[1].y);
    ctx.lineTo(nodes[2].x, nodes[2].y);
    ctx.lineTo(nodes[4].x, nodes[4].y);
    ctx.lineTo(nodes[3].x, nodes[3].y);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    for (const n of nodes) {
      ctx.fillStyle = "#161210";
      ctx.strokeStyle = n.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = "bold 12px monospace";
      ctx.fillStyle = "#f2ebd9";
      ctx.textAlign = "center";
      ctx.fillText(n.label, n.x, n.y + n.r + 18);
    }
    ctx.textAlign = "left";

    ctx.font = "bold 15px monospace";
    ctx.fillStyle = "#ffb32c";
    ctx.fillText("CH-02 // AGENTIC SWARM BUS", 22, 32);
    ctx.fillStyle = "#29e3b8";
    ctx.fillText("STATUS: 5 AGENTS LOCKED • GATES GREEN", 22, h - 22);
  } else if (channel === 2) {
    // CH-03: RUST WGPU 3D WIREFRAME ENGINE TELEMETRY
    ctx.fillStyle = "#080f16";
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const size = 86;
    const verts = [
      [-1, -1, -1],
      [1, -1, -1],
      [1, 1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
      [1, -1, 1],
      [1, 1, 1],
      [-1, 1, 1],
    ];
    const edges = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ];

    const rotY = t * 1.1;
    const rotX = t * 0.7;
    const proj = verts.map(([x, y, z]) => {
      const x1 = x * Math.cos(rotY) - z * Math.sin(rotY);
      const z1 = x * Math.sin(rotY) + z * Math.cos(rotY);
      const y2 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
      const z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);
      const scale = 3.2 / (4.4 - z2);
      return [cx + x1 * size * scale, cy + y2 * size * scale];
    });

    ctx.strokeStyle = "#29e3b8";
    ctx.lineWidth = 2.4;
    for (const [a, b] of edges) {
      ctx.beginPath();
      ctx.moveTo(proj[a][0], proj[a][1]);
      ctx.lineTo(proj[b][0], proj[b][1]);
      ctx.stroke();
    }

    // Oscilloscope frame-time wave at bottom
    ctx.strokeStyle = "#ff4f1f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 22; x < w - 22; x += 6) {
      const y = h - 54 + Math.sin(x * 0.05 + t * 8) * 10;
      if (x === 22) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.font = "bold 15px monospace";
    ctx.fillStyle = "#29e3b8";
    ctx.fillText("CH-03 // RUST WGPU + VULKAN", 22, 32);
    ctx.fillStyle = "#ffb32c";
    ctx.fillText("TICK: 60.0 HZ  NET: RENET UDP  AOI: O(N)", 22, h - 18);
  } else {
    // CH-04: 1960s RETRO BROADCAST TEST CARD
    const colors = [
      "#ece2cc",
      "#ffb32c",
      "#29e3b8",
      "#52c47d",
      "#ff4f1f",
      "#c93a3a",
      "#255c99",
    ];
    const barW = w / colors.length;
    colors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(i * barW, 0, barW + 1, h * 0.72);
    });
    ctx.fillStyle = "#14181e";
    ctx.fillRect(0, h * 0.72, w, h * 0.28);

    // Center test reticle
    const cx = w * 0.5;
    const cy = h * 0.42;
    ctx.strokeStyle = "#111316";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(17, 19, 22, 0.85)";
    ctx.fillRect(cx - 108, cy - 22, 216, 44);
    ctx.strokeStyle = "#ece2cc";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 108, cy - 22, 216, 44);

    ctx.font = "bold 20px monospace";
    ctx.fillStyle = "#ece2cc";
    ctx.textAlign = "center";
    ctx.fillText("UNIT BRG-1968", cx, cy + 7);
    ctx.font = "bold 14px monospace";
    ctx.fillStyle = "#ffb32c";
    ctx.fillText("CH-04 // RETROFUTURISM SIGNAL OK", cx, h * 0.88);
    ctx.textAlign = "left";
  }

  // Static glitch burst when changing channel
  if (staticIntensity > 0.02) {
    const blocks = Math.floor(staticIntensity * 140);
    for (let i = 0; i < blocks; i++) {
      const sx = Math.random() * w;
      const sy = Math.random() * h;
      const sw = 8 + Math.random() * 64;
      const sh = 2 + Math.random() * 6;
      const bright = Math.random() > 0.5 ? 240 : 120;
      ctx.fillStyle = `rgba(${bright}, ${bright}, ${bright}, ${staticIntensity * 0.85})`;
      ctx.fillRect(sx, sy, sw, sh);
    }
  }
}

export default function RetroCRTScene({ channel, className }: RetroCRTSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const channelRef = useRef(channel);
  const staticBurstRef = useRef(0);
  const targetKnobAngleRef = useRef(channel * 0.85);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    channelRef.current = channel;
    staticBurstRef.current = 1.0;
    targetKnobAngleRef.current = channel * 0.85;
  }, [channel]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let isVisible = true;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(true);
      return;
    }

    const isMobile = window.innerWidth < 768;
    const maxDpr = isMobile ? 1.15 : 1.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(container.clientWidth || 480, container.clientHeight || 420);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 480) / (container.clientHeight || 420),
      0.1,
      100
    );
    camera.position.set(0, 0.3, 6.75);

    // Three-point Space-Age Studio Lighting
    const ambient = new THREE.AmbientLight(0xf6eedb, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.0);
    keyLight.position.set(4.5, 5.2, 5.5);
    scene.add(keyLight);

    const rimOrange = new THREE.PointLight(0xff4f1f, 5.5, 14);
    rimOrange.position.set(-4.0, 1.8, -2.5);
    scene.add(rimOrange);

    const fillTeal = new THREE.PointLight(0x29e3b8, 4.2, 14);
    fillTeal.position.set(3.6, -1.2, 2.8);
    scene.add(fillTeal);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Materials (Space-Age Ceramic, Brushed Chrome, Gunmetal, ARC Stripes)
    const ceramicMat = new THREE.MeshStandardMaterial({
      color: 0xe8ddc6,
      roughness: 0.36,
      metalness: 0.08,
    });
    const ceramicDarkMat = new THREE.MeshStandardMaterial({
      color: 0xcabca0,
      roughness: 0.45,
      metalness: 0.12,
    });
    const gunmetalMat = new THREE.MeshStandardMaterial({
      color: 0x1b2027,
      roughness: 0.42,
      metalness: 0.55,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xd9dee3,
      roughness: 0.18,
      metalness: 0.92,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a359,
      roughness: 0.28,
      metalness: 0.82,
    });
    const orangeMat = new THREE.MeshStandardMaterial({
      color: 0xff4f1f,
      roughness: 0.32,
      metalness: 0.2,
    });
    const amberMat = new THREE.MeshStandardMaterial({
      color: 0xffb32c,
      roughness: 0.32,
      metalness: 0.2,
    });
    const tealMat = new THREE.MeshStandardMaterial({
      color: 0x29e3b8,
      roughness: 0.28,
      metalness: 0.25,
    });

    // Main TV Group
    const tvGroup = new THREE.Group();
    tvGroup.position.y = 0.12;
    rootGroup.add(tvGroup);

    // 1. Sculpted Main Cabinet Body (Layered mid-century rounded silhouette)
    const outerShell = new THREE.Mesh(
      new THREE.BoxGeometry(2.76, 1.98, 1.48),
      ceramicMat
    );
    tvGroup.add(outerShell);

    // Rounded top & bottom space-age cowl caps
    const topCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.74, 2.74, 20, 1, false, 0, Math.PI),
      ceramicMat
    );
    topCap.rotation.z = Math.PI / 2;
    topCap.rotation.y = Math.PI / 2;
    topCap.scale.set(0.24, 1, 1);
    topCap.position.set(0, 0.98, 0);
    tvGroup.add(topCap);

    // Tapered CRT rear cathode-ray tube housing ("tail" of classic 60s TV)
    const rearHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.96, 1.05, 16),
      ceramicDarkMat
    );
    rearHousing.rotation.x = Math.PI / 2;
    rearHousing.position.set(-0.18, 0.04, -1.12);
    tvGroup.add(rearHousing);

    const rearCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.54, 0.26, 16),
      gunmetalMat
    );
    rearCap.rotation.x = Math.PI / 2;
    rearCap.position.set(-0.18, 0.04, -1.72);
    tvGroup.add(rearCap);

    // ARC Raiders Racing Stripes on both cabinet sides
    const stripeSpecs = [
      { y: 0.32, mat: orangeMat },
      { y: 0.19, mat: amberMat },
      { y: 0.06, mat: tealMat },
    ];
    stripeSpecs.forEach(({ y, mat }) => {
      const leftStripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.09, 1.46),
        mat
      );
      leftStripe.position.set(-1.39, y, 0);
      tvGroup.add(leftStripe);

      const rightStripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.09, 1.46),
        mat
      );
      rightStripe.position.set(1.39, y, 0);
      tvGroup.add(rightStripe);
    });

    // Recessed Front Faceplate
    const frontBezel = new THREE.Mesh(
      new THREE.BoxGeometry(2.58, 1.78, 0.14),
      gunmetalMat
    );
    frontBezel.position.set(0, 0, 0.72);
    tvGroup.add(frontBezel);

    // Chrome trim frame around bezel
    const chromeRim = new THREE.Mesh(
      new THREE.BoxGeometry(2.64, 1.84, 0.05),
      chromeMat
    );
    chromeRim.position.set(0, 0, 0.75);
    tvGroup.add(chromeRim);

    // Inner dark mask behind CRT screen
    const screenCavity = new THREE.Mesh(
      new THREE.BoxGeometry(1.88, 1.46, 0.06),
      gunmetalMat
    );
    screenCavity.position.set(-0.26, 0, 0.76);
    tvGroup.add(screenCavity);

    // 2. Curved CRT Glass Screen with Custom Phosphor/Scanline Shader + Dynamic CanvasTexture
    const crtCanvas = document.createElement("canvas");
    crtCanvas.width = 512;
    crtCanvas.height = 384;
    const crtCtx = crtCanvas.getContext("2d");
    if (crtCtx) {
      drawCrtChannel(crtCtx, 512, 384, channelRef.current, 0, 0);
    }

    const crtTexture = new THREE.CanvasTexture(crtCanvas);
    crtTexture.minFilter = THREE.LinearFilter;
    crtTexture.magFilter = THREE.LinearFilter;

    // Bulged CRT screen geometry
    const screenGeo = new THREE.PlaneGeometry(1.76, 1.34, 18, 14);
    const posAttr = screenGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i) / 0.88;
      const y = posAttr.getY(i) / 0.67;
      const bulge = Math.max(0, 1 - (x * x * 0.42 + y * y * 0.42)) * 0.13;
      posAttr.setZ(i, bulge);
    }
    screenGeo.computeVertexNormals();

    const crtShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: crtTexture },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vNormal;
        void main() {
          vec2 centered = vUv - 0.5;
          float r2 = dot(centered, centered);
          vec2 uv = vUv + centered * r2 * 0.14;
          vec3 col = texture2D(uTex, clamp(uv, 0.005, 0.995)).rgb;
          // Crisp retro scanlines
          float scan = 0.88 + 0.12 * sin(vUv.y * 240.0 + uTime * 3.0);
          col *= scan;
          // Phosphor glass specular sheen & corner vignette
          float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.5);
          col += vec3(0.28, 0.34, 0.32) * fresnel * 0.45;
          float vig = smoothstep(0.58, 0.18, r2);
          col *= (0.45 + 0.55 * vig);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const screenMesh = new THREE.Mesh(screenGeo, crtShaderMat);
    screenMesh.position.set(-0.26, 0, 0.79);
    tvGroup.add(screenMesh);

    // 3. Right-Side Analog Instrument Panel (Dials, Speaker Grille, Glowing LEDs)
    const panelPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 1.48, 0.06),
      ceramicDarkMat
    );
    panelPlate.position.set(0.95, 0, 0.77);
    tvGroup.add(panelPlate);

    // Rotary Channel Knob (animated on channel change!)
    const channelKnobGroup = new THREE.Group();
    channelKnobGroup.position.set(0.95, 0.44, 0.84);
    const knobCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.18, 0.14, 24),
      chromeMat
    );
    knobCyl.rotation.x = Math.PI / 2;
    channelKnobGroup.add(knobCyl);
    const knobBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.24, 0.08),
      orangeMat
    );
    knobBar.position.set(0, 0.03, 0.08);
    channelKnobGroup.add(knobBar);
    tvGroup.add(channelKnobGroup);

    // Secondary Fine-Tune Brass Dial
    const tuneKnob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.13, 0.12, 20),
      brassMat
    );
    tuneKnob.rotation.x = Math.PI / 2;
    tuneKnob.position.set(0.95, 0.06, 0.83);
    tvGroup.add(tuneKnob);

    // Speaker Grille Slats
    for (let i = 0; i < 6; i++) {
      const slat = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.03, 0.03),
        gunmetalMat
      );
      slat.position.set(0.95, -0.22 - i * 0.085, 0.81);
      tvGroup.add(slat);
    }

    // Status LEDs (Teal Power + Amber Signal)
    const ledTealMat = new THREE.MeshStandardMaterial({
      color: 0x29e3b8,
      emissive: 0x29e3b8,
      emissiveIntensity: 1.8,
    });
    const ledOrangeMat = new THREE.MeshStandardMaterial({
      color: 0xff4f1f,
      emissive: 0xff4f1f,
      emissiveIntensity: 1.6,
    });
    const powerLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.038, 12, 12),
      ledTealMat
    );
    powerLed.position.set(0.84, 0.66, 0.81);
    tvGroup.add(powerLed);

    const signalLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.038, 12, 12),
      ledOrangeMat
    );
    signalLed.position.set(1.06, 0.66, 0.81);
    tvGroup.add(signalLed);

    // 4. Space-Age Rabbit-Ear Antenna & Mini Rotating Radar Dish
    const antennaBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 0.18, 20),
      chromeMat
    );
    antennaBase.position.set(0.15, 1.18, -0.05);
    tvGroup.add(antennaBase);

    const makeRod = (tiltZ: number, length: number, tipMat: THREE.Material) => {
      const g = new THREE.Group();
      g.position.set(0.15, 1.24, -0.05);
      g.rotation.z = tiltZ;
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.028, length, 10),
        chromeMat
      );
      rod.position.y = length * 0.5;
      g.add(rod);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), tipMat);
      tip.position.y = length;
      g.add(tip);
      return g;
    };

    tvGroup.add(makeRod(0.46, 1.05, orangeMat));
    tvGroup.add(makeRod(-0.42, 0.92, tealMat));

    // Rotating mini radar dish on left roof
    const dishGroup = new THREE.Group();
    dishGroup.position.set(-0.78, 1.24, -0.1);
    const dishStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.06, 0.24, 12),
      gunmetalMat
    );
    dishGroup.add(dishStem);
    const dishBowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
      ceramicMat
    );
    dishBowl.position.y = 0.22;
    dishBowl.rotation.x = Math.PI * 0.72;
    dishGroup.add(dishBowl);
    const dishFeed = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 10, 10),
      amberMat
    );
    dishFeed.position.set(0, 0.26, 0.14);
    dishGroup.add(dishFeed);
    tvGroup.add(dishGroup);

    // 5. Mid-Century Tulip Pedestal Stand (1960s Saarinen / Philco Predicta silhouette)
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.26, 0.32, 20),
      chromeMat
    );
    neck.position.set(0, -1.14, 0);
    tvGroup.add(neck);

    const tulipBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.88, 0.24, 28),
      ceramicMat
    );
    tulipBase.position.set(0, -1.42, 0);
    tvGroup.add(tulipBase);

    const baseRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.032, 12, 36),
      orangeMat
    );
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.set(0, -1.52, 0);
    tvGroup.add(baseRing);

    // 6. Floating Atomic Orbital Rings around the Space-Age TV
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.18, 0.018, 10, 64),
      brassMat
    );
    ring1.rotation.set(1.18, 0.35, 0);
    rootGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.42, 0.014, 10, 64),
      tealMat
    );
    ring2.rotation.set(1.42, -0.52, 0.2);
    rootGroup.add(ring2);

    const satNode = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.09, 0),
      orangeMat
    );
    rootGroup.add(satNode);

    // Interaction state (safe horizontal drag on mobile without hijacking vertical scroll)
    let isDragging = false;
    let lastX = 0;
    let dragRotY = -0.22;
    let targetRotY = -0.22;
    let pointerOffsetX = 0;
    let pointerOffsetY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerOffsetX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 0.35;
      pointerOffsetY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 0.22;
      if (isDragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        targetRotY += dx * 0.01;
      }
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.style.touchAction = "pan-y";
    dom.style.cursor = "grab";
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // Context loss recovery
    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(rafId);
    };
    const onContextRestored = () => {
      if (!disposed) {
        rafId = requestAnimationFrame(animate);
      }
    };
    dom.addEventListener("webglcontextlost", onContextLost);
    dom.addEventListener("webglcontextrestored", onContextRestored);

    // ResizeObserver
    const ro = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    // IntersectionObserver to pause off-screen
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const clock = new THREE.Clock();
    let lastCanvasUpdate = 0;

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();

      // Throttle 2D CanvasTexture redraw to ~10 Hz (or faster during static burst)
      const interval = staticBurstRef.current > 0.05 ? 0.04 : 0.1;
      if (crtCtx && elapsed - lastCanvasUpdate >= interval) {
        lastCanvasUpdate = elapsed;
        staticBurstRef.current = Math.max(0, staticBurstRef.current - 0.16);
        drawCrtChannel(
          crtCtx,
          512,
          384,
          channelRef.current,
          elapsed,
          staticBurstRef.current
        );
        crtTexture.needsUpdate = true;
      }

      crtShaderMat.uniforms.uTime.value = elapsed;

      if (!isDragging && !prefersReducedMotion) {
        targetRotY += 0.0025;
      }
      dragRotY += (targetRotY - dragRotY) * 0.08;

      rootGroup.rotation.y = dragRotY + pointerOffsetX * 0.6;
      rootGroup.rotation.x = 0.08 + pointerOffsetY * 0.5;
      if (!prefersReducedMotion) {
        tvGroup.position.y = 0.12 + Math.sin(elapsed * 1.4) * 0.06;
        dishGroup.rotation.y = elapsed * 0.9;
        ring1.rotation.z = elapsed * 0.25;
        ring2.rotation.z = -elapsed * 0.18;
        satNode.position.set(
          Math.cos(elapsed * 0.85) * 2.22,
          Math.sin(elapsed * 0.85) * 0.85,
          Math.sin(elapsed * 0.85) * 1.85
        );
        satNode.rotation.y = elapsed * 2.1;
      }

      // Smooth spring rotation on physical channel dial
      channelKnobGroup.rotation.z +=
        (targetKnobAngleRef.current - channelKnobGroup.rotation.z) * 0.14;

      // Subtle LED pulse
      ledOrangeMat.emissiveIntensity = 1.1 + Math.sin(elapsed * 4.5) * 0.7;

      renderer.render(scene, camera);

      if (prefersReducedMotion && staticBurstRef.current <= 0.02) {
        cancelAnimationFrame(rafId);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("webglcontextlost", onContextLost);
      dom.removeEventListener("webglcontextrestored", onContextRestored);

      crtTexture.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div
        className={className}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1px solid rgba(236,226,204,0.2)",
          borderRadius: 14,
          background: "rgba(20,24,30,0.85)",
          fontFamily: "var(--font-mono)",
          fontSize: "0.8rem",
          color: "var(--phosphor-amber)",
          padding: "1.5rem",
          textAlign: "center",
        }}
      >
        CRT TELEMETRY UNIT BRG-68 // CH-0{channel + 1} ONLINE
      </div>
    );
  }

  return <div ref={containerRef} className={className} aria-label="Interactive 3D Retrofuturistic CRT Monitor" />;
}
