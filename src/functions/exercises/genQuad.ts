/** Generadores del módulo 5 (función cuadrática f(x) = ax² + bx + c). */
import { choice, field, mistake, mk, pick, rnd, rndNZ } from './common';
import { n, par, polyTex, quad, quadInfo, substSteps } from '../math';
import { clean } from '../../math/core';
import type { FnLevel, FnProblem } from './types';

/** Escribe ax² + bx + c en otro orden (para que el estudiante identifique bien los coeficientes). */
function shuffledTex(a: number, b: number, c: number): string {
  const terms: [number, string][] = [[a, 'x^2'], [b, 'x'], [c, '']].filter(([k]) => k !== 0) as [number, string][];
  terms.sort(() => Math.random() - 0.5);
  return terms.map(([k, v], i) => {
    const abs = Math.abs(k);
    const body = v ? (abs === 1 ? v : `${n(abs)}${v}`) : n(abs);
    return i === 0 ? (k < 0 ? `-${body}` : body) : k < 0 ? ` - ${body}` : ` + ${body}`;
  }).join('');
}

/** Parábola con vértice y raíces enteras: a(x − r1)(x − r2). */
function nicePar(lv: FnLevel) {
  const a = lv === 1 ? 1 : pick([1, -1, 2, -1]);
  const r1 = rnd(-4, 2), r2 = r1 + 2 * rnd(1, 3);
  return { a, b: -a * (r1 + r2), c: a * r1 * r2, r1, r2 };
}

export function genConcavidad(lv: FnLevel): FnProblem {
  const a = rndNZ(-3, 3) * (lv === 3 ? pick([1, 0.5]) : 1), b = rnd(-5, 5), c = rnd(-6, 6);
  const tex = lv === 1 ? polyTex(a, b, c) : shuffledTex(a, b, c);
  const UP = 'Hacia arriba (∪): tiene un mínimo', DOWN = 'Hacia abajo (∩): tiene un máximo';
  const ok = a > 0 ? UP : DOWN;
  const ch = choice(ok, [
    [a > 0 ? DOWN : UP, `La concavidad depende **solo del signo de a** (el coeficiente de $x^2$). Aquí $a = ${n(a)}$, que es ${a > 0 ? 'positivo' : 'negativo'}.${lv > 1 ? ' Ojo: el primer término escrito no tiene por qué ser el de $x^2$.' : ''}`],
    ['No se puede saber sin graficar', `Sí se puede: basta mirar el signo de a. Con $a = ${n(a)}$ la parábola abre hacia ${a > 0 ? 'arriba' : 'abajo'}.`],
  ]);
  return mk('concavidad', 'concavidad', lv, {
    title: 'Concavidad', statement: `¿Hacia dónde abre la parábola $f(x) = ${tex}$?`, kind: 'choice', ...ch,
    hints: ['Busca el coeficiente **a**: el número que multiplica a $x^2$, esté donde esté.', 'a > 0 → abre hacia arriba; a < 0 → abre hacia abajo.'],
    steps: [`El término con $x^2$ es $${n(a)}x^2$, así que $a = ${n(a)}$.`, `$a ${a > 0 ? '>' : '<'} 0$ → abre hacia **${a > 0 ? 'arriba' : 'abajo'}**.`], expected: ok,
  });
}

export function genCoefs(lv: FnLevel): FnProblem {
  let a = rndNZ(-4, 4), b = rnd(-6, 6), c = rnd(-8, 8);
  let tex = lv === 1 ? polyTex(a, b, c) : shuffledTex(a, b, c);
  let pre: string[] = [];
  if (lv === 3) {
    if (Math.random() < 0.5) {
      const p = rndNZ(-4, 4), q = rndNZ(-4, 4);
      a = 1; b = p + q; c = p * q;
      tex = `(x ${p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${q < 0 ? '-' : '+'} ${Math.abs(q)})`;
      pre = [`Multiplica: $${tex} = x^2 ${q < 0 ? '-' : '+'} ${Math.abs(q)}x ${p < 0 ? '-' : '+'} ${Math.abs(p)}x ${p * q < 0 ? '-' : '+'} ${Math.abs(p * q)}$`, `Agrupa: $= ${polyTex(1, b, c)}$`];
    } else {
      const k = rndNZ(-3, 3), p = rndNZ(-5, 5);
      a = k; b = -k * p; c = 0;
      tex = `${k === 1 ? '' : k === -1 ? '-' : n(k)}x(x ${p < 0 ? '+' : '-'} ${Math.abs(p)})`;
      pre = [`Distribuye: $${tex} = ${polyTex(a, b, 0)}$`, 'No hay término independiente: $c = 0$.'];
    }
  }
  return mk('coefs', 'cuadratica', lv, {
    title: 'Coeficientes a, b y c', statement: `Escribe los coeficientes de $f(x) = ${tex}$ en la forma $ax^2 + bx + c$.`, kind: 'fields',
    fields: [
      field('a', 'a', a, [mistake(b, 'a y b confundidos', 'a acompaña a $x^2$; b acompaña a x.'), mistake(-a, 'Signo', 'El signo que antecede al término es parte del coeficiente.')]),
      field('b', 'b', b, [mistake(a, 'a y b confundidos', 'b es el coeficiente de x (sin cuadrado).'), mistake(-b, 'Signo', 'Si el término se resta, b es negativo.'), mistake(c, 'b y c confundidos', 'c es el término sin x.')]),
      field('c', 'c', c, [mistake(-c, 'Signo', 'Si se resta, c es negativo.'), mistake(b, 'b y c confundidos', 'c no lleva x.')]),
    ],
    hints: [lv === 3 ? 'Primero desarrolla (multiplica) hasta tener una suma de términos.' : 'Identifica cada término por su potencia de x, sin importar el orden.', 'Un término que no aparece tiene coeficiente 0. Si aparece $x$ solo, su coeficiente es 1.'],
    steps: [...pre, `$a = ${n(a)}$, $b = ${n(b)}$, $c = ${n(c)}$.`], expected: `a = ${n(a)}; b = ${n(b)}; c = ${n(c)}`,
  });
}

export function genEvalCuad(lv: FnLevel): FnProblem {
  const a = lv === 1 ? 1 : pick([1, -1, 2, -2]), b = rnd(-5, 5), c = rnd(-5, 5);
  const v = lv === 1 ? rnd(1, 4) : -rnd(1, 4);
  const val = a * v * v + b * v + c;
  const s = substSteps(a, b, c, v);
  return mk('evalCuad', 'cuadratica', lv, {
    title: 'Evaluar una cuadrática', statement: `Si $f(x) = ${polyTex(a, b, c)}$, calcula $f(${n(v)})$.`, kind: 'numeric', answer: val,
    mistakes: [
      mistake(a * -(v * v) + b * v + c, 'Signo del cuadrado', `$${par(v)}^2 = ${n(v * v)}$. El cuadrado de un número negativo es **positivo**; por eso se escribe entre paréntesis.`),
      mistake(a * (2 * v) + b * v + c, 'Cuadrado = doble', `$x^2$ es $x \\cdot x$, no $2x$: $${par(v)}^2 = ${n(v * v)}$.`),
      mistake((a * v) ** 2 + b * v + c, 'Elevaste también a', `En $${n(a)}x^2$ solo se eleva x: $${n(a)} \\cdot ${par(v)}^2$.`),
    ],
    hints: ['Reemplaza cada x por el valor **entre paréntesis**.', 'Orden: primero la potencia, luego las multiplicaciones, al final sumas y restas.'],
    steps: [`$f(${n(v)}) = ${s[0]}$`, `$= ${s[1]}$`, `$= ${s[2]}$`], expected: n(val),
  });
}

export function genVertice(lv: FnLevel): FnProblem {
  let a: number, b: number, c: number;
  if (lv === 1) { a = pick([1, -1, 2]); b = 0; c = rndNZ(-6, 6); }
  else { a = lv === 2 ? pick([1, -1]) : pick([2, -2, 3, 0.5]); const h = rndNZ(-4, 4); b = clean(-2 * a * h); c = rnd(-6, 6); }
  const q = quadInfo(a, b, c);
  return mk('vertice', 'vertice', lv, {
    title: 'Coordenadas del vértice', statement: `Encuentra el vértice de $f(x) = ${polyTex(a, b, c)}$.`, kind: 'fields',
    fields: [
      field('xv', 'x_v', q.vertex.x, [mistake(clean(b / (2 * a)), 'Signo en −b/2a', `La fórmula es $x_v = \\dfrac{-b}{2a}$: el signo menos cambia el signo de b (${n(b)}).`), mistake(clean(-b / a), 'Faltó el 2', 'El denominador es **2a**, no a.')]),
      field('yv', 'y_v', q.vertex.y, [mistake(c, 'Ese es el corte con Y', 'c es $f(0)$. $y_v$ se obtiene evaluando f en $x_v$.'), mistake(clean(-a * q.vertex.x ** 2 + b * q.vertex.x + c), 'Signo del cuadrado', 'Al evaluar, $x_v^2$ siempre es positivo.')]),
    ],
    hints: ['$x_v = \\dfrac{-b}{2a}$', '$y_v = f(x_v)$: reemplaza $x_v$ en la función.'],
    steps: [`$a = ${n(a)},\\ b = ${n(b)}$`, `$x_v = \\dfrac{-${par(b)}}{2 \\cdot ${par(a)}} = ${n(q.vertex.x)}$`, `$y_v = f(${n(q.vertex.x)}) = ${substSteps(a, b, c, q.vertex.x)[1]} = ${n(q.vertex.y)}$`, `Vértice: $(${n(q.vertex.x)}, ${n(q.vertex.y)})$, que es un **${a > 0 ? 'mínimo' : 'máximo'}**.`], expected: `(${n(q.vertex.x)}, ${n(q.vertex.y)})`,
  });
}

export function genEje(lv: FnLevel): FnProblem {
  if (lv === 3) {
    const h = rndNZ(-4, 4), d = rnd(1, 4);
    const p = h - d, r = h + d, val = rnd(-5, 5);
    return mk('eje', 'vertice', lv, {
      title: 'Eje de simetría por simetría', statement: `Una parábola cumple $f(${n(p)}) = f(${n(r)}) = ${n(val)}$. ¿Cuál es la ecuación de su eje de simetría? Escribe el valor de k en $x = k$.`, kind: 'numeric', answer: h,
      mistakes: [mistake(d, 'Mitad de la distancia', `Calculaste la mitad de la **distancia** entre los puntos. El eje está en el **punto medio**: $\\dfrac{${n(p)} + ${n(r)}}{2}$.`), mistake(val, 'Eso es la altura', 'El eje es una recta **vertical** $x = k$: k se mide en el eje X.')],
      hints: ['Dos puntos con la misma altura están a la misma distancia del eje.', 'El eje pasa por el punto medio: promedio de las dos x.'],
      steps: [`Los puntos $x = ${n(p)}$ y $x = ${n(r)}$ tienen la misma imagen.`, `Eje: $x = \\dfrac{${n(p)} + ${n(r)}}{2} = ${n(h)}$`], expected: `x = ${n(h)}`,
    });
  }
  const a = pick([1, -1, 2, -2]), h = rndNZ(-5, 5), b = -2 * a * h, c = rnd(-5, 5);
  return mk('eje', 'vertice', lv, {
    title: 'Eje de simetría', statement: `¿Cuál es el eje de simetría de $f(x) = ${polyTex(a, b, c)}$? Escribe k en $x = k$.`, kind: 'numeric', answer: h,
    mistakes: [mistake(-h, 'Signo en −b/2a', 'El signo menos de la fórmula cambia el signo de b.'), mistake(-b / a, 'Faltó el 2', 'Es $-b / (2a)$.')],
    hints: ['El eje de simetría pasa por el vértice: $x = \\dfrac{-b}{2a}$.', `$b = ${n(b)}$, $a = ${n(a)}$.`],
    steps: [`$x = \\dfrac{-${par(b)}}{2 \\cdot ${par(a)}} = ${n(h)}$`, `El eje es la recta vertical $x = ${n(h)}$.`], expected: `x = ${n(h)}`,
  });
}

export function genDiscriminante(lv: FnLevel): FnProblem {
  const a = rndNZ(-3, 3), b = rnd(-6, 6), c = rnd(-6, 6);
  const D = b * b - 4 * a * c;
  return mk('discriminante', 'raices', lv, {
    title: 'Discriminante', statement: `Calcula el discriminante $\\Delta = b^2 - 4ac$ de $f(x) = ${lv === 1 ? polyTex(a, b, c) : shuffledTex(a, b, c)}$.`, kind: 'numeric', answer: D,
    mistakes: [mistake(b * b + 4 * a * c, 'Signo de 4ac', `$-4ac = -4 \\cdot ${par(a)} \\cdot ${par(c)} = ${n(-4 * a * c)}$. Multiplica los signos con cuidado.`), mistake(-(b * b) - 4 * a * c, 'Signo de b²', `$b^2 = ${par(b)}^2 = ${n(b * b)}$, siempre ≥ 0.`), mistake(b - 4 * a * c, 'Faltó elevar b', 'El primer término es $b^2$.')],
    hints: [`Identifica $a = ?$, $b = ?$, $c = ?$ y reemplaza.`, '$b^2$ siempre es positivo o cero; cuidado con el signo de $-4ac$.'],
    steps: [`$a = ${n(a)},\\ b = ${n(b)},\\ c = ${n(c)}$`, `$\\Delta = ${par(b)}^2 - 4 \\cdot ${par(a)} \\cdot ${par(c)} = ${n(b * b)} ${-4 * a * c < 0 ? '-' : '+'} ${n(Math.abs(4 * a * c))} = ${n(D)}$`, D > 0 ? 'Δ > 0: la parábola corta el eje X en **dos** puntos.' : D === 0 ? 'Δ = 0: toca el eje X en **un** punto (el vértice).' : 'Δ < 0: **no** corta el eje X.'], expected: n(D),
  });
}

export function genNumRaices(lv: FnLevel): FnProblem {
  const kind = rnd(0, 2); // 0, 1 o 2 raíces
  const a = pick([1, -1, 2]);
  const h = rnd(-3, 3);
  const k = kind === 1 ? 0 : (kind === 2 ? -1 : 1) * Math.sign(a) * rnd(1, 4);
  const b = -2 * a * h, c = a * h * h + k;
  const D = b * b - 4 * a * c;
  const nr = D > 0 ? 2 : D === 0 ? 1 : 0;
  const opts = ['Dos raíces reales distintas', 'Una raíz real (doble)', 'Ninguna raíz real'];
  const ok = opts[2 - nr];
  const ch = choice(ok, opts.filter((o) => o !== ok).map((o) => [o, lv === 3 ? `Mira el gráfico: el vértice está en $y = ${n(k)}$ y la parábola abre hacia ${a > 0 ? 'arriba' : 'abajo'}. ¿Cuántas veces toca el eje X?` : `Calcula $\\Delta = b^2 - 4ac = ${n(D)}$. Si Δ > 0 hay dos raíces; si Δ = 0, una; si Δ < 0, ninguna.`]));
  return mk('numRaices', 'raices', lv, {
    title: '¿Cuántas raíces?', statement: lv === 3 ? 'Observa la parábola. ¿Cuántas raíces reales tiene la función?' : `¿Cuántas raíces reales tiene $f(x) = ${polyTex(a, b, c)}$?`, kind: 'choice', ...ch,
    graph: lv === 3 ? { x: [-7, 7], y: [-7, 7], fns: [{ f: quad(a, b, c) }] } : undefined,
    hints: lv === 3 ? ['Las raíces son los puntos donde la gráfica **corta el eje X**.', 'Cuenta los cortes (o si solo lo toca en el vértice).'] : ['Usa el discriminante $\\Delta = b^2 - 4ac$.', 'Δ > 0 → 2; Δ = 0 → 1; Δ < 0 → 0.'],
    steps: lv === 3 ? [`El vértice es $(${n(h)}, ${n(k)})$ y abre hacia ${a > 0 ? 'arriba' : 'abajo'}.`, `Por eso corta el eje X ${nr === 2 ? 'dos veces' : nr === 1 ? 'una vez (lo toca en el vértice)' : 'ninguna vez'}: **${ok.toLowerCase()}**.`]
      : [`$\\Delta = ${par(b)}^2 - 4 \\cdot ${par(a)} \\cdot ${par(c)} = ${n(D)}$`, `Δ ${D > 0 ? '> 0' : D === 0 ? '= 0' : '< 0'} → **${ok.toLowerCase()}**.`], expected: ok,
  });
}

export function genRaices(lv: FnLevel): FnProblem {
  const { a, b, c, r1, r2 } = nicePar(lv);
  const D = b * b - 4 * a * c;
  const s = Math.sqrt(D);
  return mk('raices', 'raices', lv, {
    title: 'Calcular las raíces', statement: `Encuentra las raíces de $f(x) = ${polyTex(a, b, c)}$ (los valores de x donde $f(x) = 0$). El orden no importa.`, kind: 'fields', unordered: true,
    fields: [
      field('x1', 'x_1', r1, [mistake(-r1, 'Signo', 'Revisa el $-b$ de la fórmula: si b es negativo, $-b$ es positivo.')]),
      field('x2', 'x_2', r2, [mistake(-r2, 'Signo', 'Revisa el $-b$ de la fórmula.')]),
    ],
    hints: ['Fórmula general: $x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$, con $\\Delta = b^2 - 4ac$.', `Aquí $\\Delta = ${n(D)}$ y $\\sqrt{\\Delta} = ${n(s)}$.`],
    steps: [`$a = ${n(a)},\\ b = ${n(b)},\\ c = ${n(c)}$`, `$\\Delta = ${par(b)}^2 - 4 \\cdot ${par(a)} \\cdot ${par(c)} = ${n(D)}$`, `$x = \\dfrac{${n(-b)} \\pm ${n(s)}}{${n(2 * a)}}$`, `$x_1 = ${n(Math.min(r1, r2))}$, $x_2 = ${n(Math.max(r1, r2))}$`, `Comprobación: $f(${n(r1)}) = ${n(quad(a, b, c)(r1))}$ ✓`], expected: `${n(r1)} y ${n(r2)}`,
  });
}

export function genCuadGraf(lv: FnLevel): FnProblem {
  const { a, b, c, r1, r2 } = nicePar(lv === 1 ? 1 : 2);
  const q = quadInfo(a, b, c);
  const fit = Math.abs(q.vertex.y) > 6;
  const g = { x: [-7, 7] as [number, number], y: (fit ? [Math.min(-1, q.vertex.y - 1), Math.max(1, q.vertex.y + 1)] : [-7, 7]) as [number, number], fns: [{ f: quad(a, b, c) }] };
  if (lv < 3) {
    return mk('cuadGraf', 'vertice', lv, {
      title: 'Vértice en el gráfico', statement: 'Lee en el gráfico las coordenadas del vértice de la parábola.', kind: 'fields', graph: g,
      fields: [field('xv', 'x_v', q.vertex.x, [mistake(q.vertex.y, 'Coordenadas intercambiadas', 'Primero la x (horizontal).')]), field('yv', 'y_v', q.vertex.y, [mistake(q.vertex.x, 'Coordenadas intercambiadas', 'La y es la altura del vértice.')])],
      hints: ['El vértice es el punto más bajo (si abre hacia arriba) o más alto (si abre hacia abajo).', 'Está justo en el medio de las dos raíces.'],
      steps: [`Raíces en $x = ${n(r1)}$ y $x = ${n(r2)}$; el medio es $x_v = ${n(q.vertex.x)}$.`, `Altura del vértice: $y_v = ${n(q.vertex.y)}$.`], expected: `(${n(q.vertex.x)}, ${n(q.vertex.y)})`,
    });
  }
  return mk('cuadGraf', 'raices', lv, {
    title: 'Raíces en el gráfico', statement: 'Lee en el gráfico las raíces de la función (los cortes con el eje X).', kind: 'fields', unordered: true, graph: g,
    fields: [field('x1', 'x_1', r1, [mistake(c, 'Corte con Y', 'Las raíces están en el eje **X**.')]), field('x2', 'x_2', r2)],
    hints: ['Las raíces son los puntos donde la curva cruza el eje horizontal.', 'Allí $f(x) = 0$.'],
    steps: [`La parábola corta el eje X en $x = ${n(r1)}$ y $x = ${n(r2)}$.`], expected: `${n(r1)} y ${n(r2)}`,
  });
}

export function genCuadProblema(lv: FnLevel): FnProblem {
  if (Math.random() < 0.6 || lv === 1) {
    const v = pick([10, 20, 30]), h0 = pick([0, 1, 2]);
    const f = quad(-5, v, h0);
    const tm = v / 10, hm = clean(f(tm));
    if (lv === 1) {
      const t = pick([1, 2].filter((x) => x <= 2 * tm));
      return mk('cuadProblema', 'cuadInterp', lv, {
        title: 'Lanzamiento vertical', statement: `Se lanza una pelota hacia arriba. Su altura (m) a los t segundos es $h(t) = ${polyTex(-5, v, h0, 't')}$. ¿A qué altura está a los ${t} s?`, kind: 'numeric', answer: f(t), unit: 'm',
        mistakes: [mistake(5 * t * t + v * t + h0, 'Signo de a', 'El término $-5t^2$ se **resta** (la gravedad frena la pelota).')],
        hints: [`Calcula $h(${t})$.`, `$h(${t}) = -5 \\cdot ${t}^2 + ${v} \\cdot ${t} + ${h0}$`],
        steps: [`$h(${t}) = -5 \\cdot ${t * t} + ${v * t} + ${h0} = ${n(f(t))}$ m`], expected: `${n(f(t))} m`,
      });
    }
    const askTime = lv === 2;
    return mk('cuadProblema', 'cuadInterp', lv, {
      title: askTime ? 'Instante de altura máxima' : 'Altura máxima', statement: `La altura de una pelota es $h(t) = ${polyTex(-5, v, h0, 't')}$ (metros, t en segundos). ${askTime ? '¿En qué instante alcanza la altura máxima?' : '¿Cuál es la altura máxima que alcanza?'}`, kind: 'numeric', answer: askTime ? tm : hm, unit: askTime ? 's' : 'm',
      mistakes: askTime ? [mistake(-tm, 'Signo en −b/2a', 'Con $a = -5$ y $b = ' + v + '$: $t = -' + v + ' / (2 \\cdot (-5)) = ' + n(tm) + '$.'), mistake(v / 5, 'Faltó el 2', 'Es $-b / (2a)$.'), mistake(hm, 'Esa es la altura', 'Te piden el **tiempo**: la coordenada horizontal del vértice.')]
        : [mistake(tm, 'Ese es el instante', 'Ese es el tiempo en que ocurre; la altura máxima es $h(t_v)$.'), mistake(clean(5 * tm * tm + v * tm + h0), 'Signo del cuadrado', 'El término $-5t^2$ se resta.')],
      hints: ['La parábola abre hacia abajo (a = −5): su **vértice** es el punto más alto.', askTime ? '$t_v = \\dfrac{-b}{2a}$' : 'Calcula $t_v = -b/(2a)$ y luego $h(t_v)$.'],
      steps: [`$t_v = \\dfrac{-${v}}{2 \\cdot (-5)} = ${n(tm)}$ s`, `$h(${n(tm)}) = -5 \\cdot ${n(tm * tm)} + ${n(v * tm)} + ${h0} = ${n(hm)}$ m`, `La pelota sube durante ${n(tm)} s, llega a ${n(hm)} m y después baja.`], expected: askTime ? `${n(tm)} s` : `${n(hm)} m`,
    });
  }
  const P = pick([20, 24, 28, 32, 40]);
  const half = P / 2;
  return mk('cuadProblema', 'cuadInterp', lv, {
    title: 'Área máxima', statement: `Con ${P} m de reja se quiere cercar un terreno rectangular. Si un lado mide x, el área es $A(x) = x(${half} - x)$. ¿Qué medida de x da el área máxima?`, kind: 'numeric', answer: half / 2, unit: 'm',
    mistakes: [mistake(half, 'Raíz, no vértice', `$x = ${half}$ es una raíz (área 0). El máximo está en el **medio** de las raíces.`), mistake((half / 2) ** 2, 'Esa es el área', 'Te piden la medida del lado, no el área.')],
    hints: [`Desarrolla: $A(x) = -x^2 + ${half}x$. Abre hacia abajo: el vértice es un máximo.`, `$x_v = -b/(2a)$ con $a = -1$, $b = ${half}$. (O el punto medio entre las raíces 0 y ${half}).`],
    steps: [`$A(x) = -x^2 + ${half}x$`, `$x_v = \\dfrac{-${half}}{2 \\cdot (-1)} = ${n(half / 2)}$ m`, `El rectángulo de área máxima es un **cuadrado** de ${n(half / 2)} m de lado (área ${n((half / 2) ** 2)} m²).`], expected: `${n(half / 2)} m`,
  });
}
