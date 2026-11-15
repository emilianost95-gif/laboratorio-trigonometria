import type { LessonContent } from '../components/LessonParts';
import { DomainLab, MachineLab, NotationLab, PairsLab, PlaneLab, StoryLab, STORIES_F2 } from '../labs/BasicLabs';
import { tripFn } from '../exercises/genBasics';

export const M1M2: Record<string, LessonContent> = {
  // ============================ MÓDULO 1 ============================
  'f1.l1': {
    goal: '¿Cómo se organiza el plano para poder describir cualquier lugar con números?',
    theory: [
      { title: 'Dos rectas numéricas que se cruzan', blocks: [
        { t: 'p', text: 'Ya conoces la **recta numérica**: el 0 en el medio, los positivos a la derecha y los negativos a la izquierda. Con una sola recta puedes describir posiciones **a lo largo de una línea**, como los pisos de un edificio.' },
        { t: 'p', text: 'Para describir posiciones en una superficie (un mapa, una hoja) se usan **dos** rectas numéricas perpendiculares:' },
        { t: 'list', items: ['El **eje X**, horizontal. Positivo hacia la derecha.', 'El **eje Y**, vertical. Positivo hacia arriba.', 'Se cruzan en el **origen**, el punto $(0, 0)$.'] },
        { t: 'key', title: 'Idea clave', text: 'El plano cartesiano no es un dibujo cualquiera: es una **regla** para convertir lugares en números y números en lugares.' },
      ] },
      { title: 'Los cuatro cuadrantes', blocks: [
        { t: 'p', text: 'Los ejes dividen el plano en **cuatro cuadrantes**. Se numeran con números romanos, empezando arriba a la derecha y girando en **sentido antihorario** (contrario a las agujas del reloj).' },
        { t: 'table', head: ['\\text{Cuadrante}', '\\text{Signos } (x, y)'], rows: [['I · arriba a la derecha', '$(+, +)$'], ['II · arriba a la izquierda', '$(-, +)$'], ['III · abajo a la izquierda', '$(-, -)$'], ['IV · abajo a la derecha', '$(+, -)$']] },
        { t: 'p', text: 'Un punto que está **sobre un eje** (por ejemplo $(4, 0)$ o $(0, -2)$) no pertenece a ningún cuadrante: los ejes son la frontera.' },
        { t: 'check', q: '¿En qué cuadrante está el punto $(-3, -5)$?', options: ['Cuadrante II', 'Cuadrante III', 'Cuadrante IV', 'Sobre un eje'], answer: 1, explain: 'Las dos coordenadas son negativas: izquierda y abajo → cuadrante III.', wrong: { 0: 'En el II la y es positiva (arriba). Aquí $y = -5$ es negativa.', 2: 'En el IV la x es positiva (derecha). Aquí $x = -3$ es negativa.', 3: 'Para estar sobre un eje, alguna coordenada tendría que ser 0.' } },
      ] },
    ],
    example: {
      problem: 'Describe dónde está el punto $P = (-4, 3)$ sin dibujarlo.',
      steps: ['Mira el signo de x: $x = -4$ es negativo → el punto está a la **izquierda** del eje Y.', 'Mira el signo de y: $y = 3$ es positivo → el punto está **arriba** del eje X.', 'Izquierda y arriba: signos $(-, +)$ → **cuadrante II**.', 'Además: está a 4 unidades del eje Y y a 3 unidades del eje X.'],
      graph: { x: [-6, 6], y: [-4, 4], points: [{ x: -4, y: 3, label: 'P' }] },
      takeaway: 'Para saber el cuadrante no hace falta dibujar: basta mirar **los signos** de las coordenadas.',
    },
    labIntro: 'Arrastra el punto P. Observa cómo cambian sus coordenadas, los signos y el cuadrante iluminado.',
    Lab: PlaneLab,
  },
  'f1.l2': {
    goal: '¿Por qué en un par ordenado el orden importa?',
    theory: [
      { title: 'Un punto, dos números', blocks: [
        { t: 'p', text: 'Cada punto del plano se describe con un **par ordenado** $(x, y)$:' },
        { t: 'list', items: ['**x** dice cuánto te mueves en **horizontal** desde el origen (derecha si es positivo, izquierda si es negativo).', '**y** dice cuánto te mueves en **vertical** (arriba si es positivo, abajo si es negativo).'] },
        { t: 'formula', tex: 'P = (\\underbrace{x}_{\\text{horizontal}},\\ \\underbrace{y}_{\\text{vertical}})', note: 'Siempre **primero x y después y**, como en «primero la calle, después el número de la casa».' },
        { t: 'p', text: 'Como en nuestro idioma usamos **coma decimal**, cuando una coordenada tiene decimales se separan con punto y coma: $(2{,}5;\\ 3)$.' },
      ] },
      { title: 'El orden importa', blocks: [
        { t: 'p', text: 'Los pares $(2, 5)$ y $(5, 2)$ tienen los mismos números, pero son **lugares distintos**: el primero está 2 a la derecha y 5 arriba; el segundo, 5 a la derecha y 2 arriba.' },
        { t: 'graph', fig: { x: [-1, 7], y: [-1, 6], points: [{ x: 2, y: 5, label: '(2, 5)' }, { x: 5, y: 2, label: '(5, 2)' }] }, caption: 'Mismos números, distinto orden, distinto punto.' },
        { t: 'key', title: 'Para leer un punto', text: 'Desde el punto, baja (o sube) en línea recta hasta el **eje X**: ese número es x. Luego ve en horizontal hasta el **eje Y**: ese número es y.' },
        { t: 'check', q: 'Un punto está 3 unidades a la izquierda del eje Y y 1 unidad arriba del eje X. ¿Cuál es?', options: ['$(3, 1)$', '$(1, -3)$', '$(-3, 1)$', '$(-1, 3)$'], answer: 2, explain: 'Izquierda → x negativa ($-3$); arriba → y positiva (1). Primero x: $(-3, 1)$.', wrong: { 0: 'A la izquierda, x es **negativa**.', 1: 'Primero va x (horizontal) y después y (vertical).', 3: 'Se invirtió el orden: 3 es la distancia horizontal (x) y 1 la vertical (y).' } },
      ] },
    ],
    example: {
      problem: 'Ubica $A = (3, -2)$ y $B = (-2, 3)$. ¿Están en el mismo lugar?',
      steps: ['$A$: desde el origen, 3 a la derecha y 2 hacia abajo → cuadrante IV.', '$B$: desde el origen, 2 a la izquierda y 3 hacia arriba → cuadrante II.', 'Tienen los mismos números, pero en otro orden y con otros signos: son puntos **distintos**, ¡incluso en cuadrantes opuestos!'],
      graph: { x: [-5, 5], y: [-4, 4], points: [{ x: 3, y: -2, label: 'A' }, { x: -2, y: 3, label: 'B' }] },
      takeaway: 'Un par ordenado se lee siempre igual: **(horizontal, vertical)**.',
    },
    labIntro: 'Juego de ubicación: toca el plano donde está el punto pedido. Si te equivocas, el laboratorio te dice qué pasó.',
    Lab: PairsLab,
  },

  // ============================ MÓDULO 2 ============================
  'f2.l1': {
    goal: '¿Qué significa que una cantidad sea función de otra?',
    theory: [
      { title: 'Una regla que asigna', blocks: [
        { t: 'p', text: 'En la vida diaria muchas cantidades **dependen** de otras: lo que pagas en la feria depende de los kilos que compras; la cuenta de la luz, de lo que consumes; la distancia recorrida, del tiempo que caminas.' },
        { t: 'key', title: 'Definición', text: 'Una **función** es una regla que a **cada** valor de entrada $x$ le asigna **exactamente un** valor de salida $y$.' },
        { t: 'p', text: 'Puedes imaginarla como una máquina: entra un número, la máquina aplica la regla y sale **un** resultado. La misma entrada siempre produce la misma salida.' },
        { t: 'formula', tex: 'x \\;\\longrightarrow\\; \\boxed{\\text{regla}} \\;\\longrightarrow\\; y' },
      ] },
      { title: 'Variable independiente y dependiente', blocks: [
        { t: 'list', items: ['La **variable independiente** ($x$) es la que eliges o cambias libremente: los kilos, las horas, los kilómetros.', 'La **variable dependiente** ($y$) es la que **resulta**: el precio, el sueldo, la distancia.'] },
        { t: 'p', text: 'Truco: en la frase «**A depende de B**», A es la dependiente y B la independiente. «El precio *depende de* los kilos» → precio = dependiente; kilos = independiente.' },
        { t: 'p', text: 'Los datos fijos (el precio por kilo, el cargo fijo de un plan) **no son variables**: son números que forman parte de la regla.' },
        { t: 'check', q: '«La altura de una planta depende de los días transcurridos». ¿Cuál es la variable independiente?', options: ['La altura', 'Los días transcurridos', 'La planta'], answer: 1, explain: 'Los días avanzan solos; la altura es la que resulta de ellos.', wrong: { 0: 'La altura es la que *depende*: es la dependiente.', 2: 'La planta no es una cantidad que cambie: es el objeto que estudiamos.' } },
      ] },
      { title: '¿Cuándo una relación NO es función?', blocks: [
        { t: 'p', text: 'Si algún valor de x tiene **dos o más** salidas distintas, la relación no es función. Ejemplo: $\\{(1, 3),\\ (2, 5),\\ (1, 4)\\}$ no es función, porque $x = 1$ tiene dos imágenes: 3 y 4.' },
        { t: 'p', text: 'En cambio $\\{(1, 3),\\ (2, 3),\\ (5, 3)\\}$ **sí** es función: que varias x tengan la misma y está permitido (muchas personas pueden tener la misma edad).' },
        { t: 'key', title: 'Prueba de la recta vertical', text: 'En un gráfico, una relación es función si **ninguna recta vertical** lo corta más de una vez. Una recta vertical representa un único valor de x: si corta dos veces, ese x tiene dos y.' },
        { t: 'graph', fig: { x: [-5, 5], y: [-4, 4], fns: [{ f: (x) => Math.sqrt(9 - x * x), domain: [-3, 3] }, { f: (x) => -Math.sqrt(9 - x * x), domain: [-3, 3] }] }, caption: 'Una circunferencia **no** es función: la recta vertical $x = 0$ la corta en $y = 3$ y en $y = -3$.' },
      ] },
    ],
    example: {
      problem: 'En un estacionamiento se paga $\\$800$ por hora. ¿Es el cobro una función del tiempo? Identifica las variables.',
      steps: ['Variable independiente: el **tiempo** (horas) que queda el auto. Es lo que «elegimos».', 'Variable dependiente: el **cobro**. Resulta del tiempo.', 'Para cada cantidad de horas hay **un solo** cobro posible: 1 h → $\\$800$; 2 h → $\\$1600$; 3 h → $\\$2400$.', 'Por lo tanto el cobro **es función** del tiempo: $C(t) = 800t$. El valor $\\$800$ por hora es un dato fijo, no una variable.'],
      takeaway: 'Pregunta siempre: «para cada entrada, ¿hay **una sola** salida?». Si la respuesta es sí, es función.',
    },
    labIntro: 'Usa la máquina para producir pares (entrada, salida) y luego aplica la prueba de la recta vertical a distintas relaciones.',
    Lab: MachineLab,
  },
  'f2.l2': {
    goal: '¿Cómo se escribe, se calcula y se representa una función?',
    theory: [
      { title: 'La notación f(x)', blocks: [
        { t: 'p', text: 'Las funciones se nombran con letras: $f$, $g$, $h$… Se escribe $f(x)$ (se lee «**f de x**») para indicar «el resultado de aplicar la regla $f$ al valor $x$».' },
        { t: 'formula', tex: 'f(x) = 2x + 1 \\qquad f(3) = 2 \\cdot 3 + 1 = 7', note: '$f(3) = 7$ significa: cuando la entrada es 3, la salida es 7. Es el punto $(3, 7)$ del gráfico.' },
        { t: 'key', title: 'Cuidado', text: '$f(x)$ **no** es «f por x». Los paréntesis indican **a qué número** se le aplica la regla. Por eso escribimos $y = f(x)$: la y es la imagen de x.' },
      ] },
      { title: 'Evaluar paso a paso', blocks: [
        { t: 'p', text: 'Para calcular $f(a)$, reemplaza **cada** x por a, **siempre entre paréntesis**, y respeta el orden: potencias, multiplicaciones y divisiones, sumas y restas.' },
        { t: 'p', text: 'Si $g(x) = x^2 - 3x$, entonces $g(-2) = (-2)^2 - 3 \\cdot (-2) = 4 + 6 = 10$.' },
        { t: 'p', text: 'Sin paréntesis es fácil equivocarse: $-2^2$ vale $-4$, pero $(-2)^2$ vale $4$.' },
        { t: 'check', q: 'Si $f(x) = x^2 + 1$, ¿cuánto vale $f(-3)$?', options: ['$-8$', '$10$', '$-5$', '$7$'], answer: 1, explain: '$(-3)^2 + 1 = 9 + 1 = 10$.', wrong: { 0: 'Calculaste $-3^2 + 1 = -9 + 1$. El cuadrado de $-3$ es $+9$: usa paréntesis.', 2: '$x^2$ no es $2x$: $(-3)^2 = 9$.', 3: 'Revisa: $(-3)^2 = 9$, y luego se suma 1.' } },
      ] },
      { title: 'De la fórmula a la tabla y al gráfico', blocks: [
        { t: 'p', text: 'Una **tabla de valores** reúne varias entradas con sus salidas. Cada fila es un **punto** $(x, f(x))$ del gráfico. Al unir muchos puntos aparece la forma de la función.' },
        { t: 'table', head: ['x', 'f(x) = 2x + 1'], rows: [['$-1$', '$-1$'], ['$0$', '$1$'], ['$1$', '$3$'], ['$2$', '$5$']], caption: 'Los puntos $(-1, -1)$, $(0, 1)$, $(1, 3)$ y $(2, 5)$ están alineados.' },
        { t: 'graph', fig: { x: [-4, 4], y: [-3, 7], fns: [{ f: (x) => 2 * x + 1 }], points: [{ x: -1, y: -1 }, { x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }] }, caption: 'Gráfico de $f(x) = 2x + 1$ con los puntos de la tabla.' },
        { t: 'p', text: 'También se puede ir **al revés**: si sabemos que $f(x) = 7$, buscamos qué x produce ese resultado. Para $f(x) = 2x + 1$: $2x + 1 = 7 \\Rightarrow x = 3$.' },
      ] },
    ],
    example: {
      problem: 'Completa la tabla de $f(x) = x^2 - 2x$ para $x = -1, 0, 1, 2, 3$ y describe el gráfico.',
      steps: ['$f(-1) = (-1)^2 - 2 \\cdot (-1) = 1 + 2 = 3$', '$f(0) = 0^2 - 2 \\cdot 0 = 0$', '$f(1) = 1 - 2 = -1$', '$f(2) = 4 - 4 = 0$ y $f(3) = 9 - 6 = 3$', 'Puntos: $(-1, 3), (0, 0), (1, -1), (2, 0), (3, 3)$. Bajan hasta $(1, -1)$ y vuelven a subir: la curva tiene forma de «U» (una **parábola**, que estudiarás en el módulo 5).'],
      graph: { x: [-3, 5], y: [-2, 5], fns: [{ f: (x) => x * x - 2 * x }], points: [{ x: -1, y: 3 }, { x: 0, y: 0 }, { x: 1, y: -1 }, { x: 2, y: 0 }, { x: 3, y: 3 }] },
      takeaway: 'Fórmula, tabla y gráfico son **tres formas de mostrar la misma función**.',
    },
    labIntro: 'Elige una función (o escribe la tuya). La tabla y el gráfico están conectados: mueve el punto y mira la fila que se ilumina.',
    Lab: NotationLab,
  },
  'f2.l3': {
    goal: '¿Qué valores pueden entrar a una función y cuáles salen?',
    theory: [
      { title: 'Dominio: lo que entra', blocks: [
        { t: 'p', text: 'El **dominio** de una función es el conjunto de valores de x que se pueden usar como entrada. Se escribe $\\text{Dom}(f)$.' },
        { t: 'list', items: ['A veces es **todos los números reales** ($\\mathbb{R}$): en $f(x) = 2x + 1$ se puede reemplazar cualquier número.', 'A veces la **situación** lo limita: si x son kilos de pan, no tiene sentido $x = -3$.', 'A veces lo limita la **matemática**: en $f(x) = \\dfrac{1}{x}$ no se puede usar $x = 0$ (no se divide por cero).'] },
        { t: 'p', text: 'Se suele escribir con **intervalos**: $[-2, 3]$ significa «todos los números desde $-2$ hasta $3$, incluidos los extremos».' },
      ] },
      { title: 'Codominio e imagen: lo que sale', blocks: [
        { t: 'list', items: ['El **codominio** es el conjunto donde *podrían* caer los resultados. En este curso será siempre $\\mathbb{R}$.', 'La **imagen** (o recorrido) son los valores de y que **realmente** se obtienen. Es una parte del codominio.'] },
        { t: 'p', text: 'Ejemplo: $f(x) = x^2$ con dominio $\\mathbb{R}$. El codominio es $\\mathbb{R}$, pero la imagen es $[0, +\\infty)$: un cuadrado **nunca** da negativo.' },
        { t: 'key', title: 'En el gráfico', text: 'El **dominio** es la «sombra» del gráfico sobre el **eje X**. La **imagen** es su sombra sobre el **eje Y**.' },
        { t: 'graph', fig: { x: [-5, 5], y: [-2, 6], fns: [{ f: (x) => x + 2, domain: [-2, 3], ends: [true, true] }] }, caption: '$f(x) = x + 2$ con dominio $[-2, 3]$: su imagen es $[0, 5]$.' },
        { t: 'check', q: 'Si $f(x) = x^2$ tiene dominio $[-3, 2]$, ¿cuál es su imagen?', options: ['$[4, 9]$', '$[0, 9]$', '$[-3, 2]$', '$[9, 4]$'], answer: 1, explain: 'Dentro del dominio está $x = 0$, donde $f(0) = 0$ (el valor más bajo). El más alto es $f(-3) = 9$.', wrong: { 0: 'Mira también el centro: $x = 0$ está en el dominio y da $f(0) = 0$.', 2: 'Ese es el dominio. La imagen son los valores de **y**.', 3: 'Un intervalo se escribe de menor a mayor, y además falta el 0.' } },
      ] },
    ],
    example: {
      problem: 'Una persona camina a 4 km/h durante un máximo de 3 horas: $d(t) = 4t$. Encuentra el dominio y la imagen.',
      steps: ['El tiempo no puede ser negativo ni pasar de 3 horas: $\\text{Dom}(d) = [0, 3]$.', 'La distancia más chica es $d(0) = 0$ km.', 'La más grande es $d(3) = 12$ km.', 'Como la función crece de forma continua, toma todos los valores intermedios: $\\text{Im}(d) = [0, 12]$.'],
      graph: { x: [-0.5, 4], y: [-1, 14], fns: [{ f: (t) => 4 * t, domain: [0, 3], ends: [true, true] }], axisNames: { x: 'tiempo (h)', y: 'distancia (km)' } },
      takeaway: 'El dominio responde «¿qué entradas tienen sentido?»; la imagen, «¿qué resultados se obtienen de verdad?».',
    },
    labIntro: 'Cambia el dominio con los deslizadores y observa cómo cambia la imagen (azul = dominio en el eje X, rojo = imagen en el eje Y).',
    Lab: DomainLab,
  },
  'f2.l4': {
    goal: '¿Qué historia cuenta un gráfico?',
    theory: [
      { title: 'Leer un gráfico como una historia', blocks: [
        { t: 'p', text: 'Un gráfico de una situación real responde preguntas sin hacer cuentas. Antes de mirar la curva, lee **qué representa cada eje** y en qué unidades.' },
        { t: 'list', items: ['**Sube** de izquierda a derecha → la cantidad aumenta (función **creciente**).', '**Baja** → la cantidad disminuye (**decreciente**).', '**Horizontal** → la cantidad no cambia (**constante**).', 'Mientras más **empinado**, más rápido es el cambio.'] },
      ] },
      { title: 'Un viaje en tres tramos', blocks: [
        { t: 'graph', fig: { x: [-0.5, 5.5], y: [-30, 300], fns: [{ f: tripFn(2, 120, 3, 5, 260), domain: [0, 5], ends: [true, true] }], axisNames: { x: 'tiempo (h)', y: 'distancia (km)' } }, caption: 'Distancia recorrida por un bus según el tiempo.' },
        { t: 'list', items: ['De 0 a 2 h: avanza 120 km → $120 \\div 2 = 60$ km/h.', 'De 2 a 3 h: la distancia no cambia → **está detenido**.', 'De 3 a 5 h: avanza $260 - 120 = 140$ km en 2 h → 70 km/h (el tramo más empinado).'] },
        { t: 'key', title: 'Idea clave', text: 'En un gráfico distancia–tiempo, la **inclinación** de cada tramo es la **velocidad**. Esta idea se convertirá en la **pendiente** del módulo 3.' },
        { t: 'check', q: 'En un gráfico de «agua en el tanque» según el tiempo, la línea baja de izquierda a derecha. ¿Qué significa?', options: ['El tanque se está llenando', 'El tanque se está vaciando', 'El agua no cambia'], answer: 1, explain: 'Baja = la cantidad de agua disminuye con el tiempo.', wrong: { 0: 'Llenarse significaría que la cantidad aumenta: la línea subiría.', 2: 'Si no cambiara, la línea sería horizontal.' } },
      ] },
      { title: 'Tarifas: un cargo fijo más un cobro por unidad', blocks: [
        { t: 'p', text: 'Un taxi cobra $\\$600$ al subir (bajada de bandera) y $\\$450$ por kilómetro. El costo es una función de los kilómetros:' },
        { t: 'formula', tex: 'C(x) = 600 + 450x', note: 'Para 5 km: $C(5) = 600 + 2250 = \\$2850$. El gráfico **no parte en 0**: parte en $600$, porque eso se paga aunque no avances.' },
      ] },
    ],
    example: {
      problem: 'Con la tarifa $C(x) = 600 + 450x$, ¿cuántos km se pueden recorrer con $\\$4.200$?',
      steps: ['Conocemos el resultado ($C = 4200$) y buscamos la entrada x.', 'Plantea: $600 + 450x = 4200$.', 'Resta el cargo fijo: $450x = 3600$.', 'Divide: $x = 3600 \\div 450 = 8$ km.', 'Comprueba: $C(8) = 600 + 3600 = 4200$ ✓'],
      graph: { x: [-1, 11], y: [-500, 6000], fns: [{ f: (x) => 600 + 450 * x, domain: [0, 10], ends: [true, true] }], points: [{ x: 8, y: 4200, label: '(8; 4200)' }], axisNames: { x: 'km', y: 'costo ($)' } },
      takeaway: 'Toda pregunta sobre una situación es, en el fondo, una de dos: **«dada x, ¿cuánto es y?»** o **«dada y, ¿qué x la produce?»**.',
    },
    labIntro: 'Elige una historia y recorre el gráfico con el punto: el texto te cuenta qué está pasando en cada momento.',
    Lab: (p) => <StoryLab {...p} stories={STORIES_F2} />,
  },
};
