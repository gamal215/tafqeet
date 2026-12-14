# Tafqeet (تفقيط)

![Tiny dependency-free Arabic number to words (تفقيط) with correct grammar and currency support. ~2 KB gzipped. — نسخة تجريبية](assets/screenshot.png)

[العربية](README.ar.md)

> Part of a set of small, dependency-free Arabic tools: **[أدوات عربية](https://gamal215.github.io/arabic-tools/)**.

Tiny, dependency-free Arabic number-to-words with correct grammar: the right form of the counted noun after each range, dual and plural forms, gender, and currency amounts like cheques and invoices. About 5.8 KB minified (about 2 KB gzipped). Works in the browser and in Node.

There is no npm package; use the files in `dist/` straight from this repo. Download `dist/tafqeet.esm.js` and import it:

```js
import { tafqeet } from './tafqeet.esm.js';

tafqeet(25.5, { currency: 'EGP' });
// "خمسة وعشرون جنيهًا وخمسون قرشًا"
tafqeet(1234.75, { currency: 'EGP', suffix: 'فقط لا غير' });
// "ألف ومائتان وأربعة وثلاثون جنيهًا وخمسة وسبعون قرشًا فقط لا غير"
tafqeet(11);       // "أحد عشر"
tafqeet(2000);     // "ألفان"
tafqeet(0.5);      // "صفر فاصلة خمسة"
```

Script tag (download `dist/tafqeet.min.js` first):

```html
<script src="tafqeet.min.js"></script>
<script>Tafqeet.tafqeet(1000000); // "مليون"</script>
```

## Options

| Option | Values | Notes |
| --- | --- | --- |
| `currency` | `'EGP'`, `'SAR'`, `'AED'`, `'KWD'`, `'USD'`, or `{ main, sub, per }` | Adds the currency and its fractional unit (قرش, هللة, فلس, سنت). Amounts are rounded to the unit |
| `gender` | `'m'` (default), `'f'` | Gender of the counted thing, without a currency. `'f'` gives ثلاث, إحدى عشرة |
| `case` | `'nom'` (default), `'acc'` | `'acc'` gives عشرين, مائتين, ألفين, جنيهين |
| `integer` | `true` | Ignore the fractional part |
| `suffix` | string | Appended to the result, such as `'فقط لا غير'` |

A custom currency looks like this: `{ main: { one: 'جنيه', dual: 'جنيه', plural: 'جنيهات', f: false }, sub: { ... }, per: 100 }`. The `dual` field is the stem that gets ان or ين.

## Grammar it handles

| Input | Output |
| --- | --- |
| 11 | أحد عشر |
| 200 | مائتان (مائتين with `case: 'acc'`) |
| 1000 | ألف |
| 2000 | ألفان |
| 3000 | ثلاثة آلاف |
| 11000 | أحد عشر ألفًا |
| 200000 | مائتا ألف |
| 1000000 | مليون |
| 0.5 | صفر فاصلة خمسة |
| 0.5, EGP | خمسون قرشًا |
| 1, EGP | جنيه واحد |
| 2 / 3 / 11 / 100, EGP | جنيهان / ثلاثة جنيهات / أحد عشر جنيهًا / مائة جنيه |

Without a currency, a fractional part is read digit by digit after فاصلة, so leading zeros survive (3.05 is "ثلاثة فاصلة صفر خمسة"). Numbers go up to 999 quadrillion. Pass very large numbers as strings. Western, Arabic-Indic and Persian digits are accepted as input.

Notes: the counted noun follows the last part of the number (3 to 10 plural, 11 to 99 singular with tanween, anything else singular). Cheque style uses the nominative (خمسة وعشرون); use `case: 'acc'` if your sentence needs the accusative.

## Demo

Open `demo/index.html` in a browser.

## Develop

```
npm install
npm test
```

## From a CDN, without npm

jsDelivr serves this repo directly, so you can use it without cloning:

```js
import { tafqeet } from 'https://cdn.jsdelivr.net/gh/gamal215/tafqeet@main/dist/tafqeet.esm.js';
```

## License

Apache-2.0, copyright جمال أيمن (Gamal Ayman). See `LICENSE` and `NOTICE`. If you redistribute the code or a modified version, keep the `NOTICE` file and the copyright header in the files.
