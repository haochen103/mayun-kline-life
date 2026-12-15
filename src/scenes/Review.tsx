import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {C, F, L} from '../theme';
import {Backdrop, Logo, Marquee, clamp, ramp} from '../components/Common';
import {Chart} from '../components/Chart';
import {candles, fmt, indexOfYear} from '../data';

export type ReviewProps = {
  domain: [number, number];
  ticks: number[];
  totalFrames: number;
};

const CELLS: [string, string, string, string][] = [
  ['挂牌年限', '62', '年', '仍在交易'],
  ['缔造千亿帝国', '3', '家', '阿里巴巴 / 蚂蚁 / 菜鸟'],
  ['历史最高点', '11,111', '点', '2026 年创下 · 双十一之数'],
  ['较发行价涨幅', '+11,011', '%', '100.00 → 11,111.11'],
  ['极限回撤', '-74.6', '%', '2020—2022 监管周期'],
  ['最长连板', '17', '连板', '双十一 · 2009—2025'],
];

export const Review: React.FC<ReviewProps> = ({domain, ticks, totalFrames}) => {
  const frame = useCurrentFrame();
  const upto = candles.length - 1;
  const enter = interpolate(frame, [0, 16], [0, 1], clamp);
  const coupletAt = totalFrames - 66;
  const couplet = interpolate(frame, [coupletAt, coupletAt + 26], [0, 1], clamp);
  const scrim = interpolate(frame, [coupletAt, coupletAt + 22], [0, 0.955], clamp);

  const ma5 = candles.slice(-5).reduce((a, b) => a + b.close, 0) / 5;
  const ma20 = candles.slice(-20).reduce((a, b) => a + b.close, 0) / 20;
  const seriesMa = (n: number) =>
    candles.map((_, i) => {
      const from = Math.max(0, i - n + 1);
      const s = candles.slice(from, i + 1);
      return s.reduce((a, b) => a + b.close, 0) / s.length;
    });

  const dividers = [{at: indexOfYear(2019)}];

  return (
    <AbsoluteFill style={{opacity: enter}}>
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
        }}
      >
        <Logo size={92} />
        <div style={{marginLeft: 22}}>
          <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: '#fff'}}>马云</div>
          <div style={{marginTop: 8, fontFamily: F.sans, fontSize: 25, color: 'rgba(255,255,255,0.42)'}}>
            964.MAY · 六十二年全周期复盘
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
              opacity: 0.6 + 0.4 * (Math.sin(frame * 0.2) * 0.5 + 0.5),
            }}
          />
          <div style={{fontFamily: F.sans, fontSize: 25, color: C.green}}>仍在交易</div>
        </div>
      </div>

      {/* quote */}
      <div
        style={{
          position: 'absolute',
          top: 318,
          left: L.pad,
          right: L.pad,
          display: 'flex',
          alignItems: 'flex-start',
        }}
      >
        <div style={{flex: 1}}>
          <div style={{display: 'flex', alignItems: 'baseline'}}>
            <div
              style={{
                fontFamily: F.num,
                fontWeight: 900,
                fontSize: 92,
                lineHeight: 1,
                color: C.gold,
                letterSpacing: -2,
              }}
            >
              2026
            </div>
            <div
              style={{
                marginLeft: 20,
                maxWidth: 340,
                fontFamily: F.sans,
                fontWeight: 800,
                fontSize: 28,
                lineHeight: 1.3,
                color: '#fff',
              }}
            >
              62岁 · AI 主升
            </div>
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: F.sans,
              fontSize: 24,
              color: 'rgba(255,255,255,0.4)',
            }}
          >
            AI 时代的马老师 · 马云
          </div>
        </div>
        <div style={{textAlign: 'right'}}>
          <div
            style={{
              fontFamily: F.num,
              fontWeight: 900,
              fontSize: 64,
              lineHeight: 1,
              color: C.red,
              letterSpacing: -2,
              textShadow: '0 0 40px rgba(255,63,52,0.45)',
            }}
          >
            {fmt(candles[upto].close)}
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: F.num,
              fontWeight: 700,
              fontSize: 30,
              color: C.red,
            }}
          >
            ▲ +11011.1%
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 468,
          left: L.pad,
          right: L.pad,
          display: 'flex',
          alignItems: 'baseline',
          gap: 20,
          fontFamily: F.sans,
          fontSize: 23,
        }}
      >
        <span style={{color: '#fff', fontWeight: 800}}>全周期年K复盘</span>
        <span style={{color: C.gold}}>MA5 {fmt(ma5)}</span>
        <span style={{color: C.blue}}>MA20 {fmt(ma20)}</span>
        <div style={{flex: 1}} />
        <span style={{color: 'rgba(255,255,255,0.32)'}}>红涨　绿跌</span>
      </div>

      {/* chart */}
      <Chart
        candles={candles}
        upto={upto}
        grow={1}
        domain={domain}
        ticks={ticks}
        ma5={seriesMa(5)}
        ma20={seriesMa(20)}
        dividers={dividers}
        plotTop={534}
        plotH={352}
        compact
      />

      <div
        style={{
          position: 'absolute',
          top: 500,
          left: L.pad,
          right: L.pad,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: F.sans,
          fontSize: 21,
          color: 'rgba(237,184,95,0.85)',
          letterSpacing: 1,
        }}
      >
        <span>◀ 蓄势登顶 · 年K</span>
        <span>风暴归来 · 2020—2026 ▶</span>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 546,
          left: L.pad + 6,
          display: 'flex',
          alignItems: 'baseline',
          gap: 18,
        }}
      >
        <span
          style={{
            fontFamily: F.sans,
            fontWeight: 900,
            fontSize: 72,
            color: C.cream,
            letterSpacing: 3,
            textShadow: '0 0 44px rgba(237,184,95,0.5)',
          }}
        >
          归来
        </span>
        <span style={{fontFamily: F.sans, fontWeight: 800, fontSize: 27, color: '#fff'}}>
          2025—2026 · AI 主升年K
        </span>
      </div>

      {/* review report */}
      <div
        style={{
          position: 'absolute',
          top: 930,
          left: L.pad,
          right: L.pad,
          height: 1,
          background: 'linear-gradient(90deg, rgba(237,184,95,0.5), rgba(237,184,95,0.03))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 958,
          left: L.pad,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div style={{width: 5, height: 32, background: C.red, borderRadius: 3}} />
        <div
          style={{
            marginLeft: 14,
            fontFamily: F.sans,
            fontWeight: 900,
            fontSize: 40,
            color: C.gold,
            letterSpacing: 3,
          }}
        >
          复盘报告
        </div>
        <div
          style={{
            marginLeft: 20,
            fontFamily: F.sans,
            fontSize: 21,
            color: 'rgba(255,255,255,0.34)',
          }}
        >
          964.MAY · 互联网电商龙头 · 1964—2026 全周期数据
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 1030,
          left: L.pad,
          right: L.pad,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          columnGap: 0,
        }}
      >
        {CELLS.map(([label, value, unit, note], i) => {
          const ci = i % 2;
          const ri = Math.floor(i / 2);
          const delay = 20 + i * 4;
          return (
            <div
              key={label}
              style={{
                padding: '24px 0',
                paddingLeft: ci === 1 ? 36 : 0,
                borderLeft: ci === 1 ? `1px solid ${C.hair}` : undefined,
                borderBottom: ri < 2 ? `1px solid ${C.hair}` : undefined,
                opacity: ramp(frame, delay, 12),
                transform: `translateY(${(1 - ramp(frame, delay, 14)) * 14}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: F.sans,
                  fontSize: 21,
                  color: 'rgba(255,255,255,0.34)',
                  letterSpacing: 1,
                }}
              >
                {label}
              </div>
              <div style={{marginTop: 8, display: 'flex', alignItems: 'baseline'}}>
                <span
                  style={{
                    fontFamily: F.num,
                    fontWeight: 900,
                    fontSize: 48,
                    color: i === 4 ? C.green : C.gold,
                    letterSpacing: -1,
                  }}
                >
                  {value}
                </span>
                <span
                  style={{
                    marginLeft: 8,
                    fontFamily: F.sans,
                    fontSize: 24,
                    color: 'rgba(255,255,255,0.55)',
                  }}
                >
                  {unit}
                </span>
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: F.sans,
                  fontSize: 19,
                  color: 'rgba(255,255,255,0.3)',
                }}
              >
                {note}
              </div>
            </div>
          );
        })}
      </div>

      {/* footer */}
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
          opacity: 1 - couplet * 0.8,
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
            text="全周期复盘 · 红涨绿跌　◆　人生指数并非真实股票价格　◆　人物传记科普演绎，不构成任何投资建议　◆　交易仍在继续"
            speed={1.8}
            fontSize={26}
            color="rgba(255,255,255,0.66)"
          />
        </div>
      </div>

      {/* closing couplet */}
      <AbsoluteFill
        style={{
          background: `rgba(4,4,7,${scrim})`,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: couplet > 0 ? 1 : 0,
        }}
      >
        <div
          style={{
            textAlign: 'center',
            opacity: couplet,
            transform: `translateY(${(1 - couplet) * 26}px)`,
          }}
        >
          <div
            style={{
              fontFamily: F.sans,
              fontWeight: 900,
              fontSize: 78,
              letterSpacing: 6,
              color: 'transparent',
              WebkitTextStroke: `2px ${C.gold}`,
              textShadow: '0 0 60px rgba(237,184,95,0.28)',
            }}
          >
            侠者，风清扬也
          </div>
          <div
            style={{
              marginTop: 26,
              fontFamily: F.sans,
              fontWeight: 900,
              fontSize: 54,
              letterSpacing: 2,
              color: 'transparent',
              WebkitTextStroke: `1.6px rgba(237,184,95,0.86)`,
            }}
          >
            三起三落穿牛熊，归来仍是少年师
          </div>
          <div
            style={{
              marginTop: 48,
              fontFamily: F.sans,
              fontSize: 30,
              color: 'rgba(255,255,255,0.66)',
              letterSpacing: 4,
            }}
          >
            ——《马云 K 线人生 · 交易仍在继续》
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};