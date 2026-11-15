/**
 * Matemática pura de la unidad de funciones: análisis de funciones lineales, afines y cuadráticas,
 * formato de fórmulas en TeX y utilidades para el graficador. Sin React: todo se puede probar.
 */
import { clean, round, tex } from '../math/core';

// ================= formato =================

/** Número en TeX con coma decimal; redondea a `d` decimales. */
export const n = (x: number, d = 2) => tex(clean(x), d);

/** Término con signo para encadenar: " + 3x", " - 2", "" si es cero. `first` omite el "+" inicial. */
function term(coef: number, vari: string, first: boolean, d = 2): string {
  const c = round(clean(coef), d);
  if (c === 0) return '';
  const abs = Math.abs(c);
  const body = vari ? (abs === 1 ? vari : `${n(abs, d)}${vari}`) : n(abs, d);
  if (first) return c < 0 ? `-${body}` : body;
  return c < 0 ? ` - ${body}` : ` + ${body}`;
}

/** Polinomio a·x² + b·x + c en TeX, omitiendo ceros y unos: polyTex(1, -3, 0) → "x^2 - 3x". */
export function polyTex(a: number, b: number, c: number, v = 'x', d = 2): string {
  const parts: [number, string][] = [[a, `${v}^2`], [b, v], [c, '']];
  let out = '';
  for (const [coef, vari] of parts) out += term(coef, vari, out === '', d);
  return out || '0';
}

/** Recta y = mx + b en TeX (sin el "y ="). */
export const linTex = (m: number, b: number, v = 'x', d = 2) => polyTex(0, m, b, v, d);

/** Valor entre paréntesis si es negativo (para sustituir): (−3). */
export const par = (x: number, d = 2) => (x < 0 ? `(${n(x, d)})` : n(x, d));

/**
 * Sustitución paso a paso para un polinomio de grado ≤ 2 en x = v.
 * Devuelve [expresión sustituida, expresión con potencias resueltas, resultado].
 */
export function substSteps(a: number, b: number, c: number, v: number): string[] {
  const pieces: string[] = [];
  const pieces2: string[] = [];
  const push = (coef: number, s1: string, val: number) => {
    if (coef === 0) return;
    const c1 = coef === 1 ? '' : coef === -1 ? '-' : `${n(coef)} \\cdot `;
    pieces.push(`${c1}${s1}`);
    pieces2.push(n(val));
  };
  push(a, `${par(v)}^2`, a * v * v);
  push(b, par(v), b * v);
  if (c !== 0) { pieces.push(n(c)); pieces2.push(n(c)); }
  const join = (xs: string[]) => xs.join(' + ').replace(/\+ -/g, '- ') || '0';
  return [join(pieces), join(pieces2), n(a * v * v + b * v + c)];
}

// ================= análisis =================

export type Trend = 'creciente' | 'decreciente' | 'constante';
export const trend = (m: number): Trend => (Math.abs(m) < 1e-12 ? 'constante' : m > 0 ? 'creciente' : 'decreciente');

/** Pendiente entre dos puntos; null si la recta es vertical. */
export function slope2(x1: number, y1: number, x2: number, y2: number): number | null {
  if (Math.abs(x2 - x1) < 1e-12) return null;
  return clean((y2 - y1) / (x2 - x1));
}

/** Raíz de y = mx + b (corte con el eje X). null si m = 0. */
export const affineRoot = (m: number, b: number): number | null => (Math.abs(m) < 1e-12 ? null : clean(-b / m));

/** Intersección de dos rectas; 'paralelas' o 'coincidentes' si no hay un único punto. */
export function lineIntersection(m1: number, b1: number, m2: number, b2: number): { x: number; y: number } | 'paralelas' | 'coincidentes' {
  if (Math.abs(m1 - m2) < 1e-12) return Math.abs(b1 - b2) < 1e-12 ? 'coincidentes' : 'paralelas';
  const x = clean((b2 - b1) / (m1 - m2));
  return { x, y: clean(m1 * x + b1) };
}

export interface QuadInfo {
  a: number; b: number; c: number;
  /** discriminante Δ = b² − 4ac */
  disc: number;
  roots: number[];
  vertex: { x: number; y: number };
  axis: number;
  concavity: 'arriba' | 'abajo';
  yIntercept: number;
}

/** Análisis completo de f(x) = ax² + bx + c (a ≠ 0). */
export function quadInfo(a: number, b: number, c: number): QuadInfo {
  if (a === 0) throw new Error('a no puede ser 0 en una función cuadrática');
  const disc = clean(b * b - 4 * a * c);
  const xv = clean(-b / (2 * a));
  const yv = clean(a * xv * xv + b * xv + c);
  let roots: number[] = [];
  if (Math.abs(disc) < 1e-12) roots = [xv];
  else if (disc > 0) {
    const s = Math.sqrt(disc);
    roots = [clean((-b - s) / (2 * a)), clean((-b + s) / (2 * a))].sort((p, q) => p - q);
  }
  return { a, b, c, disc, roots, vertex: { x: xv, y: yv }, axis: xv, concavity: a > 0 ? 'arriba' : 'abajo', yIntercept: c };
}

export const quad = (a: number, b: number, c: number) => (x: number) => a * x * x + b * x + c;

/** Mínimo y máximo de una función continua en [lo, hi] (muestreo fino + extremos). */
export function rangeOn(f: (x: number) => number, lo: number, hi: number, samples = 2000): { min: number; max: number } {
  let min = Infinity, max = -Infinity;
  for (let i = 0; i <= samples; i++) {
    const y = f(lo + ((hi - lo) * i) / samples);
    if (!Number.isFinite(y)) continue;
    if (y < min) min = y;
    if (y > max) max = y;
  }
  return { min: clean(min), max: clean(max) };
}

/** Imagen exacta de un polinomio de grado ≤ 2 en [lo, hi]: extremos y, si cae dentro, el vértice. */
export function polyRangeOn(a: number, b: number, c: number, lo: number, hi: number): { min: number; max: number } {
  const f = quad(a, b, c);
  const cand = [f(lo), f(hi)];
  if (a !== 0) {
    const xv = -b / (2 * a);
    if (xv > lo && xv < hi) cand.push(f(xv));
  }
  return { min: clean(Math.min(...cand)), max: clean(Math.max(...cand)) };
}

/** Par ordenado en TeX. Con coma decimal, si alguna coordenada tiene decimales se separa con punto y coma: (2,5; 3). */
export const pairTex = (x: number, y: number, d = 2) => `(${n(x, d)}${Number.isInteger(round(x, d)) && Number.isInteger(round(y, d)) ? ',' : ';'}\\ ${n(y, d)})`;

/** Intervalo en TeX con corchetes: [−2, 3]. */
export const intervalTex = (lo: number, hi: number, d = 2) => `[${n(lo, d)},\\ ${n(hi, d)}]`;

// ================= graficador =================

/** Paso "bonito" (1, 2, 5 × 10ⁿ) mayor o igual que `raw`. */
export function niceStep(raw: number): number {
  if (!(raw > 0) || !Number.isFinite(raw)) return 1;
  const e = Math.floor(Math.log10(raw));
  const base = 10 ** e;
  const f = raw / base;
  const m = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return clean(m * base);
}

/** Subdivisión menor de la cuadrícula para un paso mayor dado (5 partes si empieza en 1 o 5, 4 si empieza en 2). */
export function minorStep(major: number): number {
  const lead = Math.round(major / 10 ** Math.floor(Math.log10(major)));
  return clean(major / (lead === 2 ? 4 : 5));
}

/**
 * Muestrea f en [x0, x1] y devuelve tramos continuos de puntos.
 * Corta el trazo donde f no está definida o salta bruscamente (asíntotas).
 */
export function sampleFn(f: (x: number) => number, x0: number, x1: number, n: number, yClip: [number, number]): { x: number; y: number }[][] {
  const out: { x: number; y: number }[][] = [[]];
  const span = yClip[1] - yClip[0];
  const lo = yClip[0] - span * 4, hi = yClip[1] + span * 4;
  let prev: number | null = null;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = f(x);
    const cur = out[out.length - 1];
    if (!Number.isFinite(y) || y < lo || y > hi) {
      if (cur.length) out.push([]);
      prev = null;
      continue;
    }
    if (prev !== null && Math.abs(y - prev) > span * 2.5) { if (cur.length) out.push([]); }
    out[out.length - 1].push({ x, y });
    prev = y;
  }
  return out.filter((s) => s.length > 1 || (s.length === 1 && n === 0));
}
