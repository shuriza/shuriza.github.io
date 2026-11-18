"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";

const ParticleField = dynamic(() => import("@/components/3d/ParticleField"), { ssr: false });
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribe(onStoreChange: () => void) {
  const mediaQuery = window.matchMedia(reducedMotionQuery);
  mediaQuery.addEventListener("change", onStoreChange);
  return () => mediaQuery.removeEventListener("change", onStoreChange);
}

function getSnapshot() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function supportsWebGL2() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    if (!context) return false;

    // Do not keep the probe's GPU context alive alongside the real renderer.
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export default function HeroParticles({ enabled }: { enabled: boolean }) {
  // Start disabled during SSR so motion-sensitive users never receive a canvas flash.
  const prefersReducedMotion = useSyncExternalStore(subscribe, getSnapshot, () => true);
  const [showParticles, setShowParticles] = useState(true);
  const [hasWebGL, setHasWebGL] = useState(false);
  const allowMotion = enabled && !prefersReducedMotion;

  useEffect(() => {
    if (!allowMotion) return;
    const frame = requestAnimationFrame(() => setHasWebGL(supportsWebGL2()));
    return () => cancelAnimationFrame(frame);
  }, [allowMotion]);

  if (!allowMotion || !hasWebGL) return null;
  return (
    <>
      {showParticles && <ParticleField />}
      <div className="pointer-events-none absolute inset-x-6 bottom-6 z-10 flex justify-center">
        <button
          type="button"
          onClick={() => setShowParticles((show) => !show)}
          className="pointer-events-auto min-h-11 rounded-md px-3 py-2 text-sm text-slate-400 underline decoration-slate-500 underline-offset-4 transition-colors hover:text-cyan-300"
        >
          {showParticles ? "Sembunyikan animasi 3D" : "Tampilkan animasi 3D"}
        </button>
      </div>
    </>
  );
}
