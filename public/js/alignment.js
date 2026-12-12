importScripts("../vendor/opencv.js");
// Modelo B → A: (x,y) → (s*x+tx,s*y+ty). Sem rotação ou deformação.
function solve(points, width, height) {
  let seed = 19;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const dist = (p, m) =>
    Math.hypot(p.a - m.s * p.x - m.tx, p.b - m.s * p.y - m.ty);
  function fit(P) {
    let a = 0,
      b = 0,
      x = 0,
      y = 0;
    for (let p of P) {
      x += p.x;
      y += p.y;
      a += p.a;
      b += p.b;
    }
    let n = P.length;
    x /= n;
    y /= n;
    a /= n;
    b /= n;
    let top = 0,
      bottom = 0;
    for (let p of P) {
      top += (p.x - x) * (p.a - a) + (p.y - y) * (p.b - b);
      bottom += (p.x - x) ** 2 + (p.y - y) ** 2;
    }
    if (bottom < 1) return null;
    let s = top / bottom;
    return { s, tx: a - s * x, ty: b - s * y };
  }
  let best = [],
    cost = Infinity;
  if (points.length < 12) return null;
  for (let k = 0; k < 350; k++) {
    let p = points[Math.floor(random() * points.length)],
      q = points[Math.floor(random() * points.length)];
    if (Math.hypot(p.x - q.x, p.y - q.y) < 100) continue;
    let m = fit([p, q]);
    if (!m || m.s < 0.65 || m.s > 1.55) continue;
    let good = [],
      sum = 0;
    for (let r of points) {
      let d = dist(r, m);
      if (d <= 3) {
        good.push(r);
        sum += d * d;
      }
    }
    if (
      good.length > best.length ||
      (good.length === best.length && sum < cost)
    ) {
      best = good;
      cost = sum;
    }
  }
  if (best.length < 8) return null;
  let m = fit(best);
  for (let t of [2.5, 2, 1.6]) {
    if (!m) return null;
    let near = points.filter((p) => dist(p, m) <= t);
    if (near.length >= 8) m = fit(near);
  }
  if (!m) return null;
  let good = points.filter((p) => dist(p, m) <= 3);
  if (!good.length) return null;
  return {
    ...m,
    inliers: good.length,
    ratio: good.length / points.length,
    rmse: Math.sqrt(
      good.reduce((n, p) => n + dist(p, m) ** 2, 0) / good.length,
    ),
    cells: new Set(
      good.map(
        (p) =>
          Math.floor((4 * p.a) / width) + 4 * Math.floor((3 * p.b) / height),
      ),
    ).size,
  };
}
function align(C, A, B) {
  let objects = [],
    own = (o) => (objects.push(o), o);
  try {
    const detector = own(new C.ORB());
    detector.setMaxFeatures(3200);
    const mask = own(new C.Mat());
    function extract(c) {
      let src = own(
          C.matFromImageData(
            c.getContext("2d").getImageData(0, 0, c.width, c.height),
          ),
        ),
        g = own(new C.Mat()),
        kp = own(new C.KeyPointVector()),
        d = own(new C.Mat());
      C.cvtColor(src, g, C.COLOR_RGBA2GRAY);
      detector.detectAndCompute(g, mask, kp, d);
      return { kp, d };
    }
    let original = B,
      k = 1;
    if (
      A.width * B.height === A.height * B.width &&
      B.width !== A.width &&
      B.width / A.width >= 0.5 &&
      B.width / A.width <= 2
    ) {
      k = A.width / B.width;
      B = new OffscreenCanvas(A.width, A.height);
      B.width = A.width;
      B.height = A.height;
      B.getContext("2d").drawImage(original, 0, 0, A.width, A.height);
    }
    let a = extract(A),
      b = extract(B),
      stats = {
        pointsA: a.kp.size(),
        pointsB: b.kp.size(),
        matches: 0,
        accepted: false,
      };
    if (Math.min(stats.pointsA, stats.pointsB) < 12) return stats;
    let matcher = own(new C.BFMatcher(C.NORM_HAMMING, false)),
      pairs = own(new C.DMatchVectorVector());
    self.postMessage({ phase: "Validando correspondências e escala…" });
    matcher.knnMatch(b.d, a.d, pairs, 2);
    let unique = new Map();
    for (let i = 0; i < pairs.size(); i++) {
      let row = pairs.get(i);
      try {
        if (row.size() < 2) continue;
        let u = row.get(0),
          v = row.get(1);
        if (
          u.distance >= 0.76 * v.distance ||
          u.distance > 64 ||
          unique.get(u.trainIdx)?.d <= u.distance
        )
          continue;
        let p = a.kp.get(u.trainIdx).pt,
          q = b.kp.get(u.queryIdx).pt;
        unique.set(u.trainIdx, {
          a: p.x,
          b: p.y,
          x: q.x,
          y: q.y,
          d: u.distance,
        });
      } finally {
        row.delete();
      }
    }
    stats.matches = unique.size;
    let m = solve([...unique.values()], A.width, A.height);
    if (!m) return stats;
    let overlap =
      (Math.max(
        0,
        Math.min(A.width, m.tx + m.s * B.width) - Math.max(0, m.tx),
      ) *
        Math.max(
          0,
          Math.min(A.height, m.ty + m.s * B.height) - Math.max(0, m.ty),
        )) /
      Math.max(A.width * A.height, B.width * B.height * m.s * m.s);
    // Evidência de uma área estática contradizendo o movimento global.
    let fixed = [...unique.values()].filter(
      (p) =>
        Math.hypot(p.a - p.x, p.b - p.y) < 1.25 &&
        Math.hypot(p.a - m.s * p.x - m.tx, p.b - m.s * p.y - m.ty) > 6,
    );
    let fixedCells = new Set(
      fixed.map((p) => Math.floor(p.a / 120) + 16 * Math.floor(p.b / 120)),
    ).size;
    let conflict = fixed.length >= 15 && fixedCells >= 3;
    // Verifica texturas periódicas sem assumir o tamanho da linha.
    function scan(c) {
      let data = c.getContext("2d").getImageData(0, 0, c.width, c.height).data,
        sum = 0,
        total = 0,
        rows = 0,
        seen = new Set(),
        step = Math.max(1, Math.floor(c.width / 230));
      for (let y = 0; y < c.height; y += 1) {
        let hash = 17,
          min = 255,
          max = 0;
        for (let x = 0; x < c.width; x += step) {
          let j = (y * c.width + x) * 4,
            v = ((data[j] + data[j + 1] + data[j + 2]) / 3) | 0;
          hash = Math.imul(hash ^ v, 16777619);
          min = Math.min(min, v);
          max = Math.max(max, v);
          sum += v;
          total++;
        }
        if (max - min > 55) {
          rows++;
          seen.add(hash);
        }
      }
      return [sum / total, rows > 80 && seen.size < 0.07 * rows];
    }
    let [la, ra] = scan(A),
      [lb, rb] = scan(B),
      repetition = ra && rb,
      theme = Math.abs(la - lb) > 100;
    let accepted =
      !conflict &&
      !repetition &&
      !theme &&
      m.inliers >= 24 &&
      (m.ratio >= 0.45 ||
        (m.inliers >= 120 &&
          m.cells >= 5 &&
          m.ratio >= 0.24 &&
          Math.abs(m.s - 1) < 0.002)) &&
      m.cells >= 4 &&
      m.rmse <= 2 &&
      overlap >= 0.5 &&
      m.s >= 0.65 &&
      m.s <= 1.55;
    return {
      ...stats,
      ...m,
      s: m.s * k,
      overlap,
      accepted,
      conflict,
      fixed: fixed.length,
      fixedCells,
      repetition,
      theme,
      normalization: k,
    };
  } finally {
    objects.reverse().forEach((o) => o.delete());
  }
}

self.onmessage = async ({ data }) => {
  try {
    const C = await self.cv;
    self.postMessage({ phase: "Procurando pontos em comum…" });
    const wrap = (im) => {
      let c = new OffscreenCanvas(im.width, im.height);
      c.getContext("2d", { willReadFrequently: true }).putImageData(im, 0, 0);
      return c;
    };
    const [a, b] = data.map(wrap);
    self.postMessage(align(C, a, b));
  } catch (e) {
    self.postMessage({ failure: true });
  }
};
