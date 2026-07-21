"use client";

import { forwardRef } from "react";
import PreviewBox from "./PreviewBox";

interface Props {
  boxRef: React.RefObject<HTMLDivElement | null>;
}

const ParallaxPreview = forwardRef<HTMLDivElement, Props>(({ boxRef }, containerRef) => {
  return (
    <div
      ref={containerRef}
      className="scroll-container overflow-y-auto h-[500px] rounded-xl border-2 border-dashed border-white/5 glass-strong relative"
    >
      <div className="parallax-bg absolute top-0 left-0 w-full h-[200%] bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 pointer-events-none" />
      <div className="h-[480px]" />
      <div className="parallax-mid mx-auto w-16 h-16 rounded-full border-2 border-indigo-400/30 flex items-center justify-center select-none">
        <div className="w-8 h-8 rounded-full bg-indigo-500/10" />
      </div>
      <div className="h-[60px]" />
      <div className="flex justify-center px-6">
        <PreviewBox ref={boxRef} size="lg" />
      </div>
      <div className="h-[80px]" />
      <div className="parallax-fg text-center select-none">
        <div className="text-5xl font-bold text-white/15 tracking-[0.3em]">SCROLL</div>
        <div className="text-5xl font-bold text-white/10 tracking-[0.3em] mt-2">▼</div>
      </div>
      <div className="h-[600px]" />
    </div>
  );
});

ParallaxPreview.displayName = "ParallaxPreview";

export default ParallaxPreview;
