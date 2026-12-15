# mayun-kline-life

A Remotion re-creation of the 1080×1920 vertical short **“把马云的一生画成K线”** — a stock-terminal style explainer that turns a life story into a yearly candlestick chart. Same visual grammar as the reference recording (`musk-kline-life`), retold with Jack Ma: English teacher → China Pages → Alibaba → richest man → retirement → regulatory storm → AI comeback.

Everything on screen is code: no screen recording, no stock templates, no bitmap overlays. The chart is hand-built SVG, the terminal chrome is HTML/CSS, and the whole 142-second piece renders from a single `Composition`.

```
1080 × 1920 · 30 fps · 4260 frames (142.0 s) · composition id: MayunKlineLife
```

## Quick start

```bash
npm install
npm run dev            # Remotion Studio, scrub the timeline
npm run typecheck      # tsc --noEmit
npm run render         # -> out/mayun-kline-life.mp4
npm run still -- --frame=4000   # single frame, useful when tuning layout
```

Requires Node 18+ and a Chromium that Remotion can download/launch.

## Timeline

| Time (s) | Frames | Scene |
| --- | --- | --- |
| 0 – 4.2 | 0 – 126 | Title card: three lines, gold trace in the background |
| 4.2 – 12.6 | 126 – 378 | Listing profile card; the call-auction panel docks under it from 6.3 s |
| 12.6 – 130.0 | 378 – 3900 | 18 yearly beats on the terminal |
| 130.0 – 142.0 | 3900 – 4260 | Full-cycle review, six-cell report, closing couplet |

The profile and the auction panel are on screen **together** (as in the reference): the panel slides up under the 2×3 grid, the indicative price converges 99.25 → 100.24 while a 61-bar depth equalizer breathes around a gold midline, then both lift away into the terminal.

Each yearly beat is ~6–9.6 s and re-renders the same terminal: header, quote row, MA strip, chart, stage pills, stage tabs, identity, four-row timeline, ticker tape.

## Project layout

```
src/
  index.ts            registerRoot
  Root.tsx            <Composition id="MayunKlineLife" />
  Main.tsx            timeline: which scene runs when, plus axis/domain math
  theme.ts            colours, font stacks, every y-coordinate of the layout
  data.ts             yearly OHLC, MA helpers, stages, the 18 beats and their events
  components/
    Common.tsx        backdrop, logo mark, hairline rules, ticker tape, watermark
    Chart.tsx         grid, candles, MA5/MA20, price line and tag, callouts
  scenes/
    Intro.tsx         title card
    Opening.tsx       profile card + call auction (co-visible)
    Terminal.tsx      the recurring stock-terminal layout
    Review.tsx        full-cycle chart, review report, closing couplet
```

`theme.ts` is the single place to change the palette or move the layout: every scene reads its coordinates from `L`.

## Design notes

**Palette** (sampled from the reference frames)

| Token | Value | Use |
| --- | --- | --- |
| `bg0` | `#07070A` | page background |
| `gold` | `#EDB85F` | brand, MA5, key numbers |
| `red` | `#FF3F34` | up candles, price, alerts |
| `green` | `#00D48F` | down candles |
| `blue` | `#4B7BFF` | MA20 |
| `cream` | `#F6E9CF` | converging-price gradient |

**Candles.** Red rising candles are hollow (dark fill + red stroke), green falling candles are solid — the A-share convention the reference uses. Only the active candle gets a blur filter for glow; the rest use plain strokes so 63 candles stay cheap to render.

**Scale.** The price axis is logarithmic (`100 → 11,111.11`), with 1‑2‑5 ticks. This is what makes the 2020–2022 drawdown (-74.6%) and the 2025–2026 AI melt-up fit in one frame without squashing either.

**Data.** `src/data.ts` anchors the closing level to the narrative's stated levels (1964 = 100.00, 2014 = 2,688.00, 2020 peak = 4,888.80, 2022 trough = 1,240.60, 2026 = 11,111.11 — the "Double-11" number) and interpolates the years in between in log space, then derives open/high/low deterministically. **It is a narrative device, not market data** — the piece says so on screen: `人生指数并非真实股票价格`.

**Stages.** Six tabs: 求学 / 黄页 / 阿里 / 首富 / 退隐 / 归来 (1964 / 1995 / 1999 / 2014 / 2019 / 2026). The review chart draws one gold dashed divider at 2019, separating 蓄势登顶 from 风暴归来.

**Fonts.** The reference uses a heavy CJK sans. To keep the repo free of font licences the project relies on the system stack (`Microsoft YaHei UI → PingFang SC → Noto Sans SC`) at weights 800/900. On a machine without any CJK fallback the glyphs will box out.

**Audio.** The reference has a music bed. None is shipped here: the repository is a pure visual re-creation, so `render` outputs video only. Add a track with `--audio=...` or in your NLE if you need one.

## Editing

- **Change wording / years / events** → `src/data.ts` (`beats`, `stages`, `ANCHORS`).
- **Change pacing** → each beat's `dur` (seconds) in `data.ts`; `Main.tsx` converts to frames and derives the sequence offsets and the review start automatically. Keep the total at the composition's `durationInFrames` (4260) or bump it in `Root.tsx`.
- **Change the look** → `src/theme.ts`, then re-check with `npm run still -- --frame=4000`.

## Disclaimer

Personal biography told as an analogy with a stock chart. Not investment advice, not real price data, not affiliated with any company or person depicted.