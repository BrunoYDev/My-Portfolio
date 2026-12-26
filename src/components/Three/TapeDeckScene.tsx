"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface TapeDeckSceneProps {
  boosted?: boolean;
  className?: string;
}

export default function TapeDeckScene({
  boosted = false,
  className,
}: TapeDeckSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const boostedRef = useRef(boosted);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    boostedRef.current = boosted;
  }, [boosted]);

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
    renderer.setSize(container.clientWidth || 420, container.clientHeight || 320);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 420) / (container.clientHeight || 320),
      0.1,
      100
    );
    camera.position.set(0, 0.35, 5.2);

    scene.add(new THREE.AmbientLight(0xf3ebd8, 0.9));
    const key = new THREE.DirectionalLight(0xfff1d6, 1.9);
    key.position.set(3.5, 4.5, 5);
    scene.add(key);

    const warmGlow = new THREE.PointLight(0xffb32c, 4.0, 12);
    warmGlow.position.set(-2.5, 1.4, 2.5);
    scene.add(warmGlow);

    const tealGlow = new THREE.PointLight(0x29e3b8, 3.2, 12);
    tealGlow.position.set(2.5, -1.2, 2.5);
    scene.add(tealGlow);

    const deck = new THREE.Group();
    scene.add(deck);

    const gunmetal = new THREE.MeshStandardMaterial({
      color: 0x1a1f26,
      roughness: 0.42,
      metalness: 0.62,
    });
    const ceramic = new THREE.MeshStandardMaterial({
      color: 0xe6dbc3,
      roughness: 0.35,
      metalness: 0.12,
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: 0xd8dee5,
      roughness: 0.18,
      metalness: 0.92,
    });
    const tapeDark = new THREE.MeshStandardMaterial({
      color: 0x2a1c14,
      roughness: 0.65,
      metalness: 0.25,
    });
    const orange = new THREE.MeshStandardMaterial({
      color: 0xff4f1f,
      roughness: 0.32,
      metalness: 0.25,
    });

    // Main Chassis (1960s Nostromo Mainframe Mag-Tape Deck)
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.05, 0.9), gunmetal);
    deck.add(body);

    const creamFrame = new THREE.Mesh(
      new THREE.BoxGeometry(3.22, 2.16, 0.68),
      ceramic
    );
    creamFrame.position.z = -0.14;
    deck.add(creamFrame);

    // Top orange stripe bar
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(3.06, 0.1, 0.06), orange);
    topBar.position.set(0, 0.92, 0.45);
    deck.add(topBar);

    // Helper: Build 3-spoke aluminum magnetic tape reel
    const buildReel = (xPos: number) => {
      const reelGroup = new THREE.Group();
      reelGroup.position.set(xPos, 0.24, 0.5);

      const outerFlange = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.045, 12, 36),
        chrome
      );
      reelGroup.add(outerFlange);

      const tapePack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 0.08, 28),
        tapeDark
      );
      tapePack.rotation.x = Math.PI / 2;
      tapePack.position.z = -0.02;
      reelGroup.add(tapePack);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.14, 20),
        orange
      );
      hub.rotation.x = Math.PI / 2;
      reelGroup.add(hub);

      for (let i = 0; i < 3; i++) {
        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 0.52, 0.04),
          chrome
        );
        const angle = (i * Math.PI * 2) / 3;
        spoke.rotation.z = angle;
        spoke.position.set(
          -Math.sin(angle) * 0.27,
          Math.cos(angle) * 0.27,
          0.03
        );
        reelGroup.add(spoke);
      }

      return reelGroup;
    };

    const leftReel = buildReel(-0.78);
    const rightReel = buildReel(0.78);
    deck.add(leftReel);
    deck.add(rightReel);

    // Precision chrome guide rollers + central magnetic read/write head
    const rollerPositions = [
      [-0.86, -0.45],
      [-0.36, -0.52],
      [0.36, -0.52],
      [0.86, -0.45],
    ];
    rollerPositions.forEach(([rx, ry]) => {
      const roller = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.14, 16),
        chrome
      );
      roller.rotation.x = Math.PI / 2;
      roller.position.set(rx, ry, 0.5);
      deck.add(roller);
    });

    const magHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.24, 0.16),
      chrome
    );
    magHead.position.set(0, -0.48, 0.5);
    deck.add(magHead);

    // Tape ribbon segment spanning across read head
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.035, 0.02),
      tapeDark
    );
    ribbon.position.set(0, -0.53, 0.51);
    deck.add(ribbon);

    // Animated VU Meter LED Bar Array at bottom
    const vuBars: THREE.Mesh[] = [];
    const vuColors = [
      0x29e3b8, 0x29e3b8, 0x29e3b8, 0x29e3b8, 0xffb32c, 0xffb32c, 0xff4f1f,
      0xff4f1f,
    ];
    vuColors.forEach((hex, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 1.4,
      });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.06), mat);
      bar.position.set(-0.98 + idx * 0.28, -0.82, 0.46);
      deck.add(bar);
      vuBars.push(bar);
    });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(rafId);
    };
    const dom = renderer.domElement;
    dom.style.touchAction = "pan-y";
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
    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const speed = prefersReducedMotion ? 0 : boostedRef.current ? 3.8 : 1.35;

      leftReel.rotation.z -= 0.025 * speed;
      rightReel.rotation.z -= 0.028 * speed;

      deck.rotation.y = Math.sin(t * 0.55) * 0.22;
      deck.rotation.x = 0.08 + Math.cos(t * 0.45) * 0.04;

      vuBars.forEach((bar, i) => {
        const wave = 0.5 + 0.5 * Math.sin(t * (boostedRef.current ? 9 : 4.5) - i * 0.65);
        const mat = bar.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = wave > 0.35 ? 1.8 : 0.18;
      });

      renderer.render(scene, camera);
      if (prefersReducedMotion) cancelAnimationFrame(rafId);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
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
      aria-label="Interactive 3D Retro Magnetic Tape Deck"
    />
  );
}
