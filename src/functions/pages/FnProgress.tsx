import { conceptStatus, useStore } from '../../store/store';
import { Badge, Button, Panel } from '../../components/ui';
import { FN_TOPICS, type FnTopic } from '../exercises/types';
import { allLessons, bestEval, evalPassed, FN_LESSON_GOAL, FN_MODULES, FN_PASS, fnLesson, lessonDone, moduleProgress, nextStep } from '../data';

export function FnProgress({ go }: { go: (r: string) => void }) {
  const { state } = useStore();
  const f = state.functions;
  const lessons = allLessons();
  const doneLessons = lessons.filter((l) => lessonDone(state, l.lesson.id)).length;
  const passedMods = FN_MODULES.filter((m) => evalPassed(state, m.id)).length;
  const topics = (Object.keys(FN_TOPICS) as FnTopic[]).filter((t) => f.topics[t]);
  const mastered = topics.filter((t) => conceptStatus(f.topics[t]) === 'dominado');
  const reinforce = topics.filter((t) => conceptStatus(f.topics[t]) === 'reforzar');
  const errors = Object.entries(f.errors).filter(([k]) => k !== 'Sin diagnóstico').sort((a, b) => b[1] - a[1]).slice(0, 8);
  const attempts = topics.reduce((s, t) => s + f.topics[t].attempts, 0);
  const correct = topics.reduce((s, t) => s + f.topics[t].correct, 0);
  const next = nextStep(state);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <a href="#funciones" onClick={(e) => { e.preventDefault(); go('funciones'); }} className="eyebrow hover:text-ink">← Unidad de funciones</a>
          <h1 className="mt-1 text-[30px] font-semibold">Mi progreso en funciones</h1>
          <p className="text-[14px] text-muted">Se guarda automáticamente en este navegador (y se incluye en el respaldo de la página Progreso).</p>
        </div>
        <Button variant="primary" onClick={() => go(next.route)}>Continuar: {next.label} →</Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Panel><div className="eyebrow">Lecciones completadas</div><div className="num text-[28px] font-semibold">{doneLessons}<span className="text-[15px] text-muted">/{lessons.length}</span></div></Panel>
        <Panel><div className="eyebrow">Módulos dominados</div><div className="num text-[28px] font-semibold">{passedMods}<span className="text-[15px] text-muted">/{FN_MODULES.length}</span></div><div className="text-[12px] text-muted">evaluación ≥ {Math.round(FN_PASS * 100)} %</div></Panel>
        <Panel><div className="eyebrow">Ejercicios</div><div className="num text-[28px] font-semibold">{correct}<span className="text-[15px] text-muted">/{attempts}</span></div><div className="text-[12px] text-muted">intentos correctos</div></Panel>
        <Panel><div className="eyebrow">Precisión</div><div className="num text-[28px] font-semibold">{attempts ? `${Math.round((correct / attempts) * 100)} %` : '—'}</div><div className="text-[12px] text-muted">{f.evals.length} evaluaciones rendidas</div></Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Avance por módulo" eyebrow="Lecciones + evaluación">
          <ul className="space-y-3">
            {FN_MODULES.map((m) => {
              const p = moduleProgress(state, m);
              const best = bestEval(state, m.id);
              return (
                <li key={m.id}>
                  <button type="button" onClick={() => go(`funciones/${m.id}`)} className="w-full rounded-md px-1 py-1 text-left hover:bg-panel2">
                    <div className="flex items-center gap-2 text-[14px]">
                      <span className="num w-6 text-[12px] text-muted">{m.n}</span>
                      <span className="min-w-0 flex-1 truncate font-medium">{m.title}</span>
                      <span className="num text-[12px] text-muted">{m.lessons.filter((l) => lessonDone(state, l.id)).length}/{m.lessons.length} lecc.</span>
                      {best !== null && <span className={`num text-[12px] ${best >= FN_PASS ? 'text-ok' : 'text-warn'}`}>eval {Math.round(best * 100)} %</span>}
                    </div>
                    <div className="ml-8 mt-1 h-1.5 overflow-hidden rounded-full bg-panel2"><div className={`bar h-full ${evalPassed(state, m.id) ? 'bg-ok' : 'bg-accent'}`} style={{ transform: `scaleX(${p})` }} /></div>
                    <div className="ml-8 mt-1 flex flex-wrap gap-1">
                      {m.lessons.map((l) => { const lp = f.lessons[l.id]; return <span key={l.id} title={l.title} className={`rounded px-1.5 text-[11px] ${lp?.completed ? 'bg-ok/15 text-ok' : lp?.attempts ? 'bg-accent/10 text-accent' : 'bg-panel2 text-muted'}`}>L{l.n} {lp ? `${Math.min(lp.correct, FN_LESSON_GOAL)}/${FN_LESSON_GOAL}` : ''}</span>; })}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
        <div className="space-y-4">
          <Panel title="Temas" eyebrow="Según todas tus respuestas">
            <div className="space-y-3 text-[14px]">
              <div><div className="mb-1 font-medium text-ok">Dominados</div><div className="flex flex-wrap gap-1.5">{mastered.length ? mastered.map((t) => <Badge key={t} tone="ok">{FN_TOPICS[t]}</Badge>) : <span className="text-muted">Aún ninguno: se necesitan 3 aciertos con 80 % de precisión.</span>}</div></div>
              <div><div className="mb-1 font-medium text-warn">Necesitan refuerzo</div><div className="flex flex-wrap gap-1.5">{reinforce.length ? reinforce.map((t) => <Badge key={t} tone="warn">{FN_TOPICS[t]}</Badge>) : <span className="text-muted">Nada pendiente por ahora.</span>}</div></div>
              <div className="overflow-x-auto">
                <table className="num w-full min-w-[320px] text-[12.5px]">
                  <thead><tr className="text-left text-muted"><th className="py-1 font-medium">Tema</th><th className="font-medium">aciertos</th><th className="font-medium">precisión</th><th className="font-medium">estado</th></tr></thead>
                  <tbody>
                    {topics.map((t) => { const v = f.topics[t]; return <tr key={t} className="border-t border-line"><td className="py-1 font-sans">{FN_TOPICS[t]}</td><td>{v.correct}/{v.attempts}</td><td>{Math.round((v.correct / v.attempts) * 100)} %</td><td className="font-sans">{conceptStatus(v)}</td></tr>; })}
                    {!topics.length && <tr><td colSpan={4} className="py-2 font-sans text-muted">Resuelve ejercicios para ver tu mapa de temas.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </Panel>
          <Panel title="Dificultades frecuentes" eyebrow="Errores que el corrector detectó">
            {errors.length ? (
              <ul className="space-y-1.5 text-[14px]">
                {errors.map(([k, c]) => (
                  <li key={k} className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 truncate">{k}</span>
                    <span className="h-1.5 w-24 overflow-hidden rounded-full bg-panel2"><span className="bar block h-full bg-warn" style={{ transform: `scaleX(${c / errors[0][1]})` }} /></span>
                    <span className="num w-8 text-right text-[12.5px] text-muted">×{c}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-[14px] text-muted">Todavía no hay errores registrados.</p>}
          </Panel>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Evaluaciones" eyebrow="Historial">
          {f.evals.length ? (
            <ul className="space-y-1 text-[14px]">
              {[...f.evals].reverse().slice(0, 15).map((e) => {
                const m = FN_MODULES.find((x) => x.id === e.scope);
                const pct = e.total ? e.correct / e.total : 0;
                return <li key={e.id} className="flex items-center gap-3 border-b border-line py-1 last:border-0"><span className={`num w-12 font-semibold ${pct >= FN_PASS ? 'text-ok' : 'text-warn'}`}>{Math.round(pct * 100)} %</span><span className="min-w-0 flex-1 truncate">{m ? `Módulo ${m.n}: ${m.title}` : 'Evaluación final'}</span><span className="num text-[12px] text-muted">{e.correct}/{e.total}</span><span className="text-[12px] text-muted">{new Date(e.date).toLocaleDateString('es')}</span></li>;
              })}
            </ul>
          ) : <p className="text-[14px] text-muted">Aún no rindes evaluaciones.</p>}
        </Panel>
        <Panel title="Historial de ejercicios" eyebrow="Últimos 30">
          {f.history.length ? (
            <ul className="max-h-80 space-y-1 overflow-y-auto scroll-thin text-[13.5px]">
              {[...f.history].reverse().slice(0, 30).map((h) => (
                <li key={h.id} className="flex items-center gap-2 border-b border-line py-1 last:border-0">
                  <span className={h.correct ? 'text-ok' : 'text-warn'} aria-label={h.correct ? 'correcto' : 'incorrecto'}>{h.correct ? '✓' : '○'}</span>
                  <span className="min-w-0 flex-1 truncate">{h.title}</span>
                  {h.error && !h.correct && h.error !== 'Sin diagnóstico' && <Badge tone="warn" className="hidden sm:inline-flex">{h.error}</Badge>}
                  <span className="num shrink-0 text-[11.5px] text-muted">{fnLesson(h.lesson) ? `L${fnLesson(h.lesson)!.module.n}.${fnLesson(h.lesson)!.lesson.n}` : FN_TOPICS[h.topic as FnTopic] ?? ''}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-[14px] text-muted">Sin actividad todavía.</p>}
        </Panel>
      </div>
    </div>
  );
}
