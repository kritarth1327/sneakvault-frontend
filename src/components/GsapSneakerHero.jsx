import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ShieldCheck,
  ArrowUpRight,
  Move,
  ChevronLeft,
  ChevronRight,
  Shuffle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function GsapSneakerHero({
  sneaker,
  currentIndex = 0,
  total = 0,
  onPrevious,
  onNext,
  onShuffle,
}) {
  const navigate = useNavigate();
  const heroWrapperRef = useRef(null);
  const stageCardRef = useRef(null);
  const sneakerImgRef = useRef(null);
  const stagePedestalRef = useRef(null);
  const glowLightRef = useRef(null);
  const badge1Ref = useRef(null);
  const badge2Ref = useRef(null);
  const swipeStartXRef = useRef(null);
  const suppressClickRef = useRef(false);

  const imageUrl = sneaker?.image_url;
  const name = sneaker?.name || 'Featured Sneaker';
  const brand = sneaker?.brand || 'ARCHIVE';
  const price = sneaker?.price;

  useGSAP(
    () => {
      const wrapper = heroWrapperRef.current;
      if (!wrapper || !stageCardRef.current || !sneakerImgRef.current) return;

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) return;

      const setStageX = gsap.quickTo(stageCardRef.current, 'x', { duration: 0.6, ease: 'power3.out' });
      const setStageY = gsap.quickTo(stageCardRef.current, 'y', { duration: 0.6, ease: 'power3.out' });
      const setStageRotX = gsap.quickTo(stageCardRef.current, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      const setStageRotY = gsap.quickTo(stageCardRef.current, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      const setPedestalRotX = gsap.quickTo(stagePedestalRef.current, 'rotationX', { duration: 0.8, ease: 'power2.out' });
      const setPedestalRotY = gsap.quickTo(stagePedestalRef.current, 'rotationY', { duration: 0.8, ease: 'power2.out' });

      const setBadge1X = gsap.quickTo(badge1Ref.current, 'x', { duration: 0.9, ease: 'power2.out' });
      const setBadge1Y = gsap.quickTo(badge1Ref.current, 'y', { duration: 0.9, ease: 'power2.out' });
      const setBadge2X = gsap.quickTo(badge2Ref.current, 'x', { duration: 0.7, ease: 'power2.out' });
      const setBadge2Y = gsap.quickTo(badge2Ref.current, 'y', { duration: 0.7, ease: 'power2.out' });

      const handleMouseMove = (e) => {
        const rect = wrapper.getBoundingClientRect();
        const normX = (e.clientX - rect.left) / rect.width - 0.5;
        const normY = (e.clientY - rect.top) / rect.height - 0.5;

        setStageX(normX * 24);
        setStageY(normY * 18);
        setStageRotX(-normY * 16);
        setStageRotY(normX * 20);

        setPedestalRotX(65 - normY * 12);
        setPedestalRotY(normX * 15);

        setBadge1X(normX * -20);
        setBadge1Y(normY * -16);
        setBadge2X(normX * 25);
        setBadge2Y(normY * 20);

        if (glowLightRef.current) {
          gsap.to(glowLightRef.current, {
            x: normX * 120,
            y: normY * 80,
            duration: 0.5,
            ease: 'power1.out',
          });
        }
      };

      const handleMouseLeave = () => {
        setStageX(0);
        setStageY(0);
        setStageRotX(0);
        setStageRotY(0);
        setPedestalRotX(65);
        setPedestalRotY(0);
        setBadge1X(0);
        setBadge1Y(0);
        setBadge2X(0);
        setBadge2Y(0);

        if (glowLightRef.current) {
          gsap.to(glowLightRef.current, { x: 0, y: 0, duration: 0.8, ease: 'power2.out' });
        }
      };

      wrapper.addEventListener('pointermove', handleMouseMove);
      wrapper.addEventListener('pointerleave', handleMouseLeave);

      const floatTween = sneakerImgRef.current
        ? gsap.to(sneakerImgRef.current, {
            yPercent: -4,
            rotationZ: -1.5,
            duration: 3.2,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          })
        : null;

      if (sneakerImgRef.current) {
        gsap.fromTo(
          sneakerImgRef.current,
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' }
        );
      }

      return () => {
        wrapper.removeEventListener('pointermove', handleMouseMove);
        wrapper.removeEventListener('pointerleave', handleMouseLeave);
        floatTween?.kill();
      };
    },
    { scope: heroWrapperRef, dependencies: [imageUrl] }
  );

  const openFeaturedSneaker = () => {
    if (sneaker?.id) {
      navigate(`/sneaker/${sneaker.id}`);
    }
  };

  const handlePointerDown = (event) => {
    swipeStartXRef.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event) => {
    if (swipeStartXRef.current === null) return;

    const deltaX = event.clientX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(deltaX) < 48) return;

    suppressClickRef.current = true;
    if (deltaX < 0) onNext?.();
    else onPrevious?.();
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 0);
  };

  const handleFeaturedClick = (event) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      suppressClickRef.current = false;
      return;
    }
    openFeaturedSneaker();
  };

  return (
    <div
      ref={heroWrapperRef}
      className="relative w-full h-full flex items-center justify-center select-none"
      style={{ perspective: 1200 }}
    >
      {/* Dynamic Background Spotlight Glow */}
      <div
        ref={glowLightRef}
        className="absolute w-[450px] h-[300px] rounded-full bg-accent/15 blur-3xl pointer-events-none -z-20"
      />

      {/* 3D Concentric Pedestal */}
      <div
        ref={stagePedestalRef}
        style={{
          transform: 'translateZ(-50px) rotateX(65deg)',
          transformStyle: 'preserve-3d',
        }}
        className="absolute -bottom-10 w-[300px] sm:w-[460px] h-[300px] sm:h-[460px] rounded-full border border-accent/20 bg-gradient-to-b from-accent/[0.08] to-transparent pointer-events-none -z-10 shadow-[0_0_90px_rgba(232,93,42,0.08)]"
      >
        <div className="absolute inset-4 rounded-full border border-white/10" />
        <div className="absolute inset-12 rounded-full border border-accent/10 bg-accent/[0.02]" />
        <div className="absolute inset-24 rounded-full border border-white/[0.03]" />
      </div>

      {/* Floor Shadow Under Sneaker */}
      <div className="absolute -bottom-8 w-3/4 h-8 bg-black/80 blur-2xl rounded-full pointer-events-none -z-10" />

      {/* Featured pair stage */}
      <div className="relative flex items-center justify-center w-full max-w-[640px] h-[340px] sm:h-[420px]">
        {imageUrl ? (
          <div
            ref={stageCardRef}
            style={{ transformStyle: 'preserve-3d' }}
            className="sneaker-image-stage relative w-[280px] h-[280px] sm:w-[360px] sm:h-[360px] rounded-[2rem] overflow-hidden border border-accent/30 shadow-[0_25px_90px_rgba(0,0,0,0.45)]"
          >
            <button
              type="button"
              onClick={handleFeaturedClick}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => {
                swipeStartXRef.current = null;
              }}
              aria-label={`View featured sneaker: ${brand} ${name}`}
              className="absolute inset-0 flex touch-pan-y items-center justify-center rounded-[2rem] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
              <img
                ref={sneakerImgRef}
                src={imageUrl}
                alt={name}
                draggable={false}
                style={{ transformStyle: 'preserve-3d' }}
                className="w-full h-full object-contain mix-blend-multiply drop-shadow-[0_24px_24px_rgba(0,0,0,0.18)] transition-transform duration-300"
              />
            </button>
          </div>
        ) : (
          <div className="w-[280px] h-[280px] sm:w-[360px] sm:h-[360px] rounded-[2rem] bg-white/[0.03] animate-pulse flex items-center justify-center border border-white/5 font-mono text-xs text-neutral-500">
            LOADING FEATURED PAIR...
          </div>
        )}

        {/* Badge 1: Brand Tag */}
        <div
          ref={badge1Ref}
          className="absolute top-4 left-1/2 -translate-x-1/2 sm:left-4 sm:translate-x-0 z-30 pointer-events-none"
        >
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/80 backdrop-blur-xl border border-accent/30 text-xs shadow-xl">
            <ShieldCheck className="w-3.5 h-3.5 text-accent" />
            <span className="text-[11px] font-mono font-bold text-white uppercase tracking-wider">
              {brand} CATALOG
            </span>
          </div>
        </div>

        {/* Badge 2: Market Price Tag */}
        {price && (
          <button
            type="button"
            ref={badge2Ref}
            onClick={openFeaturedSneaker}
            aria-label={`Inspect ${name}, estimated value ₹${price.toLocaleString()}`}
            className="absolute bottom-20 right-2 sm:right-4 z-30 cursor-pointer pointer-events-auto group"
          >
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-black font-sans shadow-[0_0_25px_rgba(232,93,42,0.3)] hover:scale-105 transition-all">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-600">
                EST. VALUE
              </span>
              <span className="text-xs font-extrabold font-mono text-black">
                ₹{price.toLocaleString()}
              </span>
              <ArrowUpRight className="w-3 h-3 text-black group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </button>
        )}

        {total > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/80 p-1.5 shadow-xl backdrop-blur-xl">
            <button
              type="button"
              onClick={onPrevious}
              aria-label="Show previous sneaker"
              className="grid h-9 w-9 place-items-center rounded-full text-white transition-colors hover:bg-white/15"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[3.5rem] text-center font-mono text-[10px] tracking-wider text-neutral-300">
              {currentIndex + 1} / {total}
            </span>
            <button
              type="button"
              onClick={onNext}
              aria-label="Show next sneaker"
              className="grid h-9 w-9 place-items-center rounded-full text-white transition-colors hover:bg-white/15"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-white/15" />
            <button
              type="button"
              onClick={onShuffle}
              aria-label="Shuffle featured sneaker"
              className="grid h-9 w-9 place-items-center rounded-full bg-accent text-black transition-transform hover:scale-105"
            >
              <Shuffle className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Interactive Cursor Hint */}
      <div className="hidden sm:flex absolute bottom-1 left-1/2 -translate-x-1/2 pointer-events-none items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono tracking-widest text-neutral-400 uppercase">
        <Move className="w-2.5 h-2.5 text-white" />
        <span>Drag to browse · move cursor to tilt · click to view pair</span>
      </div>
    </div>
  );
}
