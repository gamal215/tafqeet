import test from 'node:test';
import assert from 'node:assert/strict';
import { tafqeet as t } from '../src/index.js';
import fs from 'fs';
const eq = (v, w, o) => assert.equal(t(v, o), w);
test('units and teens', () => {
  eq(0, 'صفر'); eq(1, 'واحد'); eq(2, 'اثنان'); eq(3, 'ثلاثة'); eq(10, 'عشرة');
  eq(11, 'أحد عشر'); eq(12, 'اثنا عشر'); eq(13, 'ثلاثة عشر'); eq(19, 'تسعة عشر');
  eq(3, 'ثلاث', { gender: 'f' }); eq(11, 'إحدى عشرة', { gender: 'f' }); eq(13, 'ثلاث عشرة', { gender: 'f' });
});
test('tens and compounds', () => {
  eq(20, 'عشرون'); eq(21, 'واحد وعشرون'); eq(25, 'خمسة وعشرون'); eq(99, 'تسعة وتسعون');
  eq(25, 'خمسة وعشرين', { case: 'acc' }); eq(22, 'اثنان وعشرون');
});
test('hundreds', () => {
  eq(100, 'مائة'); eq(200, 'مائتان'); eq(200, 'مائتين', { case: 'acc' }); eq(300, 'ثلاثمائة');
  eq(800, 'ثمانمائة'); eq(125, 'مائة وخمسة وعشرون'); eq(111, 'مائة وأحد عشر');
});
test('thousands and above', () => {
  eq(1000, 'ألف'); eq(2000, 'ألفان'); eq(2000, 'ألفين', { case: 'acc' }); eq(3000, 'ثلاثة آلاف');
  eq(10000, 'عشرة آلاف'); eq(11000, 'أحد عشر ألفًا'); eq(100000, 'مائة ألف');
  eq(200000, 'مائتا ألف'); eq(102000, 'مائة واثنا ألف'); eq(1001, 'ألف وواحد');
  eq(1000000, 'مليون'); eq(2000000, 'مليونان'); eq(5000000, 'خمسة ملايين'); eq(1000100, 'مليون ومائة');
  eq(1234567, 'مليون ومائتان وأربعة وثلاثون ألفًا وخمسمائة وسبعة وستون');
  eq('1000000000', 'مليار');
});
test('decimals without currency', () => {
  eq(0.5, 'صفر فاصلة خمسة'); eq('3.05', 'ثلاثة فاصلة صفر خمسة'); eq(3.5, 'ثلاثة', { integer: true });
});
test('currency', () => {
  eq('25.50', 'خمسة وعشرون جنيهًا وخمسون قرشًا', { currency: 'EGP' });
  eq(0.5, 'خمسون قرشًا', { currency: 'EGP' });
  eq(0, 'صفر جنيه', { currency: 'EGP' });
  eq(1, 'جنيه واحد', { currency: 'EGP' }); eq(2, 'جنيهان', { currency: 'EGP' });
  eq(2, 'جنيهين', { currency: 'EGP', case: 'acc' });
  eq(3, 'ثلاثة جنيهات', { currency: 'EGP' }); eq(11, 'أحد عشر جنيهًا', { currency: 'EGP' });
  eq(100, 'مائة جنيه', { currency: 'EGP' }); eq(1000, 'ألف جنيه', { currency: 'EGP' });
  eq(1000000, 'مليون جنيه', { currency: 'EGP' });
  eq('1.01', 'جنيه واحد وقرش واحد', { currency: 'EGP' });
  eq('0.03', 'ثلاثة قروش', { currency: 'EGP' });
  eq('1.999', 'جنيهان', { currency: 'EGP' });
  eq('1.2', 'ريال واحد وعشرون هللةً', { currency: 'SAR' });
  eq('0.03', 'ثلاث هللات', { currency: 'SAR' });
  eq('5.250', 'خمسة دنانير ومائتان وخمسون فلسًا', { currency: 'KWD' });
  eq(150, 'مائة وخمسون جنيهًا فقط لا غير', { currency: 'EGP', suffix: 'فقط لا غير' });
});
test('input handling', () => {
  eq('٢٥', 'خمسة وعشرون'); eq(-5, 'سالب خمسة'); eq(0, 'صفر');
  assert.throws(() => t('abc')); assert.throws(() => t(1, { currency: 'XXX' }));
  assert.throws(() => t(1e21));
});
test('browser bundle exposes global', () => {
  const code = fs.readFileSync(new URL('../dist/tafqeet.min.js', import.meta.url), 'utf8');
  const g = new Function(code + ';return Tafqeet;')();
  assert.equal(g.tafqeet(11), 'أحد عشر');
});
