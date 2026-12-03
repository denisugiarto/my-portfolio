"use client";

/**
 * 3D "data field": one InstancedMesh of rounded boxes that changes shape per section.
 * Faithful port of init(THREE) in uiux/prototipe-v4/index.html (constants incl. GT kept).
 * Loaded with next/dynamic({ ssr:false }) only after the page is idle, so it never
 * blocks LCP. If WebGL is unavailable the page keeps working (counter + button fall back).
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ease, fieldApi, fieldState } from "@/lib/v4/field-bus";

type Cleanup = () => void;

/** Software rasterisers (SwiftShader, llvmpipe) cannot animate ~1,400 physical-material
 *  instances smoothly; skip 3D there unless explicitly forced with ?gl=1. */
function isSoftwareRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(
      ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    );
    return /swiftshader|llvmpipe|softpipe|software/i.test(name);
  } catch {
    return false;
  }
}

function init(canvas: HTMLCanvasElement): Cleanup | undefined {
  const { mobile, reduce } = fieldState;
  const forced = /[?&]gl=1\b/.test(location.search);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !mobile,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return undefined;
  }
  if (!forced && isSoftwareRenderer(renderer.getContext())) {
    renderer.dispose();
    return undefined;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envRT = pmrem.fromScene(room, 0.03);
  scene.environment = envRT.texture;
  const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 200);
  camera.position.set(0, 9, 17);
  camera.lookAt(0, 0, 0);
  const sun = new THREE.DirectionalLight(0xffffff, 2.0);
  sun.position.set(-6, 12, 8);
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8b4aa, 0.7));

  const SCAN_Y = 0.65,
    IS = 0.11;
  const COLS = mobile ? 34 : 48,
    ROWS = mobile ? 22 : 30,
    N = COLS * ROWS,
    S = 0.28,
    SIZE = 0.24;
  const geo = new RoundedBoxGeometry(1, 1, 1, 2, 0.12);
  const mat = new THREE.MeshPhysicalMaterial({
    roughness: 0.32,
    metalness: 0.05,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const group = new THREE.Group();
  group.add(mesh);
  scene.add(group);
  // scanner ring: shows where the cursor is fixing data
  const ringGeo = new THREE.RingGeometry(0.98, 1.08, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x178a45,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = SCAN_Y;
  group.add(ring);
  const discGeo = new THREE.CircleGeometry(1.0, 64);
  const discMat = new THREE.MeshBasicMaterial({
    color: 0x178a45,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const disc = new THREE.Mesh(discGeo, discMat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = SCAN_Y - 0.01;
  group.add(disc);

  const C = {
    clean: new THREE.Color("#262626"),
    bad: new THREE.Color("#FF4A1C"),
    bad2: new THREE.Color("#FFB199"),
    layer: [
      new THREE.Color("#F4F3EF"),
      new THREE.Color("#1A1A1A"),
      new THREE.Color("#FF4A1C"),
      new THREE.Color("#A9A9A3"),
    ],
    hiTop: new THREE.Color("#FF4A1C"),
  };

  // per-instance state: current + target
  const P = new Float32Array(N * 3),
    T = new Float32Array(N * 3),
    Sc = new Float32Array(N * 3),
    TS = new Float32Array(N * 3);
  const R = new Float32Array(N * 2),
    TR = new Float32Array(N * 2),
    Col = new Float32Array(N * 3),
    TC = new Float32Array(N * 3);
  const broken = new Uint8Array(N),
    phase = new Float32Array(N),
    hnoise = new Float32Array(N);
  let brokenTotal = 0;
  let fixedCount = 0;
  // render-loop state (declared early: setTargets() -> kick() runs during setup)
  let disposed = false;
  let visible = !document.hidden;
  let running = false;
  let raf = 0;
  let prev = 0;
  let still = 0;
  const rnd = (i: number) => {
    const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  // `seed` 0 on first load: the same broken pattern every visit, so the 3D's first frame
  // matches the static poster (public/img/v4/field-*.webp). Re-corrupting stays random.
  function corrupt(seed = performance.now() % 97) {
    brokenTotal = 0;
    for (let i = 0; i < N; i++) {
      broken[i] = rnd(i * 3.7 + seed) < 0.34 ? 1 : 0;
      brokenTotal += broken[i];
    }
    fieldApi.setFixed(0);
    setTargets();
  }
  for (let i = 0; i < N; i++) {
    const c = i % COLS,
      r = (i / COLS) | 0;
    phase[i] = rnd(i) * 6.28;
    hnoise[i] = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(c * 0.35) * Math.cos(r * 0.42));
    P[i * 3] = (c - COLS / 2) * S;
    P[i * 3 + 1] = 6 + rnd(i + 5) * 6;
    P[i * 3 + 2] = (r - ROWS / 2) * S;
    Sc[i * 3] = Sc[i * 3 + 1] = Sc[i * 3 + 2] = 0.001;
    C.clean.toArray(Col, i * 3);
  }

  // initials "DS" sampled from a 2D canvas
  const initials = (() => {
    const cw = 110,
      ch = 48,
      cv = document.createElement("canvas");
    cv.width = cw;
    cv.height = ch;
    const g = cv.getContext("2d");
    const pts: [number, number, number][] = [];
    if (!g) return pts;
    g.fillStyle = "#000";
    g.font = "900 46px Arial Black, Arial, sans-serif";
    g.textBaseline = "middle";
    g.textAlign = "center";
    g.fillText("DS", cw / 2, ch / 2 + 2);
    const d = g.getImageData(0, 0, cw, ch).data,
      step = mobile ? 3 : 2;
    for (let y = 0; y < ch; y += step)
      for (let x = 0; x < cw; x += step)
        if (d[(y * cw + x) * 4 + 3] > 128) pts.push([x - cw / 2, ch / 2 - y, x < cw / 2 ? 0 : 1]);
    return pts;
  })();

  // group transforms per mode: [x, y, z, rotY, scale, rotX?]
  const GT: Record<string, number[]> = {
    field: mobile ? [0, 1.3, -3, -0.2, 0.78] : [8.3, -1.9, 0, -0.18, 0.88],
    chart: mobile ? [0, 2.5, -3, -0.55, 0.42] : [4.4, -2.0, 0, -0.5, 0.8],
    layers: [4.4, -1.8, 0, -0.5, 0.8],
    initials: mobile ? [0, 2.7, -3, 0, 0.5, -0.48] : [5.0, 0.6, 0, -0.12, 1, -0.48],
    away: [0, -1, 0, -0.3, 1],
  };
  const G = { c: [...GT.field, 0], t: [...GT.field, 0] };

  function setTargets() {
    const m = fieldState.mode,
      p = ease(Math.min(fieldState.storyP / 0.8, 1)),
      hi = fieldState.hiLayer;
    for (let i = 0; i < N; i++) {
      const c = i % COLS,
        r = (i / COLS) | 0,
        x = (c - COLS / 2) * S,
        z = (r - ROWS / 2) * S,
        k = i * 3;
      let ty = 0,
        sy = SIZE,
        sxz = SIZE,
        rx = 0,
        rz = 0,
        col = C.clean;
      if (m === "field") {
        if (broken[i]) {
          ty = 0.35 + rnd(i + 1) * 0.6;
          rx = (rnd(i + 2) - 0.5) * 1.6;
          rz = (rnd(i + 3) - 0.5) * 1.6;
          col = C.bad;
          sy = SIZE;
        } else {
          sy = SIZE * hnoise[i];
          ty = sy / 2;
        }
      } else if (m === "chart" || m === "layers") {
        const bx = (c / 4) | 0,
          bz = (r / 5) | 0,
          gap = c % 4 === 3 || r % 5 === 4;
        // rising trend: performance improves to the right
        let H = 0.5 + bx * 0.11 + Math.sin(bz * 1.7 + bx * 0.9) * 0.35;
        if (m === "chart") {
          H = 0.12 + H * (0.2 + 0.8 * p) * 1.15;
          col = bx >= ((COLS / 4) | 0) - 2 && p > 0.6 ? C.hiTop : C.clean;
        } else {
          const L = 3 - Math.min(3, (r / (ROWS / 4)) | 0);
          H = (0.8 + Math.sin(bx * 0.8 + L) * 0.3) * 1.6;
          col = C.layer[L];
          if (hi >= 0 && L !== hi) H *= 0.22;
        }
        sxz = gap ? 0.0001 : S * 0.98;
        if (gap) H = 0.0001;
        sy = Math.max(H, 0.0001);
        ty = sy / 2;
      } else if (m === "initials") {
        const pt = initials[i];
        if (pt) {
          T[k] = pt[0] * IS;
          T[k + 1] = pt[1] * IS;
          T[k + 2] = 0;
          TS[k] = TS[k + 1] = TS[k + 2] = IS * (mobile ? 2.7 : 1.8);
          TR[i * 2] = TR[i * 2 + 1] = 0;
          (pt[2] ? C.bad : C.clean).toArray(TC, k);
          continue;
        }
        sxz = 0.0001;
        sy = 0.0001;
        ty = -40;
      } else {
        sxz = 0.0001;
        sy = 0.0001;
      }
      T[k] = x;
      T[k + 1] = ty;
      T[k + 2] = z;
      TS[k] = sxz;
      TS[k + 1] = sy;
      TS[k + 2] = sxz;
      TR[i * 2] = rx;
      TR[i * 2 + 1] = rz;
      col.toArray(TC, k);
    }
    G.t = GT[m] || GT.away;
    if (G.t.length < 6) G.t = [...G.t, 0];
    kick();
  }

  // If the visitor already ran the cleanup before the 3D loaded, start clean.
  const alreadyClean = fieldState.fixedRatio >= 1;
  corrupt(0);
  if (alreadyClean) {
    broken.fill(0);
    fixedCount = brokenTotal;
    fieldApi.setFixed(1);
    setTargets();
  }
  // Start settled (no grow-in): the first frame is identical to the static poster that was
  // on screen until now, so the hand-over from image to WebGL has no visual jump.
  P.set(T);
  Sc.set(TS);
  R.set(TR);
  Col.set(TC);
  G.c = [...G.t];
  let lastP = -1,
    lastHi = -2;

  // cursor fixes blocks
  const ray = new THREE.Raycaster(),
    ndc = new THREE.Vector2(9, 9),
    plane = new THREE.Plane(),
    hit = new THREE.Vector3(),
    inv = new THREE.Matrix4(),
    up = new THREE.Vector3(),
    planePoint = new THREE.Vector3();
  let pointerActive = false;
  let lastHit: { x: number; z: number } | null = null;
  const onPointer = (e: PointerEvent) => {
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    pointerActive = true;
    if (fieldState.mode === "field") kick();
  };
  addEventListener("pointermove", onPointer, { passive: true });

  function fixAt(lx: number, lz: number, rad: number) {
    let changed = 0;
    const c0 = Math.max(0, Math.floor((lx - rad) / S + COLS / 2)),
      c1 = Math.min(COLS - 1, Math.ceil((lx + rad) / S + COLS / 2));
    const r0 = Math.max(0, Math.floor((lz - rad) / S + ROWS / 2)),
      r1 = Math.min(ROWS - 1, Math.ceil((lz + rad) / S + ROWS / 2));
    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++) {
        const i = r * COLS + c;
        if (!broken[i]) continue;
        const dx = (c - COLS / 2) * S - lx,
          dz = (r - ROWS / 2) * S - lz;
        if (dx * dx + dz * dz < rad * rad) {
          broken[i] = 0;
          changed++;
          const k = i * 3,
            sy = SIZE * hnoise[i];
          T[k + 1] = sy / 2;
          TS[k + 1] = sy;
          TR[i * 2] = TR[i * 2 + 1] = 0;
          C.clean.toArray(TC, k);
        }
      }
    if (changed) {
      fixedCount += changed;
      fieldApi.setFixed(brokenTotal ? fixedCount / brokenTotal : 1);
    }
  }
  // time-based sweep left -> right, finishes even if frames are throttled
  let sweep: { t0: number; col: number } | null = null;
  function runSweep(now: number) {
    if (!sweep) return;
    const target = reduce
      ? COLS
      : Math.min(COLS, Math.floor(((now - sweep.t0) / 900) * COLS) + 1);
    for (; sweep.col < target; sweep.col++)
      for (let r = 0; r < ROWS; r++) fixAt((sweep.col - COLS / 2) * S, (r - ROWS / 2) * S, S * 0.6);
    if (sweep.col >= COLS) {
      sweep = null;
      fixedCount = brokenTotal;
      fieldApi.setFixed(1);
    }
  }
  // Guarantee the sweep completes even if rAF is throttled (background tab, slow device).
  let sweepTimer = 0;
  fieldApi.fixAll = () => {
    if (fieldState.mode !== "field") return;
    sweep = { t0: performance.now(), col: 0 };
    clearTimeout(sweepTimer);
    sweepTimer = window.setTimeout(() => runSweep(performance.now() + 900), 1000);
    kick();
  };
  fieldApi.corrupt = () => {
    fixedCount = 0;
    sweep = null;
    corrupt();
  };

  // dev mode: wireframe + render stats
  const hud = document.getElementById("hud");
  let dev = false;
  fieldApi.setDev = (on: boolean) => {
    dev = on;
    mat.wireframe = on;
    kick();
  };

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    kick();
  }
  addEventListener("resize", resize);
  resize();

  const dummy = new THREE.Object3D(),
    tmpC = new THREE.Color();
  let last = performance.now(),
    frames = 0,
    acc = 0;
  const onVis = () => {
    visible = !document.hidden;
    if (visible) kick();
  };
  document.addEventListener("visibilitychange", onVis);
  // In reduced-motion mode frames are only drawn on demand (scroll/mode change).
  const onScroll = () => {
    if (fieldState.mode === "chart" || fieldState.mode === "layers" || reduce) kick();
  };
  addEventListener("scroll", onScroll, { passive: true });

  function kick() {
    if (running || !visible || disposed) return;
    running = true;
    still = 0;
    prev = 0;
    raf = requestAnimationFrame(frame);
  }

  function frame(now: number) {
    if (!visible || disposed) {
      running = false;
      return;
    }
    const t = now * 0.001,
      dt = prev ? Math.min(Math.max((now - prev) / 1000, 0), 1) : 1 / 60;
    prev = now;
    runSweep(now);
    if (fieldState.mode === "chart" && Math.abs(fieldState.storyP - lastP) > 0.004) {
      lastP = fieldState.storyP;
      setTargets();
    }
    if (fieldState.mode === "layers" && fieldState.hiLayer !== lastHi) {
      lastHi = fieldState.hiLayer;
      setTargets();
    }
    // group transform
    const a = reduce ? 1 : 1 - Math.exp(-dt * 3.6);
    for (let j = 0; j < 6; j++) G.c[j] += (G.t[j] - G.c[j]) * a;
    group.position.set(G.c[0], G.c[1], G.c[2]);
    group.rotation.set(G.c[5], G.c[3], 0);
    group.scale.setScalar(G.c[4]);
    group.updateMatrixWorld();
    // cursor -> local plane y = SCAN_Y
    const ra = reduce ? 1 : 1 - Math.exp(-dt * 12);
    if (fieldState.mode === "field" && pointerActive) {
      ray.setFromCamera(ndc, camera);
      up.set(0, 1, 0).applyQuaternion(group.quaternion);
      planePoint.set(0, SCAN_Y, 0);
      group.localToWorld(planePoint);
      plane.setFromNormalAndCoplanarPoint(up, planePoint);
      let on = false;
      if (ray.ray.intersectPlane(plane, hit)) {
        inv.copy(group.matrixWorld).invert();
        hit.applyMatrix4(inv);
        on = Math.abs(hit.x) < (COLS * S) / 2 + 0.5 && Math.abs(hit.z) < (ROWS * S) / 2 + 0.5;
        if (on) {
          // fix along the cursor path (interpolated between frames)
          if (lastHit) {
            const dx = hit.x - lastHit.x,
              dz = hit.z - lastHit.z,
              steps = Math.min(40, Math.ceil(Math.hypot(dx, dz) / (S * 1.5)));
            for (let j = 1; j <= steps; j++)
              fixAt(lastHit.x + (dx * j) / steps, lastHit.z + (dz * j) / steps, 1.05);
          } else fixAt(hit.x, hit.z, 1.05);
          lastHit = { x: hit.x, z: hit.z };
          ring.position.x = disc.position.x = hit.x;
          ring.position.z = disc.position.z = hit.z;
        } else lastHit = null;
      }
      ringMat.opacity += ((on ? 0.9 : 0) - ringMat.opacity) * ra;
      discMat.opacity += ((on ? 0.12 : 0) - discMat.opacity) * ra;
    } else {
      const decay = reduce ? 0 : Math.exp(-dt * 13.4);
      ringMat.opacity *= decay;
      discMat.opacity *= decay;
      lastHit = null;
    }
    // instances
    const lp = reduce ? 1 : 1 - Math.exp(-dt * 5.5),
      ls = reduce ? 1 : 1 - Math.exp(-dt * 6.5);
    let moving = 0;
    const animBroken = fieldState.mode === "field" && !reduce;
    for (let i = 0; i < N; i++) {
      const k = i * 3;
      for (let j = 0; j < 3; j++) {
        const d = T[k + j] - P[k + j];
        P[k + j] += d * lp;
        moving += Math.abs(d);
        Sc[k + j] += (TS[k + j] - Sc[k + j]) * ls;
        Col[k + j] += (TC[k + j] - Col[k + j]) * ls;
      }
      R[i * 2] += (TR[i * 2] - R[i * 2]) * lp;
      R[i * 2 + 1] += (TR[i * 2 + 1] - R[i * 2 + 1]) * lp;
      let y = P[k + 1],
        rx = R[i * 2],
        rz = R[i * 2 + 1];
      if (broken[i] && animBroken) {
        y += Math.sin(t * 3 + phase[i]) * 0.07;
        rx += Math.sin(t * 2.3 + phase[i]) * 0.12;
        rz += Math.cos(t * 1.9 + phase[i]) * 0.12;
      }
      dummy.position.set(P[k], y, P[k + 2]);
      dummy.rotation.set(rx, 0, rz);
      dummy.scale.set(Sc[k], Sc[k + 1], Sc[k + 2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      tmpC.setRGB(Col[k], Col[k + 1], Col[k + 2]);
      // glitch flicker
      if (broken[i] && animBroken && Math.sin(t * 9 + phase[i] * 5) > 0.92) tmpC.copy(C.bad2);
      mesh.setColorAt(i, tmpC);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    // "settled": nothing left to animate in this mode
    const fieldBusy =
      fieldState.mode === "field" &&
      (brokenTotal - fixedCount > 0 || ringMat.opacity > 0.01);
    still = !fieldBusy && moving < 0.5 ? still + 1 : 0;
    if (fieldState.mode !== "away" || still < 20) renderer.render(scene, camera);
    if (!canvas.classList.contains("ready")) canvas.classList.add("ready");
    frames++;
    acc += now - last;
    last = now;
    if (acc > 500) {
      const fps = Math.round((frames * 1000) / acc);
      frames = 0;
      acc = 0;
      if (dev && hud) {
        const inf = renderer.info.render;
        hud.innerHTML = `fps <b>${fps}</b><br>draw calls <b>${inf.calls}</b><br>instances <b>${N.toLocaleString("en-US")}</b> (1 mesh)<br>broken left <b>${Math.max(brokenTotal - fixedCount, 0)}</b><br>mode <b>${fieldState.mode}</b> · three <b>r${THREE.REVISION}</b>`;
      }
    }
    // Keep animating while something moves; stop entirely once the field is parked
    // (away + still) or, with reduced motion, as soon as everything has settled.
    const idle = !sweep && (reduce ? moving <= 0.01 : still >= 20);
    if (idle) {
      running = false;
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  fieldState.onMode = setTargets;
  kick();

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    clearTimeout(sweepTimer);
    removeEventListener("pointermove", onPointer);
    removeEventListener("resize", resize);
    removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVis);
    fieldState.onMode = () => {};
    fieldApi.fixAll = null;
    fieldApi.corrupt = null;
    fieldApi.setDev = null;
    geo.dispose();
    mat.dispose();
    ringGeo.dispose();
    ringMat.dispose();
    discGeo.dispose();
    discMat.dispose();
    envRT.dispose();
    pmrem.dispose();
    room.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
    });
    mesh.dispose();
    renderer.dispose();
  };
}

export default function DataField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let cleanup: Cleanup | undefined;
    try {
      cleanup = init(canvas);
    } catch (err) {
      console.warn("3D off:", err);
    }
    if (!cleanup) canvas.style.display = "none";
    return () => cleanup?.();
  }, []);
  return <canvas id="gl" ref={ref} aria-hidden="true" />;
}
