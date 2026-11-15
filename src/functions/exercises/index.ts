import * as B from './genBasics';
import * as L from './genLinear';
import * as Q from './genQuad';
import type { FnLevel, FnProblem } from './types';

/** Registro de habilidades: cada una genera ejercicios nuevos (números distintos cada vez) en 3 niveles. */
export const SKILLS: Record<string, (lv: FnLevel) => FnProblem> = {
  cuadrante: B.genCuadrante, signos: B.genSignos, ubicar: B.genUbicar, leer: B.genLeer, distEje: B.genDistEje,
  esFuncion: B.genEsFuncion, variables: B.genVariables, evaluar: B.genEvaluar, tabla: B.genTabla, preimagen: B.genPreimagen,
  domImg: B.genDomImg, imagenGraf: B.genImagenGraf, contexto: B.genContexto, historia: B.genHistoria,
  proporcional: L.genProporcional, constanteK: L.genConstanteK, pendiente2p: L.genPendiente2p, pendienteGraf: L.genPendienteGraf,
  signoPend: L.genSignoPend, linealProblema: L.genLinealProblema, linealTabla: L.genLinealTabla,
  identificarMB: L.genIdentificarMB, ordenada: L.genOrdenada, raizAfin: L.genRaizAfin, cortes: L.genCortes, ecuacion2p: L.genEcuacion2p,
  paralelas: L.genParalelas, interseccion: L.genInterseccion, afinProblema: L.genAfinProblema, afinGraf: L.genAfinGraf,
  concavidad: Q.genConcavidad, coefs: Q.genCoefs, evalCuad: Q.genEvalCuad, vertice: Q.genVertice, eje: Q.genEje,
  discriminante: Q.genDiscriminante, numRaices: Q.genNumRaices, raices: Q.genRaices, cuadGraf: Q.genCuadGraf, cuadProblema: Q.genCuadProblema,
};

export function generateFn(skill: string, lv: FnLevel): FnProblem {
  const g = SKILLS[skill];
  if (!g) throw new Error(`Habilidad desconocida: ${skill}`);
  return g(lv);
}
