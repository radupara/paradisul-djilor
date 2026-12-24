"use client";

import { useEffect, useRef, useState } from "react";

const TOTAL_FRAMES = 290;

function frameUrl(frameNum: number): string {
  return `/images/frames/frame-${String(frameNum).padStart(3, "0")}.webp`;
}

/**
 * Animație scroll-driven pe canvas cu 290 de cadre webp, portată din
 * ZoomScrollComponent (Angular + GSAP). Aici fără GSAP: canvas sticky într-o
 * secțiune înaltă + progresul de scroll calculat manual.
 */
export function ZoomScroll() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageCache = useRef<Map<number, HTMLImageElement>>(new Map());
  const currentFrame = useRef(1);
  const [frameIndicator, setFrameIndicator] = useState(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const drawFrame = (frameNum: number) => {
      const valid = Math.max(1, Math.min(frameNum, TOTAL_FRAMES));
      const img = imageCache.current.get(valid);

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (!img || !img.complete || img.naturalWidth === 0) return;

      // cover-fit: umple canvasul păstrând proporțiile
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = canvas.width / canvas.height;
      let drawWidth = canvas.width;
      let drawHeight = canvas.height;
      let offsetX = 0;
      let offsetY = 0;
      if (imgAspect > canvasAspect) {
        drawWidth = canvas.height * imgAspect;
        offsetX = (canvas.width - drawWidth) / 2;
      } else {
        drawHeight = canvas.width / imgAspect;
        offsetY = (canvas.height - drawHeight) / 2;
      }
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    };

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = frameUrl(i);
      img.onload = () => {
        imageCache.current.set(i, img);
        if (i === currentFrame.current) drawFrame(i);
      };
    }

    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width;
        canvas.height = rect.height;
        drawFrame(currentFrame.current);
      }
    };

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const scrollable = rect.height - window.innerHeight;
        if (scrollable <= 0) return;
        const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
        const frameNum = Math.ceil(progress * (TOTAL_FRAMES - 1)) + 1;
        if (frameNum !== currentFrame.current) {
          currentFrame.current = frameNum;
          setFrameIndicator(frameNum);
          drawFrame(frameNum);
        }
      });
    };

    resizeCanvas();
    onScroll();
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
      imageCache.current.clear();
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[300vh] bg-black">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <canvas ref={canvasRef} className="h-full w-full" />
        <div className="absolute bottom-6 right-6 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-zinc-400">
          {frameIndicator} / {TOTAL_FRAMES}
        </div>
      </div>
    </section>
  );
}
