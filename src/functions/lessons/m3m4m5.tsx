import type { LessonContent, LabProps } from '../components/LessonParts';
import { FunctionLab, type LabState } from '../labs/FunctionLab';
import { StoryLab, STORIES_F5 } from '../labs/BasicLabs';
import { affineRoot, lineIntersection, quadInfo } from '../math';

const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const qi = (s: LabState) => (s.a !== 0 ? quadInfo(s.a, s.bq, s.c) : null);
const LINE_VIEW = { x: [-7, 7] as [number, number], y: [-4.34, 4.34] as [number, number] };
const QUAD_VIEW = { x: [-7, 7] as [number, number], y: [-6, 8] as [number, number] };

// ---------- laboratorios ----------
const LabProp = ({ lesson }: LabProps) => (
  <FunctionLab lesson={lesson} family="lineal" init={{ m: 1.5 }} show={{ ratioCol: true }} toggles={['ratioCol', 'slopeTriangle']} view={LINE_VIEW}
    missions={(s) => [
      { text: 'Haz que la recta pase por el punto $(2, 6)$.', ok: eq(s.m, 3) },
      { text: 'Consigue que por cada 2 unidades de x, y suba 1 ($m = 0{,}5$).', ok: eq(s.m, 0.5) },
      { text: 'Con cualquier m, lleva P a $x = -2$ y comprueba en la tabla que $y \\div x$ sigue siendo m.', ok: eq(s.x, -2) },
      { text: 'Haz que la recta **baje** (una proporcionalidad con m negativa).', ok: s.m < 0 },
    ]} />
);
const LabSlope = ({ lesson }: LabProps) => (
  <FunctionLab lesson={lesson} family="lineal" init={{ m: 1 }} show={{ slopeTriangle: true, deltaCol: true }} toggles={['slopeTriangle', 'deltaCol']} view={LINE_VIEW}
    missions={(s) => [
      { text: 'Haz que la recta suba **2** unidades por cada unidad que avanza.', ok: eq(s.m, 2) },
      { text: 'Haz que **baje** 1 por cada unidad que avanza.', ok: eq(s.m, -1) },
      { text: 'Consigue una recta **horizontal**. ¿Cuánto vale m?', ok: eq(s.m, 0) },
      { text: 'Con $m = 1{,}5$, lleva P a $x = 2$: ¿qué altura tiene?', ok: eq(s.m, 1.5) && eq(s.x, 2) },
    ]} />
);
const LabLinearProblems = ({ lesson }: LabProps) => (
  <FunctionLab lesson={lesson} family="lineal" init={{ m: 1 }} toggles={['ratioCol', 'slopeTriangle']} view={{ x: [-1, 9], y: [-1, 12] }}
    aside={<span>Imagina que <strong>x</strong> es el tiempo en minutos e <strong>y</strong> la cantidad que se acumula: m es lo que se acumula <em>por minuto</em>.</span>}
    missions={(s) => [
      { text: 'Una llave llena 3 litros por minuto. Ajusta m y lleva P a $x = 2{,}5$: ¿cuántos litros hay?', ok: eq(s.m, 3) && eq(s.x, 2.5) },
      { text: 'Una ciclista avanza 0,5 km por minuto. ¿En qué minuto lleva 2 km? Encuéntralo con P.', ok: eq(s.m, 0.5) && eq(s.x, 4) },
      { text: 'Con $m = 2$, ajusta la tabla (inicio y paso 0,5) hasta que aparezca la fila donde $y = 7$, y tócala.', ok: eq(s.m, 2) && eq(s.tableStep, 0.5) && eq(s.x, 3.5) },
    ]} />
);
const LabIntercept = ({ lesson }: LabProps) => (
  <FunctionLab lesson={lesson} family="afin" init={{ m: 2, b: 1 }} show={{ originRef: true, intercepts: true }} toggles={['originRef', 'intercepts', 'slopeTriangle']} view={LINE_VIEW}
    presets={[{ label: 'f(x) = 2x + 1', p: { m: 2, b: 1 } }, { label: 'f(x) = −x + 4', p: { m: -1, b: 4 } }]}
    missions={(s) => [
      { text: 'Sin cambiar la inclinación ($m = 2$), haz que la recta corte el eje Y en $(0, -3)$.', ok: eq(s.m, 2) && eq(s.b, -3) },
      { text: 'Arma la función $y = -x + 4$ con los deslizadores.', ok: eq(s.m, -1) && eq(s.b, 4) },
      { text: 'Lleva P al punto de corte con el eje Y.', ok: eq(s.x, 0) },
      { text: 'Haz $b = 0$: ¿qué tipo de función obtienes?', ok: eq(s.b, 0) && !eq(s.m, 0) },
    ]} />
);
const LabCortes = ({ lesson }: LabProps) => (
  <FunctionLab lesson={lesson} family="afin" init={{ m: 1, b: -2 }} show={{ intercepts: true }} toggles={['intercepts', 'slopeTriangle']} view={LINE_VIEW}
    missions={(s) => [
      { text: 'Haz que la recta corte el eje X en $x = 3$.', ok: affineRoot(s.m, s.b) !== null && eq(affineRoot(s.m, s.b)!, 3) },
      { text: 'Con $m = 0{,}5$, haz que corte el eje X en $x = -4$.', ok: eq(s.m, 0.5) && eq(s.b, 2) },
      { text: 'Haz que los dos cortes estén en el mismo punto.', ok: eq(s.b, 0) && !eq(s.m, 0) },
      { text: 'Consigue una recta que **no** corte el eje X.', ok: eq(s.m, 0) && !eq(s.b, 0) },
    ]} />
);
const LabCompare = ({ lesson }: LabProps) => (
  <FunctionLab lesson={lesson} family="afin" init={{ m: 1, b: 1, m2: -1, b2: 3 }} show={{ compare: true }} toggles={['compare', 'intercepts']} view={LINE_VIEW}
    missions={(s) => {
      const i = lineIntersection(s.m, s.b, s.m2, s.b2);
      return [
        { text: 'Haz que f sea **creciente** y g **decreciente**.', ok: s.m > 0 && s.m2 < 0 },
        { text: 'Haz que f y g sean **paralelas** (sin tocarse).', ok: i === 'paralelas' },
        { text: 'Haz que f y g se corten en el punto $(1, 3)$.', ok: typeof i === 'object' && eq(i.x, 1) && eq(i.y, 3) },
        { text: 'Haz que f sea **constante**.', ok: eq(s.m, 0) },
      ];
    }} />
);
const LabParabola = ({ lesson }: LabProps) => (
  <FunctionLab lesson={lesson} family="cuadratica" init={{ a: 1, bq: 0, c: 0 }} toggles={['vertex', 'roots', 'deltaCol']} view={QUAD_VIEW}
    presets={[{ label: 'x²', p: { a: 1, bq: 0, c: 0 } }, { label: '−x² + 4', p: { a: -1, bq: 0, c: 4 } }]}
    missions={(s) => [
      { text: 'Haz que la parábola abra hacia **abajo**.', ok: s.a < 0 },
      { text: 'Hazla **más angosta** que $y = x^2$.', ok: Math.abs(s.a) > 1 },
      { text: 'Hazla **más ancha** que $y = x^2$ (sin dejar de ser parábola).', ok: Math.abs(s.a) < 1 && s.a !== 0 },
      { text: 'Haz que corte el eje Y en $(0, 3)$.', ok: eq(s.c, 3) },
      { text: 'Pon $a = 0$ y descubre qué le pasa a la curva.', ok: s.a === 0 },
    ]} />
);
const LabVertex = ({ lesson }: LabProps) => (
  <FunctionLab lesson={lesson} family="cuadratica" init={{ a: 1, bq: -2, c: -3 }} show={{ vertex: true, axis: true, mirror: true }} toggles={['vertex', 'axis', 'mirror', 'roots']} view={QUAD_VIEW}
    missions={(s) => {
      const q = qi(s);
      return [
        { text: 'Mueve P y observa su punto simétrico (violeta). Llévalo a $x = 3$.', ok: eq(s.x, 3) },
        { text: 'Consigue que el vértice esté en $(2, -1)$.', ok: !!q && eq(q.vertex.x, 2) && eq(q.vertex.y, -1) },
        { text: 'Haz que el eje de simetría sea $x = -1$.', ok: !!q && eq(q.axis, -1) },
        { text: 'Haz que el vértice quede **sobre el eje X**.', ok: !!q && eq(q.vertex.y, 0) },
      ];
    }} />
);
const LabRoots = ({ lesson }: LabProps) => (
  <FunctionLab lesson={lesson} family="cuadratica" init={{ a: 1, bq: -2, c: -3 }} show={{ roots: true, vertex: true }} toggles={['roots', 'vertex', 'axis']} view={QUAD_VIEW}
    missions={(s) => {
      const q = qi(s);
      return [
        { text: 'Consigue que las raíces sean $-2$ y $2$.', ok: !!q && q.roots.length === 2 && eq(q.roots[0], -2) && eq(q.roots[1], 2) },
        { text: 'Consigue **una sola** raíz ($\\Delta = 0$).', ok: !!q && eq(q.disc, 0) },
        { text: 'Consigue una parábola que abra hacia arriba y **no tenga raíces**.', ok: !!q && s.a > 0 && q.disc < 0 },
        { text: 'Haz que $x = 1$ sea una raíz y la parábola abra hacia abajo.', ok: !!q && s.a < 0 && q.roots.some((r) => eq(r, 1)) },
      ];
    }} />
);

export const M3M4M5: Record<string, LessonContent> = {
  // ============================ MÓDULO 3 ============================
  'f3.l1': {
    goal: '¿Qué significa que dos cantidades sean directamente proporcionales?',
    theory: [
      { title: 'Si una se duplica, la otra también', blocks: [
        { t: 'p', text: 'Si 1 kg de manzanas cuesta $\\$1.500$, 2 kg cuestan $\\$3.000$ y 3 kg, $\\$4.500$. Cuando los kilos se **multiplican** por un número, el precio se multiplica **por el mismo número**. Eso es la **proporcionalidad directa**.' },
        { t: 'table', head: ['x \\text{ (kg)}', 'y \\ (\\$)'], rows: [['1', '1500'], ['2', '3000'], ['3', '4500'], ['4', '6000']], caption: 'En todas las filas, $y \\div x = 1500$.' },
        { t: 'key', title: 'Definición', text: 'y es **directamente proporcional** a x cuando el cociente $\\dfrac{y}{x}$ es **siempre el mismo** número. Ese número se llama **constante de proporcionalidad**.' },
      ] },
      { title: 'La función lineal y = mx', blocks: [
        { t: 'p', text: 'Si $\\dfrac{y}{x} = m$ siempre, despejando: $y = m \\cdot x$. Esa es la **función lineal**.' },
        { t: 'formula', tex: 'f(x) = mx', note: 'm es la constante de proporcionalidad (más adelante la llamaremos **pendiente**).' },
        { t: 'list', items: ['Su gráfico es una **recta**.', 'Siempre pasa por el **origen**: si $x = 0$, entonces $y = m \\cdot 0 = 0$ (0 kg cuestan $0).', 'Si $m > 0$ la recta sube; si $m < 0$, baja.'] },
        { t: 'check', q: '¿Cuál de estas tablas muestra proporcionalidad directa?', options: ['x: 1, 2, 3 → y: 3, 6, 9', 'x: 1, 2, 3 → y: 4, 5, 6', 'x: 1, 2, 3 → y: 1, 4, 9'], answer: 0, explain: '$3/1 = 6/2 = 9/3 = 3$: el cociente es constante. Es $y = 3x$.', wrong: { 1: 'Aquí y aumenta de a 1, pero $4/1 \\neq 5/2$. Además, con $x = 0$ daría $y = 3$, no 0.', 2: '$1/1 = 1$ pero $4/2 = 2$: el cociente cambia. Es $y = x^2$.' } },
      ] },
    ],
    example: {
      problem: 'Un auto consume combustible de forma proporcional a la distancia: con 4 litros recorre 60 km. ¿Cuántos km recorre con 10 litros?',
      steps: ['Variables: x = litros (independiente), y = km (dependiente).', 'Constante: $m = \\dfrac{y}{x} = \\dfrac{60}{4} = 15$ km por litro.', 'Función: $y = 15x$.', 'Con 10 litros: $y = 15 \\cdot 10 = 150$ km.', 'Comprobación de proporcionalidad: 10 litros es 2,5 veces 4 litros, y 150 km es 2,5 veces 60 km ✓'],
      graph: { x: [-1, 12], y: [-20, 190], fns: [{ f: (x) => 15 * x, domain: [0, 12] }], points: [{ x: 4, y: 60, label: '(4; 60)' }, { x: 10, y: 150, label: '(10; 150)' }], axisNames: { x: 'litros', y: 'km' } },
      takeaway: 'Primero calcula **cuánto vale y por cada unidad de x** (la constante m); después todo es multiplicar.',
    },
    labIntro: 'Cambia m y observa la columna $y \\div x$ de la tabla: en una función lineal siempre vale m.',
    Lab: LabProp,
  },
  'f3.l2': {
    goal: '¿Cómo se mide la inclinación de una recta con un número?',
    theory: [
      { title: 'Subir y avanzar', blocks: [
        { t: 'p', text: 'La **pendiente** m indica cuánto **cambia y** cuando x **avanza una unidad** hacia la derecha. En $y = 2x$, cada vez que x aumenta 1, y aumenta 2.' },
        { t: 'formula', tex: 'm = \\frac{\\Delta y}{\\Delta x} = \\frac{y_2 - y_1}{x_2 - x_1}', note: '$\\Delta$ (delta) significa «diferencia» o «cambio». Usa **el mismo orden** de los puntos arriba y abajo.' },
        { t: 'p', text: 'Ejemplo: por $A = (1, 2)$ y $B = (3, 8)$: $m = \\dfrac{8 - 2}{3 - 1} = \\dfrac{6}{2} = 3$.' },
      ] },
      { title: 'Qué dice el signo y el tamaño', blocks: [
        { t: 'list', items: ['$m > 0$: la recta **sube** (función **creciente**).', '$m < 0$: la recta **baja** (función **decreciente**).', '$m = 0$: la recta es **horizontal** (función **constante**).', 'Mientras mayor es $|m|$, más **empinada** es la recta.'] },
        { t: 'graph', fig: { x: [-5, 5], y: [-4, 4], fns: [{ f: (x) => 2 * x }, { f: (x) => 0.5 * x, tone: 'hyp' }, { f: (x) => -x, tone: 'opp' }] }, caption: 'Tres pendientes: $m = 2$ (acento), $m = 0{,}5$ (violeta) y $m = -1$ (rojo).' },
        { t: 'key', title: 'Por qué es una sola para toda la recta', text: 'Si tomas dos puntos cualesquiera de una recta, el triángulo que forman con $\\Delta x$ y $\\Delta y$ cambia de tamaño pero **no de forma**. Por eso el cociente $\\Delta y / \\Delta x$ da siempre lo mismo.' },
        { t: 'check', q: 'Una recta pasa por $(0, 0)$ y $(4, -2)$. ¿Cuál es su pendiente?', options: ['$-2$', '$-0{,}5$', '$2$', '$0{,}5$'], answer: 1, explain: '$\\Delta y = -2$, $\\Delta x = 4$: $m = -2/4 = -0{,}5$. Baja media unidad por cada unidad que avanza.', wrong: { 0: 'Ese es $\\Delta y$. Falta dividir por $\\Delta x = 4$.', 2: 'Cociente invertido y sin signo: $m = \\Delta y / \\Delta x = -2/4$.', 3: 'La recta **baja** (y pasa de 0 a −2): la pendiente es negativa.' } },
      ] },
    ],
    example: {
      problem: 'Calcula la pendiente de la recta que pasa por $A = (-2, 5)$ y $B = (4, 2)$ e interprétala.',
      steps: ['$\\Delta y = 2 - 5 = -3$ (baja 3).', '$\\Delta x = 4 - (-2) = 6$ (avanza 6). ¡Cuidado con el menos por menos!', '$m = \\dfrac{-3}{6} = -0{,}5$.', 'Interpretación: la recta **baja media unidad** por cada unidad que avanza hacia la derecha. Es decreciente.'],
      graph: { x: [-5, 7], y: [-1, 7], fns: [{ f: (x) => -0.5 * x + 4 }], points: [{ x: -2, y: 5, label: 'A' }, { x: 4, y: 2, label: 'B' }] },
      takeaway: 'Pendiente = **cambio vertical ÷ cambio horizontal**. El signo dice si sube o baja; el tamaño, qué tan rápido.',
    },
    labIntro: 'El triángulo de pendiente muestra, desde P, un paso de 1 hacia la derecha (azul) y lo que sube o baja la recta (rojo).',
    Lab: LabSlope,
  },
  'f3.l3': {
    goal: '¿Cómo uso y = mx para resolver problemas reales?',
    theory: [
      { title: 'Modelar en tres pasos', blocks: [
        { t: 'list', items: ['**1. Variables**: ¿qué es x (lo que eliges)? ¿qué es y (lo que resulta)? ¿en qué unidades?', '**2. Constante**: ¿cuánto vale y por **cada** unidad de x? Ese es m.', '**3. Pregunta**: si te dan x, calcula $y = mx$. Si te dan y, despeja $x = y \\div m$.'] },
        { t: 'key', title: 'La unidad de m', text: 'm siempre tiene unidades «de y por cada x»: pesos por kilo, km por hora, hojas por minuto. Decir la unidad ayuda a no confundir qué se divide por qué.' },
      ] },
      { title: 'Leer el resultado', blocks: [
        { t: 'p', text: 'Un auto a velocidad constante de 80 km/h: $d(t) = 80t$. En 2,5 h recorre $d(2{,}5) = 200$ km. Para recorrer 360 km necesita $t = 360 \\div 80 = 4{,}5$ h.' },
        { t: 'p', text: 'Pregúntate siempre si el resultado **tiene sentido**: un tiempo negativo o una distancia absurda indican un error de planteamiento.' },
        { t: 'check', q: 'Una impresora imprime 20 hojas por minuto. ¿Cuál es la función?', options: ['$y = 20 + x$', '$y = 20x$', '$y = x \\div 20$'], answer: 1, explain: 'Por cada minuto (x) se suman 20 hojas: $y = 20x$.', wrong: { 0: 'Eso sumaría 20 una sola vez. Las hojas crecen **20 por cada** minuto: se multiplica.', 2: 'Así calcularías minutos a partir de hojas, al revés.' } },
      ] },
    ],
    example: {
      problem: 'El pan cuesta $\\$1.800$ el kilo. ¿Cuánto se paga por 1,5 kg? ¿Cuántos kilos se compran con $\\$4.500$?',
      steps: ['x = kilos, y = precio. Constante: $m = 1800$ pesos por kilo. Función: $y = 1800x$.', 'Para 1,5 kg: $y = 1800 \\cdot 1{,}5 = 2700$. Se pagan $\\$2.700$.', 'Con $\\$4.500$: $1800x = 4500 \\Rightarrow x = 4500 \\div 1800 = 2{,}5$ kg.', '¿Tiene sentido? Con un poco más del doble de dinero que para 1,5 kg… compramos 2,5 kg ✓ (proporcional: $4500/2700 = 2{,}5/1{,}5$).'],
      graph: { x: [-0.3, 3.5], y: [-500, 6500], fns: [{ f: (x) => 1800 * x, domain: [0, 3.5] }], points: [{ x: 1.5, y: 2700, label: '(1,5; 2700)' }, { x: 2.5, y: 4500, label: '(2,5; 4500)' }], axisNames: { x: 'kg', y: 'precio ($)' } },
      takeaway: 'Las dos preguntas típicas: **multiplicar por m** (de x a y) o **dividir por m** (de y a x).',
    },
    labIntro: 'Usa la recta para resolver los problemas de las misiones: ajusta m (el ritmo) y busca la respuesta con el punto P o con la tabla.',
    Lab: LabLinearProblems,
  },

  // ============================ MÓDULO 4 ============================
  'f4.l1': {
    goal: '¿Qué cambia cuando hay una cantidad fija desde el inicio?',
    theory: [
      { title: 'La función afín', blocks: [
        { t: 'p', text: 'Muchas situaciones tienen un **punto de partida** distinto de cero: un plan de celular cobra un cargo fijo aunque no uses datos; un taxi cobra la bajada de bandera. Eso se modela con la **función afín**:' },
        { t: 'formula', tex: 'f(x) = mx + b', note: '**m** = pendiente (cuánto cambia y por cada unidad de x). **b** = ordenada al origen (el valor de y cuando $x = 0$).' },
        { t: 'p', text: 'Por ejemplo, $f(x) = 2x + 1$: parte en 1 y sube 2 por cada unidad. La función lineal es el caso especial $b = 0$.' },
      ] },
      { title: 'b desplaza, m inclina', blocks: [
        { t: 'graph', fig: { x: [-5, 5], y: [-3.1, 3.1], fns: [{ f: (x) => 2 * x + 1 }, { f: (x) => 2 * x, tone: 'hyp' }, { f: (x) => 2 * x - 2, tone: 'opp' }] }, caption: '$y = 2x + 1$, $y = 2x$ e $y = 2x - 2$: misma inclinación, distinta altura. Son **paralelas**.' },
        { t: 'list', items: ['Cambiar **b** sube o baja la recta **sin girarla**.', 'Cambiar **m** la gira alrededor del punto $(0, b)$.', 'El punto $(0, b)$ es donde la recta corta el **eje Y**: $f(0) = m \\cdot 0 + b = b$.'] },
        { t: 'key', title: 'Atención al leer la fórmula', text: 'En $y = 5 - 3x$, la pendiente es $-3$ (el número que multiplica a x, con su signo) y $b = 5$. El orden de los términos no cambia quién es quién.' },
        { t: 'check', q: 'En $y = 7 - 2x$, ¿cuánto valen m y b?', options: ['$m = 7,\\ b = -2$', '$m = -2,\\ b = 7$', '$m = 2,\\ b = 7$'], answer: 1, explain: 'm acompaña a x (con su signo): $-2$. b es el término solo: 7.', wrong: { 0: 'Se intercambiaron: m es el coeficiente **de x**.', 2: 'El signo menos delante de $2x$ es parte de la pendiente: $m = -2$.' } },
      ] },
    ],
    example: {
      problem: 'Un plan de celular cobra $\\$8.000$ fijos al mes más $\\$1.500$ por cada GB adicional. Escribe la función e interpreta m y b.',
      steps: ['x = GB adicionales; y = cuenta del mes.', 'b = lo que se paga con 0 GB: **8000**. Es la ordenada al origen.', 'm = lo que aumenta la cuenta por cada GB: **1500**.', 'Función: $C(x) = 1500x + 8000$.', 'Con 4 GB: $C(4) = 6000 + 8000 = \\$14.000$. No es el doble que con 2 GB ($\\$11.000$): **no** es proporcional, porque hay un cargo fijo.'],
      graph: { x: [-0.5, 7], y: [-1000, 20000], fns: [{ f: (x) => 1500 * x + 8000, domain: [0, 7] }], points: [{ x: 0, y: 8000, label: 'b = 8000' }, { x: 4, y: 14000, label: '(4; 14000)' }], axisNames: { x: 'GB', y: 'cuenta ($)' } },
      takeaway: 'En un problema, **b es lo fijo** (lo que hay en $x = 0$) y **m es lo que se agrega por cada unidad**.',
    },
    labIntro: 'Empieza con $f(x) = 2x + 1$. Mueve b y luego m: observa qué hace cada uno. La línea punteada es $y = mx$, para comparar.',
    Lab: LabIntercept,
  },
  'f4.l2': {
    goal: '¿Dónde corta una recta a cada eje?',
    theory: [
      { title: 'Corte con el eje Y', blocks: [
        { t: 'p', text: 'En el eje Y todos los puntos tienen $x = 0$. Por eso el corte con el eje Y se obtiene calculando $f(0)$:' },
        { t: 'formula', tex: 'f(0) = m \\cdot 0 + b = b \\quad\\Rightarrow\\quad \\text{corte con Y: } (0,\\ b)' },
      ] },
      { title: 'Corte con el eje X (raíz o cero)', blocks: [
        { t: 'p', text: 'En el eje X todos los puntos tienen $y = 0$. El corte con el eje X es el valor de x que hace $f(x) = 0$. Se llama **raíz** o **cero** de la función.' },
        { t: 'formula', tex: 'mx + b = 0 \\;\\Rightarrow\\; mx = -b \\;\\Rightarrow\\; x = -\\frac{b}{m}', note: 'Solo existe si $m \\neq 0$. Una recta horizontal $y = b$ (con $b \\neq 0$) nunca toca el eje X.' },
        { t: 'p', text: 'Ejemplo: $f(x) = 2x - 6$. Corte con Y: $(0, -6)$. Raíz: $2x - 6 = 0 \\Rightarrow x = 3$, punto $(3, 0)$.' },
        { t: 'graph', fig: { x: [-3, 6], y: [-8, 4], fns: [{ f: (x) => 2 * x - 6 }], points: [{ x: 0, y: -6, label: '(0; −6)' }, { x: 3, y: 0, label: '(3; 0)' }] }, caption: 'Con los dos cortes ya puedes dibujar la recta: por dos puntos pasa una sola recta.' },
        { t: 'check', q: '¿Cuál es la raíz de $f(x) = -3x + 6$?', options: ['$x = 6$', '$x = -2$', '$x = 2$'], answer: 2, explain: '$-3x + 6 = 0 \\Rightarrow -3x = -6 \\Rightarrow x = 2$.', wrong: { 0: '6 es el corte con el eje **Y** (b). La raíz es donde $y = 0$.', 1: 'Revisa los signos: $-3x = -6$, y $-6 \\div -3 = +2$.' } },
      ] },
    ],
    example: {
      problem: 'Una vela de 20 cm se consume 2,5 cm por hora: $h(t) = 20 - 2{,}5t$. Encuentra e interpreta los dos cortes.',
      steps: ['Corte con Y: $h(0) = 20$. Al inicio la vela mide **20 cm**.', 'Corte con X: $20 - 2{,}5t = 0 \\Rightarrow 2{,}5t = 20 \\Rightarrow t = 8$.', 'A las **8 horas** la vela se termina (altura 0).', 'Dominio con sentido: $[0, 8]$. La pendiente $-2{,}5$ indica que **pierde** 2,5 cm por hora.'],
      graph: { x: [-1, 10], y: [-3, 24], fns: [{ f: (t) => 20 - 2.5 * t, domain: [0, 8], ends: [true, true] }], points: [{ x: 0, y: 20, label: '(0; 20)' }, { x: 8, y: 0, label: '(8; 0)' }], axisNames: { x: 'horas', y: 'altura (cm)' } },
      takeaway: 'Corte con Y: haz **x = 0**. Corte con X: haz **y = 0** y despeja.',
    },
    labIntro: 'Los puntos ámbar y verde son los cortes con los ejes. Mueve m y b y fíjate en la lectura «raíz».',
    Lab: LabCortes,
  },
  'f4.l3': {
    goal: '¿Cómo comparo dos rectas y encuentro dónde se cruzan?',
    theory: [
      { title: 'Crecimiento', blocks: [
        { t: 'p', text: 'Igual que en la función lineal, **el signo de m** decide si la función afín crece o decrece. **b no influye** en eso: solo dice dónde corta el eje Y.' },
        { t: 'list', items: ['$m > 0$: creciente.', '$m < 0$: decreciente.', '$m = 0$: constante ($y = b$, una recta horizontal).'] },
      ] },
      { title: 'Rectas paralelas', blocks: [
        { t: 'key', title: 'Regla', text: 'Dos rectas son **paralelas** si tienen **la misma pendiente** y distinta ordenada al origen. Avanzan «a la par» y nunca se encuentran.' },
        { t: 'p', text: '$y = 3x - 1$ e $y = 3x + 4$ son paralelas. $y = 3x - 1$ e $y = -3x - 1$ **no**: se cortan en $(0, -1)$.' },
      ] },
      { title: 'Intersección de dos rectas', blocks: [
        { t: 'p', text: 'Si las pendientes son distintas, las rectas se cortan en **un único punto**. En ese punto las dos tienen la misma x y la misma y, así que se **igualan** las fórmulas:' },
        { t: 'formula', tex: '2x + 1 = -x + 4 \\;\\Rightarrow\\; 3x = 3 \\;\\Rightarrow\\; x = 1,\\quad y = 2 \\cdot 1 + 1 = 3', note: 'Las rectas se cortan en $(1, 3)$. Comprueba en la otra: $-1 + 4 = 3$ ✓' },
        { t: 'graph', fig: { x: [-4, 5], y: [-2, 7], fns: [{ f: (x) => 2 * x + 1 }, { f: (x) => -x + 4, tone: 'hyp' }], points: [{ x: 1, y: 3, label: '(1; 3)' }] }, caption: 'El punto de intersección cumple **las dos** ecuaciones.' },
      ] },
      { title: 'La recta que pasa por dos puntos', blocks: [
        { t: 'list', items: ['Calcula la pendiente: $m = \\dfrac{y_2 - y_1}{x_2 - x_1}$.', 'Reemplaza **un** punto en $y = mx + b$ y despeja b.'] },
        { t: 'p', text: 'Por $(1, 5)$ y $(3, 9)$: $m = \\dfrac{9 - 5}{3 - 1} = 2$. Luego $5 = 2 \\cdot 1 + b \\Rightarrow b = 3$. La recta es $y = 2x + 3$.' },
        { t: 'check', q: '¿Cuál es paralela a $y = -2x + 5$?', options: ['$y = 2x + 5$', '$y = -2x - 1$', '$y = 5x - 2$'], answer: 1, explain: 'Misma pendiente ($-2$) y otra ordenada: paralelas.', wrong: { 0: 'Pendiente opuesta: una sube y la otra baja; se cortan en $(0, 5)$.', 2: 'Se intercambiaron m y b: la pendiente es 5.' } },
      ] },
    ],
    example: {
      problem: 'Plan A: $\\$3.000$ fijos + $\\$2.000$ por GB. Plan B: $\\$9.000$ fijos + $\\$1.000$ por GB. ¿Cuándo cuestan lo mismo y cuál conviene?',
      steps: ['$A(x) = 2000x + 3000$ y $B(x) = 1000x + 9000$.', 'Igualamos: $2000x + 3000 = 1000x + 9000$.', '$1000x = 6000 \\Rightarrow x = 6$ GB. Ambos cuestan $A(6) = \\$15.000$.', 'Con menos de 6 GB conviene **A** (su recta está más abajo); con más de 6 GB conviene **B** (crece más lento: menor pendiente).'],
      graph: { x: [-0.5, 10], y: [-1000, 25000], fns: [{ f: (x) => 2000 * x + 3000, domain: [0, 10] }, { f: (x) => 1000 * x + 9000, tone: 'hyp', domain: [0, 10] }], points: [{ x: 6, y: 15000, label: '(6; 15000)' }], axisNames: { x: 'GB', y: 'costo ($)' } },
      takeaway: 'Comparar rectas = comparar **pendientes** (quién crece más rápido) y **ordenadas** (quién parte más arriba). El cruce es donde se iguala.',
    },
    labIntro: 'Ahora hay dos rectas: f (acento) y g (violeta). Muévelas para cumplir las misiones y observa la lectura de intersección.',
    Lab: LabCompare,
  },

  // ============================ MÓDULO 5 ============================
  'f5.l1': {
    goal: '¿Qué forma tiene una función con x² y de qué depende?',
    theory: [
      { title: 'La función cuadrática', blocks: [
        { t: 'formula', tex: 'f(x) = ax^2 + bx + c \\qquad (a \\neq 0)', note: 'a, b y c son números fijos (coeficientes). **a no puede ser 0**: si lo fuera, desaparecería el $x^2$ y quedaría una función afín.' },
        { t: 'p', text: 'Su gráfico es una curva llamada **parábola**. La más simple es $f(x) = x^2$:' },
        { t: 'table', head: ['x', 'x^2'], rows: [['$-2$', '$4$'], ['$-1$', '$1$'], ['$0$', '$0$'], ['$1$', '$1$'], ['$2$', '$4$']], caption: 'Números opuestos tienen el mismo cuadrado: por eso la parábola es **simétrica**.' },
        { t: 'graph', fig: { x: [-4, 4], y: [-1, 6], fns: [{ f: (x) => x * x }], points: [{ x: -2, y: 4 }, { x: -1, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 4 }] }, caption: '$y = x^2$: baja hasta $(0, 0)$ y vuelve a subir.' },
      ] },
      { title: 'Concavidad: el signo de a', blocks: [
        { t: 'list', items: ['$a > 0$: la parábola abre **hacia arriba** (∪). Tiene un punto **mínimo**.', '$a < 0$: abre **hacia abajo** (∩). Tiene un punto **máximo**.', 'Mientras mayor es $|a|$, más **angosta**; si $|a|$ es chico, más **ancha**.'] },
        { t: 'p', text: '**c** es el corte con el eje Y, igual que b en la recta: $f(0) = a \\cdot 0 + b \\cdot 0 + c = c$. El coeficiente **b** desplaza la parábola hacia los lados (lo verás con el vértice).' },
        { t: 'key', title: 'Cuidado al identificar a, b y c', text: 'En $f(x) = 3 + 2x - x^2$ el orden está cambiado: $a = -1$, $b = 2$, $c = 3$. Busca cada coeficiente por su **potencia de x**, no por su posición.' },
        { t: 'check', q: '¿Hacia dónde abre $f(x) = 5 + 4x - 2x^2$?', options: ['Hacia arriba, porque 5 es positivo', 'Hacia abajo, porque $a = -2$', 'Hacia arriba, porque $b = 4$'], answer: 1, explain: 'Solo importa a, el coeficiente de $x^2$: $a = -2 < 0$ → hacia abajo.', wrong: { 0: '5 es c, el corte con el eje Y. La concavidad depende de a.', 2: 'b no decide la concavidad: busca el coeficiente de $x^2$.' } },
      ] },
    ],
    example: {
      problem: 'Para $f(x) = -x^2 + 2x + 3$: identifica a, b, c, la concavidad, el corte con Y, y calcula $f(-1)$ y $f(2)$.',
      steps: ['$a = -1$, $b = 2$, $c = 3$.', '$a < 0$ → abre hacia **abajo**: tiene un máximo.', 'Corte con Y: $f(0) = c = 3$ → punto $(0, 3)$.', '$f(-1) = -(-1)^2 + 2(-1) + 3 = -1 - 2 + 3 = 0$. ¡Ojo!: $-(-1)^2 = -1$, porque primero se eleva y después se aplica el signo.', '$f(2) = -(2)^2 + 2 \\cdot 2 + 3 = -4 + 4 + 3 = 3$.'],
      graph: { x: [-3, 5], y: [-3, 5], fns: [{ f: (x) => -x * x + 2 * x + 3 }], points: [{ x: -1, y: 0, label: '(−1; 0)' }, { x: 0, y: 3, label: '(0; 3)' }, { x: 2, y: 3, label: '(2; 3)' }] },
      takeaway: 'Primero identifica a, b y c por su potencia de x. El signo de a te dice la forma antes de calcular nada.',
    },
    labIntro: 'Mueve a, b y c. Pregúntate qué hace cada uno: a (forma y concavidad), c (corte con Y), b (desplazamiento lateral).',
    Lab: LabParabola,
  },
  'f5.l2': {
    goal: '¿Dónde está el punto más alto o más bajo de una parábola?',
    theory: [
      { title: 'El vértice', blocks: [
        { t: 'p', text: 'El **vértice** es el punto donde la parábola cambia de dirección: el **mínimo** si abre hacia arriba, o el **máximo** si abre hacia abajo.' },
        { t: 'formula', tex: 'x_v = \\frac{-b}{2a} \\qquad y_v = f(x_v)', note: 'Primero se calcula la x del vértice con la fórmula; la y se obtiene **evaluando** la función en ese valor.' },
        { t: 'p', text: 'Ejemplo: $f(x) = x^2 - 4x + 1$. $x_v = \\dfrac{-(-4)}{2 \\cdot 1} = 2$; $y_v = f(2) = 4 - 8 + 1 = -3$. Vértice $(2, -3)$, un mínimo.' },
      ] },
      { title: 'El eje de simetría', blocks: [
        { t: 'p', text: 'La recta vertical que pasa por el vértice, $x = x_v$, es el **eje de simetría**: la parábola es igual a ambos lados, como un reflejo en un espejo.' },
        { t: 'list', items: ['Dos puntos con la **misma altura** están a la misma distancia del eje.', 'Por eso, si $f(1) = f(5)$, el eje está en el punto medio: $x = \\dfrac{1 + 5}{2} = 3$.', 'Las raíces (si existen) también son simétricas respecto del eje.'] },
        { t: 'graph', fig: { x: [-2, 6], y: [-4, 6], fns: [{ f: (x) => x * x - 4 * x + 1 }], points: [{ x: 2, y: -3, label: 'V (2; −3)' }, { x: 0, y: 1, label: '(0; 1)' }, { x: 4, y: 1, label: '(4; 1)' }] }, caption: '$(0, 1)$ y $(4, 1)$ están a 2 unidades del eje $x = 2$.' },
        { t: 'check', q: '¿Cuál es la x del vértice de $f(x) = 2x^2 + 8x - 1$?', options: ['$x_v = 2$', '$x_v = -2$', '$x_v = -4$'], answer: 1, explain: '$x_v = -8 / (2 \\cdot 2) = -8/4 = -2$.', wrong: { 0: 'Falta el signo menos de la fórmula: $-b = -8$.', 2: 'El denominador es $2a = 4$, no $a = 2$.' } },
      ] },
    ],
    example: {
      problem: 'Encuentra el vértice y el eje de simetría de $f(x) = -2x^2 + 4x + 6$. ¿Es máximo o mínimo?',
      steps: ['$a = -2$, $b = 4$, $c = 6$.', '$x_v = \\dfrac{-4}{2 \\cdot (-2)} = \\dfrac{-4}{-4} = 1$.', '$y_v = f(1) = -2 \\cdot 1 + 4 + 6 = 8$.', 'Vértice $(1, 8)$; eje de simetría $x = 1$.', 'Como $a < 0$, abre hacia abajo: el vértice es un **máximo**. La función nunca supera 8.'],
      graph: { x: [-3, 5], y: [-4, 10], fns: [{ f: (x) => -2 * x * x + 4 * x + 6 }], points: [{ x: 1, y: 8, label: 'V (1; 8)' }] },
      takeaway: '**x del vértice con la fórmula, y del vértice evaluando.** El signo de a dice si es máximo o mínimo.',
    },
    labIntro: 'El punto violeta es el simétrico de P respecto del eje. Mueve P y los coeficientes para cumplir las misiones.',
    Lab: LabVertex,
  },
  'f5.l3': {
    goal: '¿Dónde y cuántas veces corta una parábola el eje X?',
    theory: [
      { title: 'Raíces de la función cuadrática', blocks: [
        { t: 'p', text: 'Las **raíces** (o ceros) son los valores de x donde $f(x) = 0$: los puntos donde la parábola **corta el eje X**. Se calculan con la **fórmula general**:' },
        { t: 'formula', tex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}', note: 'El símbolo $\\pm$ indica que hay que hacer **dos** cuentas: una sumando y otra restando la raíz.' },
      ] },
      { title: 'El discriminante decide cuántas hay', blocks: [
        { t: 'p', text: 'Lo que está dentro de la raíz se llama **discriminante**: $\\Delta = b^2 - 4ac$.' },
        { t: 'list', items: ['$\\Delta > 0$: **dos** raíces distintas (la parábola cruza el eje X dos veces).', '$\\Delta = 0$: **una** raíz (doble): el vértice toca el eje X.', '$\\Delta < 0$: **ninguna** raíz real: no existe la raíz cuadrada de un negativo; la parábola no toca el eje X.'] },
        { t: 'graph', fig: { x: [-5, 5], y: [-4, 6], fns: [{ f: (x) => x * x - 4 }, { f: (x) => x * x - 2 * x + 1, tone: 'hyp' }, { f: (x) => x * x + 2, tone: 'opp' }] }, caption: '$x^2 - 4$ ($\\Delta > 0$), $x^2 - 2x + 1$ ($\\Delta = 0$) y $x^2 + 2$ ($\\Delta < 0$).' },
        { t: 'check', q: '¿Cuántas raíces tiene $f(x) = x^2 + 2x + 5$?', options: ['Dos', 'Una', 'Ninguna'], answer: 2, explain: '$\\Delta = 4 - 20 = -16 < 0$: ninguna raíz real.', wrong: { 0: 'Calcula $\\Delta = 2^2 - 4 \\cdot 1 \\cdot 5 = -16$.', 1: 'Para una sola raíz, Δ tendría que ser exactamente 0.' } },
      ] },
    ],
    example: {
      problem: 'Encuentra las raíces de $f(x) = x^2 - 2x - 3$ y comprueba.',
      steps: ['$a = 1$, $b = -2$, $c = -3$.', '$\\Delta = (-2)^2 - 4 \\cdot 1 \\cdot (-3) = 4 + 12 = 16$ → dos raíces.', '$x = \\dfrac{-(-2) \\pm \\sqrt{16}}{2 \\cdot 1} = \\dfrac{2 \\pm 4}{2}$.', '$x_1 = \\dfrac{2 - 4}{2} = -1$ y $x_2 = \\dfrac{2 + 4}{2} = 3$.', 'Comprobación: $f(3) = 9 - 6 - 3 = 0$ ✓ y $f(-1) = 1 + 2 - 3 = 0$ ✓. El eje de simetría ($x = 1$) está justo en el medio.'],
      graph: { x: [-3, 5], y: [-5, 5], fns: [{ f: (x) => x * x - 2 * x - 3 }], points: [{ x: -1, y: 0, label: '−1' }, { x: 3, y: 0, label: '3' }] },
      takeaway: '**Primero Δ** (te dice cuántas raíces buscar), **después la fórmula**, y **siempre comprueba** reemplazando.',
    },
    labIntro: 'Las raíces aparecen en verde. Observa cómo cambia el discriminante cuando la parábola se acerca o se aleja del eje X.',
    Lab: LabRoots,
  },
  'f5.l4': {
    goal: '¿Qué preguntas reales responde el vértice de una parábola?',
    theory: [
      { title: 'Máximos y mínimos en la realidad', blocks: [
        { t: 'p', text: 'Cuando una situación se modela con una cuadrática, el **vértice** suele responder la pregunta importante: la altura máxima de un lanzamiento, el área más grande posible, el costo mínimo…' },
        { t: 'list', items: ['**¿Cuándo / con qué valor?** → $x_v = -b / (2a)$.', '**¿Cuánto es el máximo o mínimo?** → $y_v = f(x_v)$.', '**¿Cuándo vale cero?** → las raíces.'] },
      ] },
      { title: 'Un lanzamiento', blocks: [
        { t: 'p', text: 'Una pelota lanzada hacia arriba a 20 m/s desde 1 m de altura sigue (aproximadamente) $h(t) = -5t^2 + 20t + 1$. El $-5$ viene de la gravedad, que la frena.' },
        { t: 'formula', tex: 't_v = \\frac{-20}{2 \\cdot (-5)} = 2 \\text{ s} \\qquad h(2) = -20 + 40 + 1 = 21 \\text{ m}', note: 'Sube durante 2 segundos, llega a 21 m y luego cae. Por la simetría, a los 1 s y a los 3 s está a la misma altura (16 m).' },
        { t: 'key', title: 'El dominio con sentido', text: 'El tiempo empieza en 0 y termina cuando la pelota toca el suelo ($h = 0$). Fuera de ese intervalo la fórmula sigue dando números, pero **no describen la situación**.' },
        { t: 'check', q: 'En $h(t) = -5t^2 + 30t$, ¿en qué instante la pelota alcanza su altura máxima?', options: ['$t = 3$ s', '$t = 6$ s', '$t = 45$ s'], answer: 0, explain: '$t_v = -30 / (2 \\cdot (-5)) = 3$ s.', wrong: { 1: 'A los 6 s la pelota vuelve al suelo ($h = 0$): es una raíz. El máximo está en el medio de las raíces 0 y 6.', 2: '45 es la altura máxima ($h(3) = 45$ m), no el instante.' } },
      ] },
    ],
    example: {
      problem: 'Con 20 m de reja se cerca un corral rectangular. Si un lado mide x, el área es $A(x) = x(10 - x)$. ¿Qué medidas dan el área máxima?',
      steps: ['El perímetro es 20, así que dos lados suman 10: si uno mide x, el otro mide $10 - x$.', 'Desarrollando: $A(x) = -x^2 + 10x$. Como $a = -1 < 0$, tiene un **máximo**.', '$x_v = \\dfrac{-10}{2 \\cdot (-1)} = 5$ m.', '$A(5) = 5 \\cdot 5 = 25$ m². El corral óptimo es un **cuadrado** de 5 m por lado.', 'Raíces: $x = 0$ y $x = 10$ (área cero: el corral se «aplasta»). Dominio con sentido: $(0, 10)$.'],
      graph: { x: [-1, 11], y: [-3, 30], fns: [{ f: (x) => x * (10 - x), domain: [0, 10], ends: [true, true] }], points: [{ x: 5, y: 25, label: 'máximo (5; 25)' }], axisNames: { x: 'lado (m)', y: 'área (m²)' } },
      takeaway: 'Si la pregunta dice **máximo, mínimo, mayor o menor**, busca el **vértice**.',
    },
    labIntro: 'Recorre cada historia con el punto: el texto interpreta lo que ves. Busca el vértice y las raíces.',
    Lab: (p) => <StoryLab {...p} stories={STORIES_F5} />,
  },
};
