import { cleanMistakes, pick, rnd, shuffleChoices } from '../../modules/generators';
import type { Mistake } from '../../modules/types';
import { fmt } from '../../math/core';
import type { Field, FnLevel, FnProblem, FnTopic } from './types';

export { pick, rnd, shuffleChoices };
export const rndNZ = (a: number, b: number) => { let v = 0; while (v === 0) v = rnd(a, b); return v; };
export const uid = () => Math.random().toString(36).slice(2, 10);
/** Elige entre las opciones según el nivel (1, 2, 3). */
export const byLevel = <T,>(lv: FnLevel, l1: T, l2: T, l3: T) => (lv === 1 ? l1 : lv === 2 ? l2 : l3);

type Base = Omit<FnProblem, 'id' | 'skill' | 'topic' | 'level'>;

/** Arma un ejercicio y limpia los "errores esperables" que coincidan con la respuesta. */
export function mk(skill: string, topic: FnTopic, level: FnLevel, p: Base): FnProblem {
  return {
    id: uid(), skill, topic, level, ...p,
    mistakes: p.mistakes && p.answer !== undefined ? cleanMistakes(p.answer, p.mistakes) : undefined,
    fields: p.fields?.map((f) => ({ ...f, mistakes: f.mistakes ? cleanMistakes(f.answer, f.mistakes) : undefined })),
  };
}

/** Pregunta de opción múltiple: la correcta, las incorrectas y por qué cada una no sirve. */
export function choice(correct: string, wrong: [string, string][]) {
  const uniq = wrong.filter(([t], i) => t !== correct && wrong.findIndex(([u]) => u === t) === i);
  return shuffleChoices(correct, uniq.map((w) => w[0]), uniq.map((w) => w[1]));
}

export const field = (key: string, label: string, answer: number, mistakes?: Mistake[]): Field => ({ key, label, answer, mistakes });
export const mistake = (value: number, label: string, explain: string): Mistake => ({ value, label, explain });

/** Formato de texto (no TeX) con coma decimal. */
export const f = (x: number, d = 2) => fmt(x, d);
