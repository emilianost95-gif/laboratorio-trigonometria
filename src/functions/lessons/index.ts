import type { LessonContent } from '../components/LessonParts';
import { M1M2 } from './m1m2';
import { M3M4M5 } from './m3m4m5';

/** Contenido de cada lección (teoría, ejemplo, laboratorio). Las claves coinciden con FN_MODULES. */
export const LESSONS: Record<string, LessonContent> = { ...M1M2, ...M3M4M5 };
