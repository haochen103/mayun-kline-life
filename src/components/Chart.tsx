import React from 'react';
import {C, F, L} from '../theme';
import {Candle, fmtInt} from '../data';

export type ChartProps = {
  candles: Candle[];
  /** index of the last visible candle */
  upto: number;
  /** growth 0..1 of the newest candle */
  grow: number;
  domain: [number, number];
  /** horizontal grid ticks, in price units */
  ticks: number[];
  ma5: (number | null)[];
  ma20: (number | null)[];
  callout?: {title: string; desc: string; year: number};
  dividers?: {at: number; label?: string}[];
  topLabels?: {left?: string; right?: string};
  bigStage?: {word: string; sub: string};
  opacity?: number;
  plotTop?: number;
  plotH?: number;
  hideAxis?: boolean;
  compact?: boolean;
};

const PLOT_W = L.W - L.pad * 2 - 30;

export const Chart: React.FC<ChartProps> = ({
  candles,
  upto,
  grow,
  domain,
  ticks,
  ma5,
  ma20,
  callout,
  dividers,
  topLabels,
  bigStage,
  opacity = 1,
  plotTop = L.chartTop,
  plotH = L.chartBottom - L.chartTop,
  hideAxis = false,
  compact = false,
}) => {
  const PLOT_H = plotH;
  const visible = candles.slice(0, upto + 1);
  const count = Math.max(visible.length, 5);
  const pitch = PLOT_W / count;
  const bodyW = Math.min(96, pitch * 0.62);
  const [dmin, dmax] = domain;
  const lo = Math.log(dmin);
  const hi = Math.log(dmax);

  const y = (v: number) => {
    const t = (hi - Math.log(Math.max(v, 1e-6))) / (hi - lo);
    return plotTop + t * PLOT_H;
  };
  const cx = (i: number) => L.pad + pitch * (i + 1);

  const activeIdx = upto;
  const active = candles[activeIdx];
  const lastEntry = visible[visible.length - 1];
  const isGrowing = grow < 0.999 && lastEntry;

  const maPath = (series: (number | null)[], color: string, width: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= upto; i++) {
      const v = series[i];
      if (v == null) continue;
      pts.push(`${cx(i)},${y(v)}`);
    }
    if (pts.length < 2) return null;
    return (
      <polyline
        points={pts.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.95}
      />
    );
  };

  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      {/* watermark */}
      <div
        style={{
          position: 'absolute',
          left: 226,
          top: plotTop + 40,
          fontFamily: F.sans,
          fontWeight: 900,
          fontSize: 520,
          lineHeight: 1,
          color: '#fff',
          opacity: 0.022,
          filter: 'blur(1.5px)',
          pointerEvents: 'none',
        }}
      >
        马
      </div>

      <svg
        width={L.W}
        height={L.H}
        viewBox={`0 0 ${L.W} ${L.H}`}
        style={{position: 'absolute', inset: 0}}
      >
        <defs>
          <filter id="candleGlow" x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="7" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="hotCol" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,63,52,0)" />
            <stop offset="22%" stopColor="rgba(255,63,52,0.10)" />
            <stop offset="78%" stopColor="rgba(255,63,52,0.10)" />
            <stop offset="100%" stopColor="rgba(255,63,52,0)" />
          </linearGradient>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(237,184,95,0.16)" />
            <stop offset="100%" stopColor="rgba(237,184,95,0)" />
          </linearGradient>
        </defs>

        {/* grid + axis values */}
        {ticks.map((t, i) => {
          const yy = y(t);
          if (yy < plotTop - 2 || yy > plotTop + PLOT_H + 2) return null;
          return (
            <g key={`t${i}`}>
              <line
                x1={L.pad}
                y1={yy}
                x2={L.pad + PLOT_W}
                y2={yy}
                stroke="rgba(255,255,255,0.055)"
                strokeWidth={1}
              />
              <text
                x={L.W - 14}
                y={yy + 8}
                fill="rgba(255,255,255,0.32)"
                fontFamily={F.sans}
                fontSize={22}
                textAnchor="end"
              >
                {fmtInt(t)}
              </text>
            </g>
          );
        })}

        {/* dashed boundary lines between eras */}
        {dividers?.map((d, i) => {
          const xx = L.pad + pitch * (d.at + 0.5);
          return (
            <line
              key={`d${i}`}
              x1={xx}
              y1={plotTop - 6}
              x2={xx}
              y2={plotTop + PLOT_H}
              stroke="rgba(237,184,95,0.55)"
              strokeWidth={1.6}
              strokeDasharray="5 7"
            />
          );
        })}

        {/* active column glow */}
        {active && (
          <rect
            x={cx(activeIdx) - Math.max(bodyW * 0.9, 26)}
            y={plotTop + 6}
            width={Math.max(bodyW * 1.6, 44)}
            height={PLOT_H - 8}
            fill="url(#hotCol)"
          />
        )}

        {/* candles */}
        {visible.map((c, i) => {
          const g = i === activeIdx ? grow : 1;
          const open = c.open;
          const close = c.open + (c.close - c.open) * g;
          const top = y(Math.max(open, close));
          const bot = y(Math.min(open, close));
          const h = Math.max(3, bot - top);
          const isActive = i === activeIdx;
          const color = c.up ? C.red : C.green;
          const bodyFill = c.up ? '#0A0B10' : C.green;
          const x0 = cx(i) - bodyW / 2;
          return (
            <g key={c.year} filter={isActive ? 'url(#candleGlow)' : undefined}>
              <line
                x1={cx(i)}
                y1={y(c.high)}
                x2={cx(i)}
                y2={isActive ? y(c.low) : y(c.low)}
                stroke={color}
                strokeWidth={isActive ? 3 : 2}
                opacity={isActive ? 1 : 0.85}
                strokeLinecap="round"
              />
              <rect
                x={x0}
                y={top}
                width={bodyW}
                height={h}
                fill={bodyFill}
                stroke={color}
                strokeWidth={isActive ? 3.4 : 2.2}
                rx={1.5}
              />
            </g>
          );
        })}

        {/* moving averages */}
        {ma20Path(maPath, ma20, C.blue)}
        {maPath(ma5, C.gold, 3.2)}

        {/* last price line + tag */}
        {active && (
          <>
            <line
              x1={L.pad - 6}
              y1={y(active.close)}
              x2={L.pad + PLOT_W + 6}
              y2={y(active.close)}
              stroke="rgba(237,184,95,0.75)"
              strokeWidth={1.6}
              strokeDasharray="7 5"
            />
            <circle cx={cx(activeIdx)} cy={y(active.close)} r={6} fill="#fff" opacity={0.9} />
          </>
        )}
      </svg>

      {/* price tag */}
      {active && (
        <div
          style={{
            position: 'absolute',
            right: L.pad - 16,
            top: y(active.close) - 21,
            minWidth: 116,
            height: 42,
            padding: '0 12px',
            borderRadius: 6,
            background: active.up ? C.red : C.green,
            color: '#fff',
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 26,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: active.up ? '0 6px 18px rgba(255,63,52,0.35)' : '0 6px 18px rgba(0,212,143,0.35)',
          }}
        >
          {active.close >= 1000 ? fmtInt(active.close) : active.close.toFixed(1)}
        </div>
      )}

      {/* event callout anchored to the active candle */}
      {callout && active && (
        <div
          style={{
            position: 'absolute',
            left: cx(activeIdx) > L.W / 2 ? L.pad + 8 : clampLeft(cx(activeIdx) + 26),
            top: Math.min(Math.max(y(active.high) - 112, plotTop + (cx(activeIdx) > L.W / 2 ? 118 : 56)), plotTop + PLOT_H - 176),
            width: 470,
            padding: '14px 18px 16px',
            borderRadius: 8,
            border: '1.5px solid rgba(255,63,52,0.85)',
            background: 'rgba(26,10,12,0.92)',
            boxShadow: '0 16px 40px rgba(0,0,0,0.55)',
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
            <div
              style={{
                fontFamily: F.sans,
                fontWeight: 800,
                fontSize: 30,
                color: '#fff',
                letterSpacing: 0.5,
              }}
            >
              {callout.title}
            </div>
            <div style={{fontFamily: F.sans, fontSize: 22, color: C.red, flexShrink: 0}}>
              {callout.year}
            </div>
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: F.sans,
              fontSize: 22,
              lineHeight: 1.45,
              color: 'rgba(255,255,255,0.6)',
            }}
          >
            {callout.desc}
          </div>
        </div>
      )}

      {topLabels && (
        <div
          style={{
            position: 'absolute',
            top: plotTop - 78,
            left: L.pad,
            right: L.pad,
            display: 'flex',
            justifyContent: topLabels.right ? 'space-between' : 'flex-start',
            fontFamily: F.sans,
            fontSize: 24,
            color: 'rgba(237,184,95,0.9)',
          }}
        >
          <span>{topLabels.left}</span>
          <span>{topLabels.right}</span>
        </div>
      )}

      {bigStage && (
        <div style={{position: 'absolute', top: plotTop - 24, left: L.pad}}>
          <span
            style={{
              fontFamily: F.sans,
              fontWeight: 900,
              fontSize: 76,
              color: C.cream,
              letterSpacing: 2,
              textShadow: '0 0 42px rgba(237,184,95,0.55)',
            }}
          >
            {bigStage.word}
          </span>
          <span
            style={{
              marginLeft: 22,
              fontFamily: F.sans,
              fontWeight: 800,
              fontSize: 34,
              color: '#fff',
            }}
          >
            {bigStage.sub}
          </span>
        </div>
      )}
    </div>
  );
};

const ma20Path = (
  fn: (s: (number | null)[], c: string, w: number) => React.ReactNode,
  series: (number | null)[],
  color: string,
) => fn(series, color, 3);

const clampLeft = (x: number) => Math.max(L.pad + 8, Math.min(x, L.W - L.pad - 470));