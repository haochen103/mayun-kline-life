import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {C, F, L} from '../theme';
import {Backdrop, clamp, ramp} from '../components/Common';

/** 0 – 4.2 s: black title card with a faint rising gold trace behind the type. */
export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [0, 96], [0, 1], clamp);
  const fadeOut = interpolate(frame, [108, 126], [1, 0], clamp);

  const line = (delay: number) => ({
    opacity: ramp(frame, delay, 18),
    transform: `translateY(${(1 - ramp(frame, delay, 20)) * 26}px)`,
    filter: `blur(${(1 - ramp(frame, delay, 18)) * 8}px)`,
  });

  return (
    <AbsoluteFill style={{opacity: fadeOut}}>
      <Backdrop />

      <svg width={L.W} height={L.H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <filter id="tlGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="9" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M -40 1560 C 120 1548, 200 1500, 300 1470 S 470 1392, 560 1320 S 700 1160, 800 1010 S 940 830, 1120 700"
          fill="none"
          stroke="rgba(237,184,95,0.55)"
          strokeWidth={3}
          filter="url(#tlGlow)"
          strokeDasharray="3000"
          strokeDashoffset={3000 * (1 - draw)}
        />
        <path
          d="M -40 1640 C 160 1620, 260 1580, 380 1520 S 560 1420, 660 1330 S 820 1150, 930 1010"
          fill="none"
          stroke="rgba(237,184,95,0.18)"
          strokeWidth={2}
          strokeDasharray="2600"
          strokeDashoffset={2600 * (1 - draw)}
        />
      </svg>

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 90,
        }}
      >
        <div style={{...line(10), fontFamily: F.sans, fontWeight: 800, fontSize: 64, letterSpacing: 2}}>
          <span style={{color: '#fff'}}>如果把</span>
          <span
            style={{
              color: C.gold,
              textShadow: '0 0 34px rgba(237,184,95,0.45)',
              margin: '0 6px',
            }}
          >
            马云
          </span>
          <span style={{color: '#fff'}}>的一生</span>
        </div>

        <div
          style={{
            ...line(26),
            marginTop: 26,
            display: 'flex',
            alignItems: 'baseline',
            fontFamily: F.sans,
            fontWeight: 900,
            fontSize: 112,
            letterSpacing: 1,
          }}
        >
          <span style={{color: '#fff'}}>画成</span>
          <span
            style={{
              marginLeft: 10,
              color: C.red,
              textShadow: '0 0 46px rgba(255,63,52,0.65), 0 0 90px rgba(255,63,52,0.32)',
            }}
          >
            K线
          </span>
        </div>

        <div
          style={{
            ...line(42),
            marginTop: 30,
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 60,
            color: 'rgba(255,255,255,0.92)',
            letterSpacing: 3,
          }}
        >
          会是什么样?
        </div>

        <div
          style={{
            ...line(58),
            marginTop: 96,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div style={{width: 360, height: 1, background: 'rgba(237,184,95,0.45)'}} />
          <div
            style={{
              marginTop: 18,
              fontFamily: F.sans,
              fontSize: 22,
              color: 'rgba(255,255,255,0.38)',
              letterSpacing: 2,
            }}
          >
            内容仅作科普，不构成投资建议
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};