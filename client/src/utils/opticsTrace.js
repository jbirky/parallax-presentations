// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Ray diagrams' optics (opticsDiagram.js has the element): its parts, the
// light that enters, where every ray goes, and where the images form.
// Lengths in cm, y up, the optical axis along y = 0. Pure, so the server's
// checks (server/mcp/shared.js) run it too.

const D2R = Math.PI / 180
const EPS = 1e-7
const add = (a, b) => [a[0] + b[0], a[1] + b[1]]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
const mul = (a, k) => [a[0] * k, a[1] * k]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
const cross = (a, b) => a[0] * b[1] - a[1] * b[0]
const len = a => Math.hypot(a[0], a[1])
const norm = a => { const l = len(a); return l > 0 ? [a[0] / l, a[1] / l] : [1, 0] }
const uvec = deg => [Math.cos(deg * D2R), Math.sin(deg * D2R)]
const angOf = v => Math.atan2(v[1], v[0]) / D2R
const perp = v => [-v[1], v[0]]

// ---------- Glass: Cauchy's n(λ) = A + B/λ², λ in µm. Close to the real
// materials across the visible, which is all a diagram needs.
const GLASSES = {
  water: { name: 'Water', A: 1.3242, B: 0.00306 },
  acrylic: { name: 'Acrylic', A: 1.4793, B: 0.00449 },
  crown: { name: 'Crown glass', A: 1.5046, B: 0.0042 },
  flint: { name: 'Flint glass', A: 1.67, B: 0.00743 },
  diamond: { name: 'Diamond', A: 2.3818, B: 0.0121 },
}
const D_LINE = 589.3
function indexOf(medium, lam) {
  if (medium == null) return 1
  if (typeof medium === 'number') return medium
  const g = GLASSES[medium]
  if (!g) return 1
  const um = (lam || D_LINE) / 1000
  return g.A + g.B / (um * um)
}
const dispersive = m => typeof m === 'string' && GLASSES[m] && GLASSES[m].B > 0
// White light, as seven wavelengths from red to violet
const SPECTRUM = [680, 630, 590, 555, 515, 475, 430]
function lamColor(l) {
  let r = 0, g = 0, b = 0
  if (l < 440) { r = -(l - 440) / 60; b = 1 } else if (l < 490) { g = (l - 440) / 50; b = 1 } else if (l < 510) { g = 1; b = -(l - 510) / 20 } else if (l < 580) { r = (l - 510) / 70; g = 1 } else if (l < 645) { r = 1; g = -(l - 645) / 65 } else r = 1
  const f = l < 420 ? 0.3 + 0.7 * (l - 380) / 40 : l > 700 ? 0.3 + 0.7 * (780 - l) / 80 : 1
  const c = v => Math.round(255 * Math.pow(Math.max(0, v * f), 0.8)).toString(16).padStart(2, '0')
  return '#' + c(r) + c(g) + c(b)
}

// ---------- Parts. Each has a position (x, y) and an angle rot (degrees).
// Its local frame: N along its normal (rot 0: +x, along the axis) and T
// along it. A mirror's silvered side faces −N.
function frame(p) {
  const N = uvec(p.rot || 0), T = perp(N), O = [p.x, p.y || 0]
  return {
    O, N, T,
    local: q => { const v = sub(q, O); return [dot(v, N), dot(v, T)] },
    world: (s, t) => add(O, add(mul(N, s), mul(T, t))),
    dir: (s, t) => add(mul(N, s), mul(T, t)),
  }
}
const IDEAL = { lens: 1, mirror: 1 }
const REFRACTOR = { block: 1, prism: 1, semicircle: 1, glasslens: 1, interface: 1 }
const focal = p => (p.kind === 'lens' ? p.f : p.kind === 'mirror' ? p.R / 2 : null)

// A mirror's surface: s(t) for its sphere, center at s = −R (R > 0 concave)
const sag = (R, t) => (Math.abs(R) > 1e6 ? 0 : -R + Math.sign(R) * Math.sqrt(Math.max(0, R * R - t * t)))

// Where a ray (p + λd) crosses a circle, nearest first, λ > EPS
function rayCircle(p, d, c, r) {
  const f = sub(p, c), b = dot(f, d), cc = dot(f, f) - r * r, disc = b * b - cc
  if (disc < 0) return []
  const s = Math.sqrt(disc)
  return [-b - s, -b + s].filter(l => l > EPS)
}
// Where a ray crosses a segment a–b: { l, u (0..1 along it) }
function raySeg(p, d, a, b) {
  const e = sub(b, a), den = cross(d, e)
  if (Math.abs(den) < 1e-12) return null
  const w = sub(a, p), l = cross(w, e) / den, u = cross(w, d) / den
  return l > EPS && u >= -1e-9 && u <= 1 + 1e-9 ? { l, u } : null
}

// ---------- Refracting shapes, as pieces of boundary in the part's frame
function prismPts(p) {
  const b = p.size, H = (b / 2) / Math.tan((p.apex || 60) * D2R / 2)
  return [[0, 2 * H / 3], [-b / 2, -H / 3], [b / 2, -H / 3]]
}
function lensSurfaces(p) {
  const v1 = -p.t / 2, v2 = p.t / 2, h = p.d / 2
  const s = (v, R, y) => v + (Math.abs(R) > 1e6 ? 0 : R - Math.sign(R) * Math.sqrt(Math.max(0, R * R - y * y)))
  return { v1, v2, h, s1: y => s(v1, p.R1, y), s2: y => s(v2, p.R2, y) }
}
function refractorPieces(p, F, big) {
  const W = (x, y) => F.world(x, y)
  const segs = []
  const arcs = []
  if (p.kind === 'block') {
    const w = p.w / 2, h = p.h / 2, c = [W(-w, -h), W(w, -h), W(w, h), W(-w, h)]
    for (let k = 0; k < 4; k++) segs.push([c[k], c[(k + 1) % 4]])
  } else if (p.kind === 'prism') {
    const c = prismPts(p).map(q => W(q[0], q[1]))
    for (let k = 0; k < 3; k++) segs.push([c[k], c[(k + 1) % 3]])
  } else if (p.kind === 'semicircle') {
    segs.push([W(0, -p.r), W(0, p.r)])
    arcs.push({ c: W(0, 0), r: p.r, ok: q => F.local(q)[0] >= -1e-7 })
  } else if (p.kind === 'glasslens') {
    const L = lensSurfaces(p)
    for (const [v, R, sf] of [[L.v1, p.R1, L.s1], [L.v2, p.R2, L.s2]]) {
      if (Math.abs(R) > 1e6) segs.push([W(v, -L.h), W(v, L.h)])
      else arcs.push({ c: W(v + R, 0), r: Math.abs(R), ok: q => { const l = F.local(q); return Math.abs(l[1]) <= L.h + 1e-7 && Math.abs(l[0] - sf(l[1])) < 1e-5 } })
    }
    const top = [L.s1(L.h), L.s2(L.h)]
    if (top[1] - top[0] > 1e-6) { segs.push([W(top[0], L.h), W(top[1], L.h)]); segs.push([W(top[0], -L.h), W(top[1], -L.h)]) }
  } else if (p.kind === 'interface') {
    segs.push([W(0, -big), W(0, big)])
  }
  return { segs, arcs }
}
function insidePart(p, q) {
  const l = frame(p).local(q), x = l[0], y = l[1]
  if (p.kind === 'block') return Math.abs(x) <= p.w / 2 && Math.abs(y) <= p.h / 2
  if (p.kind === 'semicircle') return x >= 0 && x * x + y * y <= p.r * p.r
  if (p.kind === 'interface') return x >= 0
  if (p.kind === 'prism') {
    const v = prismPts(p)
    let s = 0
    for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3]; const c = cross(sub(b, a), sub([x, y], a)); if (c < 0) s |= 1; if (c > 0) s |= 2 }
    return s !== 3
  }
  if (p.kind === 'glasslens') {
    const L = lensSurfaces(p)
    return Math.abs(y) <= L.h && x >= L.s1(y) && x <= L.s2(y)
  }
  return false
}

// ---------- The scene: parts, light, settings
function sceneBounds(sc) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  const ext = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  for (const p of sc.parts) {
    const F = frame(p), r = p.aperture || p.length / 2 || p.r || p.size || Math.max(p.w || 0, p.h || 0) / 2 || p.d / 2 || 3
    ext(...F.world(0, r)); ext(...F.world(0, -r)); ext(...F.world(r * 0.6, 0)); ext(...F.world(-r * 0.6, 0))
    // Room for the focal points it marks, and twice that for an object's rays to meet
    const f = focal(p)
    if (f && Math.abs(f) < 200 && p.marks !== false) {
      const reach = sc.sources.some(q => q.kind === 'object') ? 2 : 1
      ext(...F.world(-Math.abs(f) * reach, 0))
      if (p.kind === 'lens') ext(...F.world(Math.abs(f) * reach, 0))
      if (p.kind === 'mirror') ext(...F.world(-Math.abs(p.R), 0))
    }
  }
  for (const s of sc.sources) {
    ext(s.x, s.y || 0)
    if (s.kind === 'object') ext(s.x, s.h)
    if (s.kind === 'beam') { const n = perp(uvec(s.angle || 0)); ext(...add([s.x, s.y || 0], mul(n, s.width / 2))); ext(...add([s.x, s.y || 0], mul(n, -s.width / 2))) }
  }
  if (!isFinite(x0)) { x0 = -10; x1 = 10; y0 = -5; y1 = 5 }
  return { x0, x1, y0, y1 }
}

// The first ideal lens or mirror ahead of a point, going +x (or along dir)
function firstIdeal(sc, from, dir = [1, 0]) {
  let best = null, bd = Infinity
  for (const p of sc.parts) {
    if (!IDEAL[p.kind]) continue
    const d = dot(sub([p.x, p.y || 0], from), dir)
    if (d > 1e-6 && d < bd) { bd = d; best = p }
  }
  return best
}

// ---------- Ideal imaging: where an ideal lens or mirror sends a point
// (or a direction, for a point at infinity). sigma: which way the light
// crosses it (+1 along N). The light leaves along sigma for a lens and
// against it for a mirror.
function idealImage(p, src, sigma) {
  const F = frame(p), f = focal(p), mirror = p.kind === 'mirror'
  const out = (s, t) => ({ pt: F.world(s, t) })
  const outDir = (slope) => ({ dir: norm(F.dir(mirror ? -sigma : sigma, slope)) })
  if (src.dir) {
    const a = dot(src.dir, F.N) * sigma, m = dot(src.dir, F.T) / a
    if (!isFinite(m) || Math.abs(f) > 1e8) return outDir(m)
    return out(sigma * (mirror ? -f : f), m * f)
  }
  const l = F.local(src.pt), dO = -sigma * l[0], t = l[1]
  if (Math.abs(f) > 1e8) return mirror ? { pt: F.world(-l[0], t) } : { pt: src.pt }
  if (Math.abs(dO - f) < 1e-9 * Math.max(1, Math.abs(f))) return outDir(-t / f)
  if (Math.abs(dO) < 1e-12) return { pt: src.pt }
  const dI = 1 / (1 / f - 1 / dO), tI = -t * dI / dO
  return out(mirror ? -sigma * dI : sigma * dI, tI)
}
// Which way a ray leaves a point P to pass through (or seem to come from) an image
function towardImage(img, P, along) {
  if (img.dir) return dot(img.dir, along) < 0 ? mul(img.dir, -1) : img.dir
  const v = sub(img.pt, P), L = len(v)
  if (L < 1e-9) return null
  const d = mul(v, 1 / L)
  return dot(d, along) < 0 ? mul(d, -1) : d
}
function reflectSrc(src, a, n) {
  if (!src) return null
  if (src.dir) return { dir: sub(src.dir, mul(n, 2 * dot(src.dir, n))) }
  const v = sub(src.pt, a)
  return { pt: sub(src.pt, mul(n, 2 * dot(v, n))) }
}

// Snell's law at a boundary with normal n (facing the incoming light)
function snell(d, n, n1, n2) {
  const cosi = -dot(n, d), eta = n1 / n2, k2 = 1 - eta * eta * (1 - cosi * cosi)
  const ev = { n1, n2, th1: Math.acos(Math.min(1, cosi)) / D2R }
  if (n1 > n2) ev.critical = Math.asin(n2 / n1) / D2R
  if (k2 < 0) { ev.tir = true; return { d: norm(add(d, mul(n, 2 * cosi))), ev } }
  const nd = norm(add(mul(d, eta), mul(n, eta * cosi - Math.sqrt(k2))))
  ev.th2 = Math.acos(Math.min(1, Math.abs(dot(nd, n)))) / D2R
  return { d: nd, ev }
}

// ---------- Tracing one ray: every surface it meets, in order
// ray: { p, d, lam ('white', nm or null), color, src, weight, extended, depth }
// Returns paths: [{ pts, lam, color, weight, events, src, end, ray }]
function traceRay(sc, ray0, opts = {}) {
  const box = opts.box || sceneBounds(sc)
  const big = 4 * Math.max(box.x1 - box.x0, box.y1 - box.y0, 20)
  const ambient = sc.ambient || 1
  const mediumAt = (q, lam) => {
    for (const p of sc.parts) if (REFRACTOR[p.kind] && insidePart(p, q)) return indexOf(p.glass, lam)
    return ambient
  }
  const pieces = new Map()
  for (const p of sc.parts) if (REFRACTOR[p.kind]) pieces.set(p.id, refractorPieces(p, frame(p), big))
  const out = []
  const queue = [{ ...ray0, depth: ray0.depth || 0 }]
  let guard = 0
  while (queue.length && guard++ < 60) {
    const ray = queue.shift()
    const path = { pts: [ray.p], lam: ray.lam, color: ray.color, weight: ray.weight == null ? 1 : ray.weight, events: [], src: ray.src, end: 'out', ray, srcHistory: [] }
    let p = ray.p, d = norm(ray.d), src = ray.src, lam = ray.lam
    if (ray.firstEvent) path.events.push(ray.firstEvent)
    for (let k = 0; k < 40; k++) {
      // The nearest surface ahead
      let hit = null
      const consider = (l, info) => { if (l > EPS && (!hit || l < hit.l)) hit = { l, ...info } }
      for (const part of sc.parts) {
        const F = frame(part)
        if (part.kind === 'lens' || part.kind === 'stop' || part.kind === 'screen' || part.kind === 'flatmirror') {
          const a = dot(d, F.N)
          if (Math.abs(a) < 1e-12) continue
          const l = -F.local(p)[0] / a
          if (l <= EPS) continue
          const t = F.local(add(p, mul(d, l)))[1]
          const half = part.kind === 'flatmirror' ? part.length / 2 : part.aperture
          const within = Math.abs(t) <= half + 1e-9
          if (part.kind === 'lens' && !within && !(ray.extended && opts.extendPlanes !== false)) continue
          if (!within && part.kind !== 'lens') continue
          consider(l, { part, t, F, beyond: !within })
        } else if (part.kind === 'mirror') {
          const R = part.R, a = part.aperture, hole = part.hole || 0
          if (Math.abs(R) > 1e6) continue
          const c = F.world(-R, 0)
          // A textbook ray drawn for an ideal mirror reaches it even past its edge
          const reach = ray.extended && !part.exact && opts.extendPlanes !== false
          let found = false
          for (const l of rayCircle(p, d, c, Math.abs(R))) {
            const q = add(p, mul(d, l)), lq = F.local(q)
            if (Math.abs(lq[1]) > Math.abs(R) * 0.95 || Math.abs(lq[0] - sag(R, lq[1])) > 1e-6) continue
            if (Math.abs(lq[1]) < hole) continue
            const within = Math.abs(lq[1]) <= a + 1e-9
            if (!within && !reach) continue
            consider(l, { part, t: lq[1], F, c, beyond: !within })
            found = true
            break
          }
          if (!found && reach) {
            const a2 = dot(d, F.N)
            if (a2 > 1e-12) { const l = -F.local(p)[0] / a2; if (l > EPS) consider(l, { part, t: F.local(add(p, mul(d, l)))[1], F, beyond: true }) }
          }
        } else if (REFRACTOR[part.kind]) {
          const pc = pieces.get(part.id)
          for (const [a, b] of pc.segs) {
            const r = raySeg(p, d, a, b)
            if (r) consider(r.l, { part, normal: norm(perp(sub(b, a))) })
          }
          for (const arc of pc.arcs) {
            for (const l of rayCircle(p, d, arc.c, arc.r)) {
              const q = add(p, mul(d, l))
              if (!arc.ok(q)) continue
              consider(l, { part, normal: norm(sub(q, arc.c)) })
              break
            }
          }
        }
      }
      if (!hit) {
        // Off the drawing: to the edge of the box
        let l = Infinity
        for (const [a, b] of [[[box.x0, box.y0], [box.x1, box.y0]], [[box.x1, box.y0], [box.x1, box.y1]], [[box.x1, box.y1], [box.x0, box.y1]], [[box.x0, box.y1], [box.x0, box.y0]]]) {
          const r = raySeg(p, d, a, b)
          if (r && r.l < l) l = r.l
        }
        path.pts.push(add(p, mul(d, isFinite(l) ? l : big)))
        path.end = 'out'
        break
      }
      const P = add(p, mul(d, hit.l)), part = hit.part, F = hit.F || frame(part)
      path.pts.push(P)
      const sigma = Math.sign(dot(d, F.N)) || 1
      if (part.kind === 'lens') {
        const f = part.f
        let nd = null
        if (src) {
          const img = idealImage(part, src, sigma)
          path.srcHistory.push({ part: part.id, before: src, after: img, sigma })
          nd = towardImage(img, P, mul(F.N, sigma))
          src = img
        }
        if (!nd) { const m = dot(d, F.T) / Math.abs(dot(d, F.N)) - hit.t / f; nd = norm(F.dir(sigma, m)) }
        path.events.push({ kind: 'lens', part: part.id, P, beyond: hit.beyond })
        d = nd
      } else if (part.kind === 'mirror') {
        // The silvered side faces −N; light arriving from behind stops there
        if (sigma < 0) { path.end = 'blocked'; path.events.push({ kind: 'back', part: part.id, P }); break }
        if (part.exact) {
          const n = norm(sub(P, hit.c))
          d = norm(sub(d, mul(n, 2 * dot(d, n))))
          src = null
        } else {
          let nd = null
          if (src) {
            const img = idealImage(part, src, sigma)
            path.srcHistory.push({ part: part.id, before: src, after: img, sigma })
            nd = towardImage(img, P, mul(F.N, -sigma))
            src = img
          }
          if (!nd) { const m = dot(d, F.T) / Math.abs(dot(d, F.N)) - hit.t / (part.R / 2); nd = norm(F.dir(-sigma, m)) }
          d = nd
        }
        path.events.push({ kind: 'mirror', part: part.id, P })
      } else if (part.kind === 'flatmirror') {
        if (sigma < 0) { path.end = 'blocked'; break }
        src = reflectSrc(src, F.O, F.N)
        d = sub(d, mul(F.N, 2 * dot(d, F.N)))
        path.events.push({ kind: 'mirror', part: part.id, P })
      } else if (part.kind === 'stop') {
        if (Math.abs(hit.t) > (part.opening || 0)) { path.end = 'blocked'; break }
      } else if (part.kind === 'screen') {
        path.end = 'screen'
        path.events.push({ kind: 'screen', part: part.id, P })
        break
      } else if (REFRACTOR[part.kind]) {
        let n = hit.normal
        if (dot(n, d) > 0) n = mul(n, -1)
        const before = add(P, mul(d, -1e-5)), after = add(P, mul(d, 1e-5))
        const isWhite = lam === 'white'
        // White light meeting a dispersive medium splits into its colors here,
        // each refracted by its own index
        if (isWhite && (dispersive(part.glass) || sc.parts.some(q => REFRACTOR[q.kind] && dispersive(q.glass) && insidePart(q, before)))) {
          path.end = 'split'
          for (const l of SPECTRUM) {
            const r = snell(d, n, mediumAt(before, l), mediumAt(after, l))
            queue.push({ p: P, d: r.d, lam: l, color: lamColor(l), src: null, weight: path.weight, depth: ray.depth, group: ray.group, kind: ray.kind, firstEvent: { kind: 'refract', part: part.id, P, n: mul(n, -1), lam: l, ...r.ev } })
          }
          break
        }
        const n1 = mediumAt(before, lam === 'white' ? null : lam), n2 = mediumAt(after, lam === 'white' ? null : lam)
        if (Math.abs(n1 - n2) < 1e-9) { p = P; continue }
        const cosi = -dot(n, d), eta = n1 / n2, k2 = 1 - eta * eta * (1 - cosi * cosi)
        const th1 = Math.acos(Math.min(1, cosi)) / D2R
        const ev = { kind: 'refract', part: part.id, P, n: mul(n, -1), n1, n2, th1, lam }
        const refl = norm(add(d, mul(n, 2 * cosi)))
        if (k2 < 0) {
          ev.tir = true
          ev.critical = Math.asin(n2 / n1) / D2R
          d = refl
        } else {
          const nd = norm(add(mul(d, eta), mul(n, eta * cosi - Math.sqrt(k2))))
          ev.th2 = Math.acos(Math.min(1, Math.abs(dot(nd, n)))) / D2R
          if (n1 > n2) ev.critical = Math.asin(n2 / n1) / D2R
          // A weak reflection too, as Fresnel's equations give it
          if (opts.partial && ray.depth < 1) {
            const cost = Math.sqrt(k2)
            const rs = ((n1 * cosi - n2 * cost) / (n1 * cosi + n2 * cost)) ** 2, rp = ((n1 * cost - n2 * cosi) / (n1 * cost + n2 * cosi)) ** 2
            const R = (rs + rp) / 2
            ev.R = R
            if (R * path.weight > 0.02) queue.push({ p: P, d: refl, lam, color: path.color, src: null, weight: R * path.weight, depth: ray.depth + 1, partial: true, group: ray.group, kind: 'partial' })
          }
          d = nd
        }
        path.events.push(ev)
        src = null
      }
      p = P
    }
    path.src = src
    path.dEnd = d
    out.push(path)
  }
  return out
}

// ---------- The light that enters, as rays

// The textbook rays from an object's tip, for the lens or mirror they're drawn for
const PRINCIPAL = {
  lens: [
    { kind: 'parallel', name: 'Parallel to the axis' },
    { kind: 'center', name: 'Through the center' },
    { kind: 'focal', name: 'Through the focal point' },
  ],
  mirror: [
    { kind: 'parallel', name: 'Parallel to the axis' },
    { kind: 'focal', name: 'Through the focal point' },
    { kind: 'C', name: 'Through the center of curvature' },
    { kind: 'vertex', name: 'To the vertex' },
  ],
}
const RAY_COLORS = { parallel: '#e5484d', center: '#3b82f6', vertex: '#3b82f6', focal: '#22c55e', C: '#d97706' }
function principalRay(target, T, kind) {
  const F = frame(target), f = focal(target), sigma = Math.sign(dot(sub(F.O, T), F.N)) || 1
  const ahead = mul(F.N, sigma)
  let aim = null, d
  if (kind === 'parallel') d = ahead
  else {
    if (kind === 'center' || kind === 'vertex') aim = F.O
    else if (kind === 'focal') aim = F.world(-sigma * f, 0)
    else if (kind === 'C') aim = F.world(-sigma * target.R, 0)
    const v = sub(aim, T)
    if (len(v) < 1e-6) return null
    d = norm(v)
    if (dot(d, ahead) < 0) d = mul(d, -1)
    if (dot(d, ahead) < 1e-6) return null
  }
  return { d, aim }
}
function sourceRays(sc, s) {
  const rays = []
  const base = [s.x, s.y || 0]
  if (s.kind === 'object' || s.kind === 'point') {
    const T = s.kind === 'object' ? [s.x, (s.y || 0) + s.h] : base
    const target = sc.parts.find(p => p.id === s.target) || firstIdeal(sc, T)
    if (target && s.kind === 'object') {
      for (const r of s.rays || []) {
        if (!r.on) continue
        if (!PRINCIPAL[target.kind] || !PRINCIPAL[target.kind].some(x => x.kind === r.kind)) continue
        const pr = principalRay(target, T, r.kind)
        if (!pr) continue
        rays.push({ p: T, d: pr.d, lam: s.light || null, color: r.color || RAY_COLORS[r.kind], src: { pt: T }, extended: true, principal: r.kind, aim: pr.aim, step: r.step || 0, source: s.id, target: target.id })
      }
    }
    const fan = s.fan || 0
    if (fan > 0) {
      let dirs = []
      const ref = target || sc.parts[0]
      if (ref) {
        const F = frame(ref), a = ref.aperture || ref.length / 2 || ref.r || ref.size / 2 || ref.d / 2 || 3
        for (let k = 0; k < fan; k++) {
          const t = fan === 1 ? 0 : -a * 0.92 + (2 * a * 0.92) * k / (fan - 1)
          dirs.push(norm(sub(F.world(0, t), T)))
        }
      } else {
        const spread = s.spread || 30
        for (let k = 0; k < fan; k++) dirs.push(uvec(-spread / 2 + spread * (fan === 1 ? 0.5 : k / (fan - 1))))
      }
      for (const d of dirs) rays.push({ p: T, d, lam: s.light || null, color: s.color || '#a78bfa', src: { pt: T }, step: s.fanStep || 0, source: s.id, fan: true })
    }
  } else if (s.kind === 'beam') {
    const d = uvec(s.angle || 0), n = perp(d), count = Math.max(1, s.count || 1)
    for (let k = 0; k < count; k++) {
      const off = count === 1 ? 0 : -s.width / 2 + s.width * k / (count - 1)
      rays.push({ p: add(base, mul(n, off)), d, lam: s.light || null, color: s.color || '#fbbf24', src: { dir: d }, step: s.step || 0, source: s.id })
    }
  } else if (s.kind === 'laser') {
    rays.push({ p: base, d: uvec(s.angle || 0), lam: s.light || null, color: s.color || (typeof s.light === 'number' ? lamColor(s.light) : '#ef4444'), src: null, step: s.step || 0, source: s.id, laser: true })
  }
  return rays
}

// ---------- Images. An object's image is where rays from its tip meet
// after the last part (or seem to come from, for a virtual image). Ideal
// parts carry each ray's image along exactly; past glass, two rays close to
// the chief ray are traced and met, which is the paraxial image.
function imageOf(sc, s, box) {
  const T = s.kind === 'object' ? [s.x, (s.y || 0) + s.h] : [s.x, s.y || 0]
  const B = [s.x, s.y || 0]
  const target = sc.parts.find(p => p.id === s.target) || firstIdeal(sc, T) || sc.parts[0]
  if (!target) return null
  const toward = (Q) => { const F = frame(target); const v = sub(F.O, Q); return len(v) > 1e-6 ? norm(v) : F.N }
  function find(Q) {
    const d0 = toward(Q)
    const probe = dd => traceRay(sc, { p: Q, d: dd, lam: s.light === 'white' ? null : s.light || null, src: { pt: Q } }, { box, partial: false })[0]
    const c = probe(d0)
    if (!c || !c.srcHistory.length && !c.events.length) return null
    if (c.events.some(e => e.kind === 'back') || c.end === 'blocked') return { blocked: true }
    let img = c.src
    const lastStart = c.pts[c.pts.length - 2], dEnd = c.dEnd
    if (!img) {
      // Past glass: two rays close to the chief ray
      const a = angOf(d0), e = 0.4
      const p1 = probe(uvec(a + e)), p2 = probe(uvec(a - e))
      if (!p1 || !p2) return null
      const A = p1.pts[p1.pts.length - 2], dA = p1.dEnd, Bq = p2.pts[p2.pts.length - 2], dB = p2.dEnd
      const den = cross(dA, dB)
      if (Math.abs(den) < 1e-9) img = { dir: dEnd }
      else { const l = cross(sub(Bq, A), dB) / den; img = { pt: add(A, mul(dA, l)) } }
    }
    return { img, history: c.srcHistory, lastStart, dEnd, chief: c }
  }
  const tip = find(T)
  if (!tip) return null
  if (tip.blocked) return { blocked: true }
  const foot = s.kind === 'object' ? find(B) : null
  const res = { tip: tip.img, foot: foot && !foot.blocked ? foot.img : null, history: tip.history, dEnd: tip.dEnd, target: target.id, throughGlass: tip.chief.events.some(e => e.kind === 'refract') }
  if (tip.img.pt) {
    res.real = dot(sub(tip.img.pt, tip.lastStart), tip.dEnd) > 1e-6
    const far = 6 * Math.max(box.x1 - box.x0, box.y1 - box.y0)
    res.far = len(sub(tip.img.pt, T)) > far
    if (res.foot && res.foot.pt && s.kind === 'object' && Math.abs(s.h) > 1e-9) res.m = (tip.img.pt[1] - res.foot.pt[1]) / s.h
  } else res.infinite = true
  return res
}

// What each lens or mirror does on the way: object and image distances and
// magnification, along the light's path, in the real-is-positive convention
function steps(sc, history) {
  const out = []
  for (const h of history) {
    const p = sc.parts.find(q => q.id === h.part)
    if (!p) continue
    const F = frame(p), f = focal(p)
    const row = { part: p.id, kind: p.kind, f }
    // Distances along the light: positive for a real object before it, and
    // a real image after it (in front of a mirror)
    const sO = h.before.pt ? F.local(h.before.pt)[0] : null, sI = h.after.pt ? F.local(h.after.pt)[0] : null
    const sigma = h.sigma
    row.dO = h.before.dir ? Infinity : -sigma * sO
    row.dI = h.after.dir ? Infinity : p.kind === 'mirror' ? -sigma * sI : sigma * sI
    if (h.before.pt && h.after.pt) {
      const tO = F.local(h.before.pt)[1], tI = F.local(h.after.pt)[1]
      row.m = Math.abs(tO) > 1e-9 ? tI / tO : -row.dI / row.dO
    }
    out.push(row)
  }
  return out
}

// ---------- Trace the whole scene
function traceScene(sc, opts = {}) {
  const box = opts.box || padBox(sceneBounds(sc), sc)
  const paths = []
  for (const s of sc.sources) {
    for (const r of sourceRays(sc, s)) {
      for (const pth of traceRay(sc, r, { box, partial: !!(sc.rays && sc.rays.partial), extendPlanes: sc.rays ? sc.rays.extendPlanes !== false : true })) {
        pth.source = s.id
        pth.principal = r.principal
        pth.aim = r.aim
        pth.step = r.step || 0
        pth.target = r.target
        pth.fan = r.fan
        pth.laser = r.laser
        paths.push(pth)
      }
    }
  }
  const images = {}
  for (const s of sc.sources) if (s.kind === 'object' || s.kind === 'point') images[s.id] = imageOf(sc, s, box)
  return { box, paths, images }
}
function padBox(b, sc) {
  const w = b.x1 - b.x0, h = b.y1 - b.y0
  const px = Math.max(2, w * 0.08), py = Math.max(1.5, h * 0.2)
  return { x0: b.x0 - px, x1: b.x1 + px, y0: Math.min(b.y0 - py, -3), y1: Math.max(b.y1 + py, 3) }
}

export {
  D2R, add, sub, mul, dot, cross, len, norm, uvec, angOf, perp,
  GLASSES, indexOf, dispersive, SPECTRUM, lamColor, D_LINE,
  frame, focal, sag, prismPts, lensSurfaces, refractorPieces, insidePart, IDEAL, REFRACTOR,
  sceneBounds, padBox, firstIdeal, idealImage, traceRay, sourceRays, principalRay, PRINCIPAL, RAY_COLORS,
  imageOf, steps, traceScene,
}
