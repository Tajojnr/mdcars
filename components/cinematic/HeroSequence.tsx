"use client";

import { useEffect, useRef, useState } from "react";
import SpeedometerLoader from "./SpeedometerLoader";

const FRAME_COUNT = 150;
const INITIAL_FRAMES = 20;
const BATCH_SIZE = 10;

const frameSrc = (variant: string, i: number) =>
  `/media/cinematic/${variant}/frame_${String(i + 1).padStart(4, "0")}.webp`;

export default function HeroSequence() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const images = useRef<(HTMLImageElement | null)[]>(Array(FRAME_COUNT).fill(null));
  const frameIndex = useRef(0);
  const [loadProgress, setLoadProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const variant = window.innerWidth < 768 ? "mobile" : "desktop";
    let cancelled = false;
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (Math.round(canvas.clientWidth * dpr) === canvas.width && Math.round(canvas.clientHeight * dpr) === canvas.height) return;
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      draw(frameIndex.current);
    };

    const draw = (index: number) => {
      let img = images.current[index];
      if (!img) {
        for (let d = 1; d < FRAME_COUNT; d++) {
          img = images.current[index - d] || images.current[index + d] || null;
          if (img) break;
        }
      }
      if (!img) return;
      const cw = canvas.width, ch = canvas.height;
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    const loadFrame = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => { images.current[i] = img; resolve(); };
        img.onerror = () => resolve();
        img.src = frameSrc(variant, i);
      });

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const section = sectionRef.current;
        if (!section) return;
        const rect = section.getBoundingClientRect();
        const total = section.offsetHeight - window.innerHeight;
        const p = Math.max(0, Math.min(1, -rect.top / total));
        const idx = Math.min(FRAME_COUNT - 1, Math.floor(p * FRAME_COUNT));
        if (idx !== frameIndex.current) {
          frameIndex.current = idx;
          draw(idx);
        }
        if (overlayRef.current) {
          overlayRef.current.style.opacity = String(Math.max(0, 1 - p * 4));
        }
      });
    };

    (async () => {
      let loaded = 0;
      await Promise.all(
        Array.from({ length: INITIAL_FRAMES }, (_, i) =>
          loadFrame(i).then(() => {
            loaded++;
            if (!cancelled) setLoadProgress(loaded / INITIAL_FRAMES);
          })
        )
      );
      if (cancelled) return;
      resize();
      setTimeout(() => !cancelled && setReady(true), 400);

      for (let start = INITIAL_FRAMES; start < FRAME_COUNT; start += BATCH_SIZE) {
        if (cancelled) return;
        await Promise.all(
          Array.from({ length: Math.min(BATCH_SIZE, FRAME_COUNT - start) }, (_, k) => loadFrame(start + k))
        );
      }
    })();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      images.current = Array(FRAME_COUNT).fill(null);
    };
  }, []);

  return (
    <>
      <SpeedometerLoader progress={loadProgress} done={ready} />
      <section ref={sectionRef} className="relative h-[450vh]">
        <div className="sticky top-0 h-svh w-full overflow-hidden bg-obsidian">
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/60" />
          <div
            ref={overlayRef}
            className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
          >
            <h1 className="font-display text-7xl leading-none tracking-wide sm:text-9xl">
              MD <span className="text-red">CARS</span>
            </h1>
            <p className="mt-4 text-xs tracking-[0.35em] text-silver sm:text-sm">ENGINEERED TO MOVE YOU</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a href="/inventory" className="bg-red px-8 py-3 text-sm font-semibold tracking-widest text-white hover:bg-red/85">
                EXPLORE INVENTORY
              </a>
              <a href="/auctions" className="border border-silver/60 px-8 py-3 text-sm font-semibold tracking-widest text-porcelain hover:border-porcelain">
                EXPLORE AUCTIONS
              </a>
            </div>
            <p className="absolute bottom-8 text-[10px] tracking-[0.4em] text-silver/70">SCROLL</p>
          </div>
        </div>
      </section>
    </>
  );
}

