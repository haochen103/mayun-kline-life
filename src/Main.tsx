import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {beats, candles, indexOfYear} from './data';
import {Intro} from './scenes/Intro';
import {Profile, Auction} from './scenes/Opening';
import {Terminal} from './scenes/Terminal';
import {Review} from './scenes/Review';
import {Backdrop} from './components/Common';

/**
 * Timeline (30 fps, 4260 frames = 142.0 s)
 *   0      – 126    title card
 *   126    – 210    profile
 *   189    – 378    call auction (overlaps the profile fade-out)
 *   378    – 3900   18 yearly beats
 *   3900   – 4260   full-cycle review + closing couplet
 */
const beatFrames = beats.map((b) => Math.round(b.dur * 30));
const beatsTotal = beatFrames.reduce((a, b) => a + b, 0);

export const TIMELINE = {
  intro: 126,
  profile: 210,
  auction: 189,
  beatsStart: 378,
  reviewStart: 378 + beatsTotal,
  reviewLen: 4260 - (378 + beatsTotal),
};

const beatFrom = (i: number) =>
  TIMELINE.beatsStart + beatFrames.slice(0, i).reduce((a, b) => a + b, 0);

/** Nicer 1-2-5 axis ticks across the visible price range. */
const makeTicks = (min: number, max: number) => {
  const lo = Math.log10(min);
  const hi = Math.log10(max);
  const span = hi - lo;
  const raw = span / 3.2;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = (norm >= 5 ? 5 : norm >= 2 ? 2 : 1) * mag;
  const out: number[] = [];
  for (let e = Math.floor(lo); e <= Math.ceil(hi) + 1; e++) {
    const base = Math.pow(10, e);
    for (const m of [1, 2, 5]) {
      const v = m * base;
      if (v > step * 0.62 && v < max / 1.05) out.push(v);
    }
  }
  return out.filter((v, i, a) => a.indexOf(v) === i).slice(0, 6);
};

const domainFor = (index: number): {domain: [number, number]; ticks: number[]} => {
  const slice = candles.slice(0, index + 1);
  const min = Math.min(...slice.map((c) => c.low));
  const max = Math.max(...slice.map((c) => c.high));
  const lo = Math.max(60, min * 0.86);
  const hi = max * 1.16;
  return {domain: [lo, hi], ticks: makeTicks(lo, hi)};
};

export const MayunKlineLife: React.FC = () => {
  const frame = useCurrentFrame();
  const reviewDomain = domainFor(candles.length - 1);

  return (
    <AbsoluteFill style={{backgroundColor: '#050508'}}>
      <Backdrop vignette={0.6} />

      <Sequence from={0} durationInFrames={TIMELINE.intro}>
        <Intro />
      </Sequence>

      <Sequence from={TIMELINE.intro} durationInFrames={TIMELINE.beatsStart - TIMELINE.intro}>
        <Profile />
      </Sequence>

      <Sequence from={TIMELINE.profile - 21} durationInFrames={TIMELINE.auction}>
        <Auction />
      </Sequence>

      {beats.map((beat, i) => {
        const index = indexOfYear(beat.year);
        if (index < 0) return null;
        const {domain, ticks} = domainFor(index);
        return (
          <Sequence
            key={beat.year}
            from={beatFrom(i)}
            durationInFrames={beatFrames[i]}
            name={`${beat.year}`}
          >
            <Terminal
              beat={beat}
              index={index}
              beatNo={i + 1}
              total={beats.length}
              beatFrames={beatFrames[i]}
              domain={domain}
              ticks={ticks}
              grow={1}
            />
          </Sequence>
        );
      })}

      <Sequence from={TIMELINE.reviewStart} durationInFrames={TIMELINE.reviewLen}>
        <Review
          domain={reviewDomain.domain}
          ticks={reviewDomain.ticks}
          totalFrames={TIMELINE.reviewLen}
        />
      </Sequence>

      {/* faint top-to-bottom shade so type never sits on a pure black edge */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 82%, rgba(0,0,0,0.4) 100%)',
          opacity: frame >= 0 ? 1 : 1,
        }}
      />
    </AbsoluteFill>
  );
};