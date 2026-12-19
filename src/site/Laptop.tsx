import { Environment, Lightformer, useGLTF, useProgress } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useInView, type MotionValue } from "framer-motion";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Project } from "../../shared/schema";
import { useContent } from "../lib/content";
import { Loading } from "./Showcase";

const MODEL = "/models/laptop.glb";
const W = 1600, H = 1000;
const { damp, lerp, smoothstep } = THREE.MathUtils;

interface Props { progress: MotionValue<number>; intro: number; front: number; slide: number; slides: Project[]; slot: { center: number; height: number }; narrow: boolean; still: boolean }

const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((done) => {
    const im = new Image();
    if (/^https?:/.test(src)) im.crossOrigin = "anonymous";
    im.onload = () => done(im);
    im.onerror = () => done(null);
    im.src = src;
  });

/** Gambar memenuhi bidang, dipotong dari bawah seperti halaman web. */
function cover(c: CanvasRenderingContext2D, im: HTMLImageElement, x: number, y: number, w: number, h: number, top = true) {
  const s = Math.max(w / im.width, h / im.height);
  const sw = w / s, sh = h / s;
  c.drawImage(im, (im.width - sw) / 2, top ? 0 : (im.height - sh) / 2, sw, sh, x, y, w, h);
}

/** Layar laptop: canvas 2D yang menggambar preview portfolio ini dan project dari CMS. */
function useScreen(slides: Project[], slide: number, still: boolean) {
  const { profile, settings } = useContent();
  const invalidate = useThree((s) => s.invalidate);
  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.flipY = false;
    texture.anisotropy = 8;
    return { canvas, texture };
  }, []);
  // Halaman digambar saat dibutuhkan, jadi 15 project tidak memakan memori 15 canvas besar.
  const pages = useRef<((c: CanvasRenderingContext2D, y: number) => void)[]>([]);
  const anim = useRef({ from: 0, to: 0, t: 1 });
  const paint = useRef(() => {});

  paint.current = () => {
    const c = canvas.getContext("2d")!;
    const { from, to, t } = anim.current;
    const e = 1 - (1 - t) ** 4;
    const a = pages.current[from], b = pages.current[to];
    const dir = to >= from ? 1 : -1;
    c.fillStyle = "#141312";
    c.fillRect(0, 0, W, H);
    if (a && t < 1) a(c, -H * 0.35 * e * dir);
    if (b) b(c, H * (1 - e) * dir);
    texture.needsUpdate = true;
  };

  useEffect(() => {
    let alive = true;
    const page = () => {
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      return [cv, cv.getContext("2d")!] as const;
    };
    void (async () => {
      await Promise.all([document.fonts.load("700 80px 'Archivo Variable'"), document.fonts.load("500 24px 'Archivo Variable'")]);
      const images = await Promise.all(slides.map((s) => (s.thumbnail ? loadImage(s.thumbnail) : null)));
      const [photo, logo] = await Promise.all([loadImage(profile.portrait), loadImage(settings.logo)]);
      if (!alive) return;
      const font = (w: number, s: number) => `${w} ${s}px 'Archivo Variable', sans-serif`;

      const [home, c] = page();
      c.fillStyle = "#141312";
      c.fillRect(0, 0, W, H);
      if (photo) cover(c, photo, W * 0.6, 0, W * 0.4, H);
      if (logo) c.drawImage(logo, 70, 52, (56 * logo.width) / logo.height, 56);
      c.fillStyle = "#f3efe8";
      c.font = font(500, 25);
      ["About", "Skills", "Projects", "Contact"].forEach((t, i) => c.fillText(t, 400 + i * 130, 90));
      const words = profile.name.toUpperCase().split(" ");
      const nameLines = words.length > 2 ? [words[0], words.slice(1).join(" ")] : words;
      c.font = font(750, 100);
      const size = Math.min(172, (100 * 850) / Math.max(...nameLines.map((l) => c.measureText(l).width)));
      c.font = font(750, size);
      nameLines.forEach((l, i) => c.fillText(l, 66, 440 + i * size * 0.95));
      c.fillStyle = "#e9a468";
      c.font = font(600, 36);
      c.fillText(profile.profession, 70, 440 + nameLines.length * size * 0.95 - 10, 820);
      c.beginPath();
      c.roundRect(70, 800, 330, 88, 44);
      c.fill();
      c.fillStyle = "#141312";
      c.font = font(650, 29);
      c.fillText("Explore My Work", 120, 854);

      pages.current = [(x, y) => x.drawImage(home, 0, y), ...slides.map((p, i) => (x: CanvasRenderingContext2D, y: number) => {
        const im = images[i];
        if (im) return cover(x, im, 0, y, W, H);
        x.fillStyle = "#dccbb2";
        x.fillRect(0, y, W, H);
        x.fillStyle = "#141312";
        x.font = font(750, 190);
        p.title.toUpperCase().split(" ").forEach((word, n, all) => x.fillText(word, 70, y + H - 110 - (all.length - 1 - n) * 175, W - 140));
      })];
      paint.current();
      invalidate();
    })();
    return () => { alive = false; };
  }, [slides, profile, settings.logo, invalidate]);

  useEffect(() => {
    const a = anim.current;
    if (a.to !== slide) anim.current = { from: a.to, to: slide, t: still ? 1 : 0 };
    paint.current();
    invalidate();
  }, [slide, still, invalidate]);

  useFrame((_, dt) => {
    const a = anim.current;
    if (a.t >= 1) return;
    a.t = Math.min(1, a.t + dt / 0.75);
    paint.current();
  });
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Bayangan lembut di lantai; jauh lebih ringan daripada shadow map. */
function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(128, 128, 8, 128, 128, 128);
    g.addColorStop(0, "rgba(0,0,0,.8)");
    g.addColorStop(0.5, "rgba(0,0,0,.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
}

function Model({ progress, intro, slide, slides, slot, front, narrow, still }: Props) {
  const { scene } = useGLTF(MODEL);
  const { viewport } = useThree();
  const texture = useScreen(slides, slide, still);
  const shadow = useShadowTexture();
  const rig = useRef<THREE.Group>(null);
  const floor = useRef<THREE.Mesh>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const open = useRef(still ? 1 : 0);

  const { model, lid } = useMemo(() => {
    const model = scene.clone(true);
    model.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.name === "Screen") m.material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
      // Tuts plastik matte: pantulan studio diredam supaya tetap hitam.
      const mat = m.material as THREE.MeshStandardMaterial;
      if (m.isMesh && mat.name === "Keys") { mat.envMapIntensity = 0.3; mat.roughness = 0.8; }
    });
    return { model, lid: model.getObjectByName("Lid")! };
  }, [scene, texture]);

  useEffect(() => {
    if (still) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
    };
    const leave = () => { pointer.current = { x: 0, y: 0 }; };
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [still]);

  useFrame(({ clock }, rawDt) => {
    const g = rig.current;
    if (!g) return;
    const dt = Math.min(rawDt, 0.05);
    const t = clock.elapsedTime;
    const p = still ? 0 : progress.get();
    const k = smoothstep(p / intro, 0.15, 1.1); // 0 = komposisi hero, 1 = laptop menghadap depan
    const vw = viewport.width, vh = viewport.height;
    const m = pointer.current;

    // Ukuran mengikuti layar supaya komposisi sama di desktop, tablet, dan HP.
    const heroScale = narrow ? Math.min((vw * 0.78) / 3.1, (vh * slot.height) / 3.45) : Math.min((vw * 0.43) / 3.2, (vh * 0.53) / 2.5);
    const frontScale = Math.min((vw * (narrow ? 0.88 : 0.6)) / 3.1, (vh * Math.min(0.62, 0.9 - front)) / 2.3);
    const s = lerp(heroScale, frontScale, k);
    const follow = lerp(1, 0.45, k);
    const floatY = still ? 0 : Math.sin(t * 0.9) * 0.05;

    const rx = lerp(narrow ? 0.34 : 0.3, 0.1, k) + m.y * 0.12 * follow;
    const ry = lerp(narrow ? -0.42 : -0.5, 0, k) + m.x * (m.x < 0 ? 0.18 : 0.34) * follow + (still ? 0 : Math.sin(t * 0.45) * 0.03);
    const rz = still ? 0 : Math.sin(t * 0.6) * 0.012 * follow;
    const x = lerp(narrow ? -vw * 0.035 : vw * 0.185, 0, k);
    const y = lerp(narrow ? (0.5 - slot.center) * vh - 0.86 * heroScale : -vh * 0.29, (0.5 - (0.1 + 1 - front) / 2) * vh - 0.93 * frontScale, k) + (floatY - m.y * 0.04) * s;

    const go = (a: number, b: number, speed: number) => (still ? b : damp(a, b, speed, dt));
    g.rotation.set(go(g.rotation.x, rx, 5), go(g.rotation.y, ry, 5), rz);
    g.position.set(go(g.position.x, x, 7), go(g.position.y, y, 7), 0);
    g.scale.setScalar(go(g.scale.x, s, 7));

    // Laptop membuka sendiri saat halaman selesai dimuat.
    open.current = still ? 1 : Math.min(1, open.current + dt / 1.9);
    const o = open.current;
    const eased = o < 0.5 ? 4 * o ** 3 : 1 - (-2 * o + 2) ** 3 / 2;
    lid.rotation.x = -THREE.MathUtils.degToRad(eased * lerp(112, 100, k));

    if (floor.current) {
      floor.current.position.y = -0.32 - floatY * 0.6;
      (floor.current.material as THREE.MeshBasicMaterial).opacity = 0.85 - floatY * 2;
    }
  });

  return (
    <group ref={rig} scale={0.6} rotation={[0.5, -1.1, 0]} position={[narrow ? 0 : viewport.width * 0.2, -viewport.height * 0.35, 0]}>
      <primitive object={model} />
      <mesh ref={floor} rotation-x={-Math.PI / 2} position={[0, -0.32, 0.1]} renderOrder={-1}>
        <planeGeometry args={[4.6, 3.5]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Progress() {
  const { active, progress } = useProgress();
  return active ? <Loading value={progress} /> : null;
}

export default function Laptop(props: Props) {
  const box = useRef<HTMLDivElement>(null);
  const visible = useInView(box, { margin: "100px" });
  const [tab, setTab] = useState(true);
  useEffect(() => {
    const on = () => setTab(!document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  return (
    <div ref={box} className="absolute inset-0" role="img" aria-label="Laptop 3D yang menampilkan portfolio dan project Faathir">
      <Canvas
        dpr={[1, 1.75]} camera={{ position: [0, 0, 9], fov: 28 }}
        frameloop={props.still ? "demand" : visible && tab ? "always" : "never"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15; }}
      >
        <Suspense fallback={null}>
          <Model {...props} />
          {/* Studio foto buatan: softbox hangat, strip light, dan rim light. Tidak mengunduh file HDR. */}
          <Environment resolution={256} frames={1}>
            <color attach="background" args={["#2b2927"]} />
            <Lightformer form="rect" intensity={2.6} color="#fffaf3" position={[-1.5, 6, -1]} rotation-x={Math.PI / 2} scale={[8, 5, 1]} />
            <Lightformer form="rect" intensity={3} color="#ffe6cc" position={[-6, 2.5, 2]} rotation-y={Math.PI / 2} scale={[4, 1.6, 1]} />
            <Lightformer form="rect" intensity={3} color="#ffffff" position={[6, 1.5, 3]} rotation-y={-Math.PI / 2} scale={[2, 5, 1]} />
            <Lightformer form="rect" intensity={1.6} color="#f0c094" position={[2, 2.4, -7]} scale={[8, 1.2, 1]} />
            <Lightformer form="rect" intensity={1.2} color="#fff" position={[0, 1, 8]} rotation-y={Math.PI} scale={[6, 1, 1]} />
          </Environment>
          <directionalLight position={[-4, 6, 5]} intensity={1.3} color="#fff0dc" />
        </Suspense>
      </Canvas>
      <Progress />
    </div>
  );
}
useGLTF.preload(MODEL);
