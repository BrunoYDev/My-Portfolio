import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { projects } from "../app/content";

export function mount(
  canvas: HTMLCanvasElement,
  report: (state: [number, number]) => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.42, 11.6);
  const pmrem = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.03);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.74;
  room.dispose();
  pmrem.dispose();
  const tv = new T.Group();
  scene.add(tv);
  const key = new T.DirectionalLight(0xfff2dc, 2.25);
  key.position.set(-4, 6, 5);
  scene.add(key);
  const rim = new T.DirectionalLight(0xffdbb0, 1.5);
  rim.position.set(3, 2, -5);
  scene.add(rim);
  const paint = (color: string, metalness = 0.07, roughness = 0.36) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const ivory = paint("#e6dac0"),
    ink = paint("#171c1d"),
    black = paint("#070a09"),
    chrome = paint("#bbb8ac", 0.86, 0.23),
    orange = paint("#f55418", 0.19, 0.28),
    gray = paint("#494944", 0.45);
  function mesh(
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const part = new T.Mesh(g, m);
    part.position.set(x, y, z);
    tv.add(part);
    return part;
  }
  function box(
    w: number,
    h: number,
    d: number,
    r: number,
    m: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    return mesh(
      new RoundedBoxGeometry(w, h, d, r > 0.1 ? 5 : 2, r),
      m,
      x,
      y,
      z,
    );
  }
  function wheel(
    r: number,
    d: number,
    m: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const part = mesh(new T.CylinderGeometry(r, r, d, 48), m, x, y, z);
    part.rotation.x = Math.PI / 2;
    return part;
  }
  // Enamel case, rubber gasket and stepped bezel
  box(4.84, 3.38, 2.45, 0.56, orange, 0, 0, -0.23);
  box(4.89, 3.43, 0.64, 0.31, ink, 0, 0, 0.59);
  box(4.96, 3.5, 1.05, 0.46, ivory, 0, 0, 1);
  box(4.47, 3.04, 0.3, 0.15, gray, 0, 0, 1.42);
  box(4.39, 2.96, 0.34, 0.17, ink, 0, 0, 1.44);
  box(3.42, 2.78, 0.42, 0.21, chrome, -0.39, 0, 1.465);
  box(3.34, 2.71, 0.57, 0.28, black, -0.39, 0, 1.44);
  const screen = document.createElement("canvas");
  screen.width = 960;
  screen.height = 750;
  const ctx = screen.getContext("2d")!;
  const texture = new T.CanvasTexture(screen);
  texture.colorSpace = T.SRGBColorSpace;
  const display = new T.MeshBasicMaterial({ map: texture, transparent: true });
  const glass = new T.PlaneGeometry(3.11, 2.46, 36, 28);
  const pos = glass.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i);
    pos.setXYZ(
      i,
      x * (1 - 0.028 * y * y),
      y * (1 - 0.022 * x * x),
      0.155 - 0.037 * (x * x + y * y),
    );
  }
  mesh(glass, display, -0.39, 0, 1.738);
  box(0.74, 2.77, 0.11, 0.055, gray, 1.735, 0, 1.61);
  box(0.69, 2.72, 0.1, 0.05, ink, 1.735, 0, 1.627);
  const knobs: T.Mesh[] = [];
  const buttons = Array.from(canvas.parentElement!.querySelectorAll("button"));
  const angles = [-0.6, 0.8];
  const point = new T.Vector3();
  for (const y of [0.925, 0.18]) {
    wheel(0.298, 0.06, black, 1.73, y, 1.71);
    wheel(0.264, 0.15, chrome, 1.73, y, 1.79);
    wheel(0.218, 0.16, gray, 1.73, y, 1.82);
    wheel(0.189, 0.02, ink, 1.73, y, 1.901);
    knobs.push(box(0.055, 0.37, 0.05, 0.016, ivory, 1.73, y, 1.925));
    knobs.at(-1)!.rotation.z = angles[knobs.length - 1];
    for (let i = 0; i < 21; i++) {
      const a = i * 0.25 - 1;
      box(
        0.012,
        0.041,
        0.01,
        0.003,
        ivory,
        1.73 + 0.314 * Math.cos(a),
        y + 0.314 * Math.sin(a),
        1.683,
      ).rotation.z = a - Math.PI / 2;
    }
  }
  for (let i = 0; i < 10; i++)
    box(0.51, 0.039, 0.035, 0.016, black, 1.735, -0.29 - i * 0.067, 1.681);
  for (let i = 0; i < 3; i++)
    box(
      0.142,
      0.139,
      0.083,
      0.025,
      i === 0 ? orange : ivory,
      1.56 + i * 0.18,
      -1.13,
      1.71,
    );
  for (let i = 0; i < 13; i++)
    box(0.036, 1.48, 0.054, 0.016, ink, 2.417, 0.11, -0.83 + i * 0.088);
  for (const side of [-1, 1]) {
    box(0.53, 0.24, 1.35, 0.1, black, side * 1.49, -1.775, 0.35);
    box(0.61, 0.12, 1.4, 0.057, chrome, side * 1.49, -1.89, 0.35);
  }
  mesh(new T.SphereGeometry(0.31, 32, 16), ink, 0, 1.61, 0.1);
  for (const side of [-1, 1]) {
    const start = new T.Vector3(0, 1.75, 0.1),
      end = new T.Vector3(side * 1.36, side === 1 ? 3.19 : 2.87, 0.1);
    const mid = start.clone().lerp(end, 0.5);
    const rod = mesh(
      new T.CylinderGeometry(0.019, 0.037, start.distanceTo(end)),
      chrome,
      mid.x,
      mid.y,
      0.1,
    );
    rod.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      end.clone().sub(start).normalize(),
    );
    mesh(new T.SphereGeometry(0.064), ink, end.x, end.y, 0.1);
  }
  let yaw = -0.36,
    target = yaw,
    drag: number | null = null,
    travel = 0,
    channel = 0,
    frame = 0,
    visible = false;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function draw(now: number) {
    const t = motion.matches || drag !== null ? 0 : now * 0.001;
    yaw += (target - yaw) * (motion.matches ? 1 : 0.13);
    tv.rotation.set(
      0.1 + 0.023 * Math.sin(t),
      yaw + 0.067 * Math.sin(t * 0.76),
      -0.045,
      "YXZ",
    );
    tv.position.y = 0.05 * Math.sin(t * 1.4);
    knobs.forEach((k, i) => {
      k.rotation.z += (angles[i] - k.rotation.z) * (motion.matches ? 1 : 0.22);
    });
    renderer.render(scene, camera);
    knobs.forEach((k, i) => {
      point.setFromMatrixPosition(k.matrixWorld).project(camera);
      const el = buttons[i];
      el.style.left = (point.x + 1) * 50 + "%";
      el.style.top = (1 - point.y) * 50 + "%";
      el.style.visibility = Math.cos(yaw) > 0.23 ? "visible" : "hidden";
    });
    if (visible && !motion.matches) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (visible) draw(performance.now());
  }
  const resize = new ResizeObserver(() => {
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    refresh();
  });
  resize.observe(canvas);
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    refresh();
  });
  observer.observe(canvas);
  let slide = 0,
    request = 0;
  function broadcast() {
    const token = ++request;
    const project = projects[channel];
    report([channel, slide]);
    const img = new Image();
    img.onload = () => {
      if (token !== request) return;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(0, 0, 960, 750, 112);
      ctx.clip();
      ctx.fillStyle = "#081619";
      ctx.fillRect(0, 0, 960, 750);
      ctx.globalAlpha = 0.32;
      ctx.filter = "blur(28px)";
      ctx.drawImage(img, -40, -40, 1040, 830);
      ctx.filter = "none";
      ctx.globalAlpha = 1;
      const scale = Math.min(940 / img.width, 740 / img.height);
      const w = scale * img.width,
        h = scale * img.height;
      ctx.drawImage(img, (960 - w) / 2, (750 - h) / 2, w, h);
      ctx.fillStyle = "#0002";
      for (let y = 0; y < 750; y += 5) ctx.fillRect(0, y, 960, 1);
      ctx.fillStyle = "#061619ec";
      ctx.fillRect(65, 23, 161, 58);
      ctx.fillStyle = "#fff2cb";
      ctx.font = "bold 38px monospace";
      ctx.fillText("CH " + String(channel + 1).padStart(2, "0"), 85, 65);
      ctx.restore();
      texture.needsUpdate = true;
      refresh();
    };
    img.src = "/projects/" + project.images[slide] + ".webp";
  }
  function tune(i = 0, step = 1) {
    angles[i] -= (step * Math.PI) / 3;
    if (i === 0) {
      channel = (channel + step + projects.length) % projects.length;
      slide = 0;
      angles[1] = 0.8;
    } else {
      const n = projects[channel].images.length;
      slide = (slide + n + step) % n;
    }
    broadcast();
    refresh();
  }
  broadcast();
  const handlers = new AbortController();
  buttons.forEach((el, i) => {
    const opts = { signal: handlers.signal };
    let x = 0,
      y = 0,
      turned = false,
      rotation = 0,
      last = 0;
    el.addEventListener(
      "pointerdown",
      (e) => {
        el.setPointerCapture(e.pointerId);
        const r = el.getBoundingClientRect();
        x = r.left + r.width / 2;
        y = r.top + r.height / 2;
        last = Math.atan2(e.clientY - y, e.clientX - x);
        rotation = 0;
        turned = false;
        const radial =
          Math.hypot(e.clientY - y, e.clientX - x) > r.width * 0.19;
        let px = e.clientX,
          py = e.clientY;
        el.onpointermove = (m) => {
          if (!el.hasPointerCapture(m.pointerId)) return;
          const angle = Math.atan2(m.clientY - y, m.clientX - x);
          const delta = angle - last;
          rotation += radial
            ? Math.atan2(Math.sin(delta), Math.cos(delta))
            : (m.clientX - px + py - m.clientY) / 26;
          last = angle;
          px = m.clientX;
          py = m.clientY;
          if (Math.abs(rotation) >= Math.PI / 3) {
            turned = true;
            tune(i, Math.sign(rotation));
            rotation = 0;
          }
        };
      },
      opts,
    );
    el.addEventListener(
      "click",
      (e) => {
        if (!turned || e.detail === 0) tune(i);
        turned = false;
      },
      opts,
    );
    el.addEventListener(
      "keydown",
      (e) => {
        if (
          ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)
        ) {
          e.preventDefault();
          tune(i, ["ArrowLeft", "ArrowDown"].includes(e.key) ? -1 : 1);
        }
      },
      opts,
    );
  });
  canvas.onpointerdown = (e) => {
    drag = e.clientX;
    travel = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag === null) return;
    const dx = e.clientX - drag;
    travel += Math.abs(dx);
    target += (dx * 6) / canvas.clientWidth;
    drag = e.clientX;
    refresh();
  };
  canvas.onpointerup = () => {
    drag = null;
    if (travel < 5) tune();
  };
  canvas.onpointercancel = () => {
    drag = null;
    refresh();
  };
  canvas.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      tune();
    } else if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      target += e.key === "ArrowLeft" ? -0.45 : 0.45;
      refresh();
    }
  };
  motion.addEventListener("change", refresh);
  return () => {
    motion.removeEventListener("change", refresh);
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    canvas.onpointerdown =
      canvas.onpointermove =
      canvas.onpointerup =
      canvas.onpointercancel =
      canvas.onkeydown =
        null;
    tv.children.forEach((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    request++;
    handlers.abort();
    buttons.forEach((b) => (b.onpointermove = null));
    texture.dispose();
    env.dispose();
    renderer.dispose();
  };
}
