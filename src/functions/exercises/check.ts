import { checkAnswer, within } from '../../modules/checker';
import type { Problem } from '../../modules/types';
import { fmt } from '../../math/core';
import { pairTex } from '../math';
import { FN_TOPICS, type Field, type FnCheck, type FnProblem } from './types';

/** Reutiliza el corrector numérico del laboratorio (con su diagnóstico de errores genéricos). */
function checkNumber(raw: string, answer: number, mistakes?: Field['mistakes'], tolerance?: number) {
  const fake = { kind: 'numeric', answer, mistakes, tolerance, hints: [], steps: [], data: [], id: '', category: 'coords', level: 1, title: '', statement: '' } as unknown as Problem;
  return checkAnswer(fake, raw.replace(/−/g, '-'));
}

/** Diagnóstico para "ubicar un punto": orden invertido o signos cambiados. */
function pointDiagnosis(p: { x: number; y: number }, t: { x: number; y: number }): FnCheck['diagnosis'] {
  const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  if (eq(p.x, t.y) && eq(p.y, t.x) && !eq(t.x, t.y)) return { label: 'Orden invertido', explain: `Ubicaste $${pairTex(t.y, t.x)}$. En un par ordenado **primero va x** (horizontal) y **después y** (vertical): $${pairTex(t.x, t.y)}$.` };
  if (eq(p.x, -t.x) && eq(p.y, t.y) && t.x !== 0) return { label: 'Signo de x', explain: `La coordenada x es correcta en tamaño, pero no en signo: $x = ${fmt(t.x)}$ significa ir hacia la **${t.x > 0 ? 'derecha' : 'izquierda'}** del origen.` };
  if (eq(p.y, -t.y) && eq(p.x, t.x) && t.y !== 0) return { label: 'Signo de y', explain: `La coordenada y es correcta en tamaño, pero no en signo: $y = ${fmt(t.y)}$ significa ir hacia **${t.y > 0 ? 'arriba' : 'abajo'}**.` };
  if (eq(p.x, -t.x) && eq(p.y, -t.y)) return { label: 'Ambos signos', explain: 'Quedaste en el cuadrante opuesto: revisa el signo de las dos coordenadas.' };
  if (eq(p.x, t.x)) return { label: 'Revisa y', explain: `La x está bien. Ahora cuenta **${fmt(Math.abs(t.y))}** unidades hacia ${t.y >= 0 ? 'arriba' : 'abajo'} desde el eje X.` };
  if (eq(p.y, t.y)) return { label: 'Revisa x', explain: `La y está bien. Ahora cuenta **${fmt(Math.abs(t.x))}** unidades hacia la ${t.x >= 0 ? 'derecha' : 'izquierda'} desde el eje Y.` };
  return undefined;
}

export type FnAnswer = { choice?: number; text?: string; fields?: Record<string, string>; point?: { x: number; y: number } };

export function checkFn(p: FnProblem, a: FnAnswer): FnCheck {
  if (p.kind === 'choice') {
    const i = a.choice ?? -1;
    const correct = i === p.answer;
    const ex = p.choiceExplain?.[i];
    return { correct, given: p.choices?.[i] ?? '—', diagnosis: !correct && ex ? { label: `Confusión: ${FN_TOPICS[p.topic].toLowerCase()}`, explain: ex } : undefined };
  }
  if (p.kind === 'numeric') {
    const raw = (a.text ?? '').trim();
    if (!raw) return { correct: false, parseError: 'Escribe una respuesta.', given: '' };
    const r = checkNumber(raw, p.answer!, p.mistakes, p.tolerance);
    if (r.parseError) return { correct: false, parseError: r.parseError, given: raw };
    return { correct: r.correct, diagnosis: r.diagnosis, given: raw };
  }
  if (p.kind === 'point') {
    if (!a.point) return { correct: false, parseError: 'Toca el plano para ubicar el punto.', given: '' };
    const t = p.target!;
    const correct = Math.abs(a.point.x - t.x) < 1e-9 && Math.abs(a.point.y - t.y) < 1e-9;
    return { correct, diagnosis: correct ? undefined : pointDiagnosis(a.point, t), given: `(${fmt(a.point.x)}; ${fmt(a.point.y)})` };
  }
  // fields
  const fields = p.fields!;
  const vals = a.fields ?? {};
  const missing = fields.filter((f) => !(vals[f.key] ?? '').trim());
  if (missing.length) return { correct: false, parseError: missing.length === fields.length ? 'Completa las casillas.' : 'Falta completar alguna casilla.', given: '' };
  const fieldOk: Record<string, boolean> = {};
  const fieldDiag: FnCheck['fieldDiag'] = {};
  const given = fields.map((f) => vals[f.key]).join(' ; ');
  if (p.unordered) {
    // Emparejar cada valor escrito con alguna respuesta todavía libre
    const free = fields.map((f) => f.answer);
    for (const f of fields) {
      const r = checkNumber(vals[f.key], NaN);
      if (r.parseError) return { correct: false, parseError: r.parseError, given };
      const v = r.parsed!;
      const j = free.findIndex((ans) => within(v, ans, f.tolerance));
      fieldOk[f.key] = j >= 0;
      if (j >= 0) free.splice(j, 1);
      else fieldDiag[f.key] = checkNumber(vals[f.key], fields[0].answer, f.mistakes, f.tolerance).diagnosis;
    }
  } else {
    for (const f of fields) {
      const r = checkNumber(vals[f.key], f.answer, f.mistakes, f.tolerance);
      if (r.parseError) return { correct: false, parseError: r.parseError, given };
      fieldOk[f.key] = r.correct;
      if (!r.correct) fieldDiag[f.key] = r.diagnosis;
    }
  }
  const correct = fields.every((f) => fieldOk[f.key]);
  const firstDiag = fields.map((f) => fieldDiag[f.key]).find(Boolean);
  return { correct, fieldOk, fieldDiag, diagnosis: correct ? undefined : firstDiag, given };
}
