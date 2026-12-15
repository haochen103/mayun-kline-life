import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {C, F, L} from '../theme';
import {Backdrop, Logo, clamp, ramp} from '../components/Common';

/**
 * 4.2 – 12.6 s: the listing profile card. It stays on screen while the call
 * auction panel slides in underneath it (both are visible together, exactly
 * as in the reference), then both lift away into the terminal.
 */
export const Profile: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [230, 252], [1, 0], clamp);
  const lift = interpolate(frame, [230, 252], [0, -70], clamp);

  const rows: [string, string, boolean][][] = [
    [
      ['代码', '964.MAY', true],
      ['上市', '1964 年 9 月', false],
    ],
    [
      ['发行价', '100.00', true],
      ['出身', '评弹艺人之家', false],
    ],
    [
      ['生于', '杭州', false],
      ['首战', '12 岁西湖边练英语', false],
    ],
  ];

  return (
    <AbsoluteFill style={{opacity: fade, transform: `translateY(${lift}px)`}}>
      <Backdrop />

      {/* header */}
      <div
        style={{
          position: 'absolute',
          top: L.headerTop,
          left: L.pad,
          right: L.pad,
          display: 'flex',
          alignItems: 'center',
          opacity: ramp(frame, 0, 12),
        }}
      >
        <Logo size={96} />
        <div style={{marginLeft: 22}}>
          <div
            style={{
              fontFamily: F.sans,
              fontWeight: 800,
              fontSize: 46,
              color: '#fff',
              letterSpacing: 1,
            }}
          >
            马云
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: F.sans,
              fontSize: 26,
              color: 'rgba(255,255,255,0.42)',
            }}
          >
            964.MAY · 互联网电商板块
          </div>
        </div>
        <div style={{flex: 1}} />
        <div
          style={{
            padding: '10px 22px',
            borderRadius: 8,
            background: C.gold,
            color: '#161309',
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 26,
            letterSpacing: 2,
            opacity: ramp(frame, 6, 10),
          }}
        >
          集合竞价
        </div>
      </div>

      {/* section head */}
      <div
        style={{
          position: 'absolute',
          top: 372,
          left: L.pad,
          right: L.pad,
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          opacity: ramp(frame, 8, 12),
        }}
      >
        <div
          style={{
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 38,
            color: C.gold,
            letterSpacing: 2,
          }}
        >
          人物档案
        </div>
        <div style={{fontFamily: F.sans, fontSize: 24, color: 'rgba(255,255,255,0.3)'}}>964.MAY</div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 436,
          left: L.pad,
          right: L.pad,
          height: 1,
          background: 'linear-gradient(90deg, rgba(237,184,95,0.55), rgba(237,184,95,0.05))',
          opacity: ramp(frame, 10, 14),
        }}
      />

      {/* 2 × 3 grid */}
      <div
        style={{
          position: 'absolute',
          top: 470,
          left: L.pad,
          right: L.pad,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          rowGap: 0,
        }}
      >
        {rows.map((pair, ri) =>
          pair.map(([label, value, gold], ci) => {
            const delay = 14 + ri * 6 + ci * 3;
            return (
              <div
                key={`${label}`}
                style={{
                  padding: '26px 0 26px',
                  paddingLeft: ci === 1 ? 40 : 0,
                  borderLeft: ci === 1 ? `1px solid ${C.hair}` : undefined,
                  borderBottom: ri < rows.length - 1 ? `1px solid ${C.hair}` : undefined,
                  opacity: ramp(frame, delay, 12),
                  transform: `translateY(${(1 - ramp(frame, delay, 14)) * 12}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: F.sans,
                    fontSize: 22,
                    color: 'rgba(255,255,255,0.34)',
                    letterSpacing: 1,
                  }}
                >
                  {label}
                </div>
                <div
                  style={{
                    marginTop: 10,
                    fontFamily: F.sans,
                    fontWeight: 800,
                    fontSize: 38,
                    color: gold ? C.gold : '#fff',
                    letterSpacing: 0.5,
                  }}
                >
                  {value}
                </div>
              </div>
            );
          }),
        )}
      </div>
    </AbsoluteFill>
  );
};

/**
 * 6.3 – 12.6 s: call auction panel, docked under the profile grid.
 * The indicative price converges upward while the depth equalizer breathes.
 */
export const Auction: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 24], [0, 1], clamp);
  const fade = interpolate(frame, [167, 189], [1, 0], clamp);
  const lift = interpolate(frame, [167, 189], [0, -70], clamp);
  const panelY = (1 - enter) * 300;

  const progress = interpolate(frame, [10, 158], [0, 1], clamp);
  const eased = 1 - Math.pow(1 - progress, 2.2);
  const jitter = Math.sin(frame * 1.9) * 0.03 + Math.sin(frame * 4.7) * 0.02;
  const price = 99.25 + (100.24 - 99.25) * eased + (progress < 0.98 ? jitter : 0);

  const clockSec = Math.floor(interpolate(frame, [10, 189], [0, 600], clamp));
  const total = 15 * 60 + clockSec;
  const hh = String(Math.floor(total / 3600) + 9).padStart(2, '0');
  const mi = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');

  const bars = 61;
  const panelW = L.W - L.pad * 2;
  const eqW = panelW - 68;

  return (
    <AbsoluteFill style={{opacity: fade, transform: `translateY(${lift}px)`}}>
      <AbsoluteFill style={{transform: `translateY(${panelY}px)`, opacity: enter}}>
        <div
          style={{
            position: 'absolute',
            top: 920,
            left: L.pad,
            width: panelW,
            height: 660,
            borderRadius: 14,
            border: '1px solid rgba(237,184,95,0.34)',
            background:
              'linear-gradient(180deg, rgba(237,184,95,0.05) 0%, rgba(255,255,255,0.012) 42%, rgba(0,0,0,0) 100%)',
            boxShadow: '0 30px 80px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.02)',
          }}
        />

        {/* panel head */}
        <div
          style={{
            position: 'absolute',
            top: 962,
            left: L.pad + 34,
            right: L.pad + 34,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
          }}
        >
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 30, color: C.gold, letterSpacing: 1}}>
            开盘集合竞价 <span style={{opacity: 0.75}}>09:15-09:25</span>
          </div>
          <div
            style={{
              fontFamily: F.num,
              fontSize: 32,
              color: C.gold,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: 1,
            }}
          >
            {hh}:{mi}:{ss}
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            top: 1032,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: F.sans,
            fontSize: 28,
            color: 'rgba(255,255,255,0.45)',
            letterSpacing: 3,
          }}
        >
          预计开盘价
        </div>

        {/* the big converging price */}
        <div
          style={{
            position: 'absolute',
            top: 1072,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: F.num,
            fontWeight: 900,
            fontSize: 150,
            lineHeight: 1,
            letterSpacing: -4,
            fontVariantNumeric: 'tabular-nums',
            background: 'linear-gradient(180deg, #FFF6E2 0%, #F6E9CF 45%, #D9BF92 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 46px rgba(246,233,207,0.3))',
          }}
        >
          {price.toFixed(2)}
        </div>

        {/* depth equalizer: many thin bars, green above / red below the gold midline */}
        <svg width={eqW} height={240} style={{position: 'absolute', top: 1240, left: L.pad + 34}}>
          <defs>
            <filter id="barGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="3.2" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <line x1={0} y1={120} x2={eqW} y2={120} stroke="rgba(237,184,95,0.6)" strokeWidth={1.4} />
          {Array.from({length: bars}).map((_, i) => {
            const dist = Math.abs(i - (bars - 1) / 2);
            const env = Math.cos((dist / bars) * Math.PI * 1.7) * 0.92;
            const wob =
              0.55 +
              0.45 *
                Math.sin(frame * (0.16 + (i % 7) * 0.03) + i * 0.9) *
                Math.cos(frame * 0.07 + i * 0.31);
            const h = Math.max(3, 150 * env * wob);
            const up = i % 2 === 0;
            const pitch = eqW / bars;
            return (
              <rect
                key={i}
                x={i * pitch + pitch / 2 - 3}
                y={up ? 120 - h : 120}
                width={6}
                height={h}
                rx={2}
                fill={up ? 'rgba(0,212,143,0.85)' : 'rgba(255,63,52,0.85)'}
                filter="url(#barGlow)"
                opacity={0.3 + 0.7 * env}
              />
            );
          })}
        </svg>

        <div
          style={{
            position: 'absolute',
            top: 1512,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 32,
            color: C.gold,
            letterSpacing: 14,
          }}
        >
          撮 合 中
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};