import { fnLesson, fnModule } from './data';
import { FunctionsHub, ModuleOverview } from './pages/Hub';
import { LessonPage } from './pages/LessonPage';
import { EvalPage } from './pages/EvalPage';
import { Grapher } from './pages/Grapher';
import { FnProgress } from './pages/FnProgress';

/**
 * Rutas de la unidad de funciones (todas bajo #funciones):
 *   funciones · funciones/f3 · funciones/f3.l2 · funciones/f3/evaluacion · funciones/final · funciones/graficador · funciones/progreso
 */
export default function FunctionsRoutes({ route, go }: { route: string; go: (r: string) => void }) {
  const [, a, b] = route.split('/');
  if (!a) return <FunctionsHub go={go} />;
  if (a === 'graficador') return <Grapher />;
  if (a === 'progreso') return <FnProgress go={go} />;
  if (a === 'final') return <EvalPage scope="final" go={go} />;
  if (fnLesson(a)) return <LessonPage id={a} go={go} />;
  if (fnModule(a)) return b === 'evaluacion' ? <EvalPage scope={a} go={go} /> : <ModuleOverview id={a} go={go} />;
  return <FunctionsHub go={go} />;
}
