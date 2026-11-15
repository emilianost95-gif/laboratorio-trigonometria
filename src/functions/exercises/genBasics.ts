/** Generadores de los módulos 1 (plano cartesiano) y 2 (introducción a las funciones). */
import { byLevel, choice, field, mistake, mk, pick, rnd, rndNZ } from './common';
import { linTex, n, pairTex, par, polyTex, polyRangeOn, intervalTex, quad, substSteps } from '../math';
import type { FnLevel, FnProblem } from './types';

const QN = ['I', 'II', 'III', 'IV'];
const QS = ['(+, +)', '(−, +)', '(−, −)', '(+, −)'];
/** Cuadrante 0..3, o −1 si el punto está sobre un eje. */
export const quadOf = (x: number, y: number) => (x === 0 || y === 0 ? -1 : x > 0 ? (y > 0 ? 0 : 3) : y > 0 ? 1 : 2);

// ============================== MÓDULO 1 ==============================

export function genCuadrante(lv: FnLevel): FnProblem {
  const lim = byLevel(lv, 6, 9, 9);
  let x = rndNZ(-lim, lim), y = rndNZ(-lim, lim);
  if (lv === 3 && Math.random() < 0.4) { if (Math.random() < 0.5) x = 0; else y = 0; }
  const q = quadOf(x, y);
  const axisOpt = 'Sobre un eje: no pertenece a ningún cuadrante';
  const options = QN.map((name) => `Cuadrante ${name}`);
  const sign = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '0');
  const actual = `(${sign(x)}, ${sign(y)})`;
  const correct = q >= 0 ? options[q] : axisOpt;
  const wrong: [string, string][] = options.filter((_, i) => i !== q).map((o) => {
    const i = options.indexOf(o);
    return [o, `En el cuadrante ${QN[i]} los signos son ${QS[i]}, pero tu punto tiene signos ${actual}.`];
  });
  if (lv === 3) wrong.push([axisOpt, 'Un punto está sobre un eje solo si **una de sus coordenadas es 0**. Aquí ninguna lo es.']);
  if (q < 0) wrong.forEach((w) => { w[1] = `Como ${x === 0 ? '$x = 0$, el punto está **sobre el eje Y**' : '$y = 0$, el punto está **sobre el eje X**'}: los ejes son la frontera entre cuadrantes y no pertenecen a ninguno.`; });
  const c = choice(correct, wrong);
  return mk('cuadrante', 'plano', lv, {
    title: 'Cuadrante de un punto',
    statement: `¿Dónde está el punto $P = ${pairTex(x, y)}$?`,
    kind: 'choice', ...c,
    hints: ['Mira el **signo** de cada coordenada: x positiva = derecha, x negativa = izquierda.', 'y positiva = arriba, y negativa = abajo. Los cuadrantes se numeran I, II, III, IV en sentido **antihorario**, empezando arriba a la derecha.'],
    steps: [`$x = ${n(x)}$ → ${x > 0 ? 'derecha del origen' : x < 0 ? 'izquierda del origen' : 'sobre el eje Y'}.`, `$y = ${n(y)}$ → ${y > 0 ? 'arriba' : y < 0 ? 'abajo' : 'sobre el eje X'}.`, q >= 0 ? `Signos ${QS[q]} → **cuadrante ${QN[q]}**.` : 'Una coordenada es 0: el punto está **sobre un eje**, no en un cuadrante.'],
    graph: undefined,
    expected: correct,
  });
}

export function genSignos(lv: FnLevel): FnProblem {
  const q = rnd(0, 3);
  if (lv === 1) {
    const c = choice(QS[q], QS.filter((_, i) => i !== q).map((s) => [s, `Esos son los signos del cuadrante ${QN[QS.indexOf(s)]}. Recuerda: I arriba-derecha, II arriba-izquierda, III abajo-izquierda, IV abajo-derecha.`]));
    return mk('signos', 'plano', lv, {
      title: 'Signos por cuadrante', statement: `Un punto está en el **cuadrante ${QN[q]}**. ¿Qué signos tienen sus coordenadas $(x, y)$?`, kind: 'choice', ...c,
      hints: ['Dibuja mentalmente los ejes y ubica el cuadrante: I está arriba a la derecha y se avanza en sentido antihorario.', 'Derecha = x positiva; arriba = y positiva.'],
      steps: [`El cuadrante ${QN[q]} está ${['arriba a la derecha', 'arriba a la izquierda', 'abajo a la izquierda', 'abajo a la derecha'][q]}.`, `Por eso sus puntos tienen signos **${QS[q]}**.`], expected: QS[q],
    });
  }
  const desc = [['positiva', 'positiva'], ['negativa', 'positiva'], ['negativa', 'negativa'], ['positiva', 'negativa']][q];
  const c = choice(`Cuadrante ${QN[q]}`, QN.filter((_, i) => i !== q).map((name) => [`Cuadrante ${name}`, `En el cuadrante ${name} los signos son ${QS[QN.indexOf(name)]}: no coinciden con una x ${desc[0]} y una y ${desc[1]}.`]));
  return mk('signos', 'plano', lv, {
    title: 'Del signo al cuadrante', statement: `Un punto tiene la coordenada x **${desc[0]}** y la coordenada y **${desc[1]}**. ¿En qué cuadrante está?`, kind: 'choice', ...c,
    hints: [`x ${desc[0]} significa que está a la ${desc[0] === 'positiva' ? 'derecha' : 'izquierda'} del eje Y.`, `y ${desc[1]} significa que está ${desc[1] === 'positiva' ? 'arriba' : 'abajo'} del eje X.`],
    steps: [`x ${desc[0]} → ${desc[0] === 'positiva' ? 'derecha' : 'izquierda'}; y ${desc[1]} → ${desc[1] === 'positiva' ? 'arriba' : 'abajo'}.`, `Esa zona es el **cuadrante ${QN[q]}**.`], expected: `Cuadrante ${QN[q]}`,
  });
}

export function genUbicar(lv: FnLevel): FnProblem {
  let x = lv === 1 ? rnd(1, 6) : rndNZ(-6, 6), y = lv === 1 ? rnd(1, 5) : rndNZ(-5, 5);
  if (lv === 3) {
    const r = Math.random();
    if (r < 0.3) x = 0; else if (r < 0.6) y = 0; else { x = rndNZ(-6, 6) + 0.5 * pick([-1, 1]); }
    if (x === y) y = -y || 2;
  }
  if (x === y && lv < 3) y = y > 0 ? y - 1 || 2 : y + 1 || -2;
  return mk('ubicar', 'pares', lv, {
    title: 'Ubicar un punto',
    statement: `Toca el plano para ubicar el punto $P = ${pairTex(x, y)}$.`,
    kind: 'point', target: { x, y }, pointView: { x: [-7, 7], y: [-6, 6] },
    answerHint: lv === 3 ? 'El punto se ajusta a la media unidad más cercana. Puedes tocar otra vez para corregir.' : 'El punto se ajusta a la cuadrícula. Puedes tocar otra vez para corregir.',
    hints: ['Empieza en el **origen** $(0, 0)$, donde se cruzan los ejes.', `Primero muévete en horizontal según x = ${n(x)} (${x >= 0 ? 'derecha' : 'izquierda'}); después en vertical según y = ${n(y)} (${y >= 0 ? 'arriba' : 'abajo'}).`],
    steps: ['Parte del origen.', `$x = ${n(x)}$: ${x === 0 ? 'no te mueves en horizontal' : `${n(Math.abs(x))} unidades a la ${x > 0 ? 'derecha' : 'izquierda'}`}.`, `$y = ${n(y)}$: ${y === 0 ? 'no te mueves en vertical' : `${n(Math.abs(y))} unidades hacia ${y > 0 ? 'arriba' : 'abajo'}`}.`],
    expected: `$${pairTex(x, y)}$`,
  });
}

export function genLeer(lv: FnLevel): FnProblem {
  const a = lv === 1 ? rnd(1, 6) : rndNZ(-6, 6);
  let b = lv === 1 ? rnd(1, 4) : rndNZ(-4, 4);
  while (Math.abs(a) === Math.abs(b)) b = lv === 1 ? rnd(1, 4) : rndNZ(-4, 4);
  return mk('leer', 'pares', lv, {
    title: 'Leer las coordenadas',
    statement: 'Observa el gráfico. ¿Cuáles son las coordenadas del punto $A$?',
    kind: 'fields',
    fields: [
      field('x', 'x', a, [mistake(b, 'Orden invertido', 'Escribiste la coordenada vertical en el lugar de x. **x se lee en el eje horizontal** (primero), y en el vertical.'), mistake(-a, 'Signo de x', 'Mira hacia qué lado del eje Y está el punto: a la izquierda, x es negativa.')]),
      field('y', 'y', b, [mistake(a, 'Orden invertido', 'Escribiste la coordenada horizontal en el lugar de y. **y es la altura** del punto.'), mistake(-b, 'Signo de y', 'Si el punto está debajo del eje X, y es negativa.')]),
    ],
    graph: { x: [-7, 7], y: [-5, 5], points: [{ x: a, y: b, label: 'A' }] },
    hints: ['Baja (o sube) desde $A$ hasta el eje X: ese número es x.', 'Ve en horizontal desde $A$ hasta el eje Y: ese número es y.'],
    steps: [`Proyección sobre el eje X: $x = ${n(a)}$.`, `Proyección sobre el eje Y: $y = ${n(b)}$.`, `$A = (${n(a)}, ${n(b)})$.`],
    expected: `(${n(a)}, ${n(b)})`,
  });
}

export function genDistEje(lv: FnLevel): FnProblem {
  const q = rnd(0, 3);
  const dx = rnd(1, 7); let dy = rnd(1, 7);
  if (dy === dx) dy = dx === 7 ? 6 : dx + 1;
  const sx = q === 0 || q === 3 ? 1 : -1, sy = q < 2 ? 1 : -1;
  const x = sx * dx, y = sy * dy;
  const ask = lv === 1 ? `Un punto está en el **cuadrante ${QN[q]}**, a ${dx} unidades a la ${sx > 0 ? 'derecha' : 'izquierda'} del eje Y y a ${dy} unidades ${sy > 0 ? 'por encima' : 'por debajo'} del eje X.`
    : `Un punto está en el **cuadrante ${QN[q]}**, a **${dy}** unidades del eje X y a **${dx}** unidades del eje Y.`;
  return mk('distEje', 'pares', lv, {
    title: 'Coordenadas a partir de distancias', statement: `${ask} ¿Cuáles son sus coordenadas?`, kind: 'fields',
    fields: [
      field('x', 'x', x, [mistake(sx * dy, 'Distancias cruzadas', 'La distancia al **eje Y** es la horizontal: esa es $|x|$. La distancia al eje X es $|y|$.'), mistake(-x, 'Signo de x', `En el cuadrante ${QN[q]} la x es ${sx > 0 ? 'positiva' : 'negativa'}.`)]),
      field('y', 'y', y, [mistake(sy * dx, 'Distancias cruzadas', 'La distancia al **eje X** es la vertical: esa es $|y|$.'), mistake(-y, 'Signo de y', `En el cuadrante ${QN[q]} la y es ${sy > 0 ? 'positiva' : 'negativa'}.`)]),
    ],
    hints: ['La distancia de un punto al **eje Y** se mide en horizontal: es el valor absoluto de x.', `En el cuadrante ${QN[q]} los signos son ${QS[q]}.`],
    steps: [`Distancia al eje Y = ${dx} → $|x| = ${dx}$; distancia al eje X = ${dy} → $|y| = ${dy}$.`, `Cuadrante ${QN[q]}: signos ${QS[q]}.`, `Punto: $(${n(x)}, ${n(y)})$.`], expected: `$${pairTex(x, y)}$`,
  });
}

// ============================== MÓDULO 2 ==============================

const pairsTex = (ps: [number, number][]) => `\\{${ps.map(([a, b]) => `(${n(a)}, ${n(b)})`).join(',\\ ')}\\}`;

export function genEsFuncion(lv: FnLevel): FnProblem {
  const YES = 'Sí, es una función';
  const NO = 'No es una función';
  if (lv === 3) {
    const cases: { name: string; fns: { f: (x: number) => number; domain?: [number, number] }[]; is: boolean; why: string }[] = [
      { name: 'una parábola', fns: [{ f: (x) => 0.5 * x * x - 2 }], is: true, why: 'Cualquier recta vertical la corta **una sola vez**.' },
      { name: 'una circunferencia', fns: [{ f: (x) => Math.sqrt(9 - x * x), domain: [-3, 3] }, { f: (x) => -Math.sqrt(9 - x * x), domain: [-3, 3] }], is: false, why: 'La recta vertical $x = 0$ la corta **dos veces**, en $y = 3$ y en $y = -3$: el valor $x = 0$ tendría dos imágenes.' },
      { name: 'una parábola acostada', fns: [{ f: (x) => Math.sqrt(x + 2), domain: [-2, 7] }, { f: (x) => -Math.sqrt(x + 2), domain: [-2, 7] }], is: false, why: 'Una recta vertical como $x = 2$ la corta **dos veces** (en $y = 2$ y en $y = -2$).' },
      { name: 'una recta inclinada', fns: [{ f: (x) => -0.5 * x + 1 }], is: true, why: 'Cada recta vertical la corta exactamente **una vez**.' },
      { name: 'una "V"', fns: [{ f: (x) => Math.abs(x) - 1 }], is: true, why: 'Aunque tiene una punta, cada recta vertical la corta **una sola vez**.' },
    ];
    const c = pick(cases);
    const ch = choice(c.is ? YES : NO, [[c.is ? NO : YES, c.is ? 'Para no ser función tendría que existir alguna recta vertical que corte la curva **dos o más veces**. Prueba con varias: ninguna lo hace.' : `Haz la prueba de la recta vertical: ${c.why}`]]);
    return mk('esFuncion', 'funcion', lv, {
      title: 'Prueba de la recta vertical', statement: `El gráfico muestra ${c.name}. ¿Representa a $y$ como función de $x$?`, kind: 'choice', ...ch,
      graph: { x: [-6, 6], y: [-4, 4], fns: c.fns.map((fn) => ({ ...fn, tone: 'accent' as const })) },
      hints: ['Una relación es función si **cada x tiene una sola y**.', 'En un gráfico: imagina rectas verticales. Si alguna corta la curva en dos puntos, no es función.'],
      steps: ['Prueba de la recta vertical: si alguna recta vertical corta el gráfico más de una vez, ese valor de x tendría dos imágenes.', c.why, c.is ? '**Sí** es función.' : '**No** es función.'], expected: c.is ? YES : NO,
    });
  }
  const xs = [-2, -1, 0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, 4);
  const base = xs.map((x) => [x, rnd(-5, 9)] as [number, number]);
  const isFn = Math.random() < 0.5;
  let pairs = base;
  if (!isFn) { const k = rnd(0, 2); let y2 = rnd(-5, 9); if (y2 === base[k][1]) y2 += 2; pairs = [...base, [base[k][0], y2]]; }
  else if (Math.random() < 0.6) { pairs = [...base]; pairs[3] = [pairs[3][0], pairs[0][1]]; } // misma y repetida: sigue siendo función
  pairs = [...pairs].sort(() => Math.random() - 0.5);
  const repeatedY = new Set(pairs.map((p) => p[1])).size < pairs.length;
  const dupX = pairs.find((p, i) => pairs.findIndex((q) => q[0] === p[0]) !== i);
  const ch = choice(isFn ? YES : NO, [[isFn ? NO : YES, isFn ? (repeatedY ? 'Que **dos x distintas** tengan la **misma y** está permitido (como dos personas con la misma edad). Lo prohibido es que **una x** tenga **dos y**.' : 'Ningún valor de x aparece dos veces: cada x tiene una sola imagen.') : `El valor $x = ${n(dupX![0])}$ aparece con **dos** valores de y distintos. Una función asigna a cada x **una sola** y.`]]);
  const asTable = lv === 2;
  return mk('esFuncion', 'funcion', lv, {
    title: '¿Es función?',
    statement: asTable ? 'La tabla relaciona x con y. ¿Es y una función de x?' : `¿El conjunto de pares $${pairsTex(pairs)}$ representa una función de x en y?`,
    data: asTable ? [`x: ${pairs.map((p) => n(p[0])).map((s) => `$${s}$`).join(' · ')}`, `y: ${pairs.map((p) => n(p[1])).map((s) => `$${s}$`).join(' · ')}`] : undefined,
    kind: 'choice', ...ch,
    hints: ['Una función asigna a **cada valor de x exactamente un valor de y**.', 'Busca si algún valor de **x** se repite con distinta y. (Que se repita la y no importa.)'],
    steps: ['Revisa los valores de x uno por uno.', isFn ? 'Ninguna x tiene dos imágenes distintas' + (repeatedY ? ' (se repite una y, pero eso está permitido).' : '.') : `$x = ${n(dupX![0])}$ tiene dos imágenes.`, isFn ? '**Es función.**' : '**No es función.**'],
    expected: isFn ? YES : NO,
  });
}

const CONTEXTS = [
  { t: 'El costo de un viaje en taxi depende de los kilómetros recorridos.', ind: 'los kilómetros recorridos', dep: 'el costo del viaje', par: 'la tarifa por kilómetro' },
  { t: 'La cuenta mensual del celular depende de los gigabytes (GB) usados.', ind: 'los GB usados', dep: 'la cuenta mensual', par: 'el cargo fijo del plan' },
  { t: 'La cantidad de harina de una receta depende del número de personas.', ind: 'el número de personas', dep: 'la cantidad de harina', par: 'los gramos de harina por persona' },
  { t: 'La altura de una planta cambia según los días transcurridos desde que se sembró.', ind: 'los días transcurridos', dep: 'la altura de la planta', par: 'la especie de planta' },
  { t: 'La distancia que recorre una ciclista depende del tiempo que pedalea a velocidad constante.', ind: 'el tiempo pedaleando', dep: 'la distancia recorrida', par: 'la velocidad (constante)' },
  { t: 'El sueldo de una persona que trabaja por horas depende de las horas trabajadas.', ind: 'las horas trabajadas', dep: 'el sueldo', par: 'el valor de la hora' },
];

export function genVariables(lv: FnLevel): FnProblem {
  const c = pick(CONTEXTS);
  const askInd = lv === 1 ? true : Math.random() < 0.5;
  const ok = askInd ? c.ind : c.dep;
  const other = askInd ? c.dep : c.ind;
  const ch = choice(ok, [
    [other, askInd ? `Esa es la **dependiente**: su valor *resulta* de la otra. La independiente es la que eliges o cambias libremente.` : 'Esa es la **independiente**: es la que cambia libremente; la dependiente es la que *resulta*.'],
    [c.par, 'Eso es un dato **fijo** (un parámetro) en esta situación: no cambia, así que no es una variable.'],
    ...(lv === 3 ? [['Ninguna: no hay relación de dependencia', 'Sí hay dependencia: al cambiar una cantidad, cambia la otra.'] as [string, string]] : []),
  ]);
  return mk('variables', 'variables', lv, {
    title: 'Variable independiente y dependiente', statement: `${c.t} ¿Cuál es la variable **${askInd ? 'independiente' : 'dependiente'}**?`, kind: 'choice', ...ch,
    hints: ['Pregúntate: ¿qué cantidad **depende** de la otra? Esa es la dependiente (y).', 'La independiente (x) es la que se puede elegir: «si recorro 5 km…», «si invito a 8 personas…».'],
    steps: [`Frase clave: «A depende de B» → A es dependiente, B es independiente.`, `Independiente (x): **${c.ind}**. Dependiente (y): **${c.dep}**.`, `${c.par[0].toUpperCase() + c.par.slice(1)} es un valor fijo, no una variable.`], expected: ok,
  });
}

/** Función polinómica de prueba según el nivel. */
function pickPoly(lv: FnLevel): [number, number, number] {
  if (lv === 1) return [0, rnd(2, 5), rnd(-4, 6)];
  if (lv === 2) return [0, rndNZ(-5, 5), rndNZ(-6, 6)];
  return [pick([1, -1, 2]), rnd(-4, 4), rnd(-5, 5)];
}

export function genEvaluar(lv: FnLevel): FnProblem {
  const [a, b, c] = pickPoly(lv);
  const v = lv === 1 ? rnd(1, 5) : lv === 2 ? rndNZ(-4, 4) : (Math.random() < 0.8 ? -rnd(1, 4) : rnd(1, 4));
  const val = a * v * v + b * v + c;
  const [s1, s2, s3] = substSteps(a, b, c, v);
  const mistakes = [
    mistake(a * -(v * v) + b * v + c, 'Signo del cuadrado', `Con $x = ${n(v)}$: $${par(v)}^2 = ${n(v * v)}$ (positivo). Un número negativo al cuadrado da positivo; usa paréntesis.`),
    mistake(a * v * v - b * v + c, 'Signo al multiplicar', `Revisa ${b !== 0 ? `$${n(b)} \\cdot ${par(v)} = ${n(b * v)}$` : 'los productos'}: menos por menos es más; menos por más es menos.`),
    mistake(a * v * v + b + v + c, 'Sumaste en vez de multiplicar', `$${n(b)}x$ significa $${n(b)} \\cdot x$: hay que **multiplicar** por el valor de x, no sumarlo.`),
    mistake(a * v * v + b * v, 'Faltó el término independiente', `No olvides sumar el término sin x (${n(c)}).`),
  ];
  return mk('evaluar', 'notacion', lv, {
    title: 'Evaluar una función', statement: `Si $f(x) = ${polyTex(a, b, c)}$, calcula $f(${n(v)})$.`, kind: 'numeric', answer: val, mistakes,
    hints: [`$f(${n(v)})$ significa: reemplaza **cada x** por ${n(v)}.`, `Pon el valor entre paréntesis: $f(${n(v)}) = ${s1}$. Primero potencias, luego multiplicaciones y al final sumas.`],
    steps: [`Reemplaza x por ${par(v)}: $f(${n(v)}) = ${s1}$`, `Resuelve potencias y productos: $= ${s2}$`, `Suma: $f(${n(v)}) = ${s3}$`], expected: n(val),
  });
}

export function genTabla(lv: FnLevel): FnProblem {
  const [a, b, c] = pickPoly(lv);
  const xs = lv === 1 ? [0, 1, 2, 3] : [-2, -1, 0, 1, 2];
  const f = quad(a, b, c);
  const blanks = new Set<number>();
  while (blanks.size < Math.min(3, xs.length - 1)) blanks.add(rnd(0, xs.length - 1));
  const rows = xs.map((x, i) => (blanks.has(i) ? { x: n(x), field: `y${i}` } : { x: n(x), y: n(f(x)) }));
  const fields = xs.map((x, i) => (blanks.has(i) ? field(`y${i}`, `f(${n(x)})`, f(x), [
    mistake(a * -(x * x) + b * x + c, 'Signo del cuadrado', `$${par(x)}^2 = ${n(x * x)}$: el cuadrado de un negativo es positivo.`),
    mistake(a * x * x - b * x + c, 'Signo al multiplicar', `Revisa $${n(b)} \\cdot ${par(x)}$.`),
  ]) : null)).filter((x): x is NonNullable<typeof x> => !!x);
  return mk('tabla', 'tabla', lv, {
    title: 'Completar una tabla de valores', statement: `Completa la tabla de $f(x) = ${polyTex(a, b, c)}$.`, kind: 'fields', fields,
    table: { xHead: 'x', yHead: 'f(x)', rows },
    hints: ['Cada fila es un cálculo independiente: reemplaza x por el valor de esa fila.', 'Usa los valores ya completos para revisar tu procedimiento.'],
    steps: xs.filter((_, i) => blanks.has(i)).map((x) => { const s = substSteps(a, b, c, x); return `$f(${n(x)}) = ${s[0]} = ${s[1]} = ${s[2]}$`; }), expected: xs.filter((_, i) => blanks.has(i)).map((x) => n(f(x))).join(' ; '),
  });
}

export function genPreimagen(lv: FnLevel): FnProblem {
  const m = lv === 1 ? rnd(2, 5) : rndNZ(-5, 5);
  const b = rndNZ(-8, 8);
  const x = lv === 3 ? rndNZ(-6, 6) : rnd(1, 7);
  const k = m * x + b;
  return mk('preimagen', 'notacion', lv, {
    title: '¿Qué x da ese resultado?', statement: `Sea $f(x) = ${linTex(m, b)}$. ¿Para qué valor de x se cumple $f(x) = ${n(k)}$?`, kind: 'numeric', answer: x,
    mistakes: [
      mistake(m * k + b, 'Calculaste f(k)', `Eso es $f(${n(k)})$. Aquí conocemos el **resultado** ($y = ${n(k)}$) y buscamos la **x**: hay que resolver una ecuación.`),
      mistake((k + b) / m, 'Signo al despejar', `Al pasar ${n(b)} al otro lado cambia de signo: $${n(m)}x = ${n(k)} ${b > 0 ? '-' : '+'} ${n(Math.abs(b))}$.`),
      mistake((k - b) * m, 'Multiplicaste en vez de dividir', `Para despejar x de $${n(m)}x = ${n(k - b)}$ se **divide** por ${n(m)}.`),
    ],
    hints: [`Plantea la ecuación: $${linTex(m, b)} = ${n(k)}$.`, `Despeja: primero resta ${par(b)} en ambos lados, luego divide por ${par(m)}.`],
    steps: [`$${linTex(m, b)} = ${n(k)}$`, `$${n(m)}x = ${n(k)} - ${par(b)} = ${n(k - b)}$`, `$x = \\dfrac{${n(k - b)}}{${n(m)}} = ${n(x)}$`, `Comprobación: $f(${n(x)}) = ${n(m * x + b)}$ ✓`], expected: n(x),
  });
}

export function genDomImg(lv: FnLevel): FnProblem {
  const lo = rnd(-4, -1), hi = rnd(1, 4);
  const useQuad = lv === 3;
  const [a, b, c] = useQuad ? [pick([1, -1]) * 0.5, 0, rnd(-1, 2)] : [0, pick([1, -1, 2, -2, 0.5]), rnd(-2, 2)];
  const r = polyRangeOn(a, b, c, lo, hi);
  const askDom = lv === 1 || (lv === 2 && Math.random() < 0.5);
  const dom = intervalTex(lo, hi), img = intervalTex(r.min, r.max);
  const correct = askDom ? `$${dom}$` : `$${img}$`;
  const ch = choice(correct, [
    [askDom ? `$${img}$` : `$${dom}$`, askDom ? 'Ese intervalo es la **imagen** (se lee en el eje Y). El dominio se lee en el eje **X**: desde dónde hasta dónde llega el gráfico hacia los lados.' : 'Ese intervalo es el **dominio** (se lee en el eje X). La imagen se lee en el eje **Y**: desde la altura más baja hasta la más alta.'],
    ['$\\mathbb{R}$ (todos los reales)', 'El gráfico **no** continúa indefinidamente: empieza y termina en puntos marcados.'],
    [askDom ? `$${intervalTex(lo + 1, hi - 1)}$` : `$${intervalTex(Math.min(a * lo * lo + b * lo + c, a * hi * hi + b * hi + c), Math.max(a * lo * lo + b * lo + c, a * hi * hi + b * hi + c))}$`, askDom ? 'Los puntos de los extremos están **rellenos**: pertenecen al gráfico, así que se incluyen.' : 'Mira **toda** la curva, no solo los extremos: si la parábola baja (o sube) más en el medio, esa altura también es parte de la imagen.'],
  ]);
  return mk('domImg', 'dominio', lv, {
    title: askDom ? 'Leer el dominio' : 'Leer la imagen', statement: `El gráfico muestra una función $f$ definida solo en un tramo. ¿Cuál es su **${askDom ? 'dominio' : 'imagen (recorrido)'}**?`, kind: 'choice', ...ch,
    graph: { x: [-6, 6], y: [-5, 5], fns: [{ f: quad(a, b, c), domain: [lo, hi], ends: [true, true] }] },
    hints: [askDom ? 'Dominio: todos los valores de **x** que usa el gráfico. Proyecta la curva sobre el eje X (como su sombra).' : 'Imagen: todos los valores de **y** que alcanza el gráfico. Proyecta la curva sobre el eje Y.', 'Los puntos rellenos en los extremos se incluyen (corchete [ ]).'],
    steps: [`El gráfico va de $x = ${n(lo)}$ a $x = ${n(hi)}$: dominio $${dom}$.`, `Su altura más baja es $${n(r.min)}$ y la más alta $${n(r.max)}$: imagen $${img}$.`], expected: correct,
  });
}

export function genImagenGraf(lv: FnLevel): FnProblem {
  const quadCase = lv === 3;
  const [a, b, c] = quadCase ? [pick([1, -1]), 0, rnd(-3, 3)] : [0, pick([1, -1, 2, -2, 0.5]), rnd(-3, 3)];
  const fx = quad(a, b, c);
  let v = rnd(-3, 3);
  if (!Number.isInteger(fx(v)) || Math.abs(fx(v)) > 6) v = b === 0.5 ? 2 : 1;
  const val = fx(v);
  return mk('imagenGraf', 'interpretacion', lv, {
    title: 'Leer una imagen en el gráfico', statement: `Según el gráfico de $f$, ¿cuánto vale $f(${n(v)})$?`, kind: 'numeric', answer: val,
    mistakes: [mistake(v, 'Respondiste con x', `$f(${n(v)})$ es la **altura** (y) del punto de la curva que está sobre $x = ${n(v)}$, no el propio ${n(v)}.`), mistake(-val, 'Signo', 'Si el punto está bajo el eje X, su altura es negativa.')],
    graph: { x: [-6, 6], y: [-6, 6], fns: [{ f: fx }] },
    hints: [`Busca $x = ${n(v)}$ en el eje horizontal.`, 'Sube o baja en vertical hasta tocar la curva; desde ahí ve en horizontal hasta el eje Y y lee el valor.'],
    steps: [`Sobre $x = ${n(v)}$ la curva pasa por el punto $(${n(v)}, ${n(val)})$.`, `Por lo tanto $f(${n(v)}) = ${n(val)}$.`], expected: n(val),
  });
}

const TARIFFS = [
  { what: 'Un taxi', fixed: 'bajada de bandera', unitName: 'kilómetro', u: 'km', v: 'costo' },
  { what: 'Un gasfíter', fixed: 'cargo por visita', unitName: 'hora de trabajo', u: 'h', v: 'cobro' },
  { what: 'Un estacionamiento', fixed: 'cargo de entrada', unitName: 'hora', u: 'h', v: 'cobro' },
];

export function genContexto(lv: FnLevel): FnProblem {
  const t = pick(TARIFFS);
  const fixed = rnd(4, 12) * 100, unit = rnd(3, 9) * 50;
  const k = rnd(2, 12);
  const total = fixed + unit * k;
  const formula = `C(x) = ${fixed} + ${unit}x`;
  if (lv === 1) {
    return mk('contexto', 'interpretacion', lv, {
      title: 'Una función en la vida diaria', statement: `${t.what} cobra $\\$${fixed}$ de ${t.fixed} más $\\$${unit}$ por cada ${t.unitName}. Su ${t.v} es $${formula}$, con x en ${t.u}. ¿Cuánto se paga por ${k} ${t.u}?`, kind: 'numeric', answer: total, unit: '$',
      mistakes: [mistake(unit * k, 'Faltó el cargo fijo', `El cargo fijo de $\\$${fixed}$ se paga siempre, además de lo que depende de x.`), mistake((fixed + unit) * k, 'Multiplicaste todo', `Solo el valor por ${t.unitName} se multiplica por x; el cargo fijo se suma **una vez**.`)],
      hints: [`Calcula $C(${k})$: reemplaza x por ${k}.`, `$C(${k}) = ${fixed} + ${unit} \\cdot ${k}$`],
      steps: [`$C(${k}) = ${fixed} + ${unit} \\cdot ${k}$`, `$= ${fixed} + ${unit * k} = ${total}$`, `Se pagan **$${total}**.`], expected: `$${total}`,
    });
  }
  if (lv === 2) {
    return mk('contexto', 'interpretacion', lv, {
      title: 'Del resultado a la variable', statement: `${t.what} cobra según $${formula}$ (x en ${t.u}). Si se pagaron $\\$${total}$, ¿cuántos ${t.u} fueron?`, kind: 'numeric', answer: k, unit: t.u,
      mistakes: [mistake(total / unit, 'Faltó restar el cargo fijo', `Antes de dividir hay que quitar el cargo fijo: $${total} - ${fixed} = ${total - fixed}$.`), mistake((total + fixed) / unit, 'Signo al despejar', `El cargo fijo se **resta**: $${unit}x = ${total} - ${fixed}$.`)],
      hints: [`Plantea $${fixed} + ${unit}x = ${total}$.`, `Resta ${fixed} en ambos lados y divide por ${unit}.`],
      steps: [`$${fixed} + ${unit}x = ${total}$`, `$${unit}x = ${total - fixed}$`, `$x = ${total - fixed} / ${unit} = ${k}$`], expected: `${k} ${t.u}`,
    });
  }
  const k2 = k + rnd(2, 5);
  const total2 = fixed + unit * k2;
  return mk('contexto', 'interpretacion', lv, {
    title: 'Descubrir la fórmula', statement: `${t.what} cobró $\\$${total}$ por ${k} ${t.u} y $\\$${total2}$ por ${k2} ${t.u}. La tarifa es un cargo fijo más un valor por ${t.unitName}. Encuentra ambos.`, kind: 'fields',
    fields: [
      field('u', `\\text{valor por ${t.u}}`, unit, [mistake(total2 / k2, 'Dividiste un solo dato', 'Ese cociente incluye el cargo fijo repartido. Compara los **dos** casos: la diferencia de precio se debe solo a los ' + t.u + ' extra.')]),
      field('fijo', '\\text{cargo fijo}', fixed, [mistake(total - unit, 'Restaste una sola vez', `Al total de ${k} ${t.u} hay que restarle **${k}** veces el valor por ${t.u}.`)]),
    ],
    hints: [`Entre ${k} y ${k2} ${t.u} hay ${k2 - k} ${t.u} de diferencia, y el precio sube $\\$${total2 - total}$.`, `Valor por ${t.u} $= ${total2 - total} / ${k2 - k}$. Luego: cargo fijo $= ${total} - ${k} \\cdot$ (valor por ${t.u}).`],
    steps: [`Valor por ${t.u}: $\\dfrac{${total2} - ${total}}{${k2} - ${k}} = \\dfrac{${total2 - total}}{${k2 - k}} = ${unit}$`, `Cargo fijo: $${total} - ${k} \\cdot ${unit} = ${fixed}$`, `Fórmula: $${formula}$`], expected: `${unit} por ${t.u}; fijo ${fixed}`,
  });
}

/** Viaje por tramos: avanza, se detiene, avanza (distancia en km según el tiempo en horas). */
export function tripFn(t1: number, d1: number, t2: number, t3: number, d3: number) {
  return (t: number) => (t < 0 || t > t3 ? NaN : t <= t1 ? (d1 * t) / t1 : t <= t2 ? d1 : d1 + ((d3 - d1) * (t - t2)) / (t3 - t2));
}

export function genHistoria(lv: FnLevel): FnProblem {
  const t1 = rnd(1, 3), stop = rnd(1, 2), t2 = t1 + stop, dur3 = rnd(1, 3), t3 = t2 + dur3;
  const v1 = rnd(4, 9) * 10, v3 = v1 + pick([-20, -10, 10, 20]);
  const d1 = v1 * t1, d3 = d1 + v3 * dur3;
  const g = { x: [-0.5, t3 + 1] as [number, number], y: [-d3 * 0.12, d3 * 1.15] as [number, number], fns: [{ f: tripFn(t1, d1, t2, t3, d3), domain: [0, t3] as [number, number], ends: [true, true] as [boolean, boolean] }], axisNames: { x: 'tiempo (h)', y: 'distancia recorrida (km)' } };
  const intro = 'El gráfico muestra la distancia recorrida por un bus según el tiempo de viaje.';
  if (lv === 1) {
    return mk('historia', 'interpretacion', lv, {
      title: 'Interpretar un viaje', statement: `${intro} ¿Cuántos km había recorrido a las ${t1} h?`, kind: 'numeric', answer: d1, unit: 'km', graph: g,
      mistakes: [mistake(t1, 'Respondiste con el tiempo', 'Te piden la **distancia** (eje vertical) en ese instante.')],
      hints: [`Busca $t = ${t1}$ en el eje horizontal y sube hasta la línea.`, 'Lee la altura en el eje vertical.'],
      steps: [`En $t = ${t1}$ h la línea está a la altura ${d1}.`, `Había recorrido **${d1} km**.`], expected: `${d1} km`,
    });
  }
  if (lv === 2) {
    return mk('historia', 'interpretacion', lv, {
      title: 'Un tramo horizontal', statement: `${intro} ¿Durante cuántas horas estuvo **detenido** el bus?`, kind: 'numeric', answer: stop, unit: 'h', graph: g,
      mistakes: [mistake(t2, 'Leíste el instante, no la duración', `El bus se detuvo **desde** $t = ${t1}$ **hasta** $t = ${t2}$: la duración es la diferencia.`), mistake(d1, 'Respondiste con la distancia', 'La duración se lee en el eje del **tiempo** (horizontal).')],
      hints: ['Detenido = la distancia **no cambia** = el gráfico es **horizontal**.', 'Lee en qué instante empieza y en cuál termina el tramo horizontal, y réstalos.'],
      steps: [`Tramo horizontal: de $t = ${t1}$ a $t = ${t2}$ (la distancia se mantiene en ${d1} km).`, `Duración: $${t2} - ${t1} = ${stop}$ h.`], expected: `${stop} h`,
    });
  }
  return mk('historia', 'interpretacion', lv, {
    title: 'Velocidad en un tramo', statement: `${intro} ¿A qué velocidad (km/h) viajó en el **último** tramo, desde $t = ${t2}$ hasta $t = ${t3}$?`, kind: 'numeric', answer: v3, unit: 'km/h', graph: g,
    mistakes: [mistake(d3 / dur3, 'Usaste la distancia total', `En el último tramo recorrió $${d3} - ${d1} = ${d3 - d1}$ km, no ${d3}.`), mistake(d3 / t3, 'Velocidad media del viaje completo', 'Ese es el promedio de todo el viaje (incluida la detención). Te piden solo el último tramo.')],
    hints: ['Velocidad = distancia recorrida ÷ tiempo empleado, **en ese tramo**.', `Distancia del tramo: $${d3} - ${d1}$; tiempo del tramo: $${t3} - ${t2}$.`],
    steps: [`Distancia del tramo: $${d3} - ${d1} = ${d3 - d1}$ km.`, `Tiempo del tramo: $${t3} - ${t2} = ${dur3}$ h.`, `Velocidad: $${d3 - d1} / ${dur3} = ${v3}$ km/h (es la **pendiente** de ese tramo).`], expected: `${v3} km/h`,
  });
}
