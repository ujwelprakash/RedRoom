"use client";

import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from "react";

type VideoItem = {
  id: string;
  src: string;
  ratio?: string;
  title?: string;
};

type Num = MutableRefObject<number>;

type Flex = MutableRefObject<{
  bend: number;
  wave: number;
  radius: number;
}>;

const GAP = 0.07;
const RADIUS = 3.4;
const FOV = 35;

// FLOW SETTINGS
const SIZE = 1.9;
const GLIDE = 5;
const WHEEL = 1.4;
const FLICK = 280;
const BEND = 0.06;
const WAVE = 0.05;
const SNAP_DELAY = 220;

const VERTEX_SHADER = `
uniform float uCenter, uOffset, uRadius, uBend, uWave;
varying vec2 vUv;

void main() {
  vUv = uv;

  float u = uCenter + position.x - uOffset;
  float a = u / uRadius;

  vec3 p = vec3(
    uRadius * sin(a),
    position.y,
    uRadius * (1.0 - cos(a))
  );

  p.z -= abs(uBend) * a * a * 0.9;
  p.z += uBend * a * 0.35;

  float w = u * 2.3;

  p.z += uWave * sin(w);
  p.y += uWave * 0.14 * position.y * sin(w + 1.3);
  p.x += uWave * 0.06 * cos(w);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const FRAGMENT_SHADER = `
uniform sampler2D uTexture;
uniform float uTexAspect, uIsVideo, uCorner;
uniform vec2 uSize;

varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  float card = uSize.x / uSize.y;

  if (uTexAspect > card) {
    uv.x = (uv.x - 0.5) * (card / uTexAspect) + 0.5;
  } else {
    uv.y = (uv.y - 0.5) * (uTexAspect / card) + 0.5;
  }

  vec4 col = texture2D(uTexture, uv);

  if (uIsVideo > 0.5) {
    col.rgb = mix(
      col.rgb / 12.92,
      pow((col.rgb + 0.055) / 1.055, vec3(2.4)),
      step(0.04045, col.rgb)
    );
  }

  vec2 q = abs((vUv - 0.5) * uSize) - uSize * 0.5 + uCorner;

  float d = length(max(q, 0.0))
    + min(max(q.x, q.y), 0.0)
    - uCorner;

  float alpha = 1.0 - smoothstep(-fwidth(d), fwidth(d), d);

  gl_FragColor = vec4(col.rgb, col.a * alpha);

  #include <colorspace_fragment>
}
`;

function parseRatio(ratio = "9/16") {
  const [a, b] = ratio.split("/").map(Number);

  return a > 0 && b > 0 ? a / b : 9 / 16;
}

function cameraDistance(width: number, height: number) {
  const aspect = width / Math.max(1, height);

  return (
    THREE.MathUtils.clamp(2.7 + 5.2 / Math.max(aspect, 0.5), 5.5, 12) / SIZE
  );
}

// ------------------------------------
// VIDEO TEXTURE
// All cards show their actual first frame.
// Only the active card plays.
// ------------------------------------

function useVideoTexture(src: string, active: boolean) {
  const invalidate = useThree((s) => s.invalidate);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeRef = useRef(active);

  const [texture, setTexture] = useState<THREE.VideoTexture | null>(null);

  // Keep active state available to the loading callback.
  activeRef.current = active;

  // Create and retain one video element per card.
  useEffect(() => {
    if (!src) return;

    const video = document.createElement("video");

    video.crossOrigin = "anonymous";
    video.muted = false;
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";

    videoRef.current = video;

    let tex: THREE.VideoTexture | null = null;
    let disposed = false;

    const attach = () => {
      if (disposed || tex || video.readyState < 2) return;

      tex = new THREE.VideoTexture(video);

      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;

      tex.needsUpdate = true;

      setTexture(tex);

      // Play only if this is the centre card.
      if (activeRef.current) {
        video.play().catch(() => {});
      }

      invalidate();
    };

    video.addEventListener("loadeddata", attach);

    video.src = src;
    video.load();

    if (video.readyState >= 2) {
      attach();
    }

    return () => {
      disposed = true;

      video.removeEventListener("loadeddata", attach);

      video.pause();
      video.removeAttribute("src");
      video.load();

      tex?.dispose();

      if (videoRef.current === video) {
        videoRef.current = null;
      }

      invalidate();
    };
  }, [src, invalidate]);

  // Play or pause without destroying the video texture.
  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    if (active) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }

    invalidate();
  }, [active, texture, invalidate]);

  // Update the active video's texture while it plays.
  useEffect(() => {
    if (!active || !texture) return;

    const video = videoRef.current;

    if (!video) return;

    let cancelled = false;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const native = typeof video.requestVideoFrameCallback === "function";

    const tick = () => {
      if (cancelled) return;

      if (video.readyState >= 2) {
        texture.needsUpdate = true;
        invalidate();
      }

      if (native) {
        frame = video.requestVideoFrameCallback(tick);
      } else {
        timer = setTimeout(tick, 33);
      }
    };

    video.play().catch(() => {});

    if (native && video.readyState >= 2) {
      frame = video.requestVideoFrameCallback(tick);
    } else {
      tick();
    }

    return () => {
      cancelled = true;

      if (native && frame) {
        video.cancelVideoFrameCallback(frame);
      }

      clearTimeout(timer);
    };
  }, [active, texture, invalidate]);

  return texture;
}

// ------------------------------------
// FILM CARD
// ------------------------------------

function FilmCard({
  item,
  width,
  centerX,
  active,
  offset,
  flex,
}: {
  item: VideoItem;
  width: number;
  centerX: number;
  active: boolean;
  offset: Num;
  flex: Flex;
}) {
  const invalidate = useThree((s) => s.invalidate);

  const meshRef = useRef<THREE.Mesh>(null);

  // Actual video, no thumbnail.
  const videoTexture = useVideoTexture(item.src, active);

  // Grey fallback until the first video frame is available.
  const fallback = useMemo(() => {
    const grey = new THREE.DataTexture(new Uint8Array([28, 28, 28, 255]), 1, 1);

    grey.colorSpace = THREE.SRGBColorSpace;
    grey.needsUpdate = true;

    return grey;
  }, []);

  const geometry = useMemo(
    () =>
      new THREE.PlaneGeometry(
        width,
        1,
        Math.max(16, Math.round(32 * width)),
        8,
      ),
    [width],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,

        uniforms: {
          uTexture: { value: fallback },
          uCenter: { value: centerX },
          uOffset: { value: offset.current },
          uRadius: { value: RADIUS },
          uBend: { value: 0 },
          uWave: { value: 0 },
          uTexAspect: { value: width },
          uIsVideo: { value: 1 },
          uCorner: { value: 0.035 },
          uSize: { value: new THREE.Vector2(width, 1) },
        },
      }),
    [centerX, width, offset, fallback],
  );

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  useEffect(() => {
    const u = material.uniforms;

    if (!videoTexture) {
      u.uTexture.value = fallback;
      invalidate();
      return;
    }

    const video = videoTexture.image as HTMLVideoElement;

    u.uTexture.value = videoTexture;

    u.uTexAspect.value = video.videoWidth / video.videoHeight || width;

    u.uIsVideo.value = 1;

    videoTexture.needsUpdate = true;

    invalidate();
  }, [material, videoTexture, fallback, width, invalidate]);

  useFrame(() => {
    const u = material.uniforms;

    const { bend, wave, radius } = flex.current;

    u.uOffset.value = offset.current;
    u.uRadius.value = radius;
    u.uBend.value = bend;
    u.uWave.value = wave;

    if (meshRef.current) {
      meshRef.current.visible =
        Math.abs(centerX - offset.current) - width / 2 < radius * 1.5;
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      frustumCulled={false}
    />
  );
}

// ------------------------------------
// THREE.JS SCENE
// ------------------------------------

function Scene({
  videos,
  widths,
  centers,
  activeIndex,
  offset,
  target,
  flex,
}: {
  videos: VideoItem[];
  widths: number[];
  centers: number[];
  activeIndex: number;
  offset: Num;
  target: Num;
  flex: Flex;
}) {
  const { camera, size, invalidate } = useThree();

  const grid = useMemo(
    () => new THREE.GridHelper(18, 24, 0x262626, 0x161616),
    [],
  );

  useEffect(() => {
    return () => {
      grid.geometry.dispose();

      const materials = Array.isArray(grid.material)
        ? grid.material
        : [grid.material];

      materials.forEach((material) => material.dispose());
    };
  }, [grid]);

  useEffect(() => {
    camera.position.set(0, 0.12, cameraDistance(size.width, size.height));

    camera.lookAt(0, -0.04, 0);

    camera.updateProjectionMatrix();

    invalidate();
  }, [camera, size.width, size.height, invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);

    const previous = offset.current;

    const next = THREE.MathUtils.damp(previous, target.current, GLIDE, dt);

    offset.current = next;

    const vel = (next - previous) / Math.max(dt, 1 / 120);

    const ease = (k: number) => 1 - Math.pow(1 - k, dt * 60);

    const f = flex.current;

    const targetBend = THREE.MathUtils.clamp(BEND * vel, -0.35, 0.35);

    const targetWave = THREE.MathUtils.clamp(WAVE * vel, -0.3, 0.3);

    f.bend += (targetBend - f.bend) * ease(0.22);

    const attack = Math.abs(targetWave) > Math.abs(f.wave);

    f.wave += (targetWave - f.wave) * ease(attack ? 0.28 : 0.08);

    const energy = Math.min(1, Math.abs(f.wave) / 0.95);

    const targetRadius = RADIUS * (1 - 0.38 * energy);

    f.radius += (targetRadius - f.radius) * ease(0.18);

    const moving =
      Math.abs(target.current - offset.current) > 0.0005 ||
      Math.abs(f.bend) > 0.0005 ||
      Math.abs(f.wave) > 0.0005 ||
      Math.abs(RADIUS - f.radius) > 0.001;

    if (moving) {
      state.invalidate();
    }
  }, -1);

  return (
    <>
      <primitive object={grid} position={[0, -0.62, 0]} />

      {videos.map((item, i) => (
        <Suspense key={item.id} fallback={null}>
          <FilmCard
            item={item}
            width={widths[i]}
            centerX={centers[i]}
            active={i === activeIndex}
            offset={offset}
            flex={flex}
          />
        </Suspense>
      ))}
    </>
  );
}

// ------------------------------------
// MAIN MOTION CAROUSEL
// ------------------------------------

export default function MotionCarousel({ videos }: { videos: VideoItem[] }) {
  const { widths, centers } = useMemo(() => {
    const widths = videos.map((v) => parseRatio(v.ratio));

    let x = 0;

    const centers = widths.map((w) => {
      const c = x + w / 2;

      x += w + GAP;

      return c;
    });

    return { widths, centers };
  }, [videos]);

  const [activeIndex, setActiveIndex] = useState(0);

  const [ready, setReady] = useState(false);

  const offset = useRef(centers[0] ?? 0);

  const target = useRef(centers[0] ?? 0);

  const flex = useRef({
    bend: 0,
    wave: 0,
    radius: RADIUS,
  });

  const sectionRef = useRef<HTMLElement>(null);

  const invalidateRef = useRef<() => void>(() => {});

  const drag = useRef({
    on: false,
    x: 0,
    t: 0,
    vx: 0,
  });

  const snapTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Find closest card.
  const nearest = useCallback(
    (x: number) =>
      centers.reduce(
        (best, c, i) =>
          Math.abs(c - x) < Math.abs(centers[best] - x) ? i : best,
        0,
      ),
    [centers],
  );

  // Move carousel.
  const scrollTo = useCallback(
    (x: number) => {
      const next = THREE.MathUtils.clamp(
        x,
        centers[0] ?? 0,
        centers[centers.length - 1] ?? 0,
      );

      if (next === target.current) return false;

      target.current = next;

      setActiveIndex(nearest(next));

      invalidateRef.current();

      return true;
    },
    [centers, nearest],
  );

  // Snap to nearest card.
  const scheduleSnap = useCallback(() => {
    clearTimeout(snapTimer.current);

    snapTimer.current = setTimeout(() => {
      scrollTo(centers[nearest(target.current)]);
    }, SNAP_DELAY);
  }, [centers, nearest, scrollTo]);

  const goTo = (index: number) => {
    clearTimeout(snapTimer.current);

    scrollTo(centers[THREE.MathUtils.clamp(index, 0, centers.length - 1)]);
  };

  // Screen pixels per world unit.
  const pxPerUnit = useCallback(() => {
    const el = sectionRef.current;

    if (!el) return 160;

    const dist = cameraDistance(el.clientWidth, el.clientHeight);

    return (
      el.clientHeight / (2 * dist * Math.tan(THREE.MathUtils.degToRad(FOV / 2)))
    );
  }, []);

  useEffect(() => {
    setReady(true);

    return () => clearTimeout(snapTimer.current);
  }, []);

  // Mouse wheel / trackpad.
  useEffect(() => {
    const el = sectionRef.current;

    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;

      const delta = (raw * (e.deltaMode === 1 ? 32 : 1) * WHEEL) / pxPerUnit();

      if (!scrollTo(target.current + delta)) return;

      e.preventDefault();

      scheduleSnap();
    };

    el.addEventListener("wheel", onWheel, {
      passive: false,
    });

    return () => {
      el.removeEventListener("wheel", onWheel);
    };
  }, [scrollTo, scheduleSnap, pxPerUnit]);

  // Pointer down.
  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;

    clearTimeout(snapTimer.current);

    drag.current = {
      on: true,
      x: e.clientX,
      t: performance.now(),
      vx: 0,
    };

    target.current = offset.current;

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  // Pointer movement.
  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;

    if (!d.on) return;

    const now = performance.now();

    const dx = e.clientX - d.x;

    d.vx = 0.6 * d.vx + (dx / Math.max(now - d.t, 1)) * 0.4;

    d.x = e.clientX;
    d.t = now;

    scrollTo(target.current - dx / pxPerUnit());
  };

  // Pointer end.
  const onPointerEnd = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;

    if (!d.on) return;

    d.on = false;

    if (
      e.type === "pointerup" &&
      performance.now() - d.t < 80 &&
      Math.abs(d.vx) > 0.15
    ) {
      scrollTo(target.current + (-FLICK * d.vx) / pxPerUnit());
    }

    scheduleSnap();
  };

  if (!videos.length) return null;

  return (
    <section
      ref={sectionRef}
      className="motion-carousel"
      style={{
        userSelect: "none",
        background: "#000",
        touchAction: "pan-y",
      }}
      tabIndex={0}
      aria-label="Video gallery"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          goTo(activeIndex + 1);
        }

        if (e.key === "ArrowLeft") {
          goTo(activeIndex - 1);
        }
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      {ready && (
        <Canvas
          frameloop="demand"
          dpr={[1, 2]}
          camera={{
            position: [0, 0.12, 8],
            fov: FOV,
            near: 0.1,
            far: 50,
          }}
          gl={{
            antialias: true,
            alpha: true,
          }}
          onCreated={({ invalidate }) => {
            invalidateRef.current = () => invalidate();
          }}
        >
          <Scene
            videos={videos}
            widths={widths}
            centers={centers}
            activeIndex={activeIndex}
            offset={offset}
            target={target}
            flex={flex}
          />
        </Canvas>
      )}

      {/* Dark edges */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.85) 100%)",
        }}
      />

      {/* Navigation */}
      <div
        className="motion-carousel-controls"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          disabled={activeIndex === 0}
        >
          ← Prev
        </button>

        <span>
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(videos.length).padStart(2, "0")}
        </span>

        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          disabled={activeIndex === videos.length - 1}
        >
          Next →
        </button>
      </div>
    </section>
  );
}
