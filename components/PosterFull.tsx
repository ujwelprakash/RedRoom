"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

const posters = [
  "/portfolio/images/POSTER/MUBARAK.jpeg",
  "/portfolio/images/POSTER/POSTER2.jpeg",
  "/portfolio/images/POSTER/POSTER3.jpeg",
  "/portfolio/images/POSTER/POSTER4.jpeg",
  "/portfolio/images/POSTER/POSTER5.jpeg",
  "/portfolio/images/POSTER/POSTER6.jpeg",
  "/portfolio/images/POSTER/POSTER7.jpeg",
  "/portfolio/images/POSTER/POSTER8.jpeg",
  "/portfolio/images/POSTER/POSTER9.jpeg",
  "/portfolio/images/POSTER/POSTER10.jpeg",
  "/portfolio/images/POSTER/POSTER11.jpeg",
  "/portfolio/images/POSTER/POSTER12.jpeg",
];

const mod = (n: number, m: number) => ((n % m) + m) % m;

type Point = { x: number; y: number };
type GridCell = {
  element: HTMLDivElement;
  poster: number;
  row: number;
  col: number;
};
type PointerState = {
  id: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  startTime: number;
  lastTime: number;
  velocityX: number;
  velocityY: number;
  moved: number;
  poster: number | null;
};
type Homography = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

function solveLinearSystem(
  matrix: number[][],
  values: number[],
): number[] | null {
  const n = values.length;
  const a = matrix.map((row, i) => [...row, values[i]]);

  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(a[j][i]) > Math.abs(a[maxRow][i])) maxRow = j;
    }
    if (Math.abs(a[maxRow][i]) < 1e-10) return null;

    [a[i], a[maxRow]] = [a[maxRow], a[i]];
    const pivot = a[i][i];
    for (let j = i; j <= n; j++) a[i][j] /= pivot;

    for (let k = 0; k < n; k++) {
      if (k === i) continue;
      const factor = a[k][i];
      for (let j = i; j <= n; j++) a[k][j] -= factor * a[i][j];
    }
  }
  return a.map((row) => row[n]);
}

function getHomography(
  width: number,
  height: number,
  points: [Point, Point, Point, Point],
): Homography | null {
  const source: Point[] = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];
  const equations: number[][] = [];
  const values: number[] = [];

  for (let i = 0; i < 4; i++) {
    const { x, y } = source[i];
    const { x: X, y: Y } = points[i];
    equations.push([x, y, 1, 0, 0, 0, -x * X, -y * X]);
    values.push(X);
    equations.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]);
    values.push(Y);
  }

  const result = solveLinearSystem(equations, values);
  return result ? (result as Homography) : null;
}

function homographyToMatrix3d(h: Homography): string {
  const [a, b, c, d, e, f, g, k] = h;
  return `matrix3d(${[a, d, 0, g, b, e, 0, k, 0, 0, 1, 0, c, f, 0, 1].join(",")})`;
}

export default function PosterFull() {
  const holderRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<number | null>(null);

  const step = useCallback((direction: number) => {
    setActive((current) =>
      current === null ? current : mod(current + direction, posters.length),
    );
  }, []);

  const close = useCallback(() => viewerRef.current?.close(), []);

  const openPoster = useCallback((index: number) => {
    setActive(index);
    const dialog = viewerRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    const holder = holderRef.current;
    if (!holder) return;

    let W = holder.clientWidth;
    let H = holder.clientHeight;
    let cols = 5;
    const GAP = 12; // space between posters (none at the screen edges)
    let cardW = 0;
    let cardH = 0;
    let stepX = 0;
    let stepY = 0;

    // The wall only moves up and down, so every column stays fully visible.
    const pan: Point = { x: 0, y: 0 };
    const targetPan: Point = { x: 0, y: 0 };
    const smoothMouse: Point = { x: W / 2, y: H / 2 };
    const targetMouse: Point = { x: W / 2, y: H / 2 };

    let bulgeStrength = 0;
    let targetBulge = 0;
    let lastFrame = 0;
    let animationFrame = 0;
    let pointer: PointerState | null = null;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const lowHardware =
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4;
    const hoverBulgeEnabled = !prefersReducedMotion.matches && !lowHardware;

    const cells = new Map<string, GridCell>();

    function updateDimensions() {
      W = holder!.clientWidth;
      H = holder!.clientHeight;

      // Posters per row. Change the 6 for more or fewer on large screens.
      cols = W < 640 ? 3 : W < 1024 ? 4 : 6;
      // The columns fill the full width: the outer posters touch the screen edges.
      cardW = (W - (cols - 1) * GAP) / cols;
      cardH = 1.25 * cardW;
      stepX = cardW + GAP;
      stepY = cardH + GAP;

      smoothMouse.x = targetMouse.x = W / 2;
      smoothMouse.y = targetMouse.y = H / 2;
    }

    function getPosterIndex(col: number, row: number) {
      return mod(col + (cols + 3) * row, posters.length);
    }

    function createCell(col: number, row: number, posterIndex: number) {
      const card = document.createElement("div");
      card.style.position = "absolute";
      card.style.left = "0";
      card.style.top = "0";
      card.style.transformOrigin = "top left";
      card.style.willChange = "transform";
      card.style.visibility = "hidden";
      card.style.pointerEvents = "auto";

      const wrapper = document.createElement("div");
      wrapper.dataset.poster = String(posterIndex);
      wrapper.style.width = "100%";
      wrapper.style.height = "100%";
      wrapper.style.overflow = "hidden";
      wrapper.style.background = "#161616";
      wrapper.style.borderRadius = "clamp(14px, 1.6vw, 28px)";

      const img = document.createElement("img");
      img.src = encodeURI(posters[posterIndex]);
      img.alt = `Poster ${posterIndex + 1}`;
      img.draggable = false;
      img.style.width = "100%";
      img.style.height = "100%";
      img.style.display = "block";
      img.style.objectFit = "cover";
      img.style.pointerEvents = "none";
      img.style.userSelect = "none";

      wrapper.appendChild(img);
      card.appendChild(wrapper);
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", `Open poster ${posterIndex + 1}`);
      card.dataset.poster = String(posterIndex);
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openPoster(posterIndex);
        }
      });

      holder!.appendChild(card);
      cells.set(`${col}:${row}`, {
        element: card,
        poster: posterIndex,
        col,
        row,
      });
    }

    function syncVisibleCells() {
      if (!stepY || !W || !H) return;

      const r0 = Math.floor(pan.y / stepY) - 2;
      const r1 = Math.ceil((pan.y + H) / stepY) + 2;
      const needed = new Set<string>();

      for (let row = r0; row <= r1; row++) {
        for (let col = 0; col < cols; col++) {
          const key = `${col}:${row}`;
          needed.add(key);
          if (!cells.has(key)) createCell(col, row, getPosterIndex(col, row));
        }
      }

      for (const [key, cell] of cells) {
        if (!needed.has(key)) {
          cell.element.remove();
          cells.delete(key);
        }
      }
    }

    function warpPoint(x: number, y: number): Point {
      const hw = W / 2;
      const hh = H / 2;
      let ox = x - hw;
      let oy = y - hh;

      // Edge curve. Sideways it fades to nothing at the screen edges,
      // so the outer posters touch the edges but are never cut off.
      // Capped at the screen edge, so rows beyond it cannot fold over.
      const nx = Math.min(1, (ox / hw) ** 2);
      const ny = Math.min(1, (oy / hh) ** 2);
      const edgeX = 1 + 0.2 * (1 - nx) * ny;
      const edgeY = 1 + 0.2 * (nx + ny);
      ox *= edgeX;
      oy *= edgeY;

      // Water bulge around the cursor.
      if (bulgeStrength > 0.001 && hoverBulgeEnabled) {
        const dx = ox - (smoothMouse.x - hw);
        const dy = oy - (smoothMouse.y - hh);
        const radius = 1.5 * stepX;
        const push =
          0.24 *
          bulgeStrength *
          Math.exp(-(dx * dx + dy * dy) / (radius * radius));
        ox += dx * push;
        oy += dy * push;
      }

      return { x: ox + hw, y: oy + hh };
    }

    function updateCardTransforms() {
      const cardWidth = cardW;
      const cardHeight = cardH;

      for (const cell of cells.values()) {
        const left = cell.col * stepX;
        const top = cell.row * stepY - pan.y;

        cell.element.style.width = `${cardWidth}px`;
        cell.element.style.height = `${cardHeight}px`;

        const isVisible =
          top + cardHeight >= -stepY * 2 && top <= H + stepY * 2;
        if (!isVisible) {
          cell.element.style.visibility = "hidden";
          continue;
        }

        const homography = getHomography(cardWidth, cardHeight, [
          warpPoint(left, top),
          warpPoint(left + cardWidth, top),
          warpPoint(left + cardWidth, top + cardHeight),
          warpPoint(left, top + cardHeight),
        ]);

        if (!homography) {
          cell.element.style.visibility = "hidden";
          continue;
        }

        cell.element.style.transform = homographyToMatrix3d(homography);
        cell.element.style.visibility = "visible";
      }
    }

    // Sideways movement is ignored on purpose.
    function panBy(_x: number, y: number) {
      targetPan.y += y;
    }

    function handlePointerDown(event: PointerEvent) {
      if (viewerRef.current?.open || event.button !== 0) return;

      const target = event.target as HTMLElement;
      const posterElement = target.closest<HTMLElement>("[data-poster]");

      pointer = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        startTime: performance.now(),
        lastTime: performance.now(),
        velocityX: 0,
        velocityY: 0,
        moved: 0,
        poster: posterElement ? Number(posterElement.dataset.poster) : null,
      };

      holder!.setPointerCapture(event.pointerId);
      holder!.dataset.dragging = "true";
      holder!.style.cursor = "grabbing";
      event.preventDefault();
    }

    function handlePointerMove(event: PointerEvent) {
      if (pointer && event.pointerId === pointer.id) {
        const now = performance.now();
        const dx = event.clientX - pointer.lastX;
        const dy = event.clientY - pointer.lastY;
        const dt = Math.max(1, now - pointer.lastTime);

        pointer.moved = Math.hypot(
          event.clientX - pointer.startX,
          event.clientY - pointer.startY,
        );
        pointer.velocityX = dx / dt;
        pointer.velocityY = dy / dt;
        pointer.lastX = event.clientX;
        pointer.lastY = event.clientY;
        pointer.lastTime = now;

        panBy(-dx, -dy);
        return;
      }

      if (!hoverBulgeEnabled || viewerRef.current?.open) {
        targetBulge = 0;
        return;
      }

      const rect = holder!.getBoundingClientRect();
      targetMouse.x = event.clientX - rect.left;
      targetMouse.y = event.clientY - rect.top;
      targetBulge = 1;
    }

    function handlePointerUp(event: PointerEvent) {
      if (!pointer || event.pointerId !== pointer.id) return;

      const current = pointer;
      const elapsed = performance.now() - current.startTime;
      const moved = Math.hypot(
        event.clientX - current.startX,
        event.clientY - current.startY,
      );

      pointer = null;
      holder!.dataset.dragging = "false";
      holder!.style.cursor = "grab";
      if (holder!.hasPointerCapture(event.pointerId))
        holder!.releasePointerCapture(event.pointerId);

      if (moved < 8) {
        if (current.poster !== null) openPoster(current.poster);
      } else if (elapsed < 80) {
        panBy(0, -260 * current.velocityY);
      }
    }

    function handlePointerCancel(event: PointerEvent) {
      if (!pointer || pointer.id !== event.pointerId) return;
      pointer = null;
      holder!.dataset.dragging = "false";
      holder!.style.cursor = "grab";
    }

    function handlePointerLeave() {
      if (!pointer) targetBulge = 0;
    }

    function handleWheel(event: WheelEvent) {
      event.preventDefault();
      const multiplier = event.deltaMode === 1 ? 32 : 1;
      panBy(
        0,
        (Math.abs(event.deltaY) >= Math.abs(event.deltaX)
          ? event.deltaY
          : event.deltaX) * multiplier,
      );
    }

    function animate(time: number) {
      const dt = lastFrame ? Math.min(50, time - lastFrame) : 16.67;
      lastFrame = time;
      const frameScale = dt / 16.67;

      const panEase = 1 - Math.pow(0.84, frameScale);
      const mouseEase = 1 - Math.pow(0.88, frameScale);
      const bulgeEase = 1 - Math.pow(0.9, frameScale);

      const previousY = pan.y;
      pan.y += (targetPan.y - pan.y) * panEase;
      const panDelta = Math.abs(pan.y - previousY);

      smoothMouse.x += (targetMouse.x - smoothMouse.x) * mouseEase;
      smoothMouse.y += (targetMouse.y - smoothMouse.y) * mouseEase;

      const dampedBulge = hoverBulgeEnabled
        ? targetBulge / (1 + panDelta / 40)
        : 0;
      bulgeStrength += (dampedBulge - bulgeStrength) * bulgeEase;

      syncVisibleCells();
      updateCardTransforms();
      animationFrame = requestAnimationFrame(animate);
    }

    updateDimensions();

    const resizeObserver = new ResizeObserver(() => {
      // New column count: rebuild the grid.
      cells.forEach((cell) => cell.element.remove());
      cells.clear();
      updateDimensions();
      syncVisibleCells();
    });
    resizeObserver.observe(holder);

    holder.addEventListener("pointerdown", handlePointerDown);
    holder.addEventListener("pointermove", handlePointerMove);
    holder.addEventListener("pointerup", handlePointerUp);
    holder.addEventListener("pointercancel", handlePointerCancel);
    holder.addEventListener("pointerleave", handlePointerLeave);
    holder.addEventListener("wheel", handleWheel, { passive: false });

    holder.dataset.dragging = "false";
    holder.style.cursor = "grab";

    syncVisibleCells();
    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      holder.removeEventListener("pointerdown", handlePointerDown);
      holder.removeEventListener("pointermove", handlePointerMove);
      holder.removeEventListener("pointerup", handlePointerUp);
      holder.removeEventListener("pointercancel", handlePointerCancel);
      holder.removeEventListener("pointerleave", handlePointerLeave);
      holder.removeEventListener("wheel", handleWheel);
      cells.forEach((cell) => cell.element.remove());
      cells.clear();
      delete holder.dataset.dragging;
      holder.style.cursor = "";
    };
  }, [openPoster]);

  return (
    <main className="wall-page">
      <div
        ref={holderRef}
        className="wall-canvas"
        aria-label="Interactive poster wall. Scroll or drag up and down, and click a poster to view it."
      />

      {/* For keyboard and screen reader users */}
      <div className="wall-list">
        {posters.map((src, index) => (
          <button key={src} type="button" onClick={() => openPoster(index)}>
            Open poster {index + 1}
          </button>
        ))}
      </div>

      <dialog
        ref={viewerRef}
        className="bts-viewer"
        aria-label="Poster viewer"
        onClose={() => setActive(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
          }
          if (event.key === "Escape") close();
        }}
      >
        {active !== null && (
          <>
            <button
              type="button"
              className="bts-viewer-close"
              onClick={close}
              aria-label="Close poster viewer"
            >
              ×
            </button>
            <Image
              key={active}
              className="bts-viewer-poster"
              src={posters[active]}
              alt={`Poster ${active + 1}`}
              width={1200}
              height={1500}
              sizes="(max-width: 600px) 90vw, 600px"
            />
            <div className="bts-viewer-controls">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous poster"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next poster"
              >
                →
              </button>
            </div>
          </>
        )}
      </dialog>
    </main>
  );
}
