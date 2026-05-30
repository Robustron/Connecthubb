import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  glowColor?: string; // e.g., 'primary' (blue), 'secondary' (pink), 'accent' (amber)
}

export default function GlassCard({ 
  children, 
  className = '', 
  hoverEffect = true,
  glowColor,
  ...props 
}: GlassCardProps) {
  
  // Scale AI dark tech glowing borders
  const glowStyles = glowColor === 'primary' 
    ? 'shadow-[0_8px_24px_0_rgba(56,189,248,0.1)] border-sky-500/30 bg-zinc-900/70'
    : glowColor === 'secondary'
    ? 'shadow-[0_8px_24px_0_rgba(250,204,21,0.06)] border-yellow-500/25 bg-zinc-900/70'
    : glowColor === 'accent'
    ? 'shadow-[0_8px_24px_0_rgba(250,204,21,0.06)] border-yellow-500/25 bg-zinc-900/70'
    : 'shadow-sm border-white/10 bg-zinc-900/60';

  return (
    <div 
      className={`
        glass-panel 
        rounded-xl 
        p-6 
        transition-all 
        duration-350 
        ${hoverEffect ? 'glass-card-hover hover:scale-[1.005]' : ''} 
        ${glowStyles} 
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}
