import { Category, Product } from '@/types';

export interface SearchResultPayload {
  query: string;
  products: Product[];
  categories: Category[];
  total: number;
  usedTypoFallback?: boolean;
  correctedQuery?: string;
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'at',
  'by',
  'for',
  'from',
  'in',
  'into',
  'of',
  'on',
  'or',
  'the',
  'to',
  'with',
]);

// Controlled domain synonyms (bidirectional / directional to canonical terms)
const SYNONYM_MAP: Record<string, string[]> = {
  sari: ['saree'],
  saris: ['saree'],
  saree: ['sari'],
  kurta: ['panjabi', 'punjabi'],
  kurtas: ['panjabi', 'punjabi'],
  panjabi: ['punjabi', 'kurta'],
  punjabi: ['panjabi', 'kurta'],
  brow: ['eyebrow'],
  brows: ['eyebrow'],
  eyebrow: ['brow'],
  eyebrows: ['brow'],
  threading: ['eyebrow', 'brow'],
  shaping: ['eyebrow', 'brow'],
  nails: ['pedicure'],
  foot: ['pedicure'],
  feet: ['pedicure'],
  spa: ['pedicure'],
  shoe: ['shoes', 'jutti', 'juttis', 'mojari', 'footwear'],
  shoes: ['shoe', 'jutti', 'juttis', 'mojari', 'footwear'],
  jutti: ['juttis', 'mojari', 'shoes', 'footwear'],
  juttis: ['jutti', 'mojari', 'shoes', 'footwear'],
  heels: ['shoes', 'footwear'],
  sandals: ['shoes', 'footwear'],
  necklace: ['choker', 'jewelry'],
  choker: ['necklace', 'jewelry'],
  jewellery: ['jewelry'],
  jewelry: ['jewellery'],
  skincare: ['serum', 'cosmetics'],
  cosmetic: ['cosmetics'],
  makeup: ['eyeshadow'],
  pant: ['pants', 'trousers'],
  pants: ['trousers', 'pant'],
  trouser: ['trousers', 'pants'],
  trousers: ['pants', 'trouser'],
  mens: ['men'],
  men: ['mens'],
  womens: ['women', 'ladies'],
  women: ['womens', 'ladies'],
  ladies: ['women', 'womens'],
  salwar: ['suit', 'three-piece'],
  shalwar: ['suit', 'three-piece'],
  kameez: ['suit', 'three-piece'],
  kamiz: ['suit', 'three-piece'],
};

const SYNONYM_KEYS = Object.keys(SYNONYM_MAP);

// QWERTY keyboard neighbors for realistic first-letter fat-finger typo tolerance
const QWERTY_ADJACENT: Record<string, string> = {
  q: 'wa',
  w: 'qase',
  e: 'wsdr',
  r: 'edft',
  t: 'rfgy',
  y: 'tghu',
  u: 'yhji',
  i: 'ujko',
  o: 'iklp',
  p: 'ol',
  a: 'qwsz',
  s: 'qawedxz',
  d: 'werfcxs',
  f: 'ertgvcd',
  g: 'rtyhbvf',
  h: 'tyujnbg',
  j: 'yuikmnh',
  k: 'uiolmj',
  l: 'iopk',
  z: 'asx',
  x: 'zsdc',
  c: 'xdfv',
  v: 'cfgb',
  b: 'vghn',
  n: 'bhjm',
  m: 'njk',
};

function normalize(str: string): string {
  return str
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(str: string): string[] {
  const norm = normalize(str);
  return norm ? norm.split(' ').filter(Boolean) : [];
}

function stemToken(token: string): string {
  if (token.length > 4 && token.endsWith('ies')) return token.slice(0, -3) + 'y';
  if (
    token.length > 4 &&
    (token.endsWith('ches') ||
      token.endsWith('shes') ||
      token.endsWith('sses') ||
      token.endsWith('xes') ||
      token.endsWith('zes'))
  ) {
    return token.slice(0, -2);
  }
  if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) {
    return token.slice(0, -1);
  }
  return token;
}

function collapseRepeats(str: string): string {
  return str.replace(/(.)\1+/g, '$1');
}

/**
 * Optimal String Alignment (Damerau-Levenshtein) distance.
 * Treats single-character insertion, deletion, substitution, AND adjacent
 * character transposition (e.g. "sraee" -> "saree", "shrit" -> "shirt") as cost 1.
 */
function damerauLevenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const lenA = a.length;
  const lenB = b.length;
  if (!lenA) return lenB;
  if (!lenB) return lenA;

  const dp: number[][] = Array.from({ length: lenA + 1 }, () =>
    new Array<number>(lenB + 1).fill(0)
  );
  for (let i = 0; i <= lenA; i++) dp[i][0] = i;
  for (let j = 0; j <= lenB; j++) dp[0][j] = j;

  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(
        dp[i - 1][j] + 1, // deletion
        dp[i][j - 1] + 1, // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2][j - 2] + 1); // adjacent transposition
      }
      dp[i][j] = best;
    }
  }
  return dp[lenA][lenB];
}

function extractAttributeText(attributes?: Record<string, unknown>): string {
  if (!attributes) return '';
  return Object.values(attributes)
    .filter((v) => typeof v === 'string' || typeof v === 'number')
    .map((v) => String(v))
    .join(' ');
}

interface IndexedProduct {
  product: Product;
  titleNorm: string;
  titleWords: string[];
  brandNorm: string;
  brandWords: string[];
  catNorm: string;
  catWords: string[];
  parentCatNorm: string;
  parentCatWords: string[];
  attrWords: string[];
  variantWords: string[];
  descWords: string[];
}

function buildIndex(product: Product, categoryById: Map<string, Category>): IndexedProduct {
  const cat =
    product.category ||
    (product.category_id ? categoryById.get(product.category_id) : undefined);
  const parentCat = cat?.parent_id ? categoryById.get(cat.parent_id) : undefined;

  const titleNorm = normalize(product.title || '');
  const brandNorm = normalize(product.brand || '');
  const catNorm = normalize(`${cat?.name || ''} ${(cat?.slug || '').replace(/-/g, ' ')}`);
  const parentCatNorm = normalize(
    `${parentCat?.name || ''} ${(parentCat?.slug || '').replace(/-/g, ' ')}`
  );
  const attrText = extractAttributeText(product.attributes);
  const variantText = (product.variants || [])
    .map((v) => `${v.name} ${v.sku} ${extractAttributeText(v.attributes)}`)
    .join(' ');

  return {
    product,
    titleNorm,
    titleWords: tokenize(titleNorm),
    brandNorm,
    brandWords: tokenize(brandNorm),
    catNorm,
    catWords: tokenize(catNorm),
    parentCatNorm,
    parentCatWords: tokenize(parentCatNorm),
    attrWords: tokenize(attrText),
    variantWords: tokenize(variantText),
    descWords: tokenize(product.description || ''),
  };
}

/**
 * Industry-standard word-boundary & prefix match:
 * - Never matches inside the middle of unrelated words (e.g. "red" != "embroidered", "men" != "women").
 * - Allows prefix matching for typing autocomplete (e.g. "bana" -> "banarasi", "pedi" -> "pedicure").
 * - Short tokens (< 3 chars) require exact word match to avoid noise.
 */
function wordMatchQuality(token: string, words: string[]): 'exact' | 'stem' | 'prefix' | null {
  const stem = stemToken(token);

  for (const w of words) {
    if (w === token) return 'exact';
  }
  if (stem !== token) {
    for (const w of words) {
      if (w === stem || stemToken(w) === stem) return 'stem';
    }
  }
  for (const w of words) {
    if (stemToken(w) === stem) return 'stem';
  }
  if (token.length >= 3) {
    for (const w of words) {
      if (w.startsWith(token) || (stem.length >= 3 && w.startsWith(stem))) {
        return 'prefix';
      }
    }
  }
  return null;
}

function synonymMatch(token: string, words: string[]): boolean {
  const syns = SYNONYM_MAP[token] || SYNONYM_MAP[stemToken(token)];
  if (!syns) return false;
  return syns.some((syn) => wordMatchQuality(syn, words) !== null);
}

interface FuzzyMatchHit {
  distance: number;
  matchedWord: string;
}

/**
 * Industry-standard typo tolerance (Algolia/Elasticsearch thresholds):
 * - Tokens < 4 chars: 0 typos allowed (avoids noise on short words).
 * - Tokens 4-7 chars: up to 1 Damerau-Levenshtein edit (insert/delete/sub/swap).
 * - Tokens 8+ chars: up to 2 Damerau-Levenshtein edits.
 * - Handles repeated-letter typos ("peticoat" -> "petticoat", "saaaree" -> "saree", "guci" -> "gucci").
 * - Handles misspelled prefixes during live typing ("banras" -> "banarasi", "eyebrw" -> "eyebrow").
 * - Handles adjacent-key & transposed first-letter typos ("zaree" -> "saree", "asree" -> "saree").
 */
function fuzzyWordMatch(
  token: string,
  words: string[],
  allowPrefixFuzzy = true
): FuzzyMatchHit | null {
  if (token.length < 4) return null;

  const tokenStem = stemToken(token);
  const tokenCollapsed = collapseRepeats(token);
  const tokenStemCollapsed = collapseRepeats(tokenStem);
  const maxDist = token.length >= 8 ? 2 : 1;

  let best: FuzzyMatchHit | null = null;

  for (const w of words) {
    if (w.length < 4) continue;
    const wStem = stemToken(w);

    // 1. Repeated-letter normalization match (e.g. "peticoat" -> "petticoat", "saaaree" -> "saree")
    if (
      tokenCollapsed.length >= 3 &&
      (collapseRepeats(w) === tokenCollapsed ||
        collapseRepeats(wStem) === tokenStemCollapsed)
    ) {
      if (!best || 1 < best.distance) {
        best = { distance: 1, matchedWord: w };
      }
      continue;
    }

    // First-character guard for short 4-5 char words to prevent unrelated matches (e.g. "coat" vs "boat")
    const sameFirst = w[0] === token[0];
    const swappedFirstTwo =
      w.length >= 2 && token.length >= 2 && w[0] === token[1] && w[1] === token[0];
    const adjacentFirst =
      token.length >= 5 && Boolean(QWERTY_ADJACENT[token[0]]?.includes(w[0]));

    if (token.length <= 5 && !sameFirst && !swappedFirstTwo && !adjacentFirst) {
      continue;
    }

    // 2. Full-word & stem Damerau-Levenshtein distance
    const minLenDiff = Math.min(
      Math.abs(w.length - token.length),
      Math.abs(wStem.length - tokenStem.length),
      Math.abs(wStem.length - token.length),
      Math.abs(w.length - tokenStem.length)
    );
    if (minLenDiff <= maxDist) {
      const dist = Math.min(
        damerauLevenshtein(token, w),
        damerauLevenshtein(tokenStem, wStem),
        damerauLevenshtein(token, wStem),
        damerauLevenshtein(tokenStem, w)
      );
      const allowed =
        dist === 1 ||
        (dist <= maxDist && (sameFirst || swappedFirstTwo || adjacentFirst));
      if (allowed && (!best || dist < best.distance)) {
        best = { distance: dist, matchedWord: w };
      }
    }

    // 3. Misspelled prefix match for live typing on core fields (e.g. "banras" -> "banarasi", "eyebrw" -> "eyebrow")
    if (
      allowPrefixFuzzy &&
      token.length >= 5 &&
      w.length > token.length &&
      (sameFirst || swappedFirstTwo)
    ) {
      const prefSame = w.slice(0, token.length);
      const prefPlus = w.slice(0, Math.min(w.length, token.length + 1));
      const dPref = Math.min(
        damerauLevenshtein(token, prefSame),
        damerauLevenshtein(token, prefPlus)
      );
      if (dPref <= 1 && (!best || 1.2 < best.distance)) {
        best = { distance: 1.2, matchedWord: w };
      }
    }
  }

  return best;
}

function fuzzySynonymMatch(token: string, primaryWords: string[]): FuzzyMatchHit | null {
  const keyMatch = fuzzyWordMatch(token, SYNONYM_KEYS);
  if (!keyMatch) return null;

  const syns = SYNONYM_MAP[keyMatch.matchedWord];
  if (!syns) return null;

  const hasTarget = syns.some((syn) => wordMatchQuality(syn, primaryWords) !== null);
  if (!hasTarget) return null;

  return {
    distance: keyMatch.distance + 0.5,
    matchedWord: keyMatch.matchedWord,
  };
}

function getQueryTokens(rawQuery: string): string[] {
  const all = tokenize(rawQuery);
  const meaningful = all.filter((t) => !STOP_WORDS.has(t));
  return meaningful.length > 0 ? meaningful : all;
}

interface ScoreDetail {
  score: number;
  exactTitle: boolean;
  primaryHits: number;
  totalTokens: number;
  matchedTokens: string[];
}

function evaluateProduct(
  idx: IndexedProduct,
  qNorm: string,
  tokens: string[],
  mode: 'strict' | 'description' | 'fuzzy'
): ScoreDetail {
  if (!tokens.length) {
    return { score: 0, exactTitle: false, primaryHits: 0, totalTokens: 0, matchedTokens: [] };
  }

  let score = 0;
  let primaryHits = 0;
  let matchedCount = 0;
  const matchedTokens: string[] = [];
  const exactTitle = idx.titleNorm === qNorm;

  // Strong phrase bonuses
  if (exactTitle) score += 400;
  else if (idx.titleNorm.startsWith(qNorm)) score += 180;
  else if (qNorm.length >= 3 && ` ${idx.titleNorm} `.includes(` ${qNorm} `)) score += 120;

  if (idx.brandNorm === qNorm) score += 160;
  else if (idx.brandNorm.startsWith(qNorm)) score += 80;

  if (idx.catNorm === qNorm || idx.catWords.includes(qNorm)) score += 110;
  else if (idx.parentCatNorm && idx.parentCatWords.includes(qNorm)) score += 70;

  const primaryWords = [
    ...idx.titleWords,
    ...idx.brandWords,
    ...idx.catWords,
    ...idx.parentCatWords,
    ...idx.attrWords,
    ...idx.variantWords,
  ];

  for (const token of tokens) {
    let tokenScore = 0;
    let hitPrimary = false;
    let resolvedToken = token;

    const titleMatch = wordMatchQuality(token, idx.titleWords);
    if (titleMatch === 'exact') {
      tokenScore += 60;
      hitPrimary = true;
    } else if (titleMatch === 'stem') {
      tokenScore += 52;
      hitPrimary = true;
    } else if (titleMatch === 'prefix') {
      tokenScore += 42;
      hitPrimary = true;
      if (mode === 'fuzzy') {
        const expanded = idx.titleWords.find((w) => w.startsWith(token));
        if (expanded) resolvedToken = expanded;
      }
    }

    const brandMatch = wordMatchQuality(token, idx.brandWords);
    if (brandMatch === 'exact') {
      tokenScore += 48;
      hitPrimary = true;
    } else if (brandMatch === 'stem') {
      tokenScore += 40;
      hitPrimary = true;
    } else if (brandMatch === 'prefix') {
      tokenScore += 32;
      hitPrimary = true;
    }

    const catMatch = wordMatchQuality(token, idx.catWords);
    if (catMatch === 'exact') {
      tokenScore += 44;
      hitPrimary = true;
    } else if (catMatch === 'stem') {
      tokenScore += 38;
      hitPrimary = true;
    } else if (catMatch === 'prefix') {
      tokenScore += 28;
      hitPrimary = true;
    }

    const parentMatch = wordMatchQuality(token, idx.parentCatWords);
    if (parentMatch === 'exact' || parentMatch === 'stem') {
      tokenScore += 26;
      hitPrimary = true;
    } else if (parentMatch === 'prefix') {
      tokenScore += 18;
      hitPrimary = true;
    }

    const attrMatch = wordMatchQuality(token, idx.attrWords);
    if (attrMatch === 'exact' || attrMatch === 'stem') {
      tokenScore += 24;
      hitPrimary = true;
    } else if (attrMatch === 'prefix') {
      tokenScore += 14;
      hitPrimary = true;
    }

    const variantMatch = wordMatchQuality(token, idx.variantWords);
    if (variantMatch === 'exact' || variantMatch === 'stem') {
      tokenScore += 20;
      hitPrimary = true;
    }

    // Controlled synonym matching on primary fields only
    if (!hitPrimary && synonymMatch(token, primaryWords)) {
      tokenScore += 32;
      hitPrimary = true;
    }

    // Description word-boundary match ONLY allowed in 'description' mode (fallback)
    if (tokenScore === 0 && mode === 'description') {
      const descMatch = wordMatchQuality(token, idx.descWords);
      if (descMatch === 'exact' || descMatch === 'stem') {
        tokenScore += 10;
      }
    }

    // Typo tolerance ONLY allowed in 'fuzzy' mode (fallback when strict & description return 0)
    if (tokenScore === 0 && mode === 'fuzzy') {
      const titleFuzzy = fuzzyWordMatch(token, idx.titleWords, true);
      const brandFuzzy = fuzzyWordMatch(token, idx.brandWords, true);
      const catFuzzy = fuzzyWordMatch(token, idx.catWords, true);
      const parentFuzzy = fuzzyWordMatch(token, idx.parentCatWords, false);
      const attrFuzzy = fuzzyWordMatch(token, idx.attrWords, false);
      const variantFuzzy = fuzzyWordMatch(token, idx.variantWords, false);

      let bestHit: FuzzyMatchHit | null = null;
      const consider = (hit: FuzzyMatchHit | null, basePoints: number) => {
        if (!hit) return;
        const points = Math.max(8, Math.round(basePoints - (hit.distance - 1) * 12));
        tokenScore += points;
        hitPrimary = true;
        if (!bestHit || hit.distance < bestHit.distance) {
          bestHit = hit;
        }
      };

      consider(titleFuzzy, 32);
      consider(brandFuzzy, 28);
      consider(catFuzzy, 26);
      consider(parentFuzzy, 18);
      consider(attrFuzzy, 16);
      consider(variantFuzzy, 14);

      if (!hitPrimary) {
        const synFuzzy = fuzzySynonymMatch(token, primaryWords);
        if (synFuzzy) {
          tokenScore += Math.max(10, Math.round(22 - (synFuzzy.distance - 1) * 8));
          hitPrimary = true;
          bestHit = synFuzzy;
        }
      }

      if (bestHit !== null) {
        resolvedToken = (bestHit as FuzzyMatchHit).matchedWord;
      }
    }

    if (tokenScore > 0) {
      matchedCount += 1;
      if (hitPrimary) primaryHits += 1;
      score += tokenScore;
      matchedTokens.push(resolvedToken);
    }
  }

  // STRICT AND SEMANTICS: Every meaningful token MUST match!
  if (matchedCount < tokens.length) {
    return { score: 0, exactTitle: false, primaryHits: 0, totalTokens: tokens.length, matchedTokens: [] };
  }

  // Slight boost if featured (tie-breaker only)
  if (idx.product.is_featured) score += 1;

  return { score, exactTitle, primaryHits, totalTokens: tokens.length, matchedTokens };
}

/**
 * Head-noun Category Intent Scoping:
 * - "dress" -> Dresses only (excludes "Dress Shirt", "Dress Trousers")
 * - "saree" / "sraee" -> Sarees only (excludes "Saree Blouse", "Saree Petticoat")
 * - "blouse" / "saree blouse" -> Blouses only (excludes "Saree with Blouse Piece")
 * - Top-level departments ("men", "women", "cosmetics") are NOT narrowed to a single child.
 */
function applyHeadNounCategoryIntent<T extends { product: Product }>(
  results: T[],
  effectiveTokens: string[],
  categories: Category[]
): T[] {
  if (results.length <= 1 || effectiveTokens.length === 0) return results;

  const headToken = effectiveTokens[effectiveTokens.length - 1];
  const topDepartments = categories.filter((c) => !c.parent_id);
  const isDepartmentHead = topDepartments.some((dept) => {
    const deptWords = tokenize(dept.name);
    const m = wordMatchQuality(headToken, deptWords);
    return m === 'exact' || m === 'stem' || synonymMatch(headToken, deptWords);
  });

  if (isDepartmentHead) return results;

  const leafCategories = categories.filter((c) => Boolean(c.parent_id));
  const directIntentIds = new Set<string>();
  const synonymIntentIds = new Set<string>();

  for (const cat of leafCategories) {
    const catNameWords = tokenize(cat.name);
    const match = wordMatchQuality(headToken, catNameWords);
    if (match === 'exact' || match === 'stem') {
      directIntentIds.add(cat.id);
    } else if (synonymMatch(headToken, catNameWords)) {
      synonymIntentIds.add(cat.id);
    }
  }

  const intentCategoryIds = directIntentIds.size > 0 ? directIntentIds : synonymIntentIds;
  if (intentCategoryIds.size === 0) return results;

  const intentScoped = results.filter(
    (r) => r.product.category_id && intentCategoryIds.has(r.product.category_id)
  );
  return intentScoped.length > 0 ? intentScoped : results;
}

export function scoreProduct(product: Product, rawQuery: string): number {
  const qNorm = normalize(rawQuery);
  const tokens = getQueryTokens(rawQuery);
  if (!qNorm || !tokens.length) return 0;

  const idx = buildIndex(product, new Map());
  return evaluateProduct(idx, qNorm, tokens, 'strict').score;
}

export function searchCatalog(
  products: Product[],
  categories: Category[],
  rawQuery: string,
  options?: {
    categorySlug?: string;
    minPrice?: number;
    maxPrice?: number;
    sortBy?: 'relevance' | 'price_asc' | 'price_desc' | 'savings';
  }
): SearchResultPayload {
  const query = rawQuery.trim();
  const qNorm = normalize(query);
  const tokens = getQueryTokens(query);

  const categoryById = new Map<string, Category>();
  for (const c of categories) {
    categoryById.set(c.id, c);
  }

  let usedTypoFallback = false;
  let correctedQuery: string | undefined;
  let effectiveTokensForCategories = tokens;
  let scored: { product: Product; score: number; exactTitle: boolean }[] = [];

  if (!query || !tokens.length) {
    scored = products.map((product) => ({
      product,
      score: product.is_featured ? 10 : 1,
      exactTitle: false,
    }));
  } else {
    const indexed = products.map((p) => buildIndex(p, categoryById));

    // Tier 1: Strict primary-field word-boundary/prefix AND match (highest precision)
    let tierResults = indexed
      .map((idx) => ({
        product: idx.product,
        ...evaluateProduct(idx, qNorm, tokens, 'strict'),
      }))
      .filter((r) => r.score > 0);

    // Exact-title cutoff: when an exact product title matches, return ONLY exact-title matches
    const exactMatches = tierResults.filter((r) => r.exactTitle);
    if (exactMatches.length > 0) {
      tierResults = exactMatches;
    } else if (tierResults.length > 1) {
      tierResults = applyHeadNounCategoryIntent(tierResults, tokens, categories);
    }

    // Tier 2: Whole-word description fallback ONLY when Tier 1 returns 0 results
    if (tierResults.length === 0) {
      tierResults = indexed
        .map((idx) => ({
          product: idx.product,
          ...evaluateProduct(idx, qNorm, tokens, 'description'),
        }))
        .filter((r) => r.score > 0);
    }

    // Tier 3: Industry-standard Damerau-Levenshtein typo tolerance ONLY when Tiers 1 & 2 return 0
    if (tierResults.length === 0) {
      tierResults = indexed
        .map((idx) => ({
          product: idx.product,
          ...evaluateProduct(idx, qNorm, tokens, 'fuzzy'),
        }))
        .filter((r) => r.score > 0);

      if (tierResults.length > 0) {
        usedTypoFallback = true;
        tierResults.sort((a, b) => b.score - a.score);
        const topMatchedTokens = tierResults[0].matchedTokens;
        if (topMatchedTokens.length === tokens.length) {
          effectiveTokensForCategories = topMatchedTokens;
          const candidateCorrection = topMatchedTokens.join(' ');
          if (candidateCorrection !== tokens.join(' ')) {
            correctedQuery = candidateCorrection;
          }
          tierResults = applyHeadNounCategoryIntent(tierResults, topMatchedTokens, categories);
        }
      }
    }

    // Tier 4: Missing-space compound word splitting (e.g. "maxidress" -> "maxi dress", "sareeblouse" -> "saree blouse")
    if (tierResults.length === 0 && tokens.length === 1 && tokens[0].length >= 6) {
      const compound = tokens[0];
      let bestSplitResults: typeof tierResults = [];
      let bestSplitTokens: string[] = [];
      let bestSplitScore = 0;

      for (const mode of ['strict', 'fuzzy'] as const) {
        for (let i = 3; i <= compound.length - 3; i++) {
          const left = compound.slice(0, i);
          const right = compound.slice(i);
          if (mode === 'fuzzy' && (left.length < 4 || right.length < 4)) continue;

          const splitTokens = [left, right];
          const splitNorm = `${left} ${right}`;
          const candidate = indexed
            .map((idx) => ({
              product: idx.product,
              ...evaluateProduct(idx, splitNorm, splitTokens, mode),
            }))
            .filter((r) => r.score > 0);

          if (candidate.length > 0) {
            candidate.sort((a, b) => b.score - a.score);
            const topScore = candidate[0].score;
            if (topScore > bestSplitScore) {
              bestSplitScore = topScore;
              bestSplitResults = candidate;
              bestSplitTokens =
                candidate[0].matchedTokens.length === 2 ? candidate[0].matchedTokens : splitTokens;
            }
          }
        }
        if (bestSplitResults.length > 0) break;
      }

      if (bestSplitResults.length > 0) {
        usedTypoFallback = true;
        effectiveTokensForCategories = bestSplitTokens;
        correctedQuery = bestSplitTokens.join(' ');
        tierResults = applyHeadNounCategoryIntent(bestSplitResults, bestSplitTokens, categories);
      }
    }

    scored = tierResults.map(({ product, score, exactTitle }) => ({
      product,
      score,
      exactTitle,
    }));
  }

  // Filter by category (supports both parent department and subcategory slugs)
  if (options?.categorySlug && options.categorySlug !== 'all') {
    const targetCat = categories.find((c) => c.slug === options.categorySlug);
    if (targetCat) {
      const allowedIds = new Set<string>([targetCat.id]);
      categories
        .filter((c) => c.parent_id === targetCat.id)
        .forEach((c) => allowedIds.add(c.id));
      scored = scored.filter(
        ({ product }) =>
          (product.category_id && allowedIds.has(product.category_id)) ||
          product.category?.slug === options.categorySlug
      );
    }
  }

  // Price filters
  if (options?.minPrice !== undefined) {
    scored = scored.filter(({ product }) => product.price >= options.minPrice!);
  }
  if (options?.maxPrice !== undefined) {
    scored = scored.filter(({ product }) => product.price <= options.maxPrice!);
  }

  // Sorting
  const sortBy = options?.sortBy || 'relevance';
  scored.sort((a, b) => {
    switch (sortBy) {
      case 'price_asc':
        return a.product.price - b.product.price;
      case 'price_desc':
        return b.product.price - a.product.price;
      case 'savings': {
        const savA = a.product.compare_at_price
          ? (a.product.compare_at_price - a.product.price) / a.product.compare_at_price
          : 0;
        const savB = b.product.compare_at_price
          ? (b.product.compare_at_price - b.product.price) / b.product.compare_at_price
          : 0;
        return savB - savA;
      }
      case 'relevance':
      default:
        return b.score - a.score;
    }
  });

  // Matching categories for autocomplete (uses effective corrected tokens if typo fallback triggered)
  const matchingCategories =
    qNorm && effectiveTokensForCategories.length > 0
      ? categories
          .filter((c) => {
            const catWords = tokenize(`${c.name} ${c.slug.replace(/-/g, ' ')}`);
            return effectiveTokensForCategories.every(
              (t) => wordMatchQuality(t, catWords) !== null || synonymMatch(t, catWords)
            );
          })
          .slice(0, 5)
      : [];

  return {
    query,
    products: scored.map((s) => s.product),
    categories: matchingCategories,
    total: scored.length,
    usedTypoFallback,
    correctedQuery,
  };
}
