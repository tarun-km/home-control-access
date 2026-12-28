// Dynamic time warping between two feature sequences. Lets a phrase said
// slowly match the same phrase said quickly, which matters for dysarthric and
// ALS speech where timing varies a lot between attempts.

function dist(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    s += d * d;
  }
  return Math.sqrt(s);
}

/**
 * Length-normalised DTW distance with a Sakoe-Chiba band.
 * @param {ArrayLike<number>[]} a
 * @param {ArrayLike<number>[]} b
 * @param {number} [band] fraction of the longer sequence (0.35 allows a lot of tempo change)
 */
export function dtwDistance(a, b, band = 0.35) {
  const n = a.length;
  const m = b.length;
  if (n === 0 || m === 0) return Infinity;
  const w = Math.max(Math.abs(n - m), Math.ceil(Math.max(n, m) * band));
  let prev = new Float64Array(m + 1).fill(Infinity);
  let cur = new Float64Array(m + 1).fill(Infinity);
  prev[0] = 0;
  for (let i = 1; i <= n; i++) {
    cur.fill(Infinity);
    const center = Math.round((i * m) / n);
    const lo = Math.max(1, center - w);
    const hi = Math.min(m, center + w);
    for (let j = lo; j <= hi; j++) {
      const cost = dist(a[i - 1], b[j - 1]);
      const best = Math.min(prev[j], cur[j - 1], prev[j - 1]);
      cur[j] = cost + best;
    }
    [prev, cur] = [cur, prev];
  }
  return prev[m] / (n + m);
}
