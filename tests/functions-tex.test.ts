import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { SKILLS } from '../src/functions/exercises';
import { LESSONS } from '../src/functions/lessons';
import type { FnLevel } from '../src/functions/exercises/types';

const RE = /\$\$((?:\\\$|[^$])+)\$\$|\$((?:\\\$|[^$])+)\$/g;
/** Devuelve las fórmulas que KaTeX no puede compilar (y fórmulas sin cerrar). */
function badTex(text: string): string[] {
  const bad: string[] = [];
  for (const m of text.matchAll(RE)) {
    const src = m[1] ?? m[2];
    try { katex.renderToString(src, { throwOnError: true, strict: 'ignore' }); } catch (e) { bad.push(`${src} → ${(e as Error).message.slice(0, 80)}`); }
  }
  const rest = text.replace(RE, '');
  if ((rest.match(/(?<!\\)\$/g) ?? []).length % 2 === 1 && /\$[^\d\s]/.test(rest)) bad.push(`signo $ suelto en: ${text.slice(0, 80)}`);
  return bad;
}

const texts = (o: unknown, out: string[] = []): string[] => {
  if (typeof o === 'string') out.push(o);
  else if (Array.isArray(o)) o.forEach((x) => texts(x, out));
  else if (o && typeof o === 'object') Object.values(o).forEach((x) => texts(x, out));
  return out;
};

describe('fórmulas de la unidad de funciones', () => {
  it('todas las fórmulas de los ejercicios generados compilan en KaTeX', () => {
    const errors = new Set<string>();
    for (const [skill, gen] of Object.entries(SKILLS)) for (const lv of [1, 2, 3] as FnLevel[]) for (let i = 0; i < 60; i++) {
      const p = gen(lv);
      for (const t of texts({ s: p.statement, d: p.data, c: p.choices, ce: p.choiceExplain, h: p.hints, st: p.steps, e: p.expected, f: p.fields?.map((x) => [x.mistakes?.map((m) => m.explain)]), m: p.mistakes?.map((x) => x.explain) })) {
        for (const b of badTex(t)) errors.add(`${skill} N${lv}: ${b}`);
      }
      for (const fl of p.fields ?? []) try { katex.renderToString(fl.label, { throwOnError: true }); } catch { errors.add(`${skill}: etiqueta ${fl.label}`); }
    }
    expect([...errors].slice(0, 10)).toEqual([]);
  }, 60_000);
  it('todas las fórmulas del contenido de las lecciones compilan en KaTeX', () => {
    const errors: string[] = [];
    for (const [id, c] of Object.entries(LESSONS)) {
      const strs = texts({ g: c.goal, t: c.theory.map((s) => s.blocks.map((b) => ({ ...b, fig: undefined }))), e: { p: c.example.problem, s: c.example.steps, k: c.example.takeaway }, l: c.labIntro });
      for (const t of strs) for (const b of badTex(t)) errors.push(`${id}: ${b}`);
      for (const s of c.theory) for (const b of s.blocks) {
        if (b.t === 'formula') try { katex.renderToString(b.tex, { throwOnError: true, displayMode: true }); } catch (e) { errors.push(`${id} fórmula: ${(e as Error).message.slice(0, 80)}`); }
        if (b.t === 'table') for (const h of b.head) try { katex.renderToString(h, { throwOnError: true }); } catch { errors.push(`${id} encabezado ${h}`); }
      }
    }
    expect(errors).toEqual([]);
  });
});
