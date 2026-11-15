import type { Mistake } from '../../modules/types';
import type { Fn } from '../graph/Graph';

/** Temas de la unidad (se registran en el progreso: dominados / por reforzar). */
export const FN_TOPICS = {
  plano: 'Ejes y cuadrantes',
  pares: 'Pares ordenados',
  funcion: 'Concepto de función',
  variables: 'Variables',
  notacion: 'Notación f(x)',
  tabla: 'Tabla de valores',
  dominio: 'Dominio e imagen',
  interpretacion: 'Interpretar gráficas',
  proporcionalidad: 'Proporcionalidad directa',
  pendiente: 'Pendiente',
  lineal: 'Problemas lineales',
  ordenada: 'Ordenada al origen',
  cortes: 'Cortes con los ejes',
  crecimiento: 'Crecimiento',
  comparacion: 'Comparar rectas',
  concavidad: 'Concavidad',
  cuadratica: 'Fórmula cuadrática',
  vertice: 'Vértice y eje',
  raices: 'Raíces',
  cuadInterp: 'Problemas cuadráticos',
} as const;
export type FnTopic = keyof typeof FN_TOPICS;

export type FnLevel = 1 | 2 | 3;
export const FN_LEVEL_NAMES: Record<FnLevel, string> = { 1: 'Básico', 2: 'Intermedio', 3: 'Avanzado' };

/** Figura estática (pero con zoom) que acompaña al enunciado. */
export interface GraphFig {
  x: [number, number];
  y: [number, number];
  fns?: { f: Fn; tone?: 'accent' | 'hyp' | 'opp' | 'adj' | 'ang'; domain?: [number, number]; ends?: [boolean, boolean] }[];
  points?: { x: number; y: number; label?: string; open?: boolean }[];
  axisNames?: { x?: string; y?: string };
}

export interface Field {
  key: string;
  /** Etiqueta en TeX en línea, por ejemplo "x_v" o "m". */
  label: string;
  answer: number;
  mistakes?: Mistake[];
  tolerance?: number;
}

export interface FnProblem {
  id: string;
  skill: string;
  topic: FnTopic;
  level: FnLevel;
  title: string;
  /** Texto con $TeX$ y **negritas**. */
  statement: string;
  data?: string[];
  kind: 'choice' | 'numeric' | 'fields' | 'point';
  // choice
  choices?: string[];
  choiceExplain?: Record<number, string>;
  // numeric (y choice: índice correcto)
  answer?: number;
  mistakes?: Mistake[];
  tolerance?: number;
  unit?: string;
  // fields
  fields?: Field[];
  /** Si el orden de los campos no importa (por ejemplo, dos raíces). */
  unordered?: boolean;
  /** Mostrar los campos como tabla de valores: filas con x dada y casilla para y (o valor ya dado). */
  table?: { xHead: string; yHead: string; rows: { x: string; y?: string; field?: string }[] };
  // point
  target?: { x: number; y: number };
  pointView?: { x: [number, number]; y: [number, number] };
  answerHint?: string;
  hints: string[];
  steps: string[];
  graph?: GraphFig;
  /** Texto corto de la respuesta correcta (para revisiones). */
  expected: string;
}

/** Resultado de corregir. `fieldOk` indica qué casillas están bien (en "fields"). */
export interface FnCheck {
  correct: boolean;
  parseError?: string;
  diagnosis?: { label: string; explain: string };
  fieldOk?: Record<string, boolean>;
  fieldDiag?: Record<string, { label: string; explain: string } | undefined>;
  given: string;
}
