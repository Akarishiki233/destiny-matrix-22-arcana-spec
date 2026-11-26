/**
 * Deterministic 22-Major-Arcana Natalia Ladini Destiny Matrix Reference Engine
 * Live interactive implementation: https://birthmatrixcalc.com/
 */

const digitSum = (value) =>
  [...String(value)].reduce((sum, digit) => sum + Number(digit), 0);

/**
 * Standard base-22 Arcana reduction rule:
 * Numbers 1..22 remain unchanged; values > 22 sum their decimal digits repeatedly.
 */
export function reduce22(value) {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new RangeError('Expected a positive integer.');
  }
  let current = value;
  while (current > 22) {
    current = digitSum(current);
  }
  return current;
}

function parseIsoDate(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate || '');
  if (!match) {
    throw new RangeError('Expected an ISO calendar date formatted as YYYY-MM-DD.');
  }
  const [year, month, day] = match.slice(1).map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    year < 1900 ||
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new RangeError('Invalid Gregorian calendar date (must be >= 1900-01-01).');
  }
  return { year, month, day, iso: isoDate };
}

function buildDetailedTimeline(corners) {
  const milestones = [];
  for (let index = 0; index < 8; index++) {
    const startAge = index * 10;
    const endAge = startAge + 10;
    const pStart = corners[index];
    const pEnd = corners[(index + 1) % 8];
    const pMid5 = reduce22(pStart + pEnd);
    const pMid2_5 = reduce22(pStart + pMid5);
    const pMid7_5 = reduce22(pMid5 + pEnd);
    milestones.push(
      { ageLabel: `${startAge}`, minAge: startAge, maxAge: startAge + 1, value: pStart },
      { ageLabel: `${startAge + 1}-${startAge + 2}`, minAge: startAge + 1, maxAge: startAge + 2.5, value: reduce22(pStart + pMid2_5) },
      { ageLabel: `${startAge + 2.5}`, minAge: startAge + 2.5, maxAge: startAge + 3.5, value: pMid2_5 },
      { ageLabel: `${startAge + 3.5}-${startAge + 4}`, minAge: startAge + 3.5, maxAge: startAge + 5, value: reduce22(pMid2_5 + pMid5) },
      { ageLabel: `${startAge + 5}`, minAge: startAge + 5, maxAge: startAge + 6, value: pMid5 },
      { ageLabel: `${startAge + 6}-${startAge + 7}`, minAge: startAge + 6, maxAge: startAge + 7.5, value: reduce22(pMid5 + pMid7_5) },
      { ageLabel: `${startAge + 7.5}`, minAge: startAge + 7.5, maxAge: startAge + 8.5, value: pMid7_5 },
      { ageLabel: `${startAge + 8.5}-${endAge}`, minAge: startAge + 8.5, maxAge: endAge, value: reduce22(pMid7_5 + pEnd) },
    );
  }
  return milestones;
}

function mergeTimeline(first, second) {
  return first.map((slot, index) => ({
    ...slot,
    value: reduce22(slot.value + second[index].value),
  }));
}

export function purposeAxes(A, B, C, D) {
  const sky = reduce22(B + D);
  const earth = reduce22(A + C);
  return { sky, earth, personal: reduce22(sky + earth) };
}

function describeMatrix(points, first, second) {
  const { A, B, C, D, F, G, H, I } = points;
  const { sky, earth, personal } = purposeAxes(A, B, C, D);
  const male = reduce22(F + H);
  const female = reduce22(G + I);
  const social = reduce22(male + female);
  const general = reduce22(personal + social);
  const planetary = reduce22(social + general);
  points.purpose = personal;

  const anchors = ['A', 'F', 'B', 'G', 'C', 'H', 'D', 'I'];
  const cycles = anchors.map((key, index) => ({
    key,
    age: index * 10,
    value: points[key],
  }));

  const detailedTimeline = first
    ? mergeTimeline(first.detailedTimeline, second.detailedTimeline)
    : buildDetailedTimeline(anchors.map((key) => points[key]));

  const chakraPairs = [
    [A, B],
    [points.aFar, points.bFar],
    [points.aNear, points.bNear],
    [points.aInner, points.bInner],
    [points.E, points.E],
    [points.cNear, points.dNear],
    [C, D],
  ];
  const chakras = chakraPairs.map(([body, energy]) => ({
    body,
    energy,
    emotions: reduce22(body + energy),
  }));

  return {
    points,
    purpose: { sky, earth, male, female, personal, social, general, planetary },
    cycles,
    tail: [points.dNear, points.dFar, D],
    talent: [B, points.bFar, points.bNear],
    loveLine: [points.dNear, points.love, points.bridge],
    moneyLine: [points.bridge, points.money, points.cNear],
    detailedTimeline,
    chakras,
  };
}

/**
 * Derive a complete 22-Arcana matrix from the four outer corners (A, B, C, D).
 */
export function buildMatrixFromCorners(A, B, C, D) {
  const E = reduce22(A + B + C + D);
  const F = reduce22(A + B);
  const G = reduce22(B + C);
  const H = reduce22(C + D);
  const I = reduce22(D + A);
  const E2 = reduce22(F + G + H + I);
  const E3 = reduce22(E + E2);
  const points = { A, B, C, D, E, E2, E3, F, G, H, I };

  ['F', 'G', 'H', 'I'].forEach((point, index) => {
    const near = 'JKLM'[index];
    points[near] = reduce22(points[point] + E2);
    points[`${point.toLowerCase()}Far`] = reduce22(points[point] + points[near]);
  });

  for (const axis of 'ABCD') {
    const key = axis.toLowerCase();
    points[`${key}Near`] = reduce22(points[axis] + E);
    points[`${key}Far`] = reduce22(points[axis] + points[`${key}Near`]);
    points[`${key}Inner`] = reduce22(points[`${key}Near`] + E);
  }

  points.bridge = reduce22(points.cNear + points.dNear);
  points.love = reduce22(points.bridge + points.dNear);
  points.money = reduce22(points.bridge + points.cNear);

  return describeMatrix(points);
}

/**
 * Calculate a full personal Destiny Matrix from a Gregorian ISO date (YYYY-MM-DD).
 */
export function calculatePersonalMatrix(isoDate) {
  const date = parseIsoDate(isoDate);
  const A = reduce22(date.day);
  const B = reduce22(date.month);
  const C = reduce22(digitSum(date.year));
  const D = reduce22(A + B + C);
  return {
    date,
    ...buildMatrixFromCorners(A, B, C, D),
  };
}

/**
 * Calculate a symmetrical Couple Compatibility Matrix from two ISO dates.
 */
export function calculateCoupleMatrix(firstIso, secondIso) {
  const first = calculatePersonalMatrix(firstIso);
  const second = calculatePersonalMatrix(secondIso);
  const points = Object.fromEntries(
    Object.entries(first.points)
      .filter(([key]) => key !== 'purpose')
      .map(([key, value]) => [key, reduce22(value + second.points[key])]),
  );
  const combined = describeMatrix(points, first, second);
  return {
    ...combined,
    jointAncestral: { F: points.F, G: points.G, H: points.H, I: points.I },
    tailCode: combined.tail.join('-'),
  };
}
