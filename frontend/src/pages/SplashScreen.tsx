import React, { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';

export default function SplashScreen() {
  const navigate = useNavigate();
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 2000);
    const navTimer = setTimeout(() => navigate({ to: '/login' }), 2500);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(navTimer);
    };
  }, [navigate]);

  return (
    <div
      className={`fixed inset-0 flex flex-col items-center justify-center transition-opacity duration-500 ${fadeOut ? 'opacity-0' : 'opacity-100'}`}
      style={{
        backgroundImage: 'url(/assets/generated/splash-bg.dim_1080x1920.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: '#0a0b1a',
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-navy-deep/60" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6 animate-scale-in">
        {/* Logo */}
        <div className="relative">
          <div className="w-36 h-36 rounded-full border-2 border-gold/40 flex items-center justify-center overflow-hidden shadow-gold-lg animate-pulse-gold">
            <img
              src="/assets/generated/kuber-logo.dim_512x512.png"
              alt="Kuber Panel Logo"
              className="w-full h-full object-cover"
            />
          </div>
          {/* Glow ring */}
          <div className="absolute inset-0 rounded-full border border-gold/20 scale-110" />
        </div>

        {/* App Name */}
        <div className="text-center">
          <h1 className="font-cinzel text-5xl font-black gold-gradient-text tracking-widest">
            KUBER
          </h1>
          <h2 className="font-cinzel text-2xl font-semibold text-gold/80 tracking-[0.4em] mt-1">
            PANEL
          </h2>
          <div className="gold-divider w-48 mx-auto mt-3" />
          <p className="text-muted-foreground text-sm mt-3 tracking-wider font-inter">
            Your Premium Investment Gateway
          </p>
        </div>

        {/* Loading dots */}
        <div className="flex gap-2 mt-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-gold/60"
              style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
