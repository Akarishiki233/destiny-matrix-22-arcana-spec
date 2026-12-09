import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildMatrixFromCorners,
  calculateCoupleMatrix,
  calculatePersonalMatrix,
  reduce22,
} from '../src/index.mjs';

test('reduce22 preserves 1..22 and reduces sums above 22', () => {
  assert.equal(reduce22(1), 1);
  assert.equal(reduce22(19), 19);
  assert.equal(reduce22(22), 22);
  assert.equal(reduce22(24), 6);
  assert.equal(reduce22(29), 11);
  assert.equal(reduce22(37), 10);
  assert.throws(() => reduce22(0), RangeError);
});

test('matches canonical 1995-10-16 benchmark date', () => {
  const chart = calculatePersonalMatrix('1995-10-16');
  assert.equal(chart.points.A, 16);
  assert.equal(chart.points.B, 10);
  assert.equal(chart.points.C, 6);
  assert.equal(chart.points.D, 5);
  assert.equal(chart.points.E, 10);
  assert.deepEqual(chart.tail, [15, 20, 5]);
  assert.deepEqual(chart.loveLine, [15, 19, 4]);
  assert.deepEqual(chart.moneyLine, [4, 20, 16]);
  assert.equal(chart.detailedTimeline.length, 64);
  assert.equal(chart.chakras.length, 7);
});

test('matches verified personal fixtures (1995-07-14, 1993-02-28, 2000-01-01)', () => {
  const c1 = calculatePersonalMatrix('1995-07-14');
  assert.equal(c1.points.A, 14);
  assert.equal(c1.points.B, 7);
  assert.equal(c1.points.C, 6);
  assert.equal(c1.points.D, 9);
  assert.equal(c1.points.E, 9);
  assert.deepEqual(c1.tail, [18, 9, 9]);
  assert.deepEqual(c1.loveLine, [18, 6, 6]);
  assert.deepEqual(c1.moneyLine, [6, 21, 15]);

  const c2 = calculatePersonalMatrix('1993-02-28');
  assert.equal(c2.points.A, 10);
  assert.equal(c2.points.B, 2);
  assert.equal(c2.points.C, 22);
  assert.equal(c2.points.D, 7);
  assert.equal(c2.points.E, 5);
  assert.deepEqual(c2.tail, [12, 19, 7]);
  assert.deepEqual(c2.loveLine, [12, 6, 21]);
  assert.deepEqual(c2.moneyLine, [21, 3, 9]);

  const c3 = calculatePersonalMatrix('2000-01-01');
  assert.equal(c3.points.A, 1);
  assert.equal(c3.points.B, 1);
  assert.equal(c3.points.C, 2);
  assert.equal(c3.points.D, 4);
  assert.equal(c3.points.E, 8);
  assert.deepEqual(c3.tail, [12, 16, 4]);
  assert.deepEqual(c3.loveLine, [12, 7, 22]);
  assert.deepEqual(c3.moneyLine, [22, 5, 10]);

  const ohtani = calculatePersonalMatrix('1994-07-05');
  assert.equal(ohtani.points.A, 5);
  assert.equal(ohtani.points.B, 7);
  assert.equal(ohtani.points.C, 5);
  assert.equal(ohtani.points.D, 17);
  assert.equal(ohtani.points.E, 7);
  assert.deepEqual(ohtani.tail, [6, 5, 17]);
  assert.deepEqual(ohtani.loveLine, [6, 6, 18]);
  assert.deepEqual(ohtani.moneyLine, [18, 3, 12]);
});

test('proves exactly 26 unique Karmic Tail triplets exist across all (A, B, C) corners', () => {
  const tails = new Set();
  for (let A = 1; A <= 22; A++) {
    for (let B = 1; B <= 12; B++) {
      for (let C = 1; C <= 22; C++) {
        const D = reduce22(A + B + C);
        const chart = buildMatrixFromCorners(A, B, C, D);
        tails.add(chart.tail.join('-'));
      }
    }
  }
  assert.equal(tails.size, 26);
});

test('matches verified couple compatibility fixture and order symmetry', () => {
  const pair = calculateCoupleMatrix('1964-12-22', '1983-04-05');
  assert.equal(pair.points.A, 9);
  assert.equal(pair.points.B, 16);
  assert.equal(pair.points.C, 5);
  assert.equal(pair.points.D, 12);
  assert.equal(pair.points.E, 15);
  assert.deepEqual(pair.tail, [9, 21, 12]);
  assert.equal(pair.points.bridge, 11);
  assert.equal(pair.points.love, 20);
  assert.equal(pair.points.money, 4);
  assert.equal(pair.purpose.personal, 6);

  const reversed = calculateCoupleMatrix('1983-04-05', '1964-12-22');
  assert.deepEqual(reversed, pair);
});

test('matches verified celebrity couple compatibility matrices and order symmetry', () => {
  const expectedCouples = [
    ['Taylor Swift & Travis Kelce', '1989-12-13', '1989-10-05', 8, [21, 7, 13], [21, 5, 11], [11, 10, 8]],
    ['Zendaya & Tom Holland', '1996-09-01', '1996-06-01', 17, [12, 7, 4], [12, 19, 7], [7, 11, 4]],
    ['Beyoncé & Jay-Z', '1981-09-04', '1969-12-04', 20, [3, 4, 10], [3, 7, 13], [13, 5, 10]],
    ['Lionel Messi & Antonela Roccuzzo', '1987-06-24', '1988-02-26', 20, [12, 4, 10], [12, 5, 11], [11, 19, 8]],
    ['Cristiano Ronaldo & Georgina Rodríguez', '1985-02-05', '1994-01-27', 9, [9, 9, 9], [9, 19, 19], [19, 11, 19]],
    ['Shohei Ohtani & Mamiko Tanaka', '1994-07-05', '1996-12-11', 13, [15, 17, 20], [15, 10, 4], [4, 11, 7]],
  ];

  for (const [, dateA, dateB, E, tail, loveLine, moneyLine] of expectedCouples) {
    const ab = calculateCoupleMatrix(dateA, dateB);
    const ba = calculateCoupleMatrix(dateB, dateA);
    assert.equal(ab.points.E, E);
    assert.deepEqual(ab.tail, tail);
    assert.deepEqual(ab.loveLine, loveLine);
    assert.deepEqual(ab.moneyLine, moneyLine);
    assert.deepEqual(ba, ab);
  }
});
