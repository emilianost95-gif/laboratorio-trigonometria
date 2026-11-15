import type { AppState } from '../services/storage';

export interface FnLessonMeta {
  id: string;
  n: number;
  title: string;
  summary: string;
  /** Habilidades (generadores) que se practican en la lección. */
  skills: string[];
}
export interface FnModuleMeta {
  id: string;
  n: number;
  title: string;
  glyph: string;
  summary: string;
  question: string;
  lessons: FnLessonMeta[];
}

/** Ejercicios correctos para completar una lección. */
export const FN_LESSON_GOAL = 4;
/** Porcentaje mínimo en la evaluación para desbloquear el módulo siguiente. */
export const FN_PASS = 0.7;
export const FN_EVAL_SIZE = 8;
export const FN_FINAL_SIZE = 15;

export const FN_MODULES: FnModuleMeta[] = [
  {
    id: 'f1', n: 1, title: 'Plano cartesiano', glyph: 'xy', question: '¿Cómo describo una posición con dos números?',
    summary: 'Ejes, origen, cuadrantes y pares ordenados: el lugar donde viven las funciones.',
    lessons: [
      { id: 'f1.l1', n: 1, title: 'Ejes, origen y cuadrantes', summary: 'Dos rectas numéricas que se cruzan y dividen el plano en cuatro.', skills: ['cuadrante', 'signos'] },
      { id: 'f1.l2', n: 2, title: 'Pares ordenados', summary: 'Ubicar y leer puntos: primero x, después y.', skills: ['ubicar', 'leer', 'distEje'] },
    ],
  },
  {
    id: 'f2', n: 2, title: 'Introducción a las funciones', glyph: 'f(x)', question: '¿Qué significa que una cantidad dependa de otra?',
    summary: 'Qué es una función, la notación f(x), tablas, dominio, imagen e interpretación de gráficas.',
    lessons: [
      { id: 'f2.l1', n: 1, title: '¿Qué es una función?', summary: 'Una regla que a cada x le asigna una sola y. Variables independiente y dependiente.', skills: ['esFuncion', 'variables'] },
      { id: 'f2.l2', n: 2, title: 'Notación f(x) y tabla de valores', summary: 'Evaluar, completar tablas y pasar de la tabla al gráfico.', skills: ['evaluar', 'tabla', 'preimagen'] },
      { id: 'f2.l3', n: 3, title: 'Dominio, codominio e imagen', summary: 'Qué valores entran, cuáles podrían salir y cuáles salen de verdad.', skills: ['domImg', 'imagenGraf'] },
      { id: 'f2.l4', n: 4, title: 'Funciones en la vida diaria', summary: 'Tarifas, viajes y tanques: leer una historia en un gráfico.', skills: ['contexto', 'historia'] },
    ],
  },
  {
    id: 'f3', n: 3, title: 'Función lineal', glyph: 'mx', question: '¿Qué tienen en común el precio del pan y la velocidad constante?',
    summary: 'y = mx: proporcionalidad directa, pendiente y problemas.',
    lessons: [
      { id: 'f3.l1', n: 1, title: 'Proporcionalidad directa', summary: 'Si x se duplica, y se duplica: y = mx pasa por el origen.', skills: ['proporcional', 'constanteK'] },
      { id: 'f3.l2', n: 2, title: 'La pendiente', summary: 'Cuánto cambia y por cada unidad que avanza x.', skills: ['pendiente2p', 'pendienteGraf', 'signoPend'] },
      { id: 'f3.l3', n: 3, title: 'Tablas, gráficos y problemas', summary: 'Modelar situaciones reales con y = mx e interpretar los resultados.', skills: ['linealProblema', 'linealTabla'] },
    ],
  },
  {
    id: 'f4', n: 4, title: 'Función afín', glyph: 'mx+b', question: '¿Qué cambia cuando hay un cargo fijo?',
    summary: 'y = mx + b: ordenada al origen, cortes con los ejes, crecimiento y comparación de rectas.',
    lessons: [
      { id: 'f4.l1', n: 1, title: 'Pendiente y ordenada al origen', summary: 'b desplaza la recta; m la inclina.', skills: ['identificarMB', 'ordenada', 'afinProblema'] },
      { id: 'f4.l2', n: 2, title: 'Cortes con los ejes', summary: 'Dónde la recta cruza el eje Y y dónde el eje X.', skills: ['cortes', 'raizAfin'] },
      { id: 'f4.l3', n: 3, title: 'Crecimiento y comparación de rectas', summary: 'Crecer o decrecer, rectas paralelas, intersecciones y la recta por dos puntos.', skills: ['signoPend', 'paralelas', 'interseccion', 'ecuacion2p', 'afinGraf'] },
    ],
  },
  {
    id: 'f5', n: 5, title: 'Función cuadrática', glyph: 'x²', question: '¿Por qué una pelota sube, se frena y vuelve a bajar?',
    summary: 'f(x) = ax² + bx + c: parábolas, concavidad, vértice, eje de simetría y raíces.',
    lessons: [
      { id: 'f5.l1', n: 1, title: 'La parábola y su concavidad', summary: 'La forma general y el papel de a, b y c.', skills: ['concavidad', 'coefs', 'evalCuad'] },
      { id: 'f5.l2', n: 2, title: 'Vértice y eje de simetría', summary: 'El punto más alto o más bajo y el espejo de la parábola.', skills: ['vertice', 'eje', 'cuadGraf'] },
      { id: 'f5.l3', n: 3, title: 'Raíces y discriminante', summary: 'Dónde la parábola corta el eje X, y cuántas veces.', skills: ['discriminante', 'numRaices', 'raices'] },
      { id: 'f5.l4', n: 4, title: 'Interpretar parábolas', summary: 'Lanzamientos y áreas máximas: el vértice responde la pregunta.', skills: ['cuadProblema', 'cuadGraf'] },
    ],
  },
];

export const fnModule = (id: string) => FN_MODULES.find((m) => m.id === id);
export const fnLesson = (id: string) => {
  for (const m of FN_MODULES) for (const l of m.lessons) if (l.id === id) return { module: m, lesson: l };
  return undefined;
};
export const allLessons = () => FN_MODULES.flatMap((m) => m.lessons.map((l) => ({ module: m, lesson: l })));

// ---------- Desbloqueo (no se avanza a temas más complejos sin dominar el anterior) ----------

export const bestEval = (s: AppState, scope: string) => {
  const rs = s.functions.evals.filter((e) => e.scope === scope && e.total > 0);
  return rs.length ? Math.max(...rs.map((e) => e.correct / e.total)) : null;
};
export const evalPassed = (s: AppState, scope: string) => (bestEval(s, scope) ?? 0) >= FN_PASS;
export const lessonDone = (s: AppState, id: string) => !!s.functions.lessons[id]?.completed;
export const moduleLessonsDone = (s: AppState, m: FnModuleMeta) => m.lessons.every((l) => lessonDone(s, l.id));

export function moduleUnlocked(s: AppState, id: string): boolean {
  if (s.settings.freeMode) return true;
  const i = FN_MODULES.findIndex((m) => m.id === id);
  return i <= 0 || evalPassed(s, FN_MODULES[i - 1].id);
}
export function lessonUnlocked(s: AppState, id: string): boolean {
  const found = fnLesson(id);
  if (!found) return false;
  if (s.settings.freeMode) return true;
  if (!moduleUnlocked(s, found.module.id)) return false;
  const i = found.module.lessons.findIndex((l) => l.id === id);
  return i === 0 || lessonDone(s, found.module.lessons[i - 1].id) || !!s.functions.lessons[id]?.attempts;
}
export const evalUnlocked = (s: AppState, m: FnModuleMeta) => s.settings.freeMode || (moduleUnlocked(s, m.id) && moduleLessonsDone(s, m));
export const finalUnlocked = (s: AppState) => s.settings.freeMode || FN_MODULES.every((m) => evalPassed(s, m.id));

/** Siguiente paso recomendado: primera lección sin completar, o la evaluación pendiente. */
export function nextStep(s: AppState): { route: string; label: string } {
  for (const m of FN_MODULES) {
    if (!moduleUnlocked(s, m.id)) break;
    for (const l of m.lessons) if (!lessonDone(s, l.id)) return { route: `funciones/${l.id}`, label: `Módulo ${m.n} · Lección ${l.n}: ${l.title}` };
    if (!evalPassed(s, m.id)) return { route: `funciones/${m.id}/evaluacion`, label: `Evaluación del módulo ${m.n}: ${m.title}` };
  }
  if (FN_MODULES.every((m) => evalPassed(s, m.id))) return { route: 'funciones/final', label: 'Evaluación final de la unidad' };
  return { route: 'funciones', label: 'Unidad de funciones' };
}

/** Progreso de un módulo (0..1): lecciones completas + evaluación aprobada. */
export function moduleProgress(s: AppState, m: FnModuleMeta): number {
  const parts = m.lessons.length + 1;
  return (m.lessons.filter((l) => lessonDone(s, l.id)).length + (evalPassed(s, m.id) ? 1 : 0)) / parts;
}
