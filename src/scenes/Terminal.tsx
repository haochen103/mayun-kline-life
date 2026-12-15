import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {C, F, L, stageNames} from '../theme';
import {Backdrop, Logo, Marquee, clamp, ramp} from '../components/Common';
import {Chart} from '../components/Chart';
import {Beat, candles, fmt, fmtInt, stageIndexForYear, stageLabel} from '../data';

export type TerminalProps = {
  beat: Beat;
  index: number;
  beatNo: number;
  total: number;
  beatFrames: number;
  domain: [number, number];
  ticks: number[];
  /** 0..1 growth of the newest candle during its reveal */
  grow: number;
};

const PILLS: Record<number, {g: string; l: string}[]> = {
  0: [
    {g: '书', l: '三战高考'},
    {g: '师', l: '杭师院'},
  ],
  1: [
    {g: '译', l: '海博翻译'},
    {g: '网', l: '中国黄页'},
  ],
  2: [
    {g: '阿', l: '十八罗汉'},
    {g: '淘', l: '淘宝上线'},
    {g: '付', l: '支付宝'},
  ],
  3: [
    {g: '钟', l: '纽交所'},
    {g: '购', l: '双十一'},
    {g: '师', l: '乡村教师'},
  ],
  4: [
    {g: '退', l: '卸任主席'},
    {g: '教', l: '重回讲台'},
    {g: '农', l: '海外务农'},
  ],
  5: [
    {g: 'AI', l: '通义千问'},
    {g: '云', l: '智能云'},
    {g: '归', l: '重返园区'},
  ],
};

export const Terminal: React.FC<TerminalProps> = ({
  beat,
  index,
  beatNo,
  total,
  beatFrames,
  domain,
  ticks,
  grow,
}) => {
  const frame = useCurrentFrame();
  const entrance = interpolate(frame, [0, 12], [0, 1], clamp);
  const exitStart = beatFrames - 8;
  const exit = interpolate(frame, [exitStart, beatFrames], [1, 0], clamp);

  const c = candles[index];
  const prev = index > 0 ? candles[index - 1].close : 100;
  const changePct = (c.close / prev - 1) * 100;
  const delta = c.close - prev;
  const histHigh = Math.max(...candles.slice(0, index + 1).map((x) => x.high));
  const vsIpo = (c.close / 100 - 1) * 100;
  const up = changePct >= 0;

  const windowAvg = (n: number) => {
    const from = Math.max(0, index - n + 1);
    const s = candles.slice(from, index + 1);
    return s.reduce((a, b) => a + b.close, 0) / s.length;
  };
  const ma5 = windowAvg(5);
  const ma20 = windowAvg(Math.min(20, Math.max(5, index + 1)));

  const seriesMa = (n: number) =>
    candles.map((_, i) => {
      if (i > index) return null;
      const from = Math.max(0, i - n + 1);
      const s = candles.slice(from, i + 1);
      return s.reduce((a, b) => a + b.close, 0) / s.length;
    });

  const stageIdx = stageIndexForYear(beat.year);
  const pills = PILLS[stageIdx] ?? [];
  const isReview = beat.year >= 2026 && index === candles.length - 1;

  return (
    <AbsoluteFill style={{opacity: exit, transform: `translateY(${(1 - entrance) * 26}px)`}}>
      <Backdrop />

      {/* ---------- header ---------- */}
      <div
        style={{
          position: 'absolute',
          top: L.headerTop,
          left: L.pad,
          right: L.pad,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Logo size={96} />
        <div style={{marginLeft: 22}}>
          <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 46, color: '#fff', letterSpacing: 1}}>
            马云
          </div>
          <div style={{marginTop: 8, fontFamily: F.sans, fontSize: 26, color: 'rgba(255,255,255,0.42)'}}>
            964.MAY · {stageLabel(stageIdx)}
          </div>
        </div>
        <div style={{flex: 1}} />
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              background: C.green,
              boxShadow: `0 0 14px ${C.green}`,
              opacity: 0.55 + 0.45 * (Math.sin(frame * 0.18) * 0.5 + 0.5),
            }}
          />
          <div style={{fontFamily: F.sans, fontSize: 26, color: C.green, letterSpacing: 1}}>交易中</div>
        </div>
      </div>

      {/* ---------- quote block ---------- */}
      <div
        style={{
          position: 'absolute',
          top: L.quoteTop,
          left: L.pad,
          right: L.pad,
          display: 'flex',
          alignItems: 'flex-start',
        }}
      >
        <div style={{flex: 1, minWidth: 0}}>
          <div style={{display: 'flex', alignItems: 'baseline'}}>
            <div
              style={{
                fontFamily: F.num,
                fontWeight: 900,
                fontSize: 88,
                lineHeight: 1,
                color: C.gold,
                letterSpacing: -2,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {beat.year}
            </div>
            <div
              style={{
                marginLeft: 22,
                maxWidth: 430,
                fontFamily: F.sans,
                fontWeight: 800,
                fontSize: 30,
                lineHeight: 1.28,
                color: '#fff',
                letterSpacing: 0.5,
              }}
            >
              {beat.age}
              {beat.ageUnit} · {beat.tagline}
            </div>
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: F.sans,
              fontSize: 25,
              color: 'rgba(255,255,255,0.4)',
              letterSpacing: 0.5,
            }}
          >
            {beat.identity} · {beat.identitySuffix}
          </div>
          <div style={{marginTop: 10, display: 'flex', gap: 26, fontFamily: F.sans, fontSize: 24}}>
            <span style={{color: 'rgba(255,255,255,0.35)'}}>
              历史最高 <span style={{color: 'rgba(255,255,255,0.72)'}}>{fmtInt(histHigh)}</span>
            </span>
            <span style={{color: 'rgba(255,255,255,0.35)'}}>
              较发行价{' '}
              <span style={{color: C.gold}}>{vsIpo >= 0 ? '+' : ''}{Number(vsIpo.toFixed(vsIpo > 999 ? 0 : 2)).toLocaleString('en-US')}%</span>
            </span>
          </div>
        </div>

        <div style={{textAlign: 'right', flexShrink: 0, marginLeft: 12}}>
          <div
            style={{
              fontFamily: F.num,
              fontWeight: 900,
              fontSize: 66,
              lineHeight: 1,
              color: up ? C.red : C.green,
              letterSpacing: -2,
              fontVariantNumeric: 'tabular-nums',
              textShadow: up ? '0 0 38px rgba(255,63,52,0.42)' : '0 0 38px rgba(0,212,143,0.4)',
            }}
          >
            {fmt(c.close)}
          </div>
          <div
            style={{
              marginTop: 12,
              fontFamily: F.num,
              fontWeight: 700,
              fontSize: 30,
              color: up ? C.red : C.green,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {up ? '▲' : '▼'} {up ? '+' : ''}
            {changePct.toFixed(2)}%{'  '}
            {up ? '+' : ''}
            {delta.toFixed(2)}
          </div>
        </div>
      </div>

      {/* ---------- state bar ---------- */}
      <div
        style={{
          position: 'absolute',
          top: 480,
          left: L.pad,
          right: L.pad,
          display: 'flex',
          alignItems: 'baseline',
          gap: 22,
          fontFamily: F.sans,
          fontSize: 24,
        }}
      >
        <span style={{color: '#fff', fontWeight: 800}}>人生指数 · 年K</span>
        <span style={{color: C.gold}}>MA5 {fmt(ma5)}</span>
        <span style={{color: C.blue}}>MA20 {fmt(ma20)}</span>
        <div style={{flex: 1}} />
        <span style={{color: 'rgba(255,255,255,0.35)'}}>红涨　绿跌</span>
      </div>

      {/* ---------- chart ---------- */}
      <Chart
        candles={candles}
        upto={index}
        grow={ramp(frame, 3, 14)}
        domain={domain}
        ticks={ticks}
        ma5={seriesMa(5)}
        ma20={seriesMa(20)}
        callout={
          beat.callout
            ? {title: beat.callout.title, desc: beat.callout.desc, year: beat.year}
            : undefined
        }
      />

      {/* stage pills inside the plot */}
      <div
        style={{
          position: 'absolute',
          top: L.chartTop + 8,
          left: L.pad + 4,
          display: 'flex',
          gap: 12,
        }}
      >
        {pills.map((p, i) => (
          <div
            key={p.l}
            style={{
              width: 98,
              padding: '6px 0 8px',
              borderRadius: 8,
              border: '1px solid rgba(255,63,52,0.55)',
              background: 'rgba(255,63,52,0.07)',
              textAlign: 'center',
              opacity: ramp(frame, 8 + i * 4, 10),
            }}
          >
            <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 30, color: C.red}}>{p.g}</div>
            <div style={{fontFamily: F.sans, fontSize: 16, color: 'rgba(255,255,255,0.5)', marginTop: 2, whiteSpace: 'nowrap'}}>
              {p.l}
            </div>
          </div>
        ))}
      </div>

      {/* ---------- stage tabs ---------- */}
      <div
        style={{
          position: 'absolute',
          top: L.tabTop,
          left: L.pad,
          right: L.pad,
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: 8,
        }}
      >
        {stageNames.map((name, i) => {
          const activeTab = i === stageIdx;
          return (
            <div
              key={name}
              style={{
                height: L.tabH,
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: F.sans,
                fontWeight: activeTab ? 800 : 500,
                fontSize: 24,
                letterSpacing: 1,
                background: activeTab ? C.gold : 'rgba(255,255,255,0.045)',
                color: activeTab ? '#161309' : 'rgba(255,255,255,0.45)',
                boxShadow: activeTab ? '0 0 26px rgba(237,184,95,0.28)' : undefined,
              }}
            >
              {name}
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          top: L.yearRowTop,
          left: L.pad,
          right: L.pad,
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: 8,
          fontFamily: F.sans,
          fontSize: 20,
          color: 'rgba(255,255,255,0.28)',
          textAlign: 'center',
        }}
      >
        {['1964', '1995', '1999', '2014', '2019', '2026'].map((y) => (
          <span key={y}>{y}</span>
        ))}
      </div>

      {/* ---------- identity ---------- */}
      <div
        style={{
          position: 'absolute',
          top: L.identityLabel,
          left: L.pad,
          fontFamily: F.sans,
          fontSize: 22,
          color: 'rgba(255,255,255,0.3)',
          letterSpacing: 2,
        }}
      >
        当前身份
      </div>
      <div
        style={{
          position: 'absolute',
          top: L.identityTop,
          left: L.pad,
          fontFamily: F.sans,
          fontWeight: 900,
          fontSize: 48,
          color: '#fff',
          letterSpacing: 1,
        }}
      >
        {beat.identity}
        <span
          style={{
            marginLeft: 16,
            fontWeight: 500,
            fontSize: 26,
            color: 'rgba(255,255,255,0.4)',
          }}
        >
          {beat.identitySuffix}
        </span>
      </div>

      {/* ---------- timeline head ---------- */}
      <div
        style={{
          position: 'absolute',
          top: L.ruleY,
          left: L.pad,
          right: L.pad,
          height: 1,
          background: 'linear-gradient(90deg, rgba(237,184,95,0.5), rgba(237,184,95,0.03))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: L.eventHead,
          left: L.pad,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div style={{width: 4, height: 26, background: C.red, borderRadius: 2}} />
        <div
          style={{
            marginLeft: 12,
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 30,
            color: C.gold,
            letterSpacing: 3,
          }}
        >
          大事记
        </div>
      </div>

      {/* ---------- events ---------- */}
      <div style={{position: 'absolute', top: L.eventTop, left: L.pad, right: L.pad}}>
        {beat.events.map((e, i) => {
          const isFirst = i === 0;
          const delay = 6 + i * 5;
          return (
            <div
              key={`${e.title}${i}`}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'baseline',
                height: 96,
                paddingLeft: 26,
                opacity: (isFirst ? 1 : 0.62) * ramp(frame, delay, 10),
                transform: `translateX(${(1 - ramp(frame, delay, 12)) * -14}px)`,
                borderBottom: i < beat.events.length - 1 ? `1px solid ${C.hair}` : undefined,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 8,
                  bottom: 8,
                  width: 3,
                  borderRadius: 2,
                  background: isFirst ? C.red : 'rgba(255,255,255,0.14)',
                }}
              />
              <div
                style={{
                  width: 118,
                  fontFamily: F.num,
                  fontWeight: 800,
                  fontSize: 30,
                  color: isFirst ? C.red : C.gold,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {e.year}
              </div>
              <div style={{flex: 1}}>
                <div
                  style={{
                    fontFamily: F.sans,
                    fontWeight: 800,
                    fontSize: 30,
                    color: isFirst ? '#fff' : 'rgba(255,255,255,0.82)',
                    letterSpacing: 0.5,
                  }}
                >
                  {e.title}
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontFamily: F.sans,
                    fontSize: 22,
                    color: 'rgba(255,255,255,0.42)',
                  }}
                >
                  {e.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ---------- footer ---------- */}
      <div
        style={{
          position: 'absolute',
          top: L.footerTop,
          left: 0,
          right: 0,
          height: L.footerH,
          background: 'rgba(255,63,52,0.09)',
          borderTop: '1px solid rgba(255,63,52,0.22)',
          borderBottom: '1px solid rgba(255,63,52,0.16)',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            marginLeft: 18,
            width: 42,
            height: 42,
            borderRadius: 6,
            background: C.red,
            color: '#fff',
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          讯
        </div>
        <div style={{marginLeft: 16, flex: 1, overflow: 'hidden'}}>
          <Marquee
            text="人物传记科普演绎，不构成任何投资建议　◆　人生指数并非真实股票价格　◆　红涨绿跌 · 复盘马云从英语老师到电商教父（1964—2026）"
            speed={2.0}
            fontSize={26}
            color="rgba(255,255,255,0.66)"
          />
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 22,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: F.sans,
          fontSize: 18,
          color: 'rgba(255,255,255,0.16)',
          letterSpacing: 2,
        }}
      >
        {String(beatNo).padStart(2, '0')} / {String(total).padStart(2, '0')} · 人生指数年K
      </div>
    </AbsoluteFill>
  );
};