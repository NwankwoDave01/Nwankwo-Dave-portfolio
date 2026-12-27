import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HOME_GLOW, MARKETING_GLOW, type Project } from "@/data/site";
import {
  BODY, KEYBOARD, SCREEN, homeScreen, keycaps, legendTexture, lightMaterial,
  marketingScreen, poolMaterial, screenMaterial, slab, studio,
} from "./parts";

gsap.registerPlugin(ScrollTrigger);

const FOV = 24;
const LID_OPEN = -0.26;
const LID_START = 1.15;

/** Where scrolling has got to. `beat` picks the camera position, `shot` the picture on the laptop. */
type Progress = { beat: number; shot: number };

type Pose = {
  target: THREE.Vector3;
  from: THREE.Vector3;
  /** Size of the thing that has to fit in view. */
  fit: [number, number];
  /** Shift of the picture on wide screens (x) and phones (y), as a share of the view. */
  side: number;
  lift: number;
};

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const screenCentre = v(0, 1.0, -1.34);

const buildPoses = (count: number): Pose[] => [
  { target: v(0, 0.62, -0.35), from: v(-0.62, 0.5, 1).normalize(), fit: [4.1, 2.9], side: 0.235, lift: -0.285 },
  ...Array.from({ length: count }, (_, i): Pose => ({
    target: screenCentre,
    from: v(i % 2 ? 0.2 : -0.2, 0.3, 1).normalize(),
    fit: [3.45, 2.75],
    side: 0.19,
    lift: 0.2,
  })),
  { target: v(0, 0.66, -0.4), from: v(0.6, 0.55, 1).normalize(), fit: [4.1, 2.9], side: -0.225, lift: 0.21 },
];

const Laptop = ({ projects, progress, onReady }: { projects: Project[]; progress: Progress; onReady: () => void }) => {
  const { gl, camera, size, scene } = useThree();
  const lid = useRef<THREE.Group>(null);
  const keyLight = useRef<THREE.PointLight>(null);
  const screenLight = useRef<THREE.PointLight>(null);
  const intro = useRef({ lid: LID_START, power: 0, on: 0 });
  const pointer = useRef({ x: 0, y: 0 });

  const parts = useMemo(() => {
    const legend = legendTexture();
    return {
      base: slab(BODY.w, BODY.d, 0.15, BODY.h),
      lid: slab(BODY.w, 2.04, 0.13, 0.05),
      bezel: slab(BODY.w - 0.05, 1.99, 0.11, 0.012),
      pad: slab(1.2, 0.74, 0.05, 0.012),
      keys: keycaps(),
      metal: new THREE.MeshStandardMaterial({ color: "#3a3b40", metalness: 0.95, roughness: 0.36 }),
      padMetal: new THREE.MeshStandardMaterial({ color: "#2c2d31", metalness: 0.9, roughness: 0.28 }),
      cap: new THREE.MeshStandardMaterial({ color: "#0b0b0d", metalness: 0.1, roughness: 0.62 }),
      glass: new THREE.MeshStandardMaterial({ color: "#020203", metalness: 0.2, roughness: 0.25 }),
      well: new THREE.MeshStandardMaterial({ color: "#050506", roughness: 0.9 }),
      screen: screenMaterial(),
      under: lightMaterial(),
      letters: lightMaterial(legend),
      pool: poolMaterial(),
    };
  }, []);

  useEffect(
    () => () => Object.values(parts).forEach((p) => p.dispose()),
    [parts],
  );

  useLayoutEffect(() => {
    scene.environment = studio(gl);
    scene.environmentIntensity = 0.55;
    return () => scene.environment?.dispose();
  }, [gl, scene]);

  // Opening move: the lid lifts, the screen wakes, the keys light up.
  useEffect(() => {
    onReady();
    const tl = gsap.timeline({ delay: 0.15 });
    tl.to(intro.current, { lid: LID_OPEN, duration: 1.7, ease: "power3.out" })
      .to(intro.current, { on: 1, duration: 0.7, ease: "power1.inOut" }, 0.55)
      .to(intro.current, { power: 1, duration: 1.1, ease: "power2.out" }, 0.8);
    return () => { tl.kill(); };
  }, [onReady]);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      pointer.current = { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // Pictures for the laptop screen, in scroll order.
  const shots = useMemo(() => {
    const home = homeScreen(HOME_GLOW);
    const last = marketingScreen(MARKETING_GLOW);
    const loader = new THREE.TextureLoader();
    const list: THREE.Texture[] = [home];
    projects.forEach((p) =>
      p.shots.forEach((s) => {
        const at = list.push(home) - 1;
        loader.load(s.src, (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 8;
          gl.initTexture(t); // upload now so scrolling does not stutter later
          list[at] = t;
        });
      }),
    );
    list.push(last);
    return list;
  }, [projects, gl]);
  useEffect(() => () => shots.forEach((t) => t.dispose()), [shots]);

  const poses = useMemo(() => buildPoses(projects.length), [projects.length]);
  const glows = useMemo(
    () => [HOME_GLOW, ...projects.map((p) => p.glow), MARKETING_GLOW].map((c) => new THREE.Color(c)),
    [projects],
  );
  const tmp = useMemo(() => ({ target: v(0, 0, 0), from: v(0, 0, 0), color: new THREE.Color(), px: 0, py: 0 }), []);

  useFrame(({ clock }, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    const last = poses.length - 1;
    const beat = THREE.MathUtils.clamp(progress.beat, 0, last);
    const i = Math.min(Math.floor(beat), last - 1);
    const t = beat - i;
    const a = poses[i];
    const b = poses[i + 1];
    const mix = (x: number, y: number) => x + (y - x) * t;

    // Camera: always far enough back for the laptop to fit its share of the page.
    const wide = size.width >= 900;
    const aspect = size.width / size.height;
    const room: [number, number] = wide ? [0.5, 0.84] : [0.96, 0.5];
    const k = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const dist =
      Math.max(mix(a.fit[0], b.fit[0]) / (room[0] * aspect), mix(a.fit[1], b.fit[1]) / room[1]) / k;
    const ease = 1 - Math.exp(-delta * 4);
    tmp.px += (pointer.current.x - tmp.px) * ease;
    tmp.py += (pointer.current.y - tmp.py) * ease;
    tmp.target.lerpVectors(a.target, b.target, t);
    tmp.from.lerpVectors(a.from, b.from, t);
    tmp.from.x += tmp.px * 0.16;
    tmp.from.y -= tmp.py * 0.1;
    tmp.from.normalize();
    cam.position.copy(tmp.target).addScaledVector(tmp.from, dist * (1 + 0.14 * Math.sin(Math.PI * t)));
    cam.lookAt(tmp.target);
    cam.setViewOffset(
      size.width, size.height,
      wide ? -mix(a.side, b.side) * size.width : 0,
      wide ? 0 : mix(a.lift, b.lift) * size.height,
      size.width, size.height,
    );

    // Lights follow the colour of what is on screen.
    const { power, on } = intro.current;
    tmp.color.lerpColors(glows[i], glows[i + 1], t);
    for (const m of [parts.under, parts.letters, parts.pool]) m.uniforms.color.value.copy(tmp.color);
    parts.under.uniforms.time.value = parts.letters.uniforms.time.value = clock.elapsedTime;
    parts.under.uniforms.power.value = parts.letters.uniforms.power.value = power;
    parts.pool.uniforms.power.value = 0.3 * power;
    keyLight.current?.color.copy(tmp.color);
    if (keyLight.current) keyLight.current.intensity = 1.1 * power;
    screenLight.current?.color.copy(tmp.color);
    if (screenLight.current) screenLight.current.intensity = 1.6 * on;

    const shot = THREE.MathUtils.clamp(progress.shot, 0, shots.length - 1);
    const s = Math.min(Math.floor(shot), shots.length - 2);
    parts.screen.uniforms.a.value = shots[s];
    parts.screen.uniforms.b.value = shots[s + 1];
    parts.screen.uniforms.t.value = shot - s;
    parts.screen.uniforms.on.value = on;
    if (lid.current) lid.current.rotation.x = intro.current.lid;
  });

  const top = BODY.h;
  return (
    <>
      <pointLight ref={keyLight} position={[0, 0.42, -0.3]} distance={3} decay={1.6} />
      <pointLight ref={screenLight} position={[0, 0.95, -0.55]} distance={4} decay={1.8} />
      <mesh material={parts.pool} rotation-x={-Math.PI / 2} position={[0, -0.01, 0]}>
        <planeGeometry args={[9, 7]} />
      </mesh>
      <mesh geometry={parts.base} material={parts.metal} rotation-x={-Math.PI / 2} position-y={top / 2} />
      <mesh material={parts.well} rotation-x={-Math.PI / 2} position={[0, top + 0.001, KEYBOARD.cz]}>
        <planeGeometry args={[KEYBOARD.w + 0.05, KEYBOARD.d + 0.05]} />
      </mesh>
      <mesh material={parts.under} rotation-x={-Math.PI / 2} position={[0, top + 0.004, KEYBOARD.cz]}>
        <planeGeometry args={[KEYBOARD.w + 0.05, KEYBOARD.d + 0.05]} />
      </mesh>
      <mesh geometry={parts.keys} material={parts.cap} position-y={top + 0.028} />
      <mesh material={parts.letters} rotation-x={-Math.PI / 2} position={[0, top + 0.053, KEYBOARD.cz]}>
        <planeGeometry args={[KEYBOARD.w, KEYBOARD.d]} />
      </mesh>
      <mesh geometry={parts.pad} material={parts.padMetal} rotation-x={-Math.PI / 2} position={[0, top, 0.6]} />
      <group ref={lid} position={[0, top + 0.01, -BODY.d / 2 + 0.03]}>
        <mesh geometry={parts.lid} material={parts.metal} position={[0, 1.03, -0.025]} />
        <mesh geometry={parts.bezel} material={parts.glass} position={[0, 1.03, 0.004]} />
        <mesh material={parts.screen} position={[0, 1.045, 0.012]}>
          <planeGeometry args={[SCREEN.w, SCREEN.h]} />
        </mesh>
      </group>
    </>
  );
};

/** Lowers the sharpness if the first second of frames is slow. */
const Sharpness = ({ max }: { max: number }) => {
  const setDpr = useThree((s) => s.setDpr);
  const seen = useRef({ frames: 0, time: 0, done: false });
  useFrame((_, delta) => {
    const s = seen.current;
    if (s.done) return;
    s.frames++;
    if (s.frames > 20) s.time += delta;
    if (s.frames === 80) {
      s.done = true;
      if (s.time / 60 > 1 / 40) setDpr(Math.min(1, max));
    }
  });
  return null;
};

type Props = { projects: Project[]; onReady: () => void; onLost: () => void };

const LaptopStage = ({ projects, onReady, onLost }: Props) => {
  const holder = useRef<HTMLDivElement>(null);
  const progress = useRef<Progress>({ beat: 0, shot: 0 });
  const [visible, setVisible] = useState(true);
  const maxDpr = useMemo(() => Math.min(window.devicePixelRatio, window.innerWidth < 900 ? 1.5 : 1.75), []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(holder.current!);
    return () => io.disconnect();
  }, []);

  // One timeline, measured in pixels of scroll, tied to where each panel sits on the page.
  useLayoutEffect(() => {
    const stage = holder.current!.closest<HTMLElement>("[data-stage]")!;
    const state = progress.current;
    let ctx: gsap.Context;

    const build = () => {
      ctx?.revert();
      state.beat = 0;
      state.shot = 0;
      ctx = gsap.context(() => {
        const vh = window.innerHeight;
        const top = stage.getBoundingClientRect().top;
        const tl = gsap.timeline({
          scrollTrigger: { trigger: stage, start: "top top", end: "bottom bottom", scrub: 0.5 },
        });
        let shot = 0;
        stage.querySelectorAll<HTMLElement>("[data-beat]").forEach((panel, i) => {
          if (i === 0) return;
          const box = panel.getBoundingClientRect();
          const start = box.top - top;
          const move = { duration: vh * 0.75, ease: "power2.inOut" };
          tl.to(state, { beat: i, ...move }, start - vh * 0.8);
          tl.to(state, { shot: ++shot, ...move }, start - vh * 0.8);
          const extra = Number(panel.dataset.shots ?? 1) - 1;
          const hold = box.height - vh;
          for (let n = 1; n <= extra; n++) {
            const at = start + (hold * n) / (extra + 1);
            tl.to(state, { shot: ++shot, duration: vh * 0.3, ease: "power2.inOut" }, at - vh * 0.1);
          }
        });
        tl.set({}, {}, stage.offsetHeight - vh);
      });
    };

    build();
    let w = window.innerWidth;
    let timer = 0;
    const resize = () => {
      if (window.innerWidth === w && window.innerWidth < 900) return; // phone address bar
      w = window.innerWidth;
      clearTimeout(timer);
      timer = window.setTimeout(build, 150);
    };
    window.addEventListener("resize", resize);
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => {
      window.removeEventListener("resize", resize);
      clearTimeout(timer);
      ctx.revert();
    };
  }, [projects]);

  return (
    <div ref={holder} className="absolute inset-0">
      <Canvas
        dpr={maxDpr}
        frameloop={visible ? "always" : "never"}
        camera={{ fov: FOV, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onLost, { once: true })}
      >
        <Laptop projects={projects} progress={progress.current} onReady={onReady} />
        <Sharpness max={maxDpr} />
      </Canvas>
    </div>
  );
};

export default LaptopStage;
