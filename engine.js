// SherSense's toy quant engine. Pure functions, no DOM, no dependencies.

export const START_CASH = 20000;
export const CURRENCY = 'ASH';
export const HISTORY_LENGTH = 60;
export const MAX_HISTORY = 72;
export const TIMEFRAMES = { '1D': 13, '1W': 36, '1M': 64 };

export const FACTORS = [
  { key: 'ishq', label: 'Ishq', urdu: 'عشق', hint: 'love, desire and the beloved', color: '#F08B7A' },
  { key: 'gham', label: 'Gham', urdu: 'غم', hint: 'sorrow, pain and heartache', color: '#84A9FF' },
  { key: 'josh', label: 'Josh', urdu: 'جوش', hint: 'spirit, selfhood and defiance', color: '#F2B84B' },
  { key: 'falsafa', label: 'Falsafa', urdu: 'فلسفہ', hint: 'thought, fate and big questions', color: '#BFA8FF' },
  { key: 'masti', label: 'Masti', urdu: 'مستی', hint: 'joy, spring and the garden', color: '#86DBA5' },
  { key: 'hijr', label: 'Hijr', urdu: 'ہجر', hint: 'separation, memory and waiting', color: '#F2A066' },
];

// Deliberately broad: one word can point to more than one feeling.
export const LEXICON = {
  ishq: [
    'عشق', 'محبت', 'پیار', 'پرم', 'پریم', 'پریت', 'دل', 'دلدار', 'صنم', 'حسن', 'وفا',
    'خواہش', 'خواہشیں', 'آرزو', 'تمنا', 'ارمان', 'چاہ', 'محبوب', 'یار',
    'ishq', 'mohabbat', 'muhabbat', 'pyar', 'pyaar', 'dil', 'dildar', 'sanam',
    'husn', 'wafa', 'khwahish', 'khwahishen', 'khwahishein', 'khwahishon',
    'khwahishe', 'aarzoo', 'arzoo', 'tamanna', 'tamannaa', 'armaan', 'arman',
    'chaah', 'chah', 'mahbub', 'mahboob', 'yaar', 'prem', 'preet', 'pirit',
    'love', 'heart', 'desire', 'desires', 'beloved', 'romance', 'romantic',
  ],
  gham: [
    'غم', 'درد', 'دکھ', 'اداسی', 'رنج', 'اشک', 'آنسو', 'گریہ', 'زخم', 'بیماری',
    'ماتم', 'سوگ', 'داغ', 'قہر', 'بےقراری', 'بےچینی', 'اجڑے', 'اجڑا', 'روتا',
    'روتی', 'رونا', 'ارمان',
    'gham', 'ghamgeen', 'dard', 'dukh', 'udaas', 'udasi', 'ranj', 'ashk',
    'aansu', 'ansu', 'giriya', 'zakhm', 'bimari', 'beemari', 'matam', 'soag',
    'dagh', 'qehar', 'qahar', 'beqarari', 'beqarar', 'bechaini', 'ujre',
    'ujra', 'ujray', 'rota', 'rote', 'roti', 'rona', 'armaan', 'arman',
    'pain', 'sorrow', 'sad', 'sadness', 'grief', 'weep', 'weeps', 'cry',
    'cries', 'tears', 'wound',
  ],
  josh: [
    'خودی', 'خود', 'تقدیر', 'مقدر', 'قسمت', 'نصیب', 'ہمت', 'جرات', 'بلند',
    'انقلاب', 'آزادی', 'آزاد', 'قوت', 'خون', 'شعلہ', 'بغاوت', 'فتح', 'کوشش',
    'منزل', 'امتحان', 'امتحاں', 'دم', 'ارادہ', 'عزم', 'جوش',
    'khudi', 'khudee', 'khud', 'taqdeer', 'taqdir', 'muqaddar', 'muqadar',
    'qismat', 'naseeb', 'himmat', 'jurrat', 'jurat', 'buland', 'inquilab',
    'inqilab', 'azadi', 'aazadi', 'azaad', 'azad', 'quwwat', 'quwat', 'khoon',
    'khun', 'shola', 'baghawat', 'baghavat', 'fateh', 'koshish', 'manzil',
    'imtihan', 'imtihaan', 'dam', 'irada', 'azm', 'josh',
    'rise', 'rising', 'rebel', 'rebellion', 'courage', 'defiance', 'destiny',
    'decree', 'fate', 'will', 'self', 'power', 'strength', 'challenge',
    'challenges', 'trial', 'trials', 'test', 'tests', 'freedom', 'revolution',
  ],
  falsafa: [
    'جہاں', 'دنیا', 'حقیقت', 'خیال', 'خواب', 'ستارے', 'ستاروں', 'آسمان', 'سوال',
    'فلسفہ', 'راز', 'وجود', 'جنت', 'تقدیر', 'قسمت', 'نصیب', 'عالم', 'پائیدار',
    'ناپائیدار', 'زندگی', 'موت', 'حیات', 'تدبیر', 'تدبیریں', 'دوا', 'خدا', 'سوچ',
    'عقل', 'فکر',
    'jahan', 'jahaan', 'duniya', 'duniyan', 'haqiqat', 'haqeeqat', 'khayal',
    'khayaal', 'khwab', 'khawab', 'khwaab', 'sitare', 'sitaare', 'sitaron',
    'sitaaron', 'aasman', 'aasmaan', 'sawal', 'sawaal', 'falsafa', 'falsafah',
    'raaz', 'raz', 'wajood', 'wujud', 'jannat', 'taqdeer', 'taqdir', 'qismat',
    'naseeb', 'aalam', 'alam', 'paayedar', 'payedar', 'paayedaa', 'paayedaar',
    'zindagi', 'maut', 'hayaat', 'tadbir', 'tadbeer', 'tadbiren', 'tadbeeren',
    'dawa', 'dawaa', 'dava', 'khuda', 'khudaa', 'soch', 'aql', 'fikr', 'wonder',
    'world', 'truth', 'reality', 'dream', 'dreams', 'stars', 'sky', 'question',
    'questions', 'paradise', 'fate', 'destiny', 'existence', 'unstable',
    'fragile', 'philosophy', 'thought', 'thoughts', 'remedy', 'cure', 'god',
    'future',
  ],
  masti: [
    'گل', 'باغ', 'گلشن', 'چمن', 'بہار', 'خوش', 'خوشی', 'ہنسی', 'مسکراہٹ', 'مسکرا',
    'رنگ', 'جام', 'ساقی', 'شباب', 'پودا', 'پودے', 'پتہ', 'پتے', 'بوٹا', 'بوٹے',
    'اچھا', 'اچھی', 'حسین',
    'gul', 'bagh', 'baagh', 'gulshan', 'chaman', 'bahar', 'bahaar', 'khush',
    'khushi', 'hansi', 'muskura', 'muskurahat', 'rang', 'jam', 'saqi',
    'shabab', 'boota', 'buta', 'boote', 'butay', 'patta', 'patte', 'patton',
    'poda', 'poday', 'paudha', 'achha', 'achchha', 'acchha', 'accha', 'acha',
    'achhi', 'acchi',
    'happy', 'joy', 'smile', 'smiles', 'spring', 'garden', 'rose', 'flower',
    'flowers', 'leaf', 'leaves', 'beautiful', 'lovely', 'good',
  ],
  hijr: [
    'ہجر', 'فراق', 'جدائی', 'دوری', 'انتظار', 'یاد', 'تنہائی', 'تنہا', 'رات',
    'اجڑے', 'اجڑا', 'ویران', 'رخصت',
    'hijr', 'firaq', 'judai', 'judaai', 'juda', 'judaa', 'doori', 'duri',
    'intezar', 'intezaar', 'yaad', 'tanhai', 'tanha', 'tanhaai', 'raat',
    'raaten', 'ujre', 'ujra', 'ujray', 'veeran', 'virana', 'separation',
    'apart', 'distance', 'missing', 'lonely', 'loneliness', 'nights', 'night',
    'wait', 'waiting', 'absence', 'empty', 'ruins', 'ruined',
  ],
};

const URDU_RE = /[\u0600-\u06FF]/;
const ARABIC_MARKS_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const DIRECTION_MARKS_RE = /[\u200B-\u200F\u202A-\u202E]/g;

/** Fold diacritics, punctuation, case and common Urdu letter variants for matching. */
export function normalizeText(input) {
  return String(input ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(ARABIC_MARKS_RE, '')
    .replace(/\u064A/g, '\u06CC')
    .replace(/\u0643/g, '\u06A9')
    .replace(/\u0647/g, '\u06C1')
    .replace(DIRECTION_MARKS_RE, ' ')
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const NORMALIZED_LEXICON = Object.fromEntries(
  FACTORS.map((factor) => [
    factor.key,
    [...new Set(LEXICON[factor.key].map(normalizeText).filter(Boolean))],
  ]),
);

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function round1(value) {
  return Math.round(value * 10) / 10;
}

export function round2(value) {
  return Math.round(value * 100) / 100;
}

function tokenMatches(token, term) {
  // Exact matches first; longer stems may absorb a plural or suffix.
  // The five-letter minimum keeps words like "khud" from swallowing "khuda".
  return token === term || (term.length >= 5 && token.startsWith(term));
}

function scoreFromHits(hits) {
  if (hits <= 0) return 10;
  const table = [10, 42, 64, 80, 90, 97];
  return table[Math.min(hits, 5)];
}

function commonSuffixLength(a, b) {
  let count = 0;
  while (count < a.length && count < b.length && a[a.length - 1 - count] === b[b.length - 1 - count]) {
    count += 1;
  }
  return count;
}

export function scoreTier(score) {
  if (score >= 68) {
    return { key: 'bluechip', label: 'Blue chip', tone: 'up', blurb: 'The model wants this on the main board.' };
  }
  if (score >= 60) {
    return { key: 'strong', label: 'Strong', tone: 'up', blurb: 'A confident listing with a few rough edges.' };
  }
  if (score >= 50) {
    return { key: 'solid', label: 'Solid', tone: 'gold', blurb: 'Respectable. A sharper image or a cleaner echo could lift it.' };
  }
  if (score >= 40) {
    return { key: 'speculative', label: 'Speculative', tone: 'down', blurb: 'Promising words, early stage. Size the position with care.' };
  }
  return { key: 'penny', label: 'Penny sher', tone: 'down', blurb: 'Cheap for a reason, or simply misunderstood.' };
}

export function priceSignal(gapPct) {
  if (gapPct > 10) return { key: 'strong-buy', label: 'Strong buy', tone: 'up' };
  if (gapPct > 3) return { key: 'buy', label: 'Buy', tone: 'up' };
  if (gapPct >= -3) return { key: 'hold', label: 'Hold', tone: 'gold' };
  if (gapPct >= -10) return { key: 'pricey', label: 'Pricey', tone: 'down' };
  return { key: 'overpriced', label: 'Overpriced', tone: 'down' };
}

/**
 * Read a couplet and turn its words and shape into a toy quant profile.
 * Works with Urdu script, Roman Urdu, or any mixture the lexicon recognises.
 */
export function analyzeVerse(input) {
  const raw = String(input ?? '').trim();
  const normalized = normalizeText(raw);
  const tokens = normalized ? normalized.split(' ') : [];
  const wordCount = tokens.length;

  const rawLines = raw
    .split(/\r?\n|\/|\||؛/)
    .map((line) => line.trim())
    .filter(Boolean);

  const lineTokenCounts = rawLines
    .map((line) => normalizeText(line).split(' ').filter(Boolean).length)
    .filter((count) => count > 0);

  let lineBalance = 0.72;
  if (wordCount === 0) {
    lineBalance = 0;
  } else if (lineTokenCounts.length >= 2) {
    const ratios = [];
    for (let i = 0; i < lineTokenCounts.length - 1; i += 1) {
      const a = lineTokenCounts[i];
      const b = lineTokenCounts[i + 1];
      ratios.push(Math.min(a, b) / Math.max(a, b));
    }
    lineBalance = ratios.reduce((sum, value) => sum + value, 0) / ratios.length;
  }

  let echo = 0;
  if (lineTokenCounts.length >= 2) {
    const firstTokens = normalizeText(rawLines[0]).split(' ').filter(Boolean);
    const secondTokens = normalizeText(rawLines[1]).split(' ').filter(Boolean);
    const lastA = firstTokens[firstTokens.length - 1] || '';
    const lastB = secondTokens[secondTokens.length - 1] || '';
    if (lastA && lastB) {
      if (lastA === lastB) {
        echo = 1;
      } else {
        const common = commonSuffixLength(lastA, lastB);
        echo = clamp((common / Math.min(lastA.length, lastB.length)) * 0.9, 0, 1);
      }
    }
  }

  const uniqueRatio = wordCount ? new Set(tokens).size / wordCount : 0;
  const structure = wordCount
    ? clamp(45 * lineBalance + 30 * echo + 25 * Math.min(1, uniqueRatio / 0.8), 0, 100)
    : 0;

  const matchedMap = new Map();
  let totalSignals = 0;

  const factors = FACTORS.map((factor) => {
    const terms = NORMALIZED_LEXICON[factor.key];
    let hits = 0;

    for (const token of tokens) {
      const matchedTerm = terms.find((term) => tokenMatches(token, term));
      if (!matchedTerm) continue;
      hits += 1;
      if (!matchedMap.has(token)) {
        matchedMap.set(token, { term: token, factorKey: factor.key, factorLabel: factor.label, color: factor.color, count: 0 });
      }
      const entry = matchedMap.get(token);
      if (entry.factorKey === factor.key) entry.count += 1;
    }

    totalSignals += hits;
    return {
      ...factor,
      score: scoreFromHits(hits),
      hits,
    };
  });

  const sorted = [...factors].sort((a, b) => b.score - a.score);
  const top = sorted[0]?.score ?? 0;
  const top3Avg = sorted.slice(0, 3).reduce((sum, factor) => sum + factor.score, 0) / 3;
  const factorAvg = factors.reduce((sum, factor) => sum + factor.score, 0) / factors.length;
  const signalDensity = Math.min(100, totalSignals * 12);

  const fairValue = wordCount
    ? clamp(
        Math.round(
          0.30 * top +
            0.18 * top3Avg +
            0.12 * factorAvg +
            0.16 * signalDensity +
            0.24 * structure,
        ),
        0,
        100,
      )
    : 0;

  const target = wordCount ? round1(48 + 1.65 * fairValue) : 0;
  const matchedTerms = [...matchedMap.values()].sort((a, b) => b.count - a.count || a.term.localeCompare(b.term));

  return {
    input: raw,
    wordCount,
    uniqueRatio,
    lineCount: rawLines.length,
    lineBalance,
    echo,
    structure,
    totalSignals,
    factors,
    topFactors: sorted.slice(0, 3),
    matchedTerms,
    fairValue,
    target,
    tier: scoreTier(fairValue),
  };
}

// ---------------------------------------------------------------------------
// Deterministic synthetic market
// ---------------------------------------------------------------------------

export function hashString(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussian(rng) {
  const u = Math.max(rng(), 1e-9);
  const v = Math.max(rng(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function emotionVolatility(analysis) {
  const byKey = Object.fromEntries(analysis.factors.map((factor) => [factor.key, factor.score]));
  const emotional = (byKey.ishq || 0) + (byKey.gham || 0) + (byKey.hijr || 0);
  return 0.014 + 0.018 * Math.min(1, emotional / 210);
}

/**
 * Build one synthetic price history per couplet. Each series is a mean-reverting
 * random walk around the model target, with volatility tied to the feeling mix.
 */
export function createMarket(verses) {
  return verses.map((verse) => {
    const analysis = analyzeVerse(verse.roman);
    const target = analysis.target;
    const volatility = emotionVolatility(analysis);
    const rng = mulberry32(hashString(`${verse.ticker}:shersense:v1`));

    const rawHistory = [];
    let price = target * (0.9 + rng() * 0.2);
    rawHistory.push(price);

    for (let i = 1; i < HISTORY_LENGTH; i += 1) {
      const shock = gaussian(rng);
      price = price + 0.05 * (target - price) + price * volatility * shock;
      price = clamp(price, 8, 5000);
      rawHistory.push(price);
    }

    const openPrice = rawHistory[rawHistory.length - 13];
    const history = rawHistory.map(round1);

    return {
      ...verse,
      analysis,
      target,
      volatility,
      rng,
      openPrice: round1(openPrice),
      price: history[history.length - 1],
      history,
    };
  });
}

/** Advance one synthetic tick. Kept gentle so the tape moves without going wild. */
export function stepAsset(asset) {
  const shock = gaussian(asset.rng);
  const next =
    asset.price +
    0.035 * (asset.target - asset.price) +
    asset.price * asset.volatility * 0.45 * shock;
  asset.price = round1(clamp(next, 8, 5000));
  asset.history.push(asset.price);
  if (asset.history.length > MAX_HISTORY) asset.history.shift();
  return asset;
}

export function changePct(asset) {
  return asset.openPrice ? (asset.price / asset.openPrice - 1) * 100 : 0;
}

export function gapPct(asset) {
  return asset.price ? (asset.target / asset.price - 1) * 100 : 0;
}

export function portfolioStats(assets, cash, positions) {
  let marketValue = 0;
  let invested = 0;
  for (const asset of assets) {
    const position = positions[asset.ticker];
    if (!position) continue;
    marketValue += position.qty * asset.price;
    invested += position.qty * position.avg;
  }
  const equity = cash + marketValue;
  const totalPnl = equity - START_CASH;
  return {
    cash,
    marketValue,
    invested,
    equity,
    totalPnl,
    returnPct: (totalPnl / START_CASH) * 100,
    positionCount: Object.keys(positions).length,
  };
}
