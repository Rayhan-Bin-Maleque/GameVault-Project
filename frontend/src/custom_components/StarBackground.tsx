"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number; // 0 is the left edge, 1 is the right edge
  y: number;
  size: number;
  phase: number; // makes every star twinkle at its own time
};

const LINE_DISTANCE = 170;

// Stars behind every page. They follow the mouse a little, and connect to it when it is near.
export default function StarBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      return;
    }

    let stars: Star[] = [];
    let frame = 0;
    let width = 0;
    let height = 0;
    // Where the mouse is, and how far the stars have moved because of it
    let mouse: { x: number; y: number } | null = null;
    let shiftX = 0;
    let shiftY = 0;

    function draw(time: number) {
      if (!canvas || !ctx) {
        return;
      }
      ctx.clearRect(0, 0, width, height);
      // The canvas has the class text-accent, so the stars change with day and night mode
      const color = getComputedStyle(canvas).color;
      ctx.fillStyle = color;
      ctx.strokeStyle = color;

      // Move a small part of the way each time, so the stars follow smoothly
      const goalX = mouse ? (mouse.x / width - 0.5) * -40 : 0;
      const goalY = mouse ? (mouse.y / height - 0.5) * -40 : 0;
      shiftX += (goalX - shiftX) * 0.05;
      shiftY += (goalY - shiftY) * 0.05;

      for (const star of stars) {
        // Big stars look closer, so they move more. The slow drift goes around the screen.
        const drift = (star.y + time * 0.000004 * star.size) % 1;
        const x = star.x * width + shiftX * star.size;
        const y = drift * height + shiftY * star.size;
        const distance = mouse
          ? Math.hypot(mouse.x - x, mouse.y - y)
          : LINE_DISTANCE;
        const near = Math.max(0, 1 - distance / LINE_DISTANCE);

        ctx.globalAlpha =
          0.3 + 0.2 * Math.sin(time * 0.001 + star.phase) + near * 0.5;
        ctx.beginPath();
        ctx.arc(x, y, star.size + near, 0, Math.PI * 2);
        ctx.fill();

        if (mouse && near > 0) {
          ctx.globalAlpha = near * 0.45;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }

    function animate(time: number) {
      draw(time);
      frame = requestAnimationFrame(animate);
    }

    function handleResize() {
      if (!canvas || !ctx) {
        return;
      }
      // The full window with the scrollbar, the same as w-screen. With another size the
      // picture would be squeezed, and the lines would miss the mouse.
      width = window.innerWidth;
      height = window.innerHeight;
      // Sharp on screens with extra pixels
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

      const count = Math.min(220, Math.round((width * height) / 9000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: 0.6 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
      }));
      draw(0);
    }

    function handleMove(e: PointerEvent) {
      if (e.pointerType === "mouse") {
        mouse = { x: e.clientX, y: e.clientY };
      }
    }

    function handleLeave() {
      mouse = null;
    }

    handleResize();
    window.addEventListener("resize", handleResize);

    // Some people turn off animations in their computer settings. They get still stars.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.addEventListener("pointermove", handleMove);
      document.documentElement.addEventListener("pointerleave", handleLeave);
      frame = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 -z-10 h-screen w-screen text-accent"
    />
  );
}
