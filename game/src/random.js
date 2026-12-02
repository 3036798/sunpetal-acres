// A tiny seeded random source, so the screenshot scenes and the daily
// weeds always come out the same way for the same seed.
export function makeRandom(seed) {
  let value = seed >>> 0;
  if (value === 0) value = 0x9e3779b9;
  return function next() {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickIndex(random, count) {
  return Math.floor(random() * count);
}
