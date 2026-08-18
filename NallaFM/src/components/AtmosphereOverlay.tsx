import React from 'react';

interface AtmosphereOverlayProps {
  theme: 'late-night' | 'bihari' | 'nostalgia90s' | 'nostalgia0610';
}

export const AtmosphereOverlay: React.FC<AtmosphereOverlayProps> = () => {
  return (
    <>
      {/* Deep Atmospheric Radial Ambient Gradient */}
      <div className="atmospheric-radial-glow pointer-events-none fixed inset-0 z-0 opacity-60" />

      {/* Procedural SVG Fractal Film Noise Texture */}
      <div
        className="pointer-events-none fixed inset-0 z-10 opacity-[0.035] mix-blend-screen"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Cinematic CRT Scanlines */}
      <div className="scanlines-overlay pointer-events-none fixed inset-0 z-10 opacity-70" />

      {/* Deep Cinematic Vignette */}
      <div className="pointer-events-none fixed inset-0 z-10 bg-radial from-transparent via-black/30 to-[#0a0502]/90" />
    </>
  );
};
