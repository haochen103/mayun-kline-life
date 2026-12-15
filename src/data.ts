/**
 * Data model for the "Jack Ma life as a K-line" terminal.
 *
 * The yearly OHLC series is *reconstructed*: it is anchored to the narrative
 * price levels of the reference piece (IPO 100.00, the 2020-2022 drawdown,
 * the 11,111.11 "Double-11" close) and interpolated in log space in between.
 * It is a narrative device, not real market data — the piece itself says so
 * in its footer.
 */

export type Candle = {
  year: number;
  open: number;
  high: number;
  low: number;
  close: number;
  up: boolean;
};

const START_YEAR = 1964;
const END_YEAR = 2026;

/** Closing level per year that the narrative pins explicitly. */
const ANCHORS: Record<number, number> = {
  1964: 100.0,
  1976: 104.2,
  1982: 92.4, // first gaokao failure, math score 1
  1984: 118.6, // third attempt, Hangzhou Normal Institute
  1988: 126.8,
  1992: 141.2, // Haibo translation agency
  1995: 186.0, // Seattle, first touch of the internet
  1997: 168.4, // China Pages stalls, moves north to MOFTEC
  1999: 233.3, // Alibaba founded, 18 founders
  2000: 402.5, // SoftBank $20M in six minutes
  2003: 512.8, // Taobao incubated during SARS
  2004: 588.2, // Alipay spun out
  2007: 1024.0, // B2B listing in HK
  2008: 806.4, // financial crisis
  2009: 866.4, // first Double-11
  2012: 1210.5, // Tmall rebrand
  2014: 2688.0, // NYSE bell, richest man in China
  2016: 3105.2, // eWTP, rural teachers
  2019: 4096.0, // steps down as chairman
  2020: 4888.8, // Ant IPO peak, Bund speech
  2021: 2010.4, // 18.2bn antitrust fine
  2022: 1240.6, // trough: -74.6% from the 2020 high
  2023: 1520.3, // quiet return, 1+6+N split
  2024: 1988.6,
  2025: 4021.7, // AI cloud surge, back on campus
  2026: 11111.11, // "Double-11" close, +11,011% vs IPO
};

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

const anchorYears = Object.keys(ANCHORS)
  .map(Number)
  .sort((a, b) => a - b);

/** Deterministic close series, log-interpolated between anchors. */
const closes: number[] = (() => {
  const out: number[] = [];
  for (let y = START_YEAR; y <= END_YEAR; y++) {
    const exact = ANCHORS[y];
    if (exact !== undefined) {
      out.push(exact);
      continue;
    }
    let i = 0;
    while (anchorYears[i + 1] < y) i++;
    const a = anchorYears[i];
    const b = anchorYears[i + 1] ?? a;
    const t = b === a ? 0 : (y - a) / (b - a);
    const log = Math.log(ANCHORS[a]) + (Math.log(ANCHORS[b] ?? ANCHORS[a]) - Math.log(ANCHORS[a])) * t;
    const wiggle = 1 + (hash(y * 3.7) - 0.5) * 0.22 * Math.sin(Math.PI * t);
    out.push(Math.round(Math.exp(log) * wiggle * 100) / 100);
  }
  return out;
})();

export const candles: Candle[] = closes.map((close, i) => {
  const year = START_YEAR + i;
  const prev = i === 0 ? 100 : closes[i - 1];
  // small overnight gap so candles read as a continuous session, not a sawtooth
  const open = i === 0 ? 100 : Math.round(prev * (1 + (hash(year * 1.7) - 0.5) * 0.05) * 100) / 100;
  const hi = Math.max(open, close) * (1 + hash(year * 5.1) * 0.085);
  const lo = Math.min(open, close) * (1 - hash(year * 9.3) * 0.085);
  return {
    year,
    open: i === 0 ? 100 : open,
    close,
    high: Math.round(hi * 100) / 100,
    low: Math.round(lo * 100) / 100,
    up: close >= open,
  };
});

export const indexOfYear = (y: number) => candles.findIndex((c) => c.year === y);

export const ma = (n: number, upto: number) => {
  const from = Math.max(0, upto - n + 1);
  const slice = candles.slice(from, upto + 1);
  return slice.reduce((s, c) => s + c.close, 0) / slice.length;
};

export const fmt = (v: number) =>
  v >= 1000
    ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : v.toFixed(2);

export const fmtInt = (v: number) => Math.round(v).toLocaleString('en-US');

export type Stage = {
  name: string;
  from: number;
  /** index into candles array, inclusive */
  upto: number;
};

export const stages: Stage[] = [
  { name: '求学', from: 1964, upto: indexOfYear(1994) },
  { name: '黄页', from: 1995, upto: indexOfYear(1998) },
  { name: '阿里', from: 1999, upto: indexOfYear(2013) },
  { name: '首富', from: 2014, upto: indexOfYear(2018) },
  { name: '退隐', from: 2019, upto: indexOfYear(2025) },
  { name: '归来', from: 2026, upto: indexOfYear(2026) },
];

export const stageIndexForYear = (y: number) => {
  let idx = 0;
  stages.forEach((s, i) => {
    if (y >= s.from) idx = i;
  });
  return idx;
};

export type Beat = {
  year: number;
  age: number;
  ageUnit: string;
  tagline: string;
  identity: string;
  identitySuffix: string;
  /** seconds this beat is on screen */
  dur: number;
  events: { year: number; title: string; desc: string }[];
  callout?: { title: string; desc: string; anchor: number };
};

export const beats: Beat[] = [
  {
    year: 1964,
    age: 0,
    ageUnit: '岁',
    tagline: '杭州敲钟上市',
    identity: '新生儿',
    identitySuffix: '马云',
    dur: 6.6,
    events: [
      { year: 1964, title: '杭州开盘', desc: '生于评弹艺人之家，发行价 100.00' },
      { year: 1964, title: '上市首日', desc: '开盘 100.00，全天零波动，无人问津' },
      { year: 1964, title: '初始股本', desc: '一副评弹世家的嗓子，一副打架不服输的骨头' },
      { year: 1964, title: '做市商', desc: '父亲马来法跑曲艺团，家里现金流紧巴巴' },
    ],
  },
  {
    year: 1982,
    age: 18,
    ageUnit: '岁',
    tagline: '高考数学只考1分',
    identity: '落榜复读生',
    identitySuffix: '马云',
    dur: 6.0,
    events: [
      { year: 1982, title: '首战高考数学 1 分', desc: '落榜后蹬三轮送书，白天干活夜里复读' },
      { year: 1976, title: '西湖边免费导游', desc: '给外国游客当向导练英语，一练就是九年' },
      { year: 1982, title: '第一次破发', desc: '人生指数跌破发行价，市场无人看好' },
      { year: 1964, title: '杭州开盘', desc: '生于评弹艺人之家，发行价 100.00' },
    ],
    callout: { title: '首战高考数学 1 分', desc: '落榜后蹬三轮送书，白天干活夜里复读', anchor: 1982 },
  },
  {
    year: 1984,
    age: 20,
    ageUnit: '岁',
    tagline: '三战高考逆袭',
    identity: '杭师院英语系学生',
    identitySuffix: '马云',
    dur: 6.0,
    events: [
      { year: 1984, title: '三战高考考入杭师院', desc: '数学 89 分，差本科线 5 分破格录取' },
      { year: 1982, title: '首战高考数学 1 分', desc: '落榜后蹬三轮送书，白天干活夜里复读' },
      { year: 1984, title: '学生会主席', desc: '英语系尖子，校园里的活跃分子' },
      { year: 1976, title: '西湖边免费导游', desc: '给外国游客当向导练英语，一练就是九年' },
    ],
    callout: { title: '三战高考考入杭师院', desc: '数学 89 分，差本科线 5 分破格录取', anchor: 1984 },
  },
  {
    year: 1992,
    age: 28,
    ageUnit: '岁',
    tagline: '第一次下海',
    identity: '海博翻译社社长',
    identitySuffix: '马云',
    dur: 6.2,
    events: [
      { year: 1992, title: '创办海博翻译社', desc: '首月营收 700 房租 2000，卖鲜花袜子补贴' },
      { year: 1988, title: '毕业任教', desc: '杭州电子工业学院英语老师，月薪 89 元' },
      { year: 1992, title: '第一次现金流转正', desc: '翻译社三年扭亏，学会小生意的账本' },
      { year: 1984, title: '三战高考考入杭师院', desc: '数学 89 分，破格录取' },
    ],
    callout: { title: '创办海博翻译社', desc: '首月营收 700 房租 2000，卖鲜花袜子补贴', anchor: 1992 },
  },
  {
    year: 1995,
    age: 31,
    ageUnit: '岁',
    tagline: '西雅图初触互联网',
    identity: '中国黄页创始人',
    identitySuffix: '马云',
    dur: 6.0,
    events: [
      { year: 1995, title: '西雅图第一次上网', desc: '搜索 China 一无所获，看见了一个时代' },
      { year: 1995, title: '创办中国黄页', desc: '凑 2 万元把中国企业搬上网，被当成骗子' },
      { year: 1992, title: '创办海博翻译社', desc: '首月营收 700 元房租 2000 元' },
      { year: 1994, title: '外教口语班', desc: '杭州夜校教英语，攒下第一桶人脉' },
    ],
    callout: { title: '西雅图第一次上网', desc: '搜索 China 一无所获，看见了一个时代', anchor: 1995 },
  },
  {
    year: 1997,
    age: 33,
    ageUnit: '岁',
    tagline: '黄页折戟北上',
    identity: '外经贸部网站负责人',
    identitySuffix: '马云',
    dur: 6.0,
    events: [
      { year: 1997, title: '加盟外经贸部', desc: '带队北上建官方站点，体制内施展不开' },
      { year: 1995, title: '创办中国黄页', desc: '凑 2 万元把中国企业搬上网，被当成骗子' },
      { year: 1997, title: '黄页被合资架空', desc: '第一次创业出局，学会股权与控制权' },
      { year: 1998, title: '长城饭店的告别', desc: '离京前夜痛哭，约定回杭州再干一场' },
    ],
    callout: { title: '黄页折戟 · 带队北上', desc: '体制内做网站施展不开，决意回杭州再创业', anchor: 1997 },
  },
  {
    year: 1999,
    age: 35,
    ageUnit: '岁',
    tagline: '湖畔花园十八罗汉',
    identity: '阿里巴巴创始人',
    identitySuffix: '马云',
    dur: 6.8,
    events: [
      { year: 1999, title: '湖畔花园创立阿里巴巴', desc: '18 人凑 50 万，对着摄像机讲了两个小时' },
      { year: 1999, title: '让天下没有难做的生意', desc: 'B2B 帮中小企业把货卖到全世界' },
      { year: 1997, title: '加盟外经贸部', desc: '带队北上建官方站点，体制内施展不开' },
      { year: 1995, title: '创办中国黄页', desc: '凑 2 万元把中国企业搬上网' },
    ],
    callout: { title: '湖畔花园创立阿里巴巴', desc: '18 人凑 50 万，誓做 102 年的企业', anchor: 1999 },
  },
  {
    year: 2000,
    age: 36,
    ageUnit: '岁',
    tagline: '六分钟拿下孙正义',
    identity: '拿到船票的创始人',
    identitySuffix: '马云',
    dur: 6.4,
    events: [
      { year: 2000, title: '软银 $2000 万到账', desc: '六分钟演讲打动孙正义，寒冬里备足粮草' },
      { year: 2000, title: '高盛领投 $500 万', desc: '第一笔机构钱，账上终于不慌' },
      { year: 2000, title: '西湖论剑', desc: '把金庸请到杭州，武侠花名从此进阿里' },
      { year: 1999, title: '湖畔花园创立阿里巴巴', desc: '18 人凑 50 万起家' },
    ],
    callout: { title: '软银 $2000 万到账', desc: '六分钟演讲打动孙正义，寒冬里备足粮草', anchor: 2000 },
  },
  {
    year: 2003,
    age: 39,
    ageUnit: '岁',
    tagline: '非典封闭孵化淘宝',
    identity: '淘宝秘密项目负责人',
    identitySuffix: '马云',
    dur: 7.4,
    events: [
      { year: 2003, title: '非典隔离 · 全员在家办公', desc: '一名员工确诊，500 人隔离，业务一天没停' },
      { year: 2003, title: '湖畔花园秘密孵化淘宝', desc: '封闭开发对标 eBay，免费三年换市场' },
      { year: 2004, title: '支付宝独立', desc: '担保交易解决信任，电商任督二脉打通' },
      { year: 2000, title: '软银 $2000 万到账', desc: '六分钟演讲打动孙正义' },
    ],
    callout: { title: '非典封闭 · 秘密孵化淘宝', desc: '500 人隔离业务不停，免费三年打 eBay', anchor: 2003 },
  },
  {
    year: 2007,
    age: 43,
    ageUnit: '岁',
    tagline: 'B2B 赴港敲钟',
    identity: '上市公司董事局主席',
    identitySuffix: '马云',
    dur: 6.0,
    events: [
      { year: 2007, title: '阿里 B2B 港交所上市', desc: '募资 $17 亿，冻结资金 4500 亿创纪录' },
      { year: 2005, title: '雅虎 $10 亿换股', desc: '拿下雅虎中国，也埋下控制权伏笔' },
      { year: 2006, title: '淘宝击败 eBay', desc: '免费模式胜出，eBay 退出中国 C2C' },
      { year: 2004, title: '支付宝独立', desc: '担保交易解决信任问题' },
    ],
    callout: { title: '阿里 B2B 港交所上市', desc: '募资 $17 亿，冻结资金 4500 亿创纪录', anchor: 2007 },
  },
  {
    year: 2009,
    age: 45,
    ageUnit: '岁',
    tagline: '第一届双十一',
    identity: '购物节缔造者',
    identitySuffix: '马云',
    dur: 6.0,
    events: [
      { year: 2009, title: '首届双十一 5200 万', desc: '27 个品牌试水，光棍节变成全球购物节' },
      { year: 2008, title: '金融危机过冬', desc: '“冬天来了”全员信，B2B 股价一度破发' },
      { year: 2009, title: '阿里云成立', desc: '王坚带队写飞天，被骂了八年骗子' },
      { year: 2007, title: '阿里 B2B 港交所上市', desc: '募资 $17 亿' },
    ],
    callout: { title: '首届双十一 5200 万', desc: '27 个品牌试水，光棍节变成全球购物节', anchor: 2009 },
  },
  {
    year: 2014,
    age: 50,
    ageUnit: '岁',
    tagline: '纽交所敲钟登顶首富',
    identity: '中国首富',
    identitySuffix: '马云',
    dur: 7.2,
    events: [
      { year: 2014, title: '纽交所史上最大 IPO', desc: '募资 $250 亿，敲钟的是八个普通用户' },
      { year: 2014, title: '登顶中国首富', desc: '身家超 $200 亿，“梦想还是要有的”' },
      { year: 2013, title: '卸任 CEO', desc: '48 岁交棒陆兆禧，转身做董事局主席' },
      { year: 2012, title: '淘宝商城更名天猫', desc: '双十一单日 191 亿，吓傻华尔街' },
    ],
    callout: { title: '纽交所史上最大 IPO', desc: '募资 $250 亿，敲钟的是八个普通用户', anchor: 2014 },
  },
  {
    year: 2016,
    age: 52,
    ageUnit: '岁',
    tagline: 'eWTP 与乡村教师',
    identity: '乡村教师代言人',
    identitySuffix: '马云',
    dur: 6.2,
    events: [
      { year: 2016, title: '提出 eWTP', desc: '一年飞 800 小时，把中小企业写进 G20' },
      { year: 2016, title: '乡村教师奖启动', desc: '每年腊八在三亚给乡村老师颁奖' },
      { year: 2015, title: '双十一 912 亿', desc: '晚会办进水立方，购物节成为国民仪式' },
      { year: 2014, title: '纽交所史上最大 IPO', desc: '募资 $250 亿' },
    ],
    callout: { title: '提出 eWTP 全球买全球卖', desc: '一年飞 800 小时，把中小企业写进 G20', anchor: 2016 },
  },
  {
    year: 2019,
    age: 55,
    ageUnit: '岁',
    tagline: '卸任主席回归教育',
    identity: '马老师',
    identitySuffix: '马云',
    dur: 6.0,
    events: [
      { year: 2019, title: '正式卸任董事局主席', desc: '“换个江湖，青山不改绿水长流”' },
      { year: 2018, title: '宣布传承计划', desc: '提前一年交棒张勇，合伙人制度接棒' },
      { year: 2019, title: '重回讲台', desc: '乡村教育、非洲创业基金，名片改回马老师' },
      { year: 2016, title: '提出 eWTP', desc: '把中小企业写进 G20' },
    ],
    callout: { title: '正式卸任董事局主席', desc: '“换个江湖，青山不改绿水长流”', anchor: 2019 },
  },
  {
    year: 2020,
    age: 56,
    ageUnit: '岁',
    tagline: '外滩演讲风暴',
    identity: '风口浪尖的退休教师',
    identitySuffix: '马云',
    dur: 7.0,
    events: [
      { year: 2020, title: '外滩金融峰会演讲', desc: '21 分钟炮轰监管，舆论海啸随之而来' },
      { year: 2020, title: '蚂蚁 IPO 紧急暂停', desc: '$370 亿史上最大 IPO 临门叫停' },
      { year: 2020, title: '人生指数见顶 4,888.8', desc: '巅峰即拐点，此后两年极限回撤' },
      { year: 2019, title: '正式卸任董事局主席', desc: '“换个江湖，青山不改绿水长流”' },
    ],
    callout: { title: '外滩演讲 · 蚂蚁 IPO 暂停', desc: '21 分钟演讲引来监管风暴，巅峰即拐点', anchor: 2020 },
  },
  {
    year: 2022,
    age: 58,
    ageUnit: '岁',
    tagline: '罚单之后海外蛰伏',
    identity: '低调的务农人',
    identitySuffix: '马云',
    dur: 6.0,
    events: [
      { year: 2021, title: '反垄断罚单 182.28 亿', desc: '“二选一”落幕，平台经济进入新周期' },
      { year: 2022, title: '海外看农业看渔业', desc: '荷兰温室、日本养殖、泰国果园，销声匿迹' },
      { year: 2022, title: '极限回撤 -74.6%', desc: '从 4,888.8 跌到 1,240.6，至暗时刻' },
      { year: 2020, title: '外滩金融峰会演讲', desc: '21 分钟炮轰监管，舆论海啸随之而来' },
    ],
    callout: { title: '罚单之后 · 海外蛰伏', desc: '看农业看渔业，把身影藏进温室与果园', anchor: 2022 },
  },
  {
    year: 2023,
    age: 59,
    ageUnit: '岁',
    tagline: '低调回国启动变革',
    identity: '重返杭州的创始人',
    identitySuffix: '马云',
    dur: 6.0,
    events: [
      { year: 2023, title: '低调回国现身云谷学校', desc: '谈 ChatGPT：教育要换一条赛道' },
      { year: 2023, title: '阿里 1+6+N 分拆', desc: '24 年最大组织变革，各业务自负盈亏' },
      { year: 2023, title: '内网发声支持改革', desc: '“改的是坏习惯，坚持的是好文化”' },
      { year: 2022, title: '海外看农业看渔业', desc: '荷兰温室、日本养殖、泰国果园' },
    ],
    callout: { title: '低调回国 · 1+6+N 变革', desc: '24 年最大组织变革，各业务自负盈亏', anchor: 2023 },
  },
  {
    year: 2026,
    age: 62,
    ageUnit: '岁',
    tagline: 'AI 主升 · 归来仍是老师',
    identity: 'AI 时代的马老师',
    identitySuffix: '马云',
    dur: 9.6,
    events: [
      { year: 2026, title: '通义千问跻身第一梯队', desc: '阿里云 AI 收入连年三位数增长' },
      { year: 2026, title: '频繁现身园区与讲台', desc: '给年轻工程师讲课，谈 AI 与教育的未来' },
      { year: 2025, title: 'AI 云主升启动', desc: '股价与人气双双回暖，人生指数破 4000' },
      { year: 2023, title: '阿里 1+6+N 分拆', desc: '24 年最大组织变革' },
    ],
    callout: { title: '通义千问跻身第一梯队', desc: '阿里云 AI 收入连年三位数增长', anchor: 2026 },
  },
];

export const stageLabel = (i: number) => `${['求学', '黄页', '阿里', '首富', '退隐', '归来'][i]}阶段`;