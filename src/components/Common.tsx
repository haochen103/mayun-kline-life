import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {C, F} from '../theme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Eased 0..1 ramp used everywhere instead of a spring: the reference is mechanical. */
export const ramp = (
  frame: number,
  start: number,
  duration: number,
  easing: (t: number) => number = (t) => t * t * (3 - 2 * t),
) => easing(interpolate(frame, [start, start + duration], [0, 1], clamp));

export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export const Backdrop: React.FC<{vignette?: number}> = ({vignette = 1}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(120% 80% at 50% 0%, ${C.bg1} 0%, ${C.bg0} 58%, #050508 100%)`,
    }}
  >
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(70% 45% at 50% 46%, rgba(237,184,95,0.045) 0%, rgba(0,0,0,0) 70%)',
        opacity: vignette,
      }}
    />
  </AbsoluteFill>
);

/** The square red brand mark with the 马 glyph. */
export const Logo: React.FC<{size?: number; style?: React.CSSProperties}> = ({
  size = 96,
  style,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.23,
      background: 'linear-gradient(160deg,#FF5648 0%,#E8322A 55%,#C81F1B 100%)',
      boxShadow: '0 10px 28px rgba(232,50,42,0.42), inset 0 1px 0 rgba(255,255,255,0.35)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#fff',
      fontFamily: F.sans,
      fontWeight: 800,
      fontSize: size * 0.52,
      letterSpacing: -1,
      flexShrink: 0,
      ...style,
    }}
  >
    马
  </div>
);

export const Rule: React.FC<{opacity?: number; style?: React.CSSProperties}> = ({
  opacity = 1,
  style,
}) => (
  <div
    style={{
      height: 1,
      width: '100%',
      background: C.hair,
      opacity,
      ...style,
    }}
  />
);

/** Left-to-right scrolling ticker tape. */
export const Marquee: React.FC<{
  text: string;
  speed?: number;
  fontSize?: number;
  color?: string;
}> = ({text, speed = 2.2, fontSize = 26, color = 'rgba(255,255,255,0.62)'}) => {
  const frame = useCurrentFrame();
  const offset = -(frame * speed) % 2400;
  const line = `${text}　　◆　　${text}　　◆　　`;
  return (
    <div style={{display: 'flex', whiteSpace: 'nowrap', willChange: 'transform'}}>
      {[0, 1].map((k) => (
        <div
          key={k}
          style={{
            transform: `translateX(${offset + k * 2400}px)`,
            fontFamily: F.sans,
            fontSize,
            color,
            letterSpacing: 0.5,
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
};

/** Faint oversized watermark glyph behind the plot area. */
export const Watermark: React.FC<{size?: number; top?: number; left?: number}> = ({
  size = 620,
  top = 560,
  left = 236,
}) => (
  <div
    style={{
      position: 'absolute',
      top,
      left,
      fontFamily: F.sans,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1,
      color: '#fff',
      opacity: 0.028,
      filter: 'blur(1px)',
      pointerEvents: 'none',
    }}
  >
    马
  </div>
);