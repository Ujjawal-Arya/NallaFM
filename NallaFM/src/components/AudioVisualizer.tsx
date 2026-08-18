/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  isPlaying: boolean;
  accentColor?: string;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  isPlaying,
  accentColor = '#818cf8',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const barCount = 36;
    const bars: number[] = new Array(barCount).fill(4);
    const targetHeights: number[] = new Array(barCount).fill(4);
    let time = 0;

    const render = () => {
      time += isPlaying ? 0.05 : 0.01;
      const width = (canvas.width = canvas.offsetWidth || 560);
      const height = (canvas.height = canvas.offsetHeight || 60);

      ctx.clearRect(0, 0, width, height);

      const barWidth = 3;
      const spacing = 7;
      const totalWidth = barCount * (barWidth + spacing);
      const startX = (width - totalWidth) / 2;

      for (let i = 0; i < barCount; i++) {
        if (isPlaying) {
          const wave1 = Math.sin(time * 2 + i * 0.35);
          const wave2 = Math.cos(time * 3.5 - i * 0.2);
          const wave3 = Math.sin(time * 5 + i * 0.5);
          const normalizedDist = Math.abs(i - barCount / 2) / (barCount / 2);
          const envelope = Math.max(0.2, 1 - Math.pow(normalizedDist, 1.5));

          const rawHeight = (wave1 * 0.4 + wave2 * 0.3 + wave3 * 0.3 + 1.1) * 14 * envelope;
          targetHeights[i] = Math.max(3, rawHeight);
        } else {
          targetHeights[i] = 3;
        }

        bars[i] += (targetHeights[i] - bars[i]) * 0.15;

        const x = startX + i * (barWidth + spacing);
        const bHeight = bars[i];
        const y = height / 2 - bHeight / 2;

        const grad = ctx.createLinearGradient(0, y, 0, y + bHeight);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
        grad.addColorStop(0.5, accentColor);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0.25)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        const r = barWidth / 2;
        ctx.roundRect(x, y, barWidth, bHeight, [r]);
        ctx.fill();

        if (isPlaying && bHeight > 14) {
          ctx.beginPath();
          ctx.arc(x + barWidth / 2, y, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.fill();
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isPlaying, accentColor]);

  return (
    <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 w-full max-w-[560px] h-12 flex items-center justify-center opacity-60 z-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.25))' }}
      />
    </div>
  );
};
