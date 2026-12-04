import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function VaultCounter({
  count = 0,
  loading = false,
  label = 'SNEAKERS IN THE CATALOG',
}) {
  const containerRef = useRef(null);
  const numberRef = useRef(null);

  useGSAP(
    () => {
      if (loading || count <= 0) return;

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        if (numberRef.current) {
          numberRef.current.textContent = count.toLocaleString();
        }
        return;
      }

      const counter = { val: 0 };

      gsap.to(counter, {
        val: count,
        duration: 1.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 85%',
          once: true,
        },
        onUpdate: () => {
          if (numberRef.current) {
            numberRef.current.textContent = Math.floor(counter.val).toLocaleString();
          }
        },
      });
    },
    { scope: containerRef, dependencies: [count, loading] }
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full py-20 px-6 border-y border-white/10 bg-surface-low overflow-hidden text-center"
    >
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto space-y-4">
        <div className="flex items-center justify-center">
          <span
            ref={numberRef}
            className="text-6xl sm:text-8xl md:text-9xl font-extrabold tracking-tighter text-accent font-sans"
          >
            {loading ? '—' : count.toLocaleString()}
          </span>
        </div>

        <p className="text-xs sm:text-sm font-mono tracking-[0.25em] text-neutral-400 uppercase font-semibold">
          {loading ? 'LOADING CATALOG COUNT...' : label}
        </p>
      </div>
    </div>
  );
}
