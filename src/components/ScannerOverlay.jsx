import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

export default function ScannerOverlay({
  isScanning = false,
  phase = 'uploading',
  progress = 0,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (!isScanning) return null;

  const isAnalyzing = phase === 'analyzing';
  const statusText = isAnalyzing
    ? 'RUNNING VISUAL MATCHING...'
    : `UPLOADING PHOTO (${progress}%)...`;

  return (
    <AnimatePresence>
      <div
        role="status"
        aria-live="polite"
        className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between overflow-hidden"
      >
        {/* Moving White Laser Scan Line */}
        {prefersReducedMotion ? (
          <div className="scanner-laser top-1/2 opacity-70" />
        ) : (
          <motion.div
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="scanner-laser"
          />
        )}

        {/* Subtle Dark Vignette & Scan Overlay */}
        <div className="absolute inset-0 bg-black/40 pointer-events-none" />

        {/* Status Bar at Bottom */}
        <div className="absolute bottom-4 left-4 right-4 z-30 flex items-center justify-between bg-black/80 backdrop-blur-md px-4 py-2.5 rounded-lg border border-white/15 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span className="text-white tracking-wider font-semibold">{statusText}</span>
          </div>
          <span className="text-neutral-400 font-bold uppercase">
            {isAnalyzing ? 'AI SCAN' : `${progress}%`}
          </span>
        </div>
      </div>
    </AnimatePresence>
  );
}
