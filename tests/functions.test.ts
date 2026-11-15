import { describe, expect, it } from 'vitest';
import { compile, evaluate } from '../src/math/calculator';
import { affineRoot, lineIntersection, linTex, niceStep, polyRangeOn, polyTex, quadInfo, sampleFn, slope2, substSteps, trend } from '../src/functions/math';
import { SKILLS } from '../src/functions/exercises';
import { checkFn } from '../src/functions/exercises/check';
import { within } from '../src/modules/checker';
import type { FnLevel, FnProblem } from '../src/functions/exercises/types';
import { FN_MODULES } from '../src/functions/data';
import { defaultFnState, importState } from '../src/services/storage';
import { lessonForSkill } from '../src/functions/pages/EvalPage';

describe('calculadora con variable x', () => {
  it('compila y evalúa expresiones en x', () => {
    expect(compile('y = 2x + 1')(3)).toBe(7);
    expect(compile('f(x) = x^2 - 3x')(-2)).toBe(10);
    expect(compile('-x^2')(3)).toBe(-9);
    expect(compile('(-x)^2')(3)).toBe(9);
    expect(compile('2(x-1)(x+3)')(1)).toBe(0);
    expect(compile('sqrt(x)')(-1)).toBeNaN();
    expect(compile('1/x')(0)).toBeNaN();
    expect(compile('sen(x)')(Math.PI / 2)).toBeCloseTo(1, 12);
  });
  it('rechaza expresiones mal escritas', () => {
    expect(() => compile('2x+')).toThrow();
    expect(() => compile('2x)')).toThrow();
    expect(() => compile('2y')).toThrow();
  });
  it('no cambia el comportamiento previo de la calculadora', () => {
    expect(evaluate('2sin30')).toBe(1);
    expect(() => evaluate('x + 1')).toThrow();
  });
});

describe('matemática de funciones', () => {
  it('formatea polinomios sin unos ni ceros sobrantes', () => {
    expect(polyTex(1, -3, 0)).toBe('x^2 - 3x');
    expect(polyTex(-1, 0, 4)).toBe('-x^2 + 4');
    expect(polyTex(0, 2, 1)).toBe('2x + 1');
    expect(polyTex(0, -1, -2.5)).toBe('-x - 2{,}5');
    expect(polyTex(0, 0, 0)).toBe('0');
    expect(linTex(0.5, 0)).toBe('0{,}5x');
  });
  it('sustitución paso a paso coherente con el valor', () => {
    for (let i = 0; i < 300; i++) {
      const a = Math.round(Math.random() * 6 - 3), b = Math.round(Math.random() * 10 - 5), c = Math.round(Math.random() * 10 - 5), v = Math.round(Math.random() * 10 - 5);
      const s = substSteps(a, b, c, v);
      expect(Number(s[2].replace('{,}', '.'))).toBeCloseTo(a * v * v + b * v + c, 9);
    }
  });
  it('pendiente, raíz e intersección', () => {
    expect(slope2(-2, 5, 4, 2)).toBe(-0.5);
    expect(slope2(1, 1, 1, 5)).toBeNull();
    expect(affineRoot(2, -6)).toBe(3);
    expect(affineRoot(0, 3)).toBeNull();
    expect(lineIntersection(2, 1, -1, 4)).toEqual({ x: 1, y: 3 });
    expect(lineIntersection(2, 1, 2, 5)).toBe('paralelas');
    expect(lineIntersection(2, 1, 2, 1)).toBe('coincidentes');
    expect(trend(-0.1)).toBe('decreciente');
    expect(trend(0)).toBe('constante');
  });
  it('análisis cuadrático: vértice, raíces y discriminante', () => {
    const q = quadInfo(1, -2, -3);
    expect(q.vertex).toEqual({ x: 1, y: -4 });
    expect(q.roots).toEqual([-1, 3]);
    expect(q.disc).toBe(16);
    expect(quadInfo(1, -4, 4).roots).toEqual([2]);
    expect(quadInfo(1, 0, 1).roots).toEqual([]);
    expect(quadInfo(-2, 4, 1).concavity).toBe('abajo');
    // Las raíces anulan la función para coeficientes al azar
    for (let i = 0; i < 2000; i++) {
      const a = (Math.random() - 0.5) * 10 || 1, b = (Math.random() - 0.5) * 20, c = (Math.random() - 0.5) * 20;
      const info = quadInfo(a, b, c);
      for (const r of info.roots) expect(Math.abs(a * r * r + b * r + c)).toBeLessThan(1e-8 * (1 + Math.abs(b * r) + Math.abs(c)));
      // el vértice es el extremo
      const fv = info.vertex.y;
      for (const dx of [-1, -0.1, 0.1, 1]) {
        const fy = a * (info.vertex.x + dx) ** 2 + b * (info.vertex.x + dx) + c;
        if (a > 0) expect(fy).toBeGreaterThanOrEqual(fv - 1e-9); else expect(fy).toBeLessThanOrEqual(fv + 1e-9);
      }
    }
  });
  it('imagen exacta en un intervalo', () => {
    expect(polyRangeOn(1, 0, 0, -2, 3)).toEqual({ min: 0, max: 9 });
    expect(polyRangeOn(0, 2, 1, -1, 2)).toEqual({ min: -1, max: 5 });
  });
  it('pasos de cuadrícula 1-2-5', () => {
    expect(niceStep(0.7)).toBe(1);
    expect(niceStep(1.3)).toBe(2);
    expect(niceStep(3)).toBe(5);
    expect(niceStep(42)).toBe(50);
    expect(niceStep(0.013)).toBe(0.02);
  });
  it('el muestreo corta en asíntotas y donde no está definida', () => {
    const segs = sampleFn((x) => 1 / x, -5, 5, 400, [-5, 5]);
    expect(segs.length).toBe(2);
    expect(sampleFn((x) => Math.sqrt(x), -4, 4, 200, [-5, 5]).every((s) => s.every((p) => p.x >= 0))).toBe(true);
  });
});

/** Responde correctamente a un ejercicio (lo que escribiría un estudiante que sabe). */
function correctAnswer(p: FnProblem) {
  if (p.kind === 'choice') return { choice: p.answer };
  if (p.kind === 'numeric') return { text: String(p.answer).replace('.', ',') };
  if (p.kind === 'point') return { point: p.target };
  const fields: Record<string, string> = {};
  const fs = p.fields!;
  // con orden libre, se responden en orden inverso para probar el emparejamiento
  (p.unordered ? [...fs].reverse() : fs).forEach((f, i) => { fields[fs[i].key] = String(+f.answer.toFixed(4)); });
  return { fields };
}

describe('generadores de ejercicios de funciones', () => {
  const skills = Object.keys(SKILLS);
  it('hay generadores para todas las habilidades usadas por las lecciones', () => {
    for (const m of FN_MODULES) for (const l of m.lessons) for (const s of l.skills) expect(skills).toContain(s);
  });
  for (const skill of skills) {
    it(`${skill}: 3 niveles × 200 ejercicios válidos`, () => {
      for (const lv of [1, 2, 3] as FnLevel[]) {
        for (let i = 0; i < 200; i++) {
          const p = SKILLS[skill](lv);
          const txt = JSON.stringify(p);
          expect(txt, `${skill} N${lv}: ${p.statement}`).not.toMatch(/NaN|undefined|Infinity/);
          expect(p.hints.length).toBeGreaterThanOrEqual(1);
          expect(p.steps.length).toBeGreaterThanOrEqual(1);
          expect(p.expected.length).toBeGreaterThan(0);
          const r = checkFn(p, correctAnswer(p));
          expect(r.correct, `${skill} N${lv} no acepta su propia respuesta: ${p.statement} → ${p.expected}`).toBe(true);
          if (p.kind === 'choice') {
            expect(p.choices!.length).toBeGreaterThanOrEqual(2);
            expect(new Set(p.choices).size).toBe(p.choices!.length);
            expect(p.answer).toBeGreaterThanOrEqual(0);
          }
          if (p.kind === 'numeric') {
            expect(Number.isFinite(p.answer)).toBe(true);
            for (const m of p.mistakes ?? []) expect(within(m.value, p.answer!, p.tolerance), `${skill}: error típico = respuesta`).toBe(false);
          }
          if (p.kind === 'fields') for (const f of p.fields!) {
            expect(Number.isFinite(f.answer)).toBe(true);
            for (const m of f.mistakes ?? []) expect(within(m.value, f.answer, f.tolerance)).toBe(false);
          }
          if (p.graph) for (const fn of p.graph.fns ?? []) expect(typeof fn.f(0)).toBe('number');
        }
      }
    });
  }
});

describe('almacenamiento: migración a la unidad de funciones', () => {
  it('un respaldo v1 (sin funciones) se carga intacto y con la unidad vacía', () => {
    const v1 = { version: 1, settings: { theme: 'dark', angleMode: 'DEG', freeMode: false, showTips: true }, stats: { xp: 120, attempts: 5, correct: 4, solved: 4, firstTry: 3, hintsUsed: 1, byLevel: {} }, modules: { m1: { visited: true, practiceCorrect: 3, completed: true, labActions: 2 } } };
    const st = importState(JSON.stringify(v1))!;
    expect(st.version).toBe(2);
    expect(st.stats.xp).toBe(120);
    expect(st.modules.m1.completed).toBe(true);
    expect(st.functions).toEqual(defaultFnState());
  });
  it('datos de funciones dañados se limpian sin romper la app', () => {
    const bad = { settings: {}, functions: { lessons: { 'f1.l1': { correct: 99, attempts: 2, stages: { teoria: 1, hackeo: true }, completed: 'si' }, x: 'basura' }, evals: [{ total: 3, correct: 10, scope: 'f1' }, 'nada'], errors: { 'Signo': -4 }, last: { route: 7 } } };
    const st = importState(JSON.stringify(bad))!;
    expect(st.functions.lessons['f1.l1']).toEqual({ stages: { teoria: true }, attempts: 2, correct: 2, completed: true, missions: 0 });
    expect(st.functions.lessons.x).toBeUndefined();
    expect(st.functions.evals).toHaveLength(1);
    expect(st.functions.evals[0].correct).toBe(3);
    expect(st.functions.errors.Signo).toBe(0);
    expect(st.functions.last).toBeNull();
  });
});

describe('recomendación de repaso tras una evaluación', () => {
  it('apunta a la lección donde se practica el ejercicio fallado', () => {
    expect(lessonForSkill('historia', 'f2')?.id).toBe('f2.l4');
    expect(lessonForSkill('contexto', 'f2')?.id).toBe('f2.l4');
    expect(lessonForSkill('imagenGraf', 'f2')?.id).toBe('f2.l3');
    // una habilidad compartida entre módulos se recomienda dentro del módulo evaluado
    expect(lessonForSkill('signoPend', 'f4')?.id).toBe('f4.l3');
    expect(lessonForSkill('signoPend', 'f3')?.id).toBe('f3.l2');
    expect(lessonForSkill('cuadGraf', 'final')?.id).toBe('f5.l2');
  });
});

describe('corrector de funciones', () => {
  it('detecta el orden invertido al ubicar un punto', () => {
    const p = SKILLS.ubicar(2);
    const t = p.target!;
    if (t.x !== t.y) {
      const r = checkFn(p, { point: { x: t.y, y: t.x } });
      expect(r.correct).toBe(false);
      expect(r.diagnosis?.label).toBe('Orden invertido');
    }
  });
  it('acepta fracciones y coma decimal', () => {
    const p = { ...SKILLS.pendiente2p(1), kind: 'numeric' as const, answer: 2 / 3, mistakes: [] };
    expect(checkFn(p, { text: '2/3' }).correct).toBe(true);
    expect(checkFn(p, { text: '0,67' }).correct).toBe(true);
    expect(checkFn(p, { text: '0,6' }).correct).toBe(false);
  });
  it('raíces en cualquier orden, sin aceptar la misma dos veces', () => {
    const p = SKILLS.raices(2);
    const [a, b] = p.fields!.map((f) => f.answer);
    expect(checkFn(p, { fields: { x1: String(b), x2: String(a) } }).correct).toBe(true);
    if (a !== b) expect(checkFn(p, { fields: { x1: String(a), x2: String(a) } }).correct).toBe(false);
  });
  it('pide completar casillas vacías', () => {
    const p = SKILLS.vertice(2);
    expect(checkFn(p, { fields: { xv: '1' } }).parseError).toBeTruthy();
  });
});
