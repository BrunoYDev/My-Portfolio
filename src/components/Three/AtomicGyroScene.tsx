"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { PillarId } from "@/i18n/types";

interface AtomicGyroSceneProps {
  activePillar: PillarId;
  className?: string;
}

const PILLAR_COLORS: Record<
  PillarId,
  { core: number; emissive: number; speed: number; light: number }
> = {
  ai: { core: 0xff4f1f, emissive: 0xff6a2b, speed: 1.45, light: 0xff4f1f },
  gamedev: { core: 0x29e3b8, emissive: 0x1fc7a2, speed: 1.15, light: 0x29e3b8 },
  systems: { core: 0xffb32c, emissive: 0xd49422, speed: 0.9, light: 0xffb32c },
};

export default function AtomicGyroScene({
  activePillar,
  className,
}: AtomicGyroSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pillarRef = useRef<PillarId>(activePillar);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    pillarRef.current = activePillar;
  }, [activePillar]);

  // Virtualize WebGL context: mount ONLY while near viewport to keep <= 1 active context on mobile
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: "220px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !inView) return;

    let disposed = false;
    let rafId = 0;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const maxDpr = window.innerWidth < 768 ? 1.1 : 1.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(container.clientWidth || 360, container.clientHeight || 360);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 360) / (container.clientHeight || 360),
      0.1,
      100
    );
    camera.position.set(0, 0.2, 5.4);

    scene.add(new THREE.AmbientLight(0xf2e8d4, 0.8));
    const dirLight = new THREE.DirectionalLight(0xfff4de, 1.8);
    dirLight.position.set(4, 5, 5);
    scene.add(dirLight);

    const coreLight = new THREE.PointLight(0xff4f1f, 6.0, 12);
    scene.add(coreLight);

    const root = new THREE.Group();
    scene.add(root);

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a359,
      roughness: 0.26,
      metalness: 0.85,
    });
    const ceramicMat = new THREE.MeshStandardMaterial({
      color: 0xece2cc,
      roughness: 0.34,
      metalness: 0.15,
    });
    const orangeMat = new THREE.MeshStandardMaterial({
      color: 0xff4f1f,
      roughness: 0.3,
      metalness: 0.35,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xc9d0d8,
      roughness: 0.2,
      metalness: 0.9,
    });

    // Outer Gimbal Ring (Ceramic + Trunnion Bolts)
    const outerRing = new THREE.Group();
    const outerTorus = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.075, 16, 64),
      ceramicMat
    );
    outerRing.add(outerTorus);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const pin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.22, 12),
        chromeMat
      );
      pin.position.set(Math.cos(a) * 1.72, Math.sin(a) * 1.72, 0);
      pin.rotation.z = a + Math.PI / 2;
      outerRing.add(pin);
    }
    root.add(outerRing);

    // Middle Gimbal Ring (Brushed Brass)
    const midRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.32, 0.062, 16, 56),
      brassMat
    );
    root.add(midRing);

    // Inner Gimbal Ring (ARC Signal Orange)
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.94, 0.048, 14, 48),
      orangeMat
    );
    root.add(innerRing);

    // Central Glowing Plasma Core + Wireframe Cage
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xff4f1f,
      emissive: 0xff6a2b,
      emissiveIntensity: 1.35,
      roughness: 0.22,
      metalness: 0.3,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.52, 1),
      coreMat
    );
    root.add(coreMesh);

    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xf5eedd,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const cageMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.68, 0),
      cageMat
    );
    root.add(cageMesh);

    // Orbiting Telemetry Satellites
    const satGroup = new THREE.Group();
    const satGeo = new THREE.OctahedronGeometry(0.085, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const sat = new THREE.Mesh(satGeo, i % 2 === 0 ? chromeMat : brassMat);
      sat.position.set(Math.cos(a) * 2.05, Math.sin(a * 2) * 0.4, Math.sin(a) * 2.05);
      satGroup.add(sat);
    }
    root.add(satGroup);

    // Interactive horizontal drag
    let dragging = false;
    let lastX = 0;
    let userSpin = 0;
    const dom = renderer.domElement;
    dom.style.touchAction = "pan-y";
    dom.style.cursor = "grab";

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      userSpin += (e.clientX - lastX) * 0.014;
      lastX = e.clientX;
    };
    const onUp = () => {
      dragging = false;
    };
    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(rafId);
    };
    dom.addEventListener("webglcontextlost", onContextLost);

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

    const clock = new THREE.Clock();
    const targetColor = new THREE.Color();
    const targetEmissive = new THREE.Color();

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const cfg = PILLAR_COLORS[pillarRef.current];

      targetColor.setHex(cfg.core);
      targetEmissive.setHex(cfg.emissive);
      coreMat.color.lerp(targetColor, 0.08);
      coreMat.emissive.lerp(targetEmissive, 0.08);
      coreLight.color.lerp(targetColor, 0.08);

      const s = prefersReducedMotion ? 0 : cfg.speed;
      outerRing.rotation.x = t * 0.35 * s + 0.4;
      outerRing.rotation.y = t * 0.45 * s + userSpin;

      midRing.rotation.y = -t * 0.65 * s + 0.9;
      midRing.rotation.z = t * 0.4 * s;

      innerRing.rotation.x = -t * 0.9 * s;
      innerRing.rotation.z = -t * 0.55 * s + 0.5;

      coreMesh.rotation.y = t * 0.8 * s;
      coreMesh.rotation.x = t * 0.5 * s;
      const pulse = 1 + Math.sin(t * 3.2) * 0.045;
      coreMesh.scale.setScalar(prefersReducedMotion ? 1 : pulse);

      cageMesh.rotation.y = -t * 0.5 * s;
      satGroup.rotation.y = t * 0.42 * s + userSpin * 0.5;
      satGroup.rotation.x = 0.25;

      renderer.render(scene, camera);
      if (prefersReducedMotion) cancelAnimationFrame(rafId);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      dom.removeEventListener("webglcontextlost", onContextLost);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, [inView]);

  return (
    <div
      ref={containerRef}
      className={className}
      aria-label="Interactive 3D Atomic Gyroscope Core"
    />
  );
}
