import { useEffect, useRef } from "react";
import { isLand } from "./landDots";

const RAD = Math.PI / 180;
const DOTS: { lat: number; lon: number; land: boolean }[] = [];
for (let lat = -88; lat <= 88; lat += 2.4) {
  const step = 2.4 / Math.max(Math.cos(lat * RAD), 0.08);
  for (let lon = -180; lon < 180; lon += step) DOTS.push({ lat: lat * RAD, lon: lon * RAD, land: isLand(lon, lat) });
}

export function AtmosphereGlobe() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const size = 320, c = size / 2, r = 126, tilt = 20 * RAD;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = size * scale;
    ctx.scale(scale, scale);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    const draw = (time: number) => {
      const centre = 70 * RAD + (still ? 0 : time * 0.00008); // starts over Pakistan
      ctx.clearRect(0, 0, size, size);
      const glow = ctx.createRadialGradient(c, c, r * 0.85, c, c, c);
      glow.addColorStop(0, "rgba(32,191,169,0.45)");
      glow.addColorStop(1, "rgba(32,191,169,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = "#0b192b";
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();

      const project = (lat: number, lon: number) => {
        const x = Math.cos(lat) * Math.sin(lon - centre);
        const y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon - centre);
        return { x: c + r * x, y: c - r * (y * Math.cos(tilt) - z * Math.sin(tilt)),
          z: y * Math.sin(tilt) + z * Math.cos(tilt) };
      };
      for (const d of DOTS) {
        const p = project(d.lat, d.lon);
        if (p.z <= 0) continue;
        ctx.globalAlpha = (d.land ? 0.35 : 0.1) + p.z * (d.land ? 0.65 : 0.15);
        ctx.fillStyle = d.land ? "#2fd0ba" : "#6aa8ea";
        ctx.fillRect(p.x, p.y, d.land ? 1.8 : 1, d.land ? 1.8 : 1);
      }
      const pk = project(30 * RAD, 70 * RAD);
      if (pk.z > 0) {
        ctx.globalAlpha = pk.z;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(pk.x, pk.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#20bfa9";
      for (let i = 0; i < 70; i++) {
        const angle = i * 2.4 + (still ? 0 : time * 0.00004 * (1 + (i % 3)));
        const radius = r + 6 + ((i * 17) % 28);
        ctx.globalAlpha = 0.25 + (i % 5) * 0.12;
        ctx.fillRect(c + radius * Math.cos(angle), c + radius * Math.sin(angle), 1.6, 1.6);
      }
      ctx.globalAlpha = 1;
      if (!still) frame = requestAnimationFrame(draw);
    };
    draw(0);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="aspect-square w-full max-w-[220px] sm:max-w-[300px]" />;
}
