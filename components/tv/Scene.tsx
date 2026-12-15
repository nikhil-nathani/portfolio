"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Props = {
  screenRef: RefObject<HTMLDivElement | null>;
  stageRef: RefObject<HTMLDivElement | null>;
  glow: string;
  flipped: boolean;
  power: boolean;
  switching: boolean;
  reduced: boolean;
  lite: boolean;
  compact: boolean;
  ife: boolean;
  onReady: () => void;
  onFail: () => void;
};

const FOV = 30;
const CAM_Z = 10;

// Model units: the screen is 1 wide, centred on the origin, front at z = 0.
// These must match the CSS bezel in app/globals.css (.tv-shell).
type Layout = { sh: number; side: number; top: number; bottom: number; depth: number };
const DESK: Layout = { sh: 0.75, side: 0.15, top: 0.07, bottom: 0.2, depth: 0.78 };
const PHONE: Layout = { sh: 1.25, side: 0.04, top: 0.04, bottom: 0.12, depth: 0.42 };

const damp = THREE.MathUtils.damp;

// Intro progress (0 to 1), written by the rig each frame and read by the set and cabin.
const shared = { intro: 0 };

function grainTexture() {
  return canvasTexture(
    256,
    256,
    (g) => {
      const img = g.createImageData(256, 256);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 150 + Math.random() * 70;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    },
    false,
  );
}

function setupEnvironment(gl: THREE.WebGLRenderer, scene: THREE.Scene) {
  const pmrem = new THREE.PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();
}

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, color = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const skyShader = {
  uniforms: { uTime: { value: 0 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    varying vec2 vUv;
    uniform float uTime;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
    }
    float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; } return v; }
    void main() {
      vec2 uv = vUv;
      vec3 top = vec3(0.02, 0.03, 0.09);
      vec3 mid = vec3(0.12, 0.09, 0.2);
      vec3 low = vec3(0.62, 0.3, 0.15);
      vec3 sky = mix(low, mid, smoothstep(0.02, 0.34, uv.y));
      sky = mix(sky, top, smoothstep(0.34, 1.0, uv.y));
      float c = fbm(vec2(uv.x * 2.4 + uTime * 0.04, uv.y * 5.0));
      float band = smoothstep(0.0, 0.22, uv.y) * (1.0 - smoothstep(0.22, 0.5, uv.y));
      sky = mix(sky, vec3(1.0, 0.75, 0.6), smoothstep(0.55, 0.8, c) * band * 0.75);
      float star = step(0.996, hash(floor(uv * 140.0))) * smoothstep(0.6, 1.0, uv.y);
      gl_FragColor = vec4((sky + star * 0.8) * 0.85, 1.0);
    }
  `,
};

function useMaterials() {
  return useMemo(() => {
    const grain = grainTexture();
    grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
    grain.repeat.set(3, 3);
    const knurl = canvasTexture(
      64,
      64,
      (g) => {
        for (let x = 0; x < 64; x++) {
          const v = Math.sin((x / 64) * Math.PI * 24);
          g.fillStyle = `rgb(${128 + v * 70},128,255)`;
          g.fillRect(x, 0, 1, 64);
        }
      },
      false,
    );
    knurl.wrapS = knurl.wrapT = THREE.RepeatWrapping;
    return {
      body: new THREE.MeshPhysicalMaterial({
        color: "#e9dcc6",
        roughness: 0.5,
        roughnessMap: grain,
        clearcoat: 0.6,
        clearcoatRoughness: 0.3,
        sheen: 0.2,
      }),
      bezel: new THREE.MeshPhysicalMaterial({ color: "#0c0c0e", roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
      glass: new THREE.MeshBasicMaterial({ color: "#0d0f12" }),
      brass: new THREE.MeshStandardMaterial({ color: "#c9995a", roughness: 0.28, metalness: 0.95, normalMap: knurl, normalScale: new THREE.Vector2(0.6, 0.6) }),
      wood: new THREE.MeshPhysicalMaterial({ color: "#4a2f1b", roughness: 0.45, clearcoat: 0.4 }),
      chrome: new THREE.MeshStandardMaterial({ color: "#e6e6ea", roughness: 0.12, metalness: 1 }),
      grille: new THREE.MeshStandardMaterial({ color: "#2a241d", roughness: 0.8 }),
      led: new THREE.MeshPhysicalMaterial({ color: "#120905", roughness: 0.3, clearcoat: 1 }),
      fabric: new THREE.Color("#2a2c33"),
      cream: new THREE.Color("#e9dcc6"),
    };
  }, []);
}

function Tv3D({ flipped, power, layout, compact, ife }: { flipped: boolean; power: boolean; layout: Layout; compact: boolean; ife: boolean }) {
  const pivot = useRef<THREE.Group>(null);
  const extras = useRef<THREE.Group>(null);
  const ears = useRef<THREE.Group>(null);
  const seat = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const materials = useMaterials();
  // Mutated every frame, so held in a ref (React Compiler rule).
  const matRef = useRef(materials);
  const mat = materials;
  const { sh, side, top, bottom, depth } = layout;
  const W = 1 + side * 2;
  const H = sh + top + bottom;
  const cy = (top - bottom) / 2;

  const geo = useMemo(
    () => ({
      body: new RoundedBoxGeometry(W, H, depth, 6, compact ? 0.04 : 0.085),
      bezel: new THREE.ShapeGeometry(roundedRect(1.05, sh + 0.05, 0.05), 8),
      glass: new THREE.ShapeGeometry(roundedRect(1, sh, 0.03), 8),
      ledBox: new RoundedBoxGeometry(compact ? 1 : 0.78, bottom * 0.5, 0.02, 2, 0.01),
      knob: new THREE.CylinderGeometry(0.048, 0.054, 0.055, 40),
      knobCap: new THREE.CylinderGeometry(0.03, 0.03, 0.06, 24),
      leg: new THREE.CylinderGeometry(0.022, 0.011, 0.36, 14),
      ear: new THREE.CylinderGeometry(0.005, 0.007, 0.3, 8),
      tip: new THREE.SphereGeometry(0.016, 12, 12),
      vent: new THREE.BoxGeometry(W * 0.62, 0.016, 0.01),
      headrest: new RoundedBoxGeometry(W * 0.92, 0.34, depth * 0.9, 6, 0.12),
      latch: new RoundedBoxGeometry(0.16, 0.035, 0.03, 3, 0.012),
      plate: new THREE.PlaneGeometry(0.14, 0.06),
    }),
    [W, H, depth, sh, bottom, compact],
  );
  const placard = useMemo(
    () =>
      canvasTexture(256, 112, (g) => {
        g.fillStyle = "#1a1c22";
        g.fillRect(0, 0, 256, 112);
        g.fillStyle = "#e8edf5";
        g.font = "bold 72px Arial";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("77A", 128, 60);
      }),
    [],
  );

  useFrame((_, dt) => {
    const p = pivot.current;
    if (p) p.rotation.y = damp(p.rotation.y, flipped ? Math.PI : 0, 5, dt);
    const m = matRef.current;
    const k = damp(m.body.userData.k ?? 0, ife ? 1 : 0, 3, dt);
    m.body.userData.k = k;
    m.body.color.lerpColors(m.cream, m.fabric, k);
    m.body.clearcoat = 0.6 * (1 - k);
    if (extras.current) {
      const s = damp(extras.current.scale.y, ife ? 0.001 : 1, 5, dt);
      extras.current.scale.set(1, s, 1);
      extras.current.visible = s > 0.01;
    }
    if (seat.current) {
      const s = damp(seat.current.scale.x, ife ? 1 : 0.001, 4, dt);
      seat.current.scale.setScalar(s);
      seat.current.visible = s > 0.01;
    }
    if (ears.current) ears.current.scale.set(1, Math.max(0.05, shared.intro), 1);
    if (led.current) led.current.emissiveIntensity = power ? 2.5 : 0.1;
  });

  return (
    <group ref={pivot} position={[0, 0, -depth / 2 + 0.02]}>
      <group position={[0, 0, depth / 2 - 0.02]}>
        <mesh geometry={geo.body} material={mat.body} position={[0, cy, -depth / 2 + 0.02]} />
        <mesh geometry={geo.bezel} material={mat.bezel} position={[0, 0, 0.024]} />
        <mesh geometry={geo.glass} material={mat.glass} position={[0, 0, 0.027]} />
        {/* LED ticker recess: the DOM strip sits on top of this. */}
        <mesh
          geometry={geo.ledBox}
          material={mat.led}
          position={[compact ? 0 : -0.12, -sh / 2 - bottom / 2, 0.02]}
        />

        <group ref={extras}>
          {!compact && (
            <>
              {[0.36, 0.49].map((x) => (
                <group key={x} position={[x, -sh / 2 - bottom / 2, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
                  <mesh geometry={geo.knob} material={mat.brass} />
                  <mesh geometry={geo.knobCap} material={mat.bezel} position={[0, 0.012, 0]} />
                </group>
              ))}
              <mesh position={[0.58, -sh / 2 - bottom / 2, 0.035]}>
                <sphereGeometry args={[0.011, 12, 12]} />
                <meshStandardMaterial ref={led} color="#ff8a3d" emissive="#ff8a3d" emissiveIntensity={2.5} />
              </mesh>
              {[
                [-W / 2 + 0.1, -0.12],
                [W / 2 - 0.1, -0.12],
                [-W / 2 + 0.1, -depth + 0.1],
                [W / 2 - 0.1, -depth + 0.1],
              ].map(([x, z]) => (
                <mesh
                  key={`${x}${z}`}
                  geometry={geo.leg}
                  material={mat.wood}
                  position={[x!, cy - H / 2 - 0.17, z!]}
                  rotation={[0, 0, x! > 0 ? -0.12 : 0.12]}
                />
              ))}
              <group ref={ears} position={[0, cy + H / 2, -depth * 0.55]}>
                {[-1, 1].map((s) => (
                  <group key={s} position={[0.07 * s, 0, 0]} rotation={[0, 0, -0.75 * s]}>
                    <mesh geometry={geo.ear} material={mat.chrome} position={[0, 0.15, 0]} />
                    <mesh geometry={geo.tip} material={mat.chrome} position={[0, 0.3, 0]} />
                  </group>
                ))}
              </group>
            </>
          )}
        </group>

        {/* Seat-back pieces for CH 77: headrest, tray latch, seat placard. */}
        <group ref={seat} scale={0.001}>
          <mesh geometry={geo.headrest} position={[0, cy + H / 2 + 0.17, -depth / 2]}>
            <meshPhysicalMaterial color="#30333b" roughness={0.85} sheen={1} sheenColor="#6b7080" />
          </mesh>
          <mesh geometry={geo.latch} material={mat.chrome} position={[0, -sh / 2 - bottom * 0.78, 0.03]} />
          <mesh geometry={geo.plate} position={[W / 2 - 0.14, -sh / 2 - bottom * 0.5, 0.03]}>
            <meshBasicMaterial map={placard} />
          </mesh>
        </group>

        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} geometry={geo.vent} material={mat.grille} position={[0, sh * 0.42 - i * (sh / 10), -depth + 0.015]} />
        ))}
      </group>
    </group>
  );
}

/** Cabin pieces placed from the viewport edges, so nothing gets cut at any width. */
function Cabin({ compact, reduced }: { compact: boolean; reduced: boolean }) {
  const sky = useMemo(() => new THREE.ShaderMaterial(skyShader), []);
  const skyRef = useRef(sky);
  const win = useMemo(() => new THREE.ShapeGeometry(roundedRect(1, 1.45, 0.48), 24), []);
  const frame = useMemo(() => new THREE.ShapeGeometry(roundedRect(1.28, 1.74, 0.6), 24), []);
  const shadeGeo = useMemo(() => new THREE.PlaneGeometry(1.02, 1.5), []);
  const blur = useMemo(
    () =>
      canvasTexture(128, 128, (g) => {
        const grad = g.createRadialGradient(64, 64, 10, 64, 64, 64);
        grad.addColorStop(0, "rgba(6,6,9,0.95)");
        grad.addColorStop(0.6, "rgba(6,6,9,0.8)");
        grad.addColorStop(1, "rgba(6,6,9,0)");
        g.fillStyle = grad;
        g.fillRect(0, 0, 128, 128);
      }),
    [],
  );
  const wins = useRef<(THREE.Group | null)[]>([]);
  const bin = useRef<THREE.Group>(null);
  const rest = useRef<THREE.Mesh>(null);
  const shades = useRef<(THREE.Object3D | null)[]>([]);
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    if (!reduced) skyRef.current.uniforms.uTime!.value = state.clock.elapsedTime;
    const { camera, viewport, size } = state;
    const at = (z: number) => viewport.getCurrentViewport(camera, v.set(0, 0, z), size);
    // Seat A is the window seat: a row of small windows along the upper left,
    // receding toward the aisle. Placed in screen space so they stay in the empty
    // band above the headline at every width; each one smaller and further away.
    wins.current.forEach((w, i) => {
      if (!w) return;
      const z = -6 - i * 2.2;
      const vp = at(z);
      w.position.set((-0.47 + i * 0.075) * vp.width + camera.position.x * 0.12, vp.height * 0.432, z);
      w.scale.setScalar(vp.height * 0.044 * (1 - i * 0.13));
    });
    const b = bin.current;
    if (b) {
      const vp = at(-1.2);
      b.position.set(camera.position.x * 0.5, vp.height / 2 + vp.height * 0.004, -1.2);
      b.scale.set(vp.width * 1.2, vp.height * 0.035, 1);
    }
    const r = rest.current;
    if (r) {
      const vp = at(4);
      r.position.set(-vp.width * 0.44 + camera.position.x * 1.4, -vp.height * 0.5, 4);
      r.scale.set(vp.width * 0.55, vp.height * 0.55, 1);
    }
    // Shades retract upward into the frame, staggered window by window.
    shades.current.forEach((sh, i) => {
      if (!sh) return;
      const open = Math.min(1, Math.max(0, shared.intro * 1.6 - i * 0.18));
      sh.scale.y = Math.max(0.001, 1 - open);
      sh.position.y = open * 0.75;
    });
  });

  return (
    <group>
      <mesh position={[0, 0, -16]}>
        <planeGeometry args={[140, 70]} />
        <meshStandardMaterial color="#17171d" roughness={0.95} />
      </mesh>
      {!compact && (
        <group>
          {[0, 1, 2, 3].map((i) => (
            <group
              key={i}
              ref={(el) => {
                wins.current[i] = el;
              }}
              rotation={[0, 0.75, 0]}
            >
              <mesh geometry={frame} position={[0, 0, -0.01]}>
                <meshStandardMaterial color="#2c2c34" roughness={0.6} />
              </mesh>
              <mesh geometry={win} material={sky} />
              <mesh
                ref={(el) => {
                  shades.current[i] = el;
                }}
                geometry={shadeGeo}
                position={[0, 0, 0.01]}
              >
                <meshStandardMaterial color="#8d877c" roughness={0.9} />
              </mesh>
            </group>
          ))}
          <pointLight position={[-6, 3.5, -4]} color="#ff9a5c" intensity={10} distance={14} decay={2} />
        </group>
      )}
      {!compact && (
        <group ref={bin}>
          <mesh>
            <boxGeometry args={[1, 1, 0.4]} />
            <meshStandardMaterial color="#26262d" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.5, 0.21]}>
            <boxGeometry args={[1, 0.05, 0.01]} />
            <meshBasicMaterial color="#8a5a32" />
          </mesh>
        </group>
      )}
      {!compact && (
        <mesh ref={rest}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={blur} transparent depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

function Floor({ layout, ife }: { layout: Layout; ife: boolean }) {
  const shadow = useMemo(
    () =>
      canvasTexture(128, 128, (g) => {
        const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
        grad.addColorStop(0, "rgba(0,0,0,0.9)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = grad;
        g.fillRect(0, 0, 128, 128);
      }),
    [],
  );
  const pool = useMemo(
    () =>
      canvasTexture(
        128,
        128,
        (g) => {
          const grad = g.createRadialGradient(64, 64, 6, 64, 64, 64);
          grad.addColorStop(0, "#fff");
          grad.addColorStop(0.55, "#777");
          grad.addColorStop(1, "#000");
          g.fillStyle = grad;
          g.fillRect(0, 0, 128, 128);
        },
        false,
      ),
    [],
  );
  const H = layout.sh + layout.top + layout.bottom;
  const y = (layout.top - layout.bottom) / 2 - H / 2 - 0.35;
  return (
    <group visible={!ife}>
      {/* A pool of floor under the set that fades into the page, so it never reads as a band. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, -0.6]}>
        <planeGeometry args={[5, 3.4]} />
        <meshStandardMaterial color="#141217" roughness={0.75} alphaMap={pool} transparent depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y + 0.002, -0.4]}>
        <planeGeometry args={[2.6, 1.6]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function Rig(props: Props & { tv: RefObject<THREE.Group | null>; room: RefObject<THREE.Group | null> }) {
  const { gl, invalidate } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const glowLight = useRef<THREE.PointLight>(null);
  const key = useRef<THREE.SpotLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const ready = useRef(false);
  const start = useRef<number | null>(null);
  const color = useRef<THREE.Color | null>(null);

  useEffect(() => {
    if (props.lite || props.reduced) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX / window.innerWidth - 0.5;
      pointer.current.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [props.lite, props.reduced]);

  useFrame((state, dt) => {
    const camera = state.camera;
    const el = props.screenRef.current;
    const tv = props.tv.current;
    const room = props.room.current;
    if (!el || !tv || !room) return;

    // Intro: about a second, once. Lights dim, shades rise, antennas telescope.
    const t = state.clock.elapsedTime;
    start.current ??= t;
    const p = props.reduced ? 1 : Math.min(1, (t - start.current) / 1.2);
    const eased = 1 - Math.pow(1 - p, 3);
    shared.intro = eased;

    const r = el.getBoundingClientRect();
    const c = gl.domElement.getBoundingClientRect();
    if (!r.width || !c.height) return;

    const tx = props.reduced ? 0 : pointer.current.x * 0.35 + Math.sin(t * 0.2) * 0.05;
    const ty = props.reduced ? 0 : -pointer.current.y * 0.2 + Math.cos(t * 0.17) * 0.03;
    camera.position.x = damp(camera.position.x, tx, 2.5, dt);
    camera.position.y = damp(camera.position.y, ty, 2.5, dt);
    el.style.setProperty("--glare-x", camera.position.x.toFixed(3));
    el.style.setProperty("--glare-y", (-camera.position.y).toFixed(3));

    // Glue the 3D screen to the DOM screen.
    const ppu = c.height / (2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    const x = (r.left + r.width / 2 - (c.left + c.width / 2)) / ppu;
    const y = -(r.top + r.height / 2 - (c.top + c.height / 2)) / ppu;
    const s = r.width / ppu;
    tv.position.set(x + camera.position.x, y + camera.position.y, 0);
    tv.scale.setScalar(s);
    room.position.set(x, y, 0);
    room.scale.setScalar(s);

    if (ambient.current) {
      const target = (props.ife ? 0.06 : 0.14) + (1 - eased) * 0.5;
      ambient.current.intensity = damp(ambient.current.intensity, target, 4, dt);
    }

    const k = key.current;
    if (k) {
      k.position.set(tv.position.x - 1.4 * s, tv.position.y + 2.4 * s, 3.4 * s);
      k.target.position.set(tv.position.x, tv.position.y - 0.1 * s, 0);
      k.target.updateMatrixWorld();
      k.distance = 9 * s;
      k.intensity = damp(k.intensity, props.ife ? 60 : 150, 3, dt);
    }

    const l = glowLight.current;
    if (l) {
      color.current ??= new THREE.Color();
      color.current.set(props.glow);
      l.color.lerp(color.current, 1 - Math.exp(-6 * dt));
      const flicker = props.reduced ? 1 : 0.93 + Math.sin(t * 13.1) * 0.035 + Math.sin(t * 7.3) * 0.035;
      const target = props.power ? (props.switching ? 9 : props.ife ? 8 : 5.5) * flicker : 0;
      l.intensity = damp(l.intensity, target, 8, dt);
      l.position.set(tv.position.x, tv.position.y, s * 0.8);
      l.distance = s * 7;
    }

    if (!ready.current) {
      ready.current = true;
      setTimeout(props.onReady, 0);
    }
  });

  // Reduced motion renders on demand: re-render when something actually changes.
  useEffect(() => {
    if (props.reduced) invalidate();
  }, [props.reduced, props.glow, props.flipped, props.power, props.ife, invalidate]);

  useEffect(() => {
    if (!props.reduced) return;
    const kick = () => invalidate();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [props.reduced, invalidate]);

  return (
    <>
      <ambientLight ref={ambient} intensity={0.6} />
      <hemisphereLight args={["#ffe4cc", "#141218", 0.45]} />
      <spotLight ref={key} angle={0.5} penumbra={0.85} intensity={150} color="#ffd8b0" decay={2} />
      <pointLight ref={glowLight} intensity={0} decay={2} />
      <directionalLight position={[3, 2, 2]} intensity={0.3} color="#9cbcff" />
    </>
  );
}

function Fps30({ active }: { active: boolean }) {
  const { invalidate } = useThree();
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => invalidate(), 33);
    return () => clearInterval(id);
  }, [active, invalidate]);
  return null;
}

export default function Scene(props: Props) {
  const tv = useRef<THREE.Group>(null);
  const room = useRef<THREE.Group>(null);
  // Client-only component (loaded with ssr: false), so the DOM is available here.
  const [host] = useState<HTMLElement | null>(
    () => document.getElementById("tv-scene-root") ?? props.stageRef.current,
  );
  const [visible, setVisible] = useState(true);
  const layout = props.compact ? PHONE : DESK;

  useEffect(() => {
    if (!host) return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting));
    io.observe(host);
    return () => io.disconnect();
  }, [host]);

  if (!host) return null;

  // Phones: ~30 fps on demand. Reduced motion: a still, re-rendered only when needed.
  const loop = !visible ? "never" : props.reduced || props.lite ? "demand" : "always";

  return createPortal(
    <Canvas
      className="!absolute inset-0"
      aria-hidden="true"
      frameloop={loop}
      dpr={props.lite ? [1, 1.25] : [1, 1.5]}
      gl={{ antialias: !props.lite, alpha: true, powerPreference: props.lite ? "low-power" : "high-performance" }}
      camera={{ fov: FOV, position: [0, 0, CAM_Z], near: 0.1, far: 100 }}
      onCreated={({ gl, scene }) => {
        // Image-based lighting from three's built-in room, no HDR download.
        // Keep driver-level shader compiler chatter out of the console.
        gl.debug.checkShaderErrors = false;
        setupEnvironment(gl, scene);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        if (!gl.getContext()) props.onFail();
      }}
      fallback={null}
    >
      <Rig {...props} tv={tv} room={room} />
      {props.lite && !props.reduced && <Fps30 active={visible} />}
      <Cabin compact={props.compact} reduced={props.reduced} />
      <group ref={room}>
        <Floor layout={layout} ife={props.ife} />
      </group>
      <group ref={tv}>
        <Tv3D
          flipped={props.flipped}
          power={props.power}
          layout={layout}
          compact={props.compact}
          ife={props.ife}
        />
      </group>
    </Canvas>,
    host,
  );
}
