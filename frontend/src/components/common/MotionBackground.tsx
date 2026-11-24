import React from 'react';

interface MotionBackgroundProps {
  className?: string;
  opacity?: number;
}

export const MotionBackground: React.FC<MotionBackgroundProps> = ({
  className = '',
  opacity = 0.95,
}) => {
  return (
    <div className={`fixed inset-0 pointer-events-none z-0 overflow-hidden bg-gradient-to-br from-[#FAF9F6] via-[#F4EFE6] to-[#EAE3D4] ${className}`}>
      {/* 1. Base Silk Wave Motion Video (Clean, crisp, rich saturation without over-exposure) */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
        style={{
          opacity,
          filter: 'brightness(1.06) contrast(1.18) saturate(1.35)',
        }}
        src="/media/fintrace-motion-bg.mp4"
      />

      {/* 2. Luminous Warm Orange & Vivid Blue Atmospheric Light Fields */}
      <div className="absolute -top-[10%] -right-[5%] w-[850px] h-[850px] rounded-full bg-gradient-to-br from-[#ff5f03]/20 via-[#FFA057]/14 to-transparent blur-[140px]" />
      <div className="absolute -bottom-[10%] -left-[5%] w-[800px] h-[800px] rounded-full bg-gradient-to-tr from-[#3b82f6]/16 via-[#60a5fa]/10 to-transparent blur-[130px]" />

      {/* 3. Subtle Clean Depth Mesh */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-white/10" />
    </div>
  );
};
