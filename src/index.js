/*! tafqeet | Copyright 2026 جمال أيمن (Gamal Ayman) | SPDX-License-Identifier: Apache-2.0 */
const UM = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
const UF = ['', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع', 'عشر'];
const TENS = ['', '', 'عشر', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثمان', 'تسع'];
const SCALES = ['ألف', 'مليون', 'مليار', 'تريليون', 'كوادريليون'];
const SCALE_PL = ['آلاف', 'ملايين', 'مليارات', 'تريليونات', 'كوادريليونات'];

const dual = (stem, acc) => stem + (acc ? 'ين' : 'ان');
const tanween = (w) => w + (/ة$/.test(w) ? 'ً' : 'ًا');
const join = (a) => a.filter(Boolean).reduce((s, x) => (s ? s + ' و' + x : x), '');

// word for 1..10; f = feminine form
const unit = (n, f, acc) => {
  if (n === 2) return f ? (acc ? 'اثنتين' : 'اثنتان') : acc ? 'اثنين' : 'اثنان';
  return (f ? UF : UM)[n];
};

const teen = (r, f, acc) => {
  if (r === 11) return f ? 'إحدى عشرة' : 'أحد عشر';
  if (r === 12) return f ? (acc ? 'اثنتي' : 'اثنتا') + ' عشرة' : (acc ? 'اثني' : 'اثنا') + ' عشر';
  return f ? UF[r - 10] + ' عشرة' : UM[r - 10] + ' عشر';
};

const hundred = (h, acc) =>
  h === 1 ? 'مائة' : h === 2 ? (acc ? 'مائتين' : 'مائتان') : (h === 8 ? 'ثمان' : UF[h]) + 'مائة';

// 1..999
const group = (g, f, acc) => {
  const h = (g / 100) | 0, r = g % 100, p = [];
  if (h) p.push(hundred(h, acc));
  if (r > 0 && r <= 10) p.push(unit(r, f, acc));
  else if (r > 10 && r < 20) p.push(teen(r, f, acc));
  else if (r >= 20) {
    const u = r % 10, t = TENS[(r / 10) | 0] + (acc ? 'ين' : 'ون');
    if (u) p.push(unit(u, f, acc));
    p.push(t);
  }
  return join(p);
};

const scalePhrase = (g, s, acc) => {
  const r = g % 100, name = SCALES[s];
  if (g === 1) return name;
  if (g === 2) return dual(name, acc);
  let w = group(g, false, false);
  if (r === 2 || g === 200) w = w.replace(/ان$/, 'ا');
  if (r >= 3 && r <= 10) return w + ' ' + SCALE_PL[s];
  if (r >= 11) return w + ' ' + tanween(name);
  return w + ' ' + name;
};

const intWords = (n, f, acc) => {
  if (n === 0n) return 'صفر';
  const gs = [];
  for (let x = n; x > 0n; x /= 1000n) gs.push(Number(x % 1000n));
  if (gs.length > SCALES.length + 1) throw new RangeError('Number too large');
  const out = [];
  for (let s = gs.length - 1; s >= 0; s--) {
    if (!gs[s]) continue;
    out.push(s ? scalePhrase(gs[s], s - 1, acc) : group(gs[s], f, acc));
  }
  return join(out);
};

const N = (one, du, pl, f) => ({ one, dual: du, plural: pl, f: !!f });
export const currencies = {
  EGP: { main: N('جنيه', 'جنيه', 'جنيهات'), sub: N('قرش', 'قرش', 'قروش'), per: 100 },
  SAR: { main: N('ريال', 'ريال', 'ريالات'), sub: N('هللة', 'هللت', 'هللات', 1), per: 100 },
  AED: { main: N('درهم', 'درهم', 'دراهم'), sub: N('فلس', 'فلس', 'فلوس'), per: 100 },
  KWD: { main: N('دينار', 'دينار', 'دنانير'), sub: N('فلس', 'فلس', 'فلوس'), per: 1000 },
  USD: { main: N('دولار', 'دولار', 'دولارات'), sub: N('سنت', 'سنت', 'سنتات'), per: 100 },
};

// Count n (BigInt >= 0) of a noun: number words plus the noun in the right form.
const counted = (n, noun, acc) => {
  const f = noun.f;
  if (n === 1n) return noun.one + ' ' + (f ? 'واحدة' : 'واحد');
  if (n === 2n) return dual(noun.dual, acc);
  const r = Number(n % 100n), w = intWords(n, f, acc);
  if (r >= 3 && r <= 10) return w + ' ' + noun.plural;
  if (r >= 11) return w + ' ' + tanween(noun.one);
  return w + ' ' + noun.one;
};

const parse = (v) => {
  let s = typeof v === 'number' ? (Number.isFinite(v) ? String(v) : '') : String(v).trim();
  s = s.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 1776).replace('٫', '.');
  const m = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(s);
  if (!m) throw new TypeError('Invalid number (pass very large or exponent numbers as strings): ' + v);
  return { neg: m[1] === '-', int: BigInt(m[2]), frac: m[3] || '' };
};

/**
 * tafqeet(value, options?)
 * options.currency: 'EGP' | 'SAR' | 'AED' | 'KWD' | 'USD' | custom {main, sub, per}
 * options.gender:   'm' (default) or 'f', gender of the counted thing (no currency)
 * options.case:     'nom' (default) or 'acc' (عشرين / مائتين / ألفين)
 * options.integer:  true to ignore any fractional part (truncate)
 * options.suffix:   text appended, e.g. 'فقط لا غير'
 */
export const tafqeet = (value, o = {}) => {
  const { neg, int, frac } = parse(value);
  const acc = o.case === 'acc', f = o.gender === 'f';
  const cur = typeof o.currency === 'string' ? currencies[o.currency.toUpperCase()] : o.currency;
  if (typeof o.currency === 'string' && !cur) throw new RangeError('Unknown currency: ' + o.currency);
  let out, whole = int, sub = 0n;
  if (cur) {
    const d = String(cur.per).length - 1;
    if (!o.integer) {
      const p = frac.padEnd(d + 1, '0');
      sub = BigInt(p.slice(0, d)) + (p[d] >= '5' ? 1n : 0n);
      if (sub === BigInt(cur.per)) { sub = 0n; whole += 1n; }
    }
    const parts = [];
    if (whole > 0n || sub === 0n) parts.push(whole === 0n ? 'صفر ' + cur.main.one : counted(whole, cur.main, acc));
    if (sub > 0n) parts.push(counted(sub, cur.sub, acc));
    out = join(parts);
  } else {
    out = intWords(int, f, acc);
    if (frac && !o.integer)
      out += ' فاصلة ' + [...frac].map((c) => (c === '0' ? 'صفر' : UM[+c])).join(' ');
  }
  if (neg && (int > 0n || /[1-9]/.test(frac))) out = 'سالب ' + out;
  return o.suffix ? out + ' ' + o.suffix : out;
};
export const toWords = tafqeet;
