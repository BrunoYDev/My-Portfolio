import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Paint the phosphor layer separately from the curved glass.
function signal(channel: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 700;
  const c = canvas.getContext("2d")!;
  const accent = ["#ff632b", "#84e6cf", "#ffc465"][channel];
  c.beginPath();
  c.roundRect(0, 0, 900, 700, 125);
  c.clip();
  const sky = c.createLinearGradient(0, 0, 0, 700);
  sky.addColorStop(0, "#091719");
  sky.addColorStop(0.7, "#18434a");
  sky.addColorStop(1, "#071315");
  c.fillStyle = sky;
  c.fillRect(0, 0, 900, 700);
  let seed = 527 + channel;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 330; i++) {
    const x = rand() * 900,
      y = rand() * 510,
      r = rand() * 2;
    c.fillStyle = "#fff9dc";
    c.fillRect(x, y, r, r);
    if (i % 35 === 0) {
      c.fillRect(x - 7, y, 16, 2);
      c.fillRect(x, y - 9, 2, 20);
    }
  }
  c.save();
  c.translate(470, 290);
  c.rotate(-0.32);
  const disc = c.createLinearGradient(0, -170, 0, 170);
  disc.addColorStop(0, "#fff2ac");
  disc.addColorStop(0.45, accent);
  disc.addColorStop(1, "#ae321c");
  c.fillStyle = disc;
  c.shadowColor = accent;
  c.shadowBlur = 34;
  c.beginPath();
  c.arc(0, 0, 164, 0, 7);
  c.fill();
  c.shadowBlur = 0;
  for (let i = 0; i < 8; i++) {
    c.strokeStyle = i % 3 ? "#ffe5ad" : "#ff8e54";
    c.lineWidth = i === 4 ? 12 : 3;
    c.beginPath();
    c.ellipse(0, 0, 279 + i * 10, 35 + i * 3, 0, -1, Math.PI + 1);
    c.stroke();
  }
  c.restore();
  for (let j = 0; j < 4; j++) {
    c.beginPath();
    c.moveTo(0, 700);
    for (let i = 0; i <= 90; i++) {
      const y =
        465 +
        j * 57 -
        65 * Math.sin(i * 0.097 + j * 1.6) -
        rand() * 23 -
        32 * Math.cos(i * 0.23 + j);
      c.lineTo(i * 10, y);
    }
    c.lineTo(900, 700);
    c.fillStyle = ["#ef7440", "#913c2a", "#24363a", "#081719"][j];
    c.fill();
  }
  for (let i = 0; i < 700; i += 5) {
    c.fillStyle = "#00121940";
    c.fillRect(0, i, 900, 2);
  }
  const gloss = c.createRadialGradient(440, 350, 200, 440, 350, 485);
  gloss.addColorStop(0, "#00000000");
  gloss.addColorStop(1, "#000c");
  c.fillStyle = gloss;
  c.fillRect(0, 0, 900, 700);
  c.fillStyle = "#ffffff13";
  c.beginPath();
  c.ellipse(165, 65, 310, 63, -0.35, 0, 7);
  c.fill();
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
export function mount(canvas: HTMLCanvasElement) {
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
  const maps = [0, 1, 2].map(signal);
  const display = new T.MeshBasicMaterial({ map: maps[0], transparent: true });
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
  for (const y of [0.925, 0.18]) {
    wheel(0.298, 0.06, black, 1.73, y, 1.71);
    wheel(0.264, 0.15, chrome, 1.73, y, 1.79);
    wheel(0.218, 0.16, gray, 1.73, y, 1.82);
    wheel(0.189, 0.02, ink, 1.73, y, 1.901);
    box(0.055, 0.37, 0.05, 0.016, ivory, 1.73, y, 1.925).rotation.z =
      y > 0.5 ? -0.6 : 0.8;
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
    renderer.render(scene, camera);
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
  function tune() {
    channel = (channel + 1) % maps.length;
    display.map = maps[channel];
    refresh();
  }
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
    maps.forEach((m) => m.dispose());
    env.dispose();
    renderer.dispose();
  };
}
