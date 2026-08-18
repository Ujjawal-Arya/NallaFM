import React, { useEffect, useRef } from 'react';

interface AtmosphereCanvasProps {
  theme: 'late-night' | 'bihari' | 'nostalgia90s' | 'nostalgia0610';
  isPlaying: boolean;
  isRainActive: boolean;
  mousePos?: { x: number; y: number }; // normalized -1 to 1
}

export const AtmosphereCanvas: React.FC<AtmosphereCanvasProps> = ({
  theme,
  isPlaying,
  isRainActive,
  mousePos = { x: 0, y: 0 },
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef(mousePos);

  useEffect(() => {
    mouseRef.current = mousePos;
  }, [mousePos]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Particle pool for floating dust and atmospheric motes
    interface Particle {
      x: number;
      y: number;
      z: number; // depth 0.5 to 2.5
      radius: number;
      speedX: number;
      speedY: number;
      alpha: number;
      alphaSpeed: number;
      color: string;
    }

    interface FairyLight {
      x: number;
      y: number;
      radius: number;
      hue: number;
      flickerSpeed: number;
      phase: number;
    }

    interface Raindrop {
      x: number;
      y: number;
      length: number;
      speed: number;
      opacity: number;
    }

    const particles: Particle[] = [];
    const particleCount = theme === 'bihari' ? 50 : 40;

    const getThemeColor = () => {
      switch (theme) {
        case 'late-night':
          return Math.random() > 0.4 ? 'rgba(165, 180, 252, ' : 'rgba(253, 230, 138, ';
        case 'bihari':
          return Math.random() > 0.5 ? 'rgba(251, 191, 36, ' : 'rgba(249, 115, 22, ';
        case 'nostalgia90s':
          return Math.random() > 0.5 ? 'rgba(234, 179, 8, ' : 'rgba(217, 119, 6, ';
        case 'nostalgia0610':
          return Math.random() > 0.5 ? 'rgba(251, 146, 60, ' : 'rgba(253, 224, 71, ';
        default:
          return 'rgba(255, 255, 255, ';
      }
    };

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random() * 2 + 0.5,
        radius: Math.random() * 2.2 + 0.8,
        speedX: (Math.random() - 0.5) * 0.25,
        speedY: (Math.random() - 0.5) * 0.25 - 0.1,
        alpha: Math.random() * 0.6 + 0.2,
        alphaSpeed: (Math.random() * 0.012 + 0.004) * (Math.random() > 0.5 ? 1 : -1),
        color: getThemeColor(),
      });
    }

    // Fairy light strand coordinates draped across top of room
    const fairyLights: FairyLight[] = [];
    const fairyCount = 14;
    for (let i = 0; i < fairyCount; i++) {
      const t = i / (fairyCount - 1);
      // Gentle drooping curve
      const droop = Math.sin(t * Math.PI) * 45;
      fairyLights.push({
        x: t * (width * 0.9) + width * 0.05,
        y: 35 + droop + (Math.random() * 6 - 3),
        radius: Math.random() * 1.5 + 2.5,
        hue: 42 + Math.random() * 10, // Warm amber/gold
        flickerSpeed: 0.02 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const raindrops: Raindrop[] = [];
    const raindropCount = 55;
    for (let i = 0; i < raindropCount; i++) {
      raindrops.push({
        x: Math.random() * width,
        y: Math.random() * height,
        length: Math.random() * 20 + 12,
        speed: Math.random() * 14 + 18,
        opacity: Math.random() * 0.28 + 0.1,
      });
    }

    let pulseStep = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      pulseStep += isPlaying ? 0.035 : 0.01;
      const beatIntensity = isPlaying ? Math.sin(pulseStep) * 0.04 : 0;
      const currentMouseX = mouseRef.current.x;
      const currentMouseY = mouseRef.current.y;

      // Draw subtle atmospheric spotlight/vignette glow with gentle mouse parallax
      const gradX = width * 0.5 + currentMouseX * 40;
      const gradY = height * 0.45 + currentMouseY * 30;
      const gradRadius = Math.max(width, height) * 0.75;
      const radial = ctx.createRadialGradient(gradX, gradY, 15, gradX, gradY, gradRadius);

      if (theme === 'late-night') {
        radial.addColorStop(0, `rgba(99, 102, 241, ${0.1 + beatIntensity})`);
        radial.addColorStop(0.35, 'rgba(30, 27, 75, 0.15)');
        radial.addColorStop(0.7, 'rgba(15, 23, 42, 0.35)');
        radial.addColorStop(1, 'rgba(10, 5, 2, 0.75)');
      } else if (theme === 'bihari') {
        radial.addColorStop(0, `rgba(245, 158, 11, ${0.16 + beatIntensity * 1.5})`);
        radial.addColorStop(0.4, 'rgba(120, 53, 15, 0.2)');
        radial.addColorStop(0.75, 'rgba(28, 25, 23, 0.4)');
        radial.addColorStop(1, 'rgba(10, 5, 2, 0.75)');
      } else if (theme === 'nostalgia90s') {
        radial.addColorStop(0, `rgba(234, 179, 8, ${0.14 + beatIntensity})`);
        radial.addColorStop(0.4, 'rgba(113, 63, 18, 0.22)');
        radial.addColorStop(0.75, 'rgba(67, 20, 7, 0.42)');
        radial.addColorStop(1, 'rgba(10, 5, 2, 0.78)');
      } else if (theme === 'nostalgia0610') {
        radial.addColorStop(0, `rgba(249, 115, 22, ${0.14 + beatIntensity})`);
        radial.addColorStop(0.4, 'rgba(124, 45, 18, 0.2)');
        radial.addColorStop(0.75, 'rgba(30, 41, 59, 0.45)');
        radial.addColorStop(1, 'rgba(10, 5, 2, 0.78)');
      } else {
        radial.addColorStop(0, `rgba(234, 179, 8, ${0.14 + beatIntensity})`);
        radial.addColorStop(0.4, 'rgba(113, 63, 18, 0.22)');
        radial.addColorStop(0.75, 'rgba(67, 20, 7, 0.42)');
        radial.addColorStop(1, 'rgba(10, 5, 2, 0.78)');
      }

      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      // Render Fairy Light Strand across the top
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      for (let i = 0; i < fairyLights.length; i++) {
        const fl = fairyLights[i];
        const parallaxX = fl.x + currentMouseX * 10;
        const parallaxY = fl.y + currentMouseY * 8;
        if (i === 0) ctx.moveTo(parallaxX, parallaxY);
        else ctx.lineTo(parallaxX, parallaxY);
      }
      ctx.stroke();

      // Render each fairy light bulb with warm organic breathing glow
      fairyLights.forEach((fl) => {
        fl.phase += fl.flickerSpeed;
        const flicker = (Math.sin(fl.phase) + 1) * 0.5; // 0 to 1
        const alpha = 0.4 + flicker * 0.55;
        const parallaxX = fl.x + currentMouseX * 10;
        const parallaxY = fl.y + currentMouseY * 8;

        // Outer soft glow halo
        const haloGrad = ctx.createRadialGradient(
          parallaxX,
          parallaxY,
          0,
          parallaxX,
          parallaxY,
          fl.radius * 7,
        );
        haloGrad.addColorStop(0, `hsla(${fl.hue}, 95%, 70%, ${alpha * 0.4})`);
        haloGrad.addColorStop(1, `hsla(${fl.hue}, 95%, 60%, 0)`);
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(parallaxX, parallaxY, fl.radius * 7, 0, Math.PI * 2);
        ctx.fill();

        // Core bright filament
        ctx.beginPath();
        ctx.arc(parallaxX, parallaxY, fl.radius, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${fl.hue}, 100%, 92%, ${alpha})`;
        ctx.fill();
      });

      // Render floating dust & bokeh motes with depth-based parallax
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.alpha += p.alphaSpeed;

        if (p.alpha > 0.8 || p.alpha < 0.15) {
          p.alphaSpeed = -p.alphaSpeed;
        }

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        const pX = p.x + currentMouseX * (20 * p.z);
        const pY = p.y + currentMouseY * (15 * p.z);

        ctx.beginPath();
        ctx.arc(pX, pY, p.radius * (p.z * 0.8), 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${Math.max(0, Math.min(1, p.alpha))})`;
        ctx.fill();

        // Extra soft halo for larger bokeh motes
        if (p.radius > 1.8) {
          ctx.beginPath();
          ctx.arc(pX, pY, p.radius * 2.8, 0, Math.PI * 2);
          ctx.fillStyle = `${p.color}${p.alpha * 0.2})`;
          ctx.fill();
        }
      });

      // Render rain streaks if rain is turned on
      if (isRainActive) {
        ctx.strokeStyle = 'rgba(210, 235, 255, 0.22)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();

        raindrops.forEach((r) => {
          r.y += r.speed;
          r.x += 1.5;

          if (r.y > height) {
            r.y = -20;
            r.x = Math.random() * width;
          }

          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x + 2, r.y + r.length);
        });
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme, isPlaying, isRainActive]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10 h-full w-full opacity-90 transition-opacity duration-1000"
    />
  );
};
