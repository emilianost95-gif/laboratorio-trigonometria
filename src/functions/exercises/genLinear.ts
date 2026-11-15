/** Generadores de los módulos 3 (función lineal y = mx) y 4 (función afín y = mx + b). */
import { byLevel, choice, field, mistake, mk, pick, rnd, rndNZ } from './common';
import { linTex, n, par } from '../math';
import { clean } from '../../math/core';
import type { FnLevel, FnProblem } from './types';

/** Pendientes "legibles" en una cuadrícula. */
const NICE_M = [1, 2, 3, -1, -2, -3, 0.5, -0.5, 1.5, -1.5];
const line = (m: number, b = 0) => (x: number) => m * x + b;

// ============================== MÓDULO 3 ==============================

export function genProporcional(lv: FnLevel): FnProblem {
  const k = lv === 1 ? rnd(2, 5) : pick([1.5, 2.5, 3, 4, -2, 0.5]);
  const kind = pick(lv === 3 ? ['prop', 'afin', 'afin'] : ['prop', 'afin', 'cuad']);
  const xs = [1, 2, 3, 4].map((x) => x * (lv === 1 ? 1 : pick([1, 2])));
  const b = rndNZ(1, 4);
  const fy = kind === 'prop' ? (x: number) => k * x : kind === 'afin' ? (x: number) => k * x + b : (x: number) => x * x;
  const ys = xs.map((x) => clean(fy(x)));
  const ratios = xs.map((x, i) => clean(ys[i] / x));
  const isProp = kind === 'prop';
  const YES = `Sí: $y/x$ es siempre ${n(k)}`;
  const NO = 'No: el cociente $y/x$ cambia';
  const ch = choice(isProp ? YES : NO, [[isProp ? NO : YES, isProp ? `Calcula $y \\div x$ en cada columna: siempre da ${n(k)}.` : kind === 'afin' ? 'Cuidado: aquí y aumenta siempre lo mismo (**diferencias constantes**), pero eso no basta. En la proporcionalidad directa, además, **$x = 0$ da $y = 0$**: el cociente $y/x$ debe ser constante, y aquí no lo es.' : `Compara: ${ratios.map((r) => n(r)).join(', ')}. No es constante.`]]);
  return mk('proporcional', 'proporcionalidad', lv, {
    title: '¿Proporcionalidad directa?', statement: '¿Las magnitudes de la tabla son directamente proporcionales?',
    data: [`x: ${xs.map((x) => `$${n(x)}$`).join(' · ')}`, `y: ${ys.map((y) => `$${n(y)}$`).join(' · ')}`], kind: 'choice', ...ch,
    hints: ['Dos magnitudes son directamente proporcionales si $y = k \\cdot x$: el cociente $y / x$ es **el mismo** en todas las columnas.', 'Calcula $y \\div x$ para cada par y compara.'],
    steps: [`Cocientes $y/x$: ${ratios.map((r) => `$${n(r)}$`).join(', ')}.`, isProp ? `Todos valen ${n(k)}: **sí** es proporcional, con $y = ${linTex(k, 0)}$.` : '**No** son iguales, así que no es proporcionalidad directa.'], expected: isProp ? YES : NO,
  });
}

export function genConstanteK(lv: FnLevel): FnProblem {
  const k = byLevel(lv, rnd(2, 6), pick([1.5, 2.5, 0.5, 4, 3]), pick([-2, -1.5, 2.5, -3, 0.25]));
  const x0 = byLevel(lv, rnd(2, 6), rnd(2, 8), rndNZ(-6, 6));
  const y0 = clean(k * x0);
  if (lv === 1) {
    return mk('constanteK', 'proporcionalidad', lv, {
      title: 'Constante de proporcionalidad', statement: `$y$ es directamente proporcional a $x$. Cuando $x = ${n(x0)}$, $y = ${n(y0)}$. ¿Cuánto vale la constante $k$ (o pendiente $m$) en $y = kx$?`, kind: 'numeric', answer: k,
      mistakes: [mistake(x0 / y0, 'Cociente al revés', 'La constante es $k = y \\div x$ (cuánto vale y por **cada** unidad de x), no $x \\div y$.'), mistake(y0 - x0, 'Restaste', 'En la proporcionalidad se **divide**: $k = y / x$.')],
      hints: ['Si $y = kx$, entonces $k = \\dfrac{y}{x}$.', `Divide ${n(y0)} entre ${n(x0)}.`],
      steps: [`$k = \\dfrac{y}{x} = \\dfrac{${n(y0)}}{${n(x0)}} = ${n(k)}$`, `La función es $y = ${linTex(k, 0)}$.`], expected: n(k),
    });
  }
  const x1 = x0 + rnd(1, 5);
  const y1 = clean(k * x1);
  return mk('constanteK', 'proporcionalidad', lv, {
    title: 'Predecir con la proporción', statement: `$y$ es directamente proporcional a $x$, y $y = ${n(y0)}$ cuando $x = ${n(x0)}$. ¿Cuánto vale $y$ cuando $x = ${n(x1)}$?`, kind: 'numeric', answer: y1,
    mistakes: [mistake(y0 + (x1 - x0), 'Sumaste la diferencia', 'En la proporcionalidad, si x se multiplica, y se multiplica por lo mismo. No basta con sumar la diferencia de x.'), mistake(clean((x0 / y0) * x1), 'Constante al revés', 'La constante es $k = y / x$.')],
    hints: ['Primero encuentra $k = y / x$ con el dato conocido.', `Luego calcula $y = k \\cdot ${par(x1)}$.`],
    steps: [`$k = ${n(y0)} / ${par(x0)} = ${n(k)}$`, `$y = ${n(k)} \\cdot ${par(x1)} = ${n(y1)}$`], expected: n(y1),
  });
}

export function genPendiente2p(lv: FnLevel): FnProblem {
  const m = byLevel(lv, rndNZ(-4, 4), rndNZ(-5, 5), pick([0.5, -0.5, 1.5, -1.5, 2 / 3, -2 / 3, 0.25, -0.75]));
  const b = lv === 1 ? 0 : rndNZ(-5, 5);
  const den = [1, 2, 3, 4].find((d) => Math.abs(m * d - Math.round(m * d)) < 1e-9) ?? 4;
  const x1 = lv === 1 ? 0 : rnd(-4, 2), dx = den * rnd(1, 2);
  const x2 = x1 + dx;
  const y1 = clean(m * x1 + b), y2 = clean(m * x2 + b);
  const dy = clean(y2 - y1);
  return mk('pendiente2p', 'pendiente', lv, {
    title: 'Pendiente entre dos puntos', statement: `Calcula la pendiente de la recta que pasa por $A = (${n(x1)}, ${n(y1)})$ y $B = (${n(x2)}, ${n(y2)})$.`, kind: 'numeric', answer: m,
    answerHint: lv === 3 ? 'Puedes escribir una fracción, por ejemplo 2/3.' : undefined,
    mistakes: [
      mistake(dx / dy, 'Cociente invertido', 'La pendiente es $\\dfrac{\\Delta y}{\\Delta x}$: lo que **sube** dividido por lo que **avanza**. Pusiste la fracción al revés.'),
      mistake(-m, 'Orden de la resta', 'Usa el **mismo orden** arriba y abajo: $\\dfrac{y_2 - y_1}{x_2 - x_1}$. Si en el numerador partes por B, en el denominador también.'),
      mistake(clean((y2 + y1) / (x2 + x1)), 'Sumaste', 'La pendiente usa **diferencias** (restas), no sumas.'),
    ],
    hints: ['$m = \\dfrac{\\Delta y}{\\Delta x} = \\dfrac{y_2 - y_1}{x_2 - x_1}$', `$\\Delta y = ${n(y2)} - ${par(y1)}$ y $\\Delta x = ${n(x2)} - ${par(x1)}$. Cuidado con los signos.`],
    steps: [`$\\Delta y = ${n(y2)} - ${par(y1)} = ${n(dy)}$`, `$\\Delta x = ${n(x2)} - ${par(x1)} = ${n(dx)}$`, `$m = \\dfrac{${n(dy)}}{${n(dx)}} = ${n(m, 3)}$`, m > 0 ? 'Es positiva: la recta **sube** de izquierda a derecha.' : 'Es negativa: la recta **baja** de izquierda a derecha.'], expected: n(m, 3),
  });
}

export function genPendienteGraf(lv: FnLevel): FnProblem {
  const m = pick(lv === 1 ? [1, 2, 3, -1, -2] : NICE_M);
  const b = lv === 3 ? rndNZ(-3, 3) : 0;
  const run = Number.isInteger(m) ? 1 : 2;
  const xA = lv === 3 ? 0 : -run, xB = xA + run * 2;
  return mk('pendienteGraf', 'pendiente', lv, {
    title: 'Leer la pendiente en el gráfico', statement: 'Observa la recta y los puntos marcados (están sobre la cuadrícula). ¿Cuál es su pendiente $m$?', kind: 'numeric', answer: m,
    mistakes: [mistake(1 / m, 'Cociente invertido', 'Cuenta primero cuánto **avanzas** a la derecha y luego cuánto **sube o baja**: $m = \\Delta y / \\Delta x$.'), mistake(-m, 'Signo', 'Si la recta baja de izquierda a derecha, la pendiente es negativa; si sube, positiva.')],
    graph: { x: [-6, 6], y: [-5, 5], fns: [{ f: line(m, b) }], points: [{ x: xA, y: m * xA + b, label: 'A' }, { x: xB, y: m * xB + b, label: 'B' }] },
    hints: ['Ve de A a B: ¿cuántas unidades avanzas a la derecha ($\\Delta x$)? ¿Cuántas subes o bajas ($\\Delta y$)?', '$m = \\Delta y / \\Delta x$. Si bajas, $\\Delta y$ es negativo.'],
    steps: [`De A a B: $\\Delta x = ${n(xB - xA)}$, $\\Delta y = ${n(m * (xB - xA))}$.`, `$m = ${n(m * (xB - xA))} / ${n(xB - xA)} = ${n(m)}$`], expected: n(m),
  });
}

export function genSignoPend(lv: FnLevel): FnProblem {
  const m = pick([rndNZ(-6, 6), pick([0.5, -0.5, -0.25, 1.5]), 0]);
  const b = lv === 1 ? 0 : rndNZ(-7, 7);
  const tr = m === 0 ? 'constante' : m > 0 ? 'creciente' : 'decreciente';
  const formula = lv === 2 && m !== 0 ? `y = ${n(b)} ${m < 0 ? '-' : '+'} ${Math.abs(m) === 1 ? '' : n(Math.abs(m))}x` : `y = ${linTex(m, b)}`;
  const opts = { creciente: 'Creciente: sube de izquierda a derecha', decreciente: 'Decreciente: baja de izquierda a derecha', constante: 'Constante: horizontal' };
  const ch = choice(opts[tr], (Object.keys(opts) as (keyof typeof opts)[]).filter((k) => k !== tr).map((k) => [opts[k], lv === 2 && b !== 0 ? `Lo que decide si sube o baja es **la pendiente** (el número que multiplica a x, aquí ${n(m)}), no el término independiente ${n(b)}.` : `Con $m = ${n(m)}$ la recta ${tr === 'creciente' ? 'sube' : tr === 'decreciente' ? 'baja' : 'no sube ni baja'}.`]));
  return mk('signoPend', 'crecimiento', lv, {
    title: '¿Sube o baja?', statement: lv === 3 ? 'Observa el gráfico. ¿Cómo es la función?' : `¿Cómo es la función $${formula}$?`, kind: 'choice', ...ch,
    graph: lv === 3 ? { x: [-6, 6], y: [-5, 5], fns: [{ f: line(m, b > 4 || b < -4 ? b / 2 : b) }] } : undefined,
    hints: ['Busca la **pendiente**: el número que multiplica a x (aunque esté escrito al final).', 'm > 0 → creciente; m < 0 → decreciente; m = 0 → constante.'],
    steps: [`La pendiente es $m = ${n(m)}$.`, `Por eso la función es **${tr}**.`], expected: opts[tr],
  });
}

const RATES = [
  { ctx: 'El pan cuesta', rate: () => rnd(14, 24) * 100, per: 'kilo', u: 'kg', out: 'pesos', q: (k: number) => `¿Cuánto cuestan ${n(k)} kg?`, qi: (y: number) => `¿Cuántos kilos se compran con $\\$${y}$?`, xs: [0.5, 1.5, 2, 2.5, 3] },
  { ctx: 'Un auto viaja a velocidad constante de', rate: () => rnd(6, 11) * 10, per: 'hora (km/h)', u: 'h', out: 'km', q: (k: number) => `¿Qué distancia recorre en ${n(k)} h?`, qi: (y: number) => `¿Cuántas horas tarda en recorrer ${y} km?`, xs: [1.5, 2, 2.5, 3, 4] },
  { ctx: 'Una impresora imprime', rate: () => rnd(12, 30), per: 'minuto', u: 'min', out: 'hojas', q: (k: number) => `¿Cuántas hojas imprime en ${n(k)} minutos?`, qi: (y: number) => `¿Cuántos minutos tarda en imprimir ${y} hojas?`, xs: [2, 3, 5, 6, 8] },
];

export function genLinealProblema(lv: FnLevel): FnProblem {
  const r = pick(RATES);
  const k = r.rate();
  const x = pick(r.xs);
  const y = clean(k * x);
  const intro = `${r.ctx} ${k} ${r.out} por ${r.per}.`;
  if (lv !== 2) {
    return mk('linealProblema', 'lineal', lv, {
      title: 'Problema de proporcionalidad', statement: `${intro} La relación es $y = ${k}x$. ${r.q(x)}`, kind: 'numeric', answer: y, unit: r.out,
      mistakes: [mistake(k / x, 'Dividiste', 'Si cada unidad vale ' + k + ', x unidades valen $' + k + ' \\cdot x$: se **multiplica**.'), mistake(k + x, 'Sumaste', 'La relación es un producto: $y = ' + k + 'x$.')],
      hints: [`Reemplaza x por ${n(x)} en $y = ${k}x$.`, `$y = ${k} \\cdot ${n(x)}$`],
      steps: [`$y = ${k} \\cdot ${n(x)} = ${n(y)}$`, `Respuesta: **${n(y)} ${r.out}**.`], expected: `${n(y)} ${r.out}`,
    });
  }
  return mk('linealProblema', 'lineal', lv, {
    title: 'Problema inverso', statement: `${intro} La relación es $y = ${k}x$. ${r.qi(y)}`, kind: 'numeric', answer: x, unit: r.u,
    mistakes: [mistake(y * k, 'Multiplicaste', `Aquí conoces y. De $${k}x = ${n(y)}$ se despeja x **dividiendo** por ${k}.`), mistake(k / y, 'División al revés', `$x = ${n(y)} \\div ${k}$, no al revés.`)],
    hints: [`Plantea $${k}x = ${n(y)}$.`, `Divide ambos lados por ${k}.`],
    steps: [`$${k}x = ${n(y)}$`, `$x = ${n(y)} / ${k} = ${n(x)}$`], expected: `${n(x)} ${r.u}`,
  });
}

export function genLinealTabla(lv: FnLevel): FnProblem {
  const k = byLevel(lv, rnd(2, 5), pick([1.5, 2.5, -2, -3]), pick([0.5, -1.5, 2.5, -0.5]));
  const xs = lv === 1 ? [1, 2, 3, 4] : [-2, 0, 1, 3];
  const blanks = [1, 2, 3];
  const fields = blanks.map((i) => field(`y${i}`, `y(${n(xs[i])})`, clean(k * xs[i]), [mistake(clean(k + xs[i]), 'Sumaste', 'En $y = kx$ se multiplica k por x.'), mistake(clean(xs[i] / k), 'Dividiste', 'Se multiplica: $y = k \\cdot x$.')]));
  const xq = pick([5, 6, -4]);
  const yq = clean(k * xq);
  if (lv === 3) fields.push(field('xq', 'x', xq, [mistake(clean(yq * k), 'Multiplicaste', 'Si conoces y, x se obtiene **dividiendo**: $x = y / k$.')]));
  return mk('linealTabla', 'tabla', lv, {
    title: 'Tabla de una función lineal', statement: `En la tabla, $y$ es proporcional a $x$: $y = ${linTex(k, 0)}$. Complétala.`, kind: 'fields', fields,
    table: { xHead: 'x', yHead: 'y', rows: [{ x: n(xs[0]), y: n(clean(k * xs[0])) }, ...blanks.map((i) => ({ x: n(xs[i]), field: `y${i}` })), ...(lv === 3 ? [{ x: '?', y: n(yq), field: 'xq' }] : [])] },
    hints: [`Cada y se obtiene multiplicando x por ${n(k)}.`, ...(lv === 3 ? [`En la última fila conoces y; despeja $x = y / ${par(k)}$.`] : [])],
    steps: [...blanks.map((i) => `$y = ${n(k)} \\cdot ${par(xs[i])} = ${n(clean(k * xs[i]))}$`), ...(lv === 3 ? [`$x = ${n(yq)} / ${par(k)} = ${n(clean(yq / k))}$`] : [])],
    expected: [...blanks.map((i) => n(clean(k * xs[i]))), ...(lv === 3 ? [n(clean(yq / k))] : [])].join(' ; '),
  });
}

// ============================== MÓDULO 4 ==============================

export function genIdentificarMB(lv: FnLevel): FnProblem {
  const m = rndNZ(-6, 6), b = rndNZ(-9, 9);
  let formula = `y = ${linTex(m, b)}`;
  let steps = [`Ya está en la forma $y = mx + b$.`];
  let mm = m, bb = b;
  if (lv === 2) {
    formula = `y = ${n(b)} ${m < 0 ? '-' : '+'} ${Math.abs(m) === 1 ? '' : n(Math.abs(m))}x`;
    steps = ['El orden de los términos no importa: la pendiente es el número que **multiplica a x**.', `Reordenando: $y = ${linTex(m, b)}$.`];
  } else if (lv === 3) {
    const c = pick([2, 3, -2]);
    mm = m; bb = b;
    formula = `${n(c)}y = ${linTex(c * m, c * b)}`;
    steps = [`Hay que dejar $y$ sola: divide todo por ${par(c)}.`, `$y = ${linTex(m, b)}$.`];
  }
  return mk('identificarMB', 'ordenada', lv, {
    title: 'Pendiente y ordenada al origen', statement: `Identifica la pendiente $m$ y la ordenada al origen $b$ de $${formula}$.`, kind: 'fields',
    fields: [
      field('m', 'm', mm, [mistake(bb, 'm y b intercambiados', 'La pendiente es el coeficiente **de x**; la ordenada al origen es el término **sin x**.'), mistake(-mm, 'Signo', 'El signo que va delante del término forma parte del número.'), ...(lv === 3 ? [mistake(mm * 2, 'Faltó dividir', 'Primero despeja y: divide **todos** los términos.'), mistake(mm * 3, 'Faltó dividir', 'Primero despeja y.')] : [])]),
      field('b', 'b', bb, [mistake(mm, 'm y b intercambiados', 'b es el término **sin x**: el valor de y cuando $x = 0$.'), mistake(-bb, 'Signo', 'Si se resta, b es negativo.')]),
    ],
    hints: ['En $y = mx + b$: **m** multiplica a x, **b** va solo.', lv === 3 ? 'Antes de leer m y b, la ecuación debe quedar como «y = …».' : 'Fíjate en el signo que acompaña a cada término.'],
    steps: [...steps, `$m = ${n(mm)}$, $b = ${n(bb)}$.`], expected: `m = ${n(mm)}; b = ${n(bb)}`,
  });
}

export function genOrdenada(lv: FnLevel): FnProblem {
  const m = rndNZ(-4, 4), b = rndNZ(-6, 6);
  if (lv === 2) {
    return mk('ordenada', 'ordenada', lv, {
      title: 'Ordenada al origen en el gráfico', statement: '¿Cuál es la ordenada al origen $b$ de la recta del gráfico?', kind: 'numeric', answer: b,
      mistakes: [mistake(-b / m, 'Leíste el corte con X', 'La ordenada al origen es donde la recta corta el eje **Y** (vertical), no el eje X.'), mistake(m, 'Esa es la pendiente', 'b no es la inclinación: es la altura donde la recta cruza el eje Y.')],
      graph: { x: [-7, 7], y: [-7, 7], fns: [{ f: line(m, b) }] },
      hints: ['Busca el punto donde la recta cruza el **eje Y** (la línea vertical que pasa por el origen).', 'Ese punto es $(0, b)$.'],
      steps: [`La recta cruza el eje Y en $(0, ${n(b)})$.`, `Por lo tanto $b = ${n(b)}$.`], expected: n(b),
    });
  }
  if (lv === 3) {
    const x0 = rndNZ(-4, 4);
    const y0 = m * x0 + b;
    return mk('ordenada', 'ordenada', lv, {
      title: 'Encontrar b con un punto', statement: `Una recta tiene pendiente $m = ${n(m)}$ y pasa por $(${n(x0)}, ${n(y0)})$. ¿Cuánto vale su ordenada al origen $b$?`, kind: 'numeric', answer: b,
      mistakes: [mistake(y0 - m, 'Faltó multiplicar por x', `En $y = mx + b$ hay que usar $m \\cdot x = ${n(m)} \\cdot ${par(x0)}$.`), mistake(y0 + m * x0, 'Signo al despejar', `$b = y - mx$: se **resta** $${n(m * x0)}$.`)],
      hints: ['Reemplaza el punto y la pendiente en $y = mx + b$ y despeja b.', `$${n(y0)} = ${n(m)} \\cdot ${par(x0)} + b$`],
      steps: [`$${n(y0)} = ${n(m)} \\cdot ${par(x0)} + b$`, `$${n(y0)} = ${n(m * x0)} + b$`, `$b = ${n(y0)} - ${par(m * x0)} = ${n(b)}$`], expected: n(b),
    });
  }
  return mk('ordenada', 'ordenada', lv, {
    title: 'Calcular f(0)', statement: `Si $f(x) = ${linTex(m, b)}$, ¿cuánto vale $f(0)$? ¿Qué representa en el gráfico?`, kind: 'numeric', answer: b,
    mistakes: [mistake(m, 'Esa es la pendiente', 'Con $x = 0$ el término $mx$ vale 0: queda solo b.'), mistake(m + b, 'x no es 1', 'Reemplaza x por **0**, no por 1.')],
    hints: ['Reemplaza x por 0.', 'Cualquier número por 0 es 0.'],
    steps: [`$f(0) = ${n(m)} \\cdot 0 + ${par(b)} = ${n(b)}$`, `Es la **ordenada al origen**: la recta corta el eje Y en $(0, ${n(b)})$.`], expected: n(b),
  });
}

export function genRaizAfin(lv: FnLevel): FnProblem {
  const m = byLevel(lv, rnd(1, 4), rndNZ(-5, 5), pick([2, -2, 3, -3, 4]));
  const r = byLevel(lv, rndNZ(-5, 5), rndNZ(-5, 5), rndNZ(-7, 7) + pick([0.5, -0.5, 0.25]) * (Math.abs(m) === 3 ? 0 : 1));
  const b = clean(-m * r);
  const root = clean(-b / m);
  return mk('raizAfin', 'cortes', lv, {
    title: 'Corte con el eje X (raíz)', statement: `¿En qué valor de x la recta $y = ${linTex(m, b)}$ corta el eje X?`, kind: 'numeric', answer: root,
    answerHint: lv === 3 ? 'Puedes escribir una fracción o un decimal.' : undefined,
    mistakes: [mistake(clean(b / m), 'Signo al despejar', `De $${n(m)}x + ${par(b)} = 0$ se obtiene $${n(m)}x = ${n(-b)}$: el término b **cambia de signo** al pasar.`), mistake(clean(-m / b), 'División al revés', `$x = -b / m$, no $-m / b$.`), mistake(b, 'Eso es el corte con Y', 'b es donde la recta corta el eje **Y**. En el eje X, la que vale 0 es y.')],
    hints: ['En el eje X todos los puntos tienen $y = 0$.', `Resuelve $${linTex(m, b)} = 0$.`],
    steps: [`$${linTex(m, b)} = 0$`, `$${n(m)}x = ${n(-b)}$`, `$x = \\dfrac{${n(-b)}}{${n(m)}} = ${n(root, 3)}$`, `Corte con X: $(${n(root, 3)}, 0)$.`], expected: n(root, 3),
  });
}

export function genCortes(lv: FnLevel): FnProblem {
  const m = pick(lv === 1 ? [1, 2, -1, -2] : [2, -2, 3, -3, 0.5, -0.5, 4]);
  const r = rndNZ(-4, 4);
  const b = clean(-m * r);
  return mk('cortes', 'cortes', lv, {
    title: 'Los dos cortes con los ejes', statement: `Para $f(x) = ${linTex(m, b)}$, encuentra dónde corta al eje X (su raíz) y dónde corta al eje Y.`, kind: 'fields',
    fields: [
      field('rx', '\\text{corte X: } x', r, [mistake(-r, 'Signo al despejar', 'Al pasar b al otro lado cambia de signo.'), mistake(b, 'Cortes intercambiados', 'En el corte con X la que vale 0 es **y**.')]),
      field('by', '\\text{corte Y: } y', b, [mistake(r, 'Cortes intercambiados', 'En el corte con Y la que vale 0 es **x**: $y = f(0) = b$.'), mistake(m, 'Esa es la pendiente', 'El corte con Y es $f(0)$.')]),
    ],
    hints: ['Corte con Y: haz $x = 0$. Corte con X: haz $y = 0$ y despeja x.', `$f(0) = ${n(b)}$; para la raíz resuelve $${linTex(m, b)} = 0$.`],
    steps: [`Corte con Y: $f(0) = ${n(b)}$ → punto $(0, ${n(b)})$.`, `Corte con X: $${linTex(m, b)} = 0 \\Rightarrow x = ${n(r)}$ → punto $(${n(r)}, 0)$.`], expected: `x = ${n(r)}; y = ${n(b)}`,
  });
}

export function genEcuacion2p(lv: FnLevel): FnProblem {
  const m = byLevel(lv, rndNZ(-3, 3), rndNZ(-4, 4), pick([0.5, -0.5, 1.5, -1.5, 2, -3]));
  const b = rndNZ(-6, 6);
  const x1 = lv === 1 ? 0 : rnd(-3, 1) * (Number.isInteger(m) ? 1 : 2), x2 = x1 + (Number.isInteger(m) ? rnd(1, 4) : 2 * rnd(1, 2));
  const y1 = clean(m * x1 + b), y2 = clean(m * x2 + b);
  return mk('ecuacion2p', 'comparacion', lv, {
    title: 'Ecuación de la recta por dos puntos', statement: `Encuentra $m$ y $b$ de la recta que pasa por $(${n(x1)}, ${n(y1)})$ y $(${n(x2)}, ${n(y2)})$.`, kind: 'fields',
    fields: [
      field('m', 'm', m, [mistake(clean((x2 - x1) / (y2 - y1)), 'Cociente invertido', '$m = \\Delta y / \\Delta x$.'), mistake(-m, 'Orden de la resta', 'Usa el mismo orden de los puntos arriba y abajo.')]),
      field('b', 'b', b, [mistake(clean(y1 + m * x1), 'Signo al despejar b', '$b = y_1 - m x_1$.'), mistake(clean(y1 - m), 'Faltó multiplicar por x', 'En $b = y - mx$ hay que multiplicar m por la x del punto.')]),
    ],
    hints: ['Primero la pendiente: $m = \\dfrac{y_2 - y_1}{x_2 - x_1}$.', 'Luego reemplaza un punto en $y = mx + b$ y despeja b.'],
    steps: [`$m = \\dfrac{${n(y2)} - ${par(y1)}}{${n(x2)} - ${par(x1)}} = \\dfrac{${n(y2 - y1)}}{${n(x2 - x1)}} = ${n(m)}$`, `$${n(y1)} = ${n(m)} \\cdot ${par(x1)} + b \\Rightarrow b = ${n(y1)} - ${par(clean(m * x1))} = ${n(b)}$`, `Recta: $y = ${linTex(m, b)}$.`], expected: `m = ${n(m)}; b = ${n(b)}`,
  });
}

export function genParalelas(lv: FnLevel): FnProblem {
  const m = rndNZ(-4, 4), b = rndNZ(-5, 5);
  if (lv === 3) {
    const b2 = b + rndNZ(-4, 4);
    const same = Math.random() < 0.5;
    const m2 = same ? m : m + rndNZ(-2, 2) || m + 1;
    const YES = 'Sí, se cortan en un único punto';
    const NO = 'No: son paralelas, nunca se cortan';
    const ch = choice(same ? NO : YES, [[same ? YES : NO, same ? `Tienen la **misma pendiente** (${n(m)}) y distinta ordenada: avanzan "a la par" y nunca se encuentran.` : 'Solo las rectas con **igual pendiente** son paralelas. Aquí las pendientes son distintas, así que se cortan exactamente una vez.']]);
    return mk('paralelas', 'comparacion', lv, {
      title: '¿Se cortan?', statement: `¿Las rectas $y = ${linTex(m, b)}$ e $y = ${linTex(m2, b2)}$ se cortan?`, kind: 'choice', ...ch,
      hints: ['Compara las **pendientes**.', 'Pendientes iguales y ordenadas distintas → paralelas.'],
      steps: [`Pendientes: ${n(m)} y ${n(m2)}.`, same ? 'Iguales → **paralelas**, no se cortan.' : 'Distintas → se cortan en **un** punto.'], expected: same ? NO : YES,
    });
  }
  const correct = `$y = ${linTex(m, b + rndNZ(-4, 4))}$`;
  const ch = choice(correct, [
    [`$y = ${linTex(m + (m > 0 ? 1 : -1), b)}$`, `Esa recta tiene la **misma ordenada** al origen, pero otra pendiente: se cortan en $(0, ${n(b)})$.`],
    [`$y = ${linTex(-m, b + 1)}$`, 'La pendiente tiene el signo contrario: una sube y la otra baja, así que se cruzan.'],
    [`$y = ${linTex(b === 0 ? 2 : b, m)}$`, 'Ahí se intercambiaron pendiente y ordenada: la pendiente ya no es la misma.'],
  ]);
  return mk('paralelas', 'comparacion', lv, {
    title: 'Rectas paralelas', statement: `¿Cuál de estas rectas es **paralela** a $y = ${linTex(m, b)}$?`, kind: 'choice', ...ch,
    hints: ['Dos rectas son paralelas cuando tienen **la misma inclinación**.', `Busca la que tenga pendiente $m = ${n(m)}$ (y otra ordenada).`],
    steps: [`La recta dada tiene $m = ${n(m)}$.`, `Una paralela debe tener también $m = ${n(m)}$: ${correct}.`], expected: correct,
  });
}

export function genInterseccion(lv: FnLevel): FnProblem {
  const x = rnd(-4, 4), y = rnd(-5, 5);
  const m1 = rndNZ(-3, 3);
  let m2 = rndNZ(-3, 3);
  while (m2 === m1) m2 = rndNZ(-3, 3);
  const b1 = y - m1 * x, b2 = y - m2 * x;
  return mk('interseccion', 'comparacion', lv, {
    title: 'Punto de intersección', statement: `Encuentra el punto donde se cortan $y = ${linTex(m1, b1)}$ e $y = ${linTex(m2, b2)}$.`, kind: 'fields',
    graph: lv === 1 ? { x: [-7, 7], y: [-7, 7], fns: [{ f: line(m1, b1) }, { f: line(m2, b2), tone: 'hyp' }] } : undefined,
    fields: [
      field('x', 'x', x, [mistake(clean((b2 + b1) / (m1 - m2)), 'Signo al despejar', 'Al agrupar, los términos que cambian de lado cambian de signo.'), mistake(y, 'Coordenadas intercambiadas', 'Primero x, luego y.')]),
      field('y', 'y', y, [mistake(x, 'Coordenadas intercambiadas', 'y se obtiene reemplazando la x encontrada en cualquiera de las rectas.')]),
    ],
    hints: ['En el punto de corte ambas rectas tienen la misma y: iguala las expresiones.', `$${linTex(m1, b1)} = ${linTex(m2, b2)}$; despeja x y luego calcula y.`],
    steps: [`$${linTex(m1, b1)} = ${linTex(m2, b2)}$`, `$${n(m1 - m2)}x = ${n(b2 - b1)} \\Rightarrow x = ${n(x)}$`, `$y = ${n(m1)} \\cdot ${par(x)} + ${par(b1)} = ${n(y)}$`, `Punto: $(${n(x)}, ${n(y)})$.`], expected: `(${n(x)}, ${n(y)})`,
  });
}

export function genAfinProblema(lv: FnLevel): FnProblem {
  const fijo = rnd(5, 15) * 1000, gb = rnd(2, 6) * 500;
  if (lv < 3) {
    const k = rnd(2, 10);
    const total = fijo + gb * k;
    if (lv === 1) return mk('afinProblema', 'ordenada', lv, {
      title: 'Plan de celular', statement: `Un plan cobra $\\$${fijo}$ fijos al mes más $\\$${gb}$ por cada GB adicional. ¿Cuánto se paga en un mes con ${k} GB adicionales?`, kind: 'numeric', answer: total, unit: '$',
      mistakes: [mistake(gb * k, 'Faltó el cargo fijo', 'El cargo fijo es la **ordenada al origen** b: se paga aunque no uses GB.'), mistake((fijo + gb) * k, 'Multiplicaste todo', 'Solo el precio por GB se multiplica por la cantidad.')],
      hints: [`Escribe la función: $C(x) = ${fijo} + ${gb}x$.`, `Calcula $C(${k})$.`],
      steps: [`$C(x) = ${gb}x + ${fijo}$ (m = ${gb} por GB, b = ${fijo} fijo).`, `$C(${k}) = ${gb} \\cdot ${k} + ${fijo} = ${total}$`], expected: `$${total}`,
    });
    return mk('afinProblema', 'ordenada', lv, {
      title: 'Plan de celular (inverso)', statement: `Un plan cobra $\\$${fijo}$ fijos más $\\$${gb}$ por GB adicional. Si la cuenta fue $\\$${total}$, ¿cuántos GB adicionales se usaron?`, kind: 'numeric', answer: k, unit: 'GB',
      mistakes: [mistake(total / gb, 'Faltó restar el fijo', `Primero quita el cargo fijo: $${total} - ${fijo}$.`)],
      hints: [`$${fijo} + ${gb}x = ${total}$`, `Resta ${fijo} y divide por ${gb}.`],
      steps: [`$${gb}x = ${total} - ${fijo} = ${total - fijo}$`, `$x = ${total - fijo} / ${gb} = ${k}$`], expected: `${k} GB`,
    });
  }
  // Comparar dos planes
  const xc = rnd(3, 9);
  const mA = rnd(3, 6) * 500, mB = mA - rnd(1, 2) * 500;
  const bA = rnd(2, 6) * 1000, bB = bA + (mA - mB) * xc;
  return mk('afinProblema', 'comparacion', lv, {
    title: '¿Qué plan conviene?', statement: `El plan A cobra $\\$${bA}$ fijos + $\\$${mA}$ por GB; el plan B, $\\$${bB}$ fijos + $\\$${mB}$ por GB. ¿Con cuántos GB los dos planes cuestan lo mismo?`, kind: 'numeric', answer: xc, unit: 'GB',
    mistakes: [mistake(clean((bB + bA) / (mA - mB)), 'Signo al agrupar', 'Al pasar los cargos fijos a un mismo lado, uno cambia de signo.')],
    hints: ['Escribe las dos funciones e **iguálalas**: es el punto donde se cortan las rectas.', `$${bA} + ${mA}x = ${bB} + ${mB}x$`],
    steps: [`$${bA} + ${mA}x = ${bB} + ${mB}x$`, `$${mA - mB}x = ${bB - bA}$`, `$x = ${xc}$ GB. Con menos GB conviene A (fijo más bajo); con más, conviene B (cobra menos por GB).`], expected: `${xc} GB`,
  });
}

export function genAfinGraf(lv: FnLevel): FnProblem {
  const m = pick(lv === 1 ? [1, 2, -1, -2] : NICE_M);
  const b = rndNZ(-4, 4);
  const run = Number.isInteger(m) ? 1 : 2;
  return mk('afinGraf', 'comparacion', lv, {
    title: 'La fórmula a partir del gráfico', statement: 'Escribe la pendiente $m$ y la ordenada al origen $b$ de la recta del gráfico.', kind: 'fields',
    graph: { x: [-7, 7], y: [-7, 7], fns: [{ f: line(m, b) }], points: [{ x: 0, y: b, label: '' }, { x: run, y: m * run + b, label: '' }] },
    fields: [field('m', 'm', m, [mistake(1 / m, 'Cociente invertido', '$m = \\Delta y / \\Delta x$.'), mistake(-m, 'Signo', 'Si baja hacia la derecha, m < 0.'), mistake(b, 'm y b intercambiados', 'm es la inclinación; b, el corte con Y.')]), field('b', 'b', b, [mistake(clean(-b / m), 'Corte con X', 'b se lee en el eje **Y**.'), mistake(m, 'm y b intercambiados', 'b es la altura donde la recta cruza el eje Y.')])],
    hints: ['b: lee dónde la recta cruza el eje Y.', `m: desde ese punto avanza ${run} a la derecha y cuenta cuánto sube o baja hasta volver a la recta; divide por ${run}.`],
    steps: [`Corte con Y en $(0, ${n(b)})$ → $b = ${n(b)}$.`, `Avanzando ${run}, la recta ${m > 0 ? 'sube' : 'baja'} ${n(Math.abs(m * run))} → $m = ${n(m * run)} / ${run} = ${n(m)}$.`, `$y = ${linTex(m, b)}$`], expected: `m = ${n(m)}; b = ${n(b)}`,
  });
}
