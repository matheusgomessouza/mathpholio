import * as THREE from "three";
import type { CityApi, CityBillboard, CityPalette } from "@/types/interfaces";
import { idleCityApi } from "./idleCityApi";

export interface CityOptions {
  palettes: Array<CityPalette>;
  billboard: CityBillboard;
  /** The value of --font-display. Canvas text cannot read CSS variables. */
  displayFont: string;
  /** The full-screen overlay that the lightning flash fades. */
  flash?: HTMLElement | null;
}

interface Sign {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  accent: number;
  flicker: boolean;
}

const R = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * A port of the prototype's night city (three r128) to three 0.160. The scene, counts and motion
 * values are the prototype's. The loop stops while the tab is hidden, the canvas is off screen or
 * motion is off; with motion off, scroll and pointer events still draw single frames, so the camera
 * keeps following the page.
 */
export function createCity(
  canvas: HTMLCanvasElement,
  { palettes, billboard, displayFont, flash: flashEl }: CityOptions
): CityApi {
  // r128 had no colour management: hex colours went to the screen unconverted. Turning it off here,
  // and writing linear output below, keeps the prototype's colours.
  THREE.ColorManagement.enabled = false;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    document.body.classList.add("no3d");
    return {
      ...idleCityApi,
      dispose: () => document.body.classList.remove("no3d"),
    };
  }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

  const small = window.innerWidth < 700;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.6));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07051a);
  const fog = new THREE.FogExp2(palettes[0].fog, 0.011);
  scene.fog = fog;
  const cam = new THREE.PerspectiveCamera(62, 1, 0.1, 900);
  let pal = 0;

  // window texture
  const tc = document.createElement("canvas");
  tc.width = 32;
  tc.height = 64;
  const g = tc.getContext("2d")!;
  g.fillStyle = "#0b0820";
  g.fillRect(0, 0, 32, 64);
  for (let y = 2; y < 64; y += 4)
    for (let x = 2; x < 32; x += 4) {
      const r = Math.random();
      if (r < 0.38) {
        g.fillStyle = r < 0.03 ? "#ff2e88" : r < 0.1 ? "#2ef2ff" : "#ffb547";
        g.globalAlpha = R(0.35, 1);
        g.fillRect(x, y, 2, 2);
      }
    }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(tc);
  tex.magFilter = THREE.NearestFilter;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 5);

  // buildings
  const N = small ? 700 : 1400;
  const box = new THREE.BoxGeometry(1, 1, 1);
  box.translate(0, 0.5, 0);
  const blds = new THREE.InstancedMesh(
    box,
    new THREE.MeshBasicMaterial({ map: tex }),
    N
  );
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const col = new THREE.Color();
  const facades: Array<{ x: number; z: number; h: number; side: number }> = [];
  for (let i = 0; i < N; i++) {
    const side = Math.random() < 0.5 ? -1 : 1;
    const x = side * R(9, 90);
    const z = R(-520, 40);
    const near = Math.abs(x) < 26;
    const h = Math.random() < 0.06 ? R(70, 130) : R(8, near ? 55 : 40);
    const w = R(4, 9);
    const d = R(4, 9);
    m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(w, h, d));
    blds.setMatrixAt(i, m);
    col.setHSL(R(0.62, 0.78), 0.35, R(0.45, 0.85));
    blds.setColorAt(i, col);
    if (near && h > 16) facades.push({ x: x - (side * w) / 2, z, h, side });
  }
  scene.add(blds);

  // ground grid
  const grid = new THREE.GridHelper(1200, 240, palettes[0].a1, 0x2a1650);
  grid.position.z = -260;
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  scene.add(grid);
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 1200),
    new THREE.MeshBasicMaterial({ color: 0x0a0618 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, -260);
  scene.add(road);

  // neon signs
  const signs: Array<Sign> = [];
  const sgeo = new THREE.PlaneGeometry(1, 1);
  facades
    .sort(() => Math.random() - 0.5)
    .slice(0, small ? 40 : 80)
    .forEach((f, i) => {
      const mesh = new THREE.Mesh(
        sgeo,
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          fog: true,
        })
      );
      const tall = Math.random() < 0.6;
      mesh.scale.set(tall ? R(1, 1.8) : R(4, 8), tall ? R(5, 10) : R(1, 2), 1);
      mesh.position.set(f.x - f.side * 0.15, R(6, Math.max(8, f.h - 4)), f.z);
      mesh.rotation.y = f.side > 0 ? -Math.PI / 2 : Math.PI / 2;
      signs.push({ mesh, accent: i % 3, flicker: Math.random() < 0.2 });
      scene.add(mesh);
    });

  // holo billboard
  const bc = document.createElement("canvas");
  bc.width = 512;
  bc.height = 256;
  const bg = bc.getContext("2d")!;
  const bbTex = new THREE.CanvasTexture(bc);
  function drawBillboard() {
    const p = palettes[pal];
    bg.clearRect(0, 0, 512, 256);
    bg.fillStyle = "rgba(10,5,30,.55)";
    bg.fillRect(0, 0, 512, 256);
    bg.strokeStyle = p.a2;
    bg.lineWidth = 4;
    bg.strokeRect(6, 6, 500, 244);
    bg.fillStyle = p.a1;
    bg.font = `700 92px ${displayFont},sans-serif`;
    bg.textAlign = "center";
    bg.fillText(billboard.title, 256, 130);
    bg.fillStyle = p.a2;
    bg.font = `600 34px ${displayFont},sans-serif`;
    bg.fillText(billboard.subtitle, 256, 196);
    bbTex.needsUpdate = true;
  }
  drawBillboard();
  const bbMat = new THREE.MeshBasicMaterial({
    map: bbTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const bb = new THREE.Mesh(new THREE.PlaneGeometry(32, 16), bbMat);
  bb.position.set(-24, 46, -150);
  bb.rotation.y = 0.35;
  scene.add(bb);

  // data core
  const core = new THREE.Group();
  core.position.set(0, 34, -240);
  const c1 = new THREE.Mesh(
    new THREE.IcosahedronGeometry(10, 1),
    new THREE.MeshBasicMaterial({
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    })
  );
  const c2 = new THREE.Mesh(
    new THREE.IcosahedronGeometry(5, 0),
    new THREE.MeshBasicMaterial({
      wireframe: true,
      transparent: true,
      opacity: 0.9,
    })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(16, 0.15, 6, 90),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.7 })
  );
  ring.rotation.x = Math.PI / 2.3;
  core.add(c1, c2, ring);
  scene.add(core);
  let pulseT = 0;

  // rain
  const RN = small ? 1800 : 4200;
  const rpos = new Float32Array(RN * 6);
  const rv = new Float32Array(RN);
  const rgeo = new THREE.BufferGeometry();
  rgeo.setAttribute("position", new THREE.BufferAttribute(rpos, 3));
  const rain = new THREE.LineSegments(
    rgeo,
    new THREE.LineBasicMaterial({
      color: 0x9fb8ff,
      transparent: true,
      opacity: 0.35,
    })
  );
  rain.frustumCulled = false;
  scene.add(rain);
  function dropAt(i: number, cz: number, top: boolean) {
    const x = R(-60, 60);
    const y = top ? R(50, 70) : R(0, 70);
    const z = cz + R(-140, 15);
    rpos.set([x, y, z, x + 0.12, y - 1.4, z], i * 6);
    rv[i] = R(45, 70);
  }
  for (let i = 0; i < RN; i++) dropAt(i, 0, false);

  // flying traffic
  const CN = small ? 90 : 200;
  const cpos = new Float32Array(CN * 3);
  const cars: Array<{
    lane: boolean;
    x: number;
    y: number;
    z: number;
    v: number;
  }> = [];
  const cgeo = new THREE.BufferGeometry();
  cgeo.setAttribute("position", new THREE.BufferAttribute(cpos, 3));
  const cmat = new THREE.PointsMaterial({
    size: 0.9,
    color: 0xffffff,
    transparent: true,
    blending: THREE.AdditiveBlending,
  });
  const traffic = new THREE.Points(cgeo, cmat);
  traffic.frustumCulled = false;
  scene.add(traffic);
  for (let i = 0; i < CN; i++) {
    const lane = Math.random() < 0.65;
    cars.push({
      lane,
      x: lane ? R(-5, 5) : R(-90, 90),
      y: R(12, 42),
      z: R(-500, 40),
      v: R(14, 34) * (Math.random() < 0.5 ? -1 : 1),
    });
  }

  // state
  let W = 1;
  let H = 1;
  let mx = 0;
  let my = 0;
  let tx = 0;
  let ty = 0;
  let camZ = 30;
  let camY = 10;
  let warpT = 0;
  let rainOn = true;
  let motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let last = performance.now();
  let t = 0;
  let flashT = 0;
  let visible = !document.hidden;
  let onScreen = true;
  let disposed = false;
  let raf = 0;

  function applyPalette() {
    const p = palettes[pal];
    const C = (x: THREE.ColorRepresentation) => new THREE.Color(x);
    const accents = [p.a1, p.a2, p.a3];
    signs.forEach((s) => (s.mesh.material.color = C(accents[s.accent])));
    c1.material.color = C(p.a2);
    c2.material.color = C(p.a1);
    ring.material.color = C(p.a3);
    grid.material.color = C(p.a1);
    fog.color = C(p.fog);
    cmat.color = C(p.a3);
    drawBillboard();
  }
  applyPalette();

  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (motion) t += dt;
    const max = document.documentElement.scrollHeight - H;
    const p = max > 0 ? window.scrollY / max : 0;
    const tz = 30 - p * 300;
    const ty2 = 10 + Math.sin(p * Math.PI) * 16;
    camZ += (tz - camZ) * (motion ? 0.06 : 1);
    camY += (ty2 - camY) * (motion ? 0.06 : 1);
    mx += (tx - mx) * 0.05;
    my += (ty - my) * 0.05;
    warpT = Math.max(0, warpT - dt * 0.6);
    const wf = Math.sin(Math.min(warpT, 1) * Math.PI);
    cam.fov = 62 + wf * 45;
    cam.updateProjectionMatrix();
    cam.position.set(mx * 4, camY - my * 2, camZ - wf * 20);
    cam.lookAt(mx * 10, camY - 3 - my * 4 + Math.sin(t * 0.4) * 0.5, camZ - 60);

    if (motion) {
      core.rotation.y += dt * (0.25 + pulseT * 3);
      c2.rotation.x -= dt * 0.8;
      ring.rotation.z += dt * 0.4;
      pulseT = Math.max(0, pulseT - dt * 0.8);
      core.scale.setScalar(1 + Math.sin(t * 2) * 0.03 + pulseT * 0.35);
      bbMat.opacity =
        0.75 + Math.sin(t * 9) * 0.08 + (Math.random() < 0.02 ? -0.5 : 0);
      signs.forEach((s) => {
        if (s.flicker)
          s.mesh.material.opacity = Math.random() < 0.08 ? 0.15 : 0.9;
      });
      if (rainOn) {
        for (let i = 0; i < RN; i++) {
          const o = i * 6;
          const dy = rv[i] * dt * (1 + wf * 2);
          rpos[o + 1] -= dy;
          rpos[o + 4] -= dy;
          if (
            rpos[o + 4] < 0 ||
            rpos[o + 2] > camZ + 20 ||
            rpos[o + 2] < camZ - 160
          )
            dropAt(i, camZ, true);
        }
        rgeo.attributes.position.needsUpdate = true;
      }
      cars.forEach((c, i) => {
        if (c.lane) {
          c.z += c.v * dt;
          if (c.z > camZ + 30) c.z = camZ - 480;
          if (c.z < camZ - 480) c.z = camZ + 30;
        } else {
          c.x += c.v * dt;
          if (c.x > 90) c.x = -90;
          if (c.x < -90) c.x = 90;
          if (c.z > camZ + 30) c.z -= 500;
        }
        cpos.set([c.x, c.y, c.z], i * 3);
      });
      cgeo.attributes.position.needsUpdate = true;
      if (Math.random() < 0.0015) api.flash();
    }
    rain.visible = rainOn;
    if (flashT > 0) {
      flashT -= dt;
      fog.density = 0.011 - Math.max(0, flashT) * 0.008;
    } else fog.density = 0.011;
    renderer.render(scene, cam);
  }

  function tick(now: number) {
    raf = 0;
    frame(now);
    if (motion && visible && onScreen) schedule();
  }
  function schedule() {
    if (!raf && !disposed) raf = requestAnimationFrame(tick);
  }

  function size() {
    W = window.innerWidth;
    H = window.innerHeight;
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    schedule();
  }
  const onPointer = (e: PointerEvent) => {
    tx = (e.clientX / W) * 2 - 1;
    ty = (e.clientY / H) * 2 - 1;
    schedule();
  };
  const onVisibility = () => {
    visible = !document.hidden;
    if (visible) {
      last = performance.now();
      schedule();
    }
  };
  window.addEventListener("resize", size);
  window.addEventListener("pointermove", onPointer);
  window.addEventListener("scroll", schedule, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  const seen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) schedule();
  });
  seen.observe(canvas);
  size();
  document.fonts?.ready.then(() => {
    if (disposed) return;
    drawBillboard();
    schedule();
  });

  const api: CityApi = {
    pulse: () => {
      pulseT = 1;
    },
    setPalette: (index) => {
      pal = index;
      applyPalette();
      schedule();
    },
    setRain: (on) => {
      rainOn = on;
      schedule();
    },
    warp: () => {
      if (!motion) return;
      warpT = 1.2;
    },
    flash: () => {
      if (!motion) return;
      flashT = 0.6;
      if (!flashEl) return;
      flashEl.style.transition = "none";
      flashEl.style.opacity = "0.18";
      requestAnimationFrame(() => {
        flashEl.style.transition = "opacity .6s";
        flashEl.style.opacity = "0";
      });
    },
    setMotion: (on) => {
      motion = on;
      last = performance.now();
      schedule();
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      raf = 0;
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", onVisibility);
      seen.disconnect();
      scene.traverse((object) => {
        const { geometry, material } = object as THREE.Mesh;
        geometry?.dispose();
        (Array.isArray(material)
          ? material
          : material
          ? [material]
          : []
        ).forEach((each) => each.dispose());
      });
      blds.dispose();
      tex.dispose();
      bbTex.dispose();
      renderer.dispose();
    },
  };
  schedule();
  return api;
}
