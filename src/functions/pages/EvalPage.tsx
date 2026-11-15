import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../../store/store';
import type { FnEvalItem, FnEvalResult } from '../../services/storage';
import { Badge, Button, Callout, Panel } from '../../components/ui';
import { RichText } from '../../components/Tex';
import { celebrate } from '../../utils/celebrate';
import { generateFn } from '../exercises';
import { FN_TOPICS, type FnCheck, type FnLevel, type FnProblem, type FnTopic } from '../exercises/types';
import { evalUnlocked, finalUnlocked, FN_EVAL_SIZE, FN_FINAL_SIZE, FN_MODULES, FN_PASS, type FnLessonMeta } from '../data';
import { ExerciseCard } from '../components/ExerciseCard';

const shuffle = <T,>(xs: T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/**
 * Lección donde se practica la habilidad de un ejercicio (para recomendar qué repasar).
 * Si la habilidad aparece en varias lecciones, se prefiere la del módulo evaluado.
 */
export function lessonForSkill(skill: string, scope: string): FnLessonMeta | undefined {
  const all = FN_MODULES.flatMap((m) => m.lessons.map((l) => ({ m, l }))).filter(({ l }) => l.skills.includes(skill));
  return (all.find(({ m }) => m.id === scope) ?? all[0])?.l;
}

/** Arma la prueba: reparte las preguntas entre todas las habilidades, con dificultad creciente. */
function buildExam(scope: string): FnProblem[] {
  const mods = scope === 'final' ? FN_MODULES : FN_MODULES.filter((m) => m.id === scope);
  const size = scope === 'final' ? FN_FINAL_SIZE : FN_EVAL_SIZE;
  let pool: string[];
  if (scope === 'final') pool = mods.flatMap((m) => shuffle([...new Set(m.lessons.flatMap((l) => l.skills))]).slice(0, 3));
  else {
    const skills = shuffle([...new Set(mods[0].lessons.flatMap((l) => l.skills))]);
    pool = Array.from({ length: size }, (_, i) => skills[i % skills.length]);
  }
  const levels: FnLevel[] = [1, 2, 2, 2, 3, 3, 3, 3];
  return shuffle(pool).slice(0, size).map((s, i) => generateFn(s, levels[Math.min(7, Math.floor((i / size) * 8))]));
}

interface Answer { p: FnProblem; r: FnCheck }

export function EvalPage({ scope, go }: { scope: string; go: (r: string) => void }) {
  const { state, dispatch } = useStore();
  const isFinal = scope === 'final';
  const mod = FN_MODULES.find((m) => m.id === scope);
  const title = isFinal ? 'Evaluación final de la unidad' : `Evaluación · Módulo ${mod!.n}: ${mod!.title}`;
  const unlocked = isFinal ? finalUnlocked(state) : evalUnlocked(state, mod!);
  const [problems, setProblems] = useState<FnProblem[] | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [start, setStart] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [saved, setSaved] = useState<FnEvalResult | null>(null);
  const done = problems !== null && answers.length === problems.length;

  useEffect(() => { if (unlocked) dispatch({ type: 'fnLast', route: `funciones/${isFinal ? 'final' : `${scope}/evaluacion`}`, title }); }, [unlocked, scope, isFinal, title, dispatch]);
  useEffect(() => {
    if (!problems || done) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [problems, done]);

  const begin = () => { setProblems(buildExam(scope)); setAnswers([]); setSaved(null); setStart(Date.now()); setNow(Date.now()); };
  const onAnswer = (r: FnCheck) => {
    const p = problems![answers.length];
    dispatch({ type: 'fnAttempt', topic: p.topic, title: `Evaluación · ${p.title}`, correct: r.correct, firstTry: true, final: true, error: r.correct ? undefined : r.diagnosis?.label ?? 'Sin diagnóstico', level: p.level });
    setAnswers((a) => [...a, { p, r }]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const summary = useMemo(() => {
    const byTopic: Record<string, { attempts: number; correct: number }> = {};
    for (const a of answers) { const t = (byTopic[a.p.topic] ??= { attempts: 0, correct: 0 }); t.attempts++; if (a.r.correct) t.correct++; }
    const correct = answers.filter((a) => a.r.correct).length;
    return { byTopic, correct };
  }, [answers]);

  // Guardar el resultado una sola vez al terminar
  useEffect(() => {
    if (!done || saved) return;
    const items: FnEvalItem[] = answers.map((a) => ({ title: a.p.title, topic: a.p.topic, correct: a.r.correct, given: a.r.given.slice(0, 80), expected: a.p.expected.slice(0, 200), error: a.r.diagnosis?.label }));
    const result: FnEvalResult = { id: Math.random().toString(36).slice(2, 10), scope, date: Date.now(), total: answers.length, correct: summary.correct, byTopic: summary.byTopic, items };
    dispatch({ type: 'fnEval', result });
    setSaved(result);
    if (summary.correct / answers.length >= FN_PASS) celebrate();
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!unlocked) {
    return (
      <div className="space-y-4">
        <h1 className="text-[28px] font-semibold">{title}</h1>
        <Callout tone="warn" title="Evaluación todavía no disponible">
          <div className="flex flex-wrap items-center gap-3">
            <span>{isFinal ? 'Se habilita al aprobar las evaluaciones de los cinco módulos.' : 'Se habilita al completar todas las lecciones del módulo.'}</span>
            <Button size="sm" onClick={() => go(isFinal ? 'funciones' : `funciones/${scope}`)}>Ver qué falta</Button>
          </div>
        </Callout>
      </div>
    );
  }

  if (!problems) {
    const size = isFinal ? FN_FINAL_SIZE : FN_EVAL_SIZE;
    return (
      <div className="space-y-4">
        <header>
          <a href="#funciones" onClick={(e) => { e.preventDefault(); go(isFinal ? 'funciones' : `funciones/${scope}`); }} className="eyebrow hover:text-ink">← Volver</a>
          <h1 className="mt-1 text-[28px] font-semibold leading-tight">{title}</h1>
        </header>
        <Panel title="Cómo funciona" eyebrow={`${size} preguntas · sin pistas`}>
          <ul className="list-disc space-y-1.5 pl-5 text-[15px] marker:text-accent">
            <li>Respondes todo seguido, como en una prueba. <strong>No hay pistas ni corrección inmediata</strong>: así se mide lo que realmente dominas.</li>
            <li>Al final verás tu porcentaje, cada respuesta corregida con su explicación, los <strong>temas dominados</strong> y los que <strong>necesitan refuerzo</strong>.</li>
            {!isFinal && <li>Con <strong>{Math.round(FN_PASS * 100)} %</strong> o más se desbloquea el módulo siguiente. Puedes rendirla las veces que quieras: cuenta tu mejor resultado.</li>}
            <li>Las preguntas son nuevas cada vez y van de menor a mayor dificultad.</li>
          </ul>
          <Button className="mt-4" variant="primary" onClick={begin}>Comenzar evaluación</Button>
        </Panel>
      </div>
    );
  }

  if (done) {
    const pct = summary.correct / answers.length;
    const passed = pct >= FN_PASS;
    const topics = Object.entries(summary.byTopic) as [FnTopic, { attempts: number; correct: number }][];
    const mastered = topics.filter(([, t]) => t.correct === t.attempts);
    const reinforce = topics.filter(([, t]) => t.correct / t.attempts < 0.5);
    const partial = topics.filter(([, t]) => t.correct < t.attempts && t.correct / t.attempts >= 0.5);
    const lessonsToReview = [...new Map(answers.filter((a) => !a.r.correct).map((a) => lessonForSkill(a.p.skill, scope)).filter((l): l is FnLessonMeta => !!l).map((l) => [l.id, l])).values()];
    const idx = FN_MODULES.findIndex((m) => m.id === scope);
    const nextMod = FN_MODULES[idx + 1];
    return (
      <div className="space-y-4">
        <h1 className="text-[28px] font-semibold leading-tight">{title}</h1>
        <div className="grid gap-3 sm:grid-cols-4">
          <Panel><div className="eyebrow">Porcentaje</div><div className="num text-[32px] font-semibold" style={{ color: `rgb(var(--${passed ? 'ok' : 'warn'}))` }}>{Math.round(pct * 100)} %</div><div className="text-[13px] text-muted">{passed ? 'aprobada' : `se necesita ${Math.round(FN_PASS * 100)} %`}</div></Panel>
          <Panel><div className="eyebrow">Correctas</div><div className="num text-[32px] font-semibold text-ok">{summary.correct}</div><div className="text-[13px] text-muted">de {answers.length}</div></Panel>
          <Panel><div className="eyebrow">Incorrectas</div><div className="num text-[32px] font-semibold text-bad">{answers.length - summary.correct}</div><div className="text-[13px] text-muted">revisadas abajo</div></Panel>
          <Panel><div className="eyebrow">Tiempo</div><div className="num text-[32px] font-semibold">{mmss(Math.round((now - start) / 1000))}</div><div className="text-[13px] text-muted">en total</div></Panel>
        </div>
        {passed && !isFinal && nextMod && <Callout tone="ok" title={`¡Módulo ${mod!.n} dominado!`}><div className="flex flex-wrap items-center gap-3"><span>Se desbloqueó el módulo {nextMod.n}: {nextMod.title}.</span><Button size="sm" variant="primary" onClick={() => go(`funciones/${nextMod.lessons[0].id}`)}>Empezar módulo {nextMod.n} →</Button></div></Callout>}
        {passed && !isFinal && !nextMod && <Callout tone="ok" title="¡Último módulo dominado!"><div className="flex flex-wrap items-center gap-3"><span>Ya puedes rendir la evaluación final de la unidad.</span><Button size="sm" variant="primary" onClick={() => go('funciones/final')}>Ir a la evaluación final →</Button></div></Callout>}
        {!passed && <Callout tone="warn" title="Todavía no: y está bien">Revisa los errores explicados abajo, repasa las lecciones recomendadas y vuelve a intentarlo. Las preguntas serán otras.</Callout>}
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Temas" eyebrow="Según esta evaluación">
            <div className="space-y-3 text-[14px]">
              <div><div className="mb-1 font-medium text-ok">Dominados</div><div className="flex flex-wrap gap-1.5">{mastered.length ? mastered.map(([t, v]) => <Badge key={t} tone="ok">{FN_TOPICS[t]} {v.correct}/{v.attempts}</Badge>) : <span className="text-muted">Ninguno todavía.</span>}</div></div>
              {partial.length > 0 && <div><div className="mb-1 font-medium text-warn">En progreso</div><div className="flex flex-wrap gap-1.5">{partial.map(([t, v]) => <Badge key={t} tone="warn">{FN_TOPICS[t]} {v.correct}/{v.attempts}</Badge>)}</div></div>}
              <div><div className="mb-1 font-medium text-bad">Necesitan refuerzo</div><div className="flex flex-wrap gap-1.5">{reinforce.length ? reinforce.map(([t, v]) => <Badge key={t} tone="bad">{FN_TOPICS[t]} {v.correct}/{v.attempts}</Badge>) : <span className="text-muted">Nada urgente.</span>}</div></div>
            </div>
          </Panel>
          <Panel title="Qué repasar" eyebrow="Recomendación">
            {lessonsToReview.length ? (
              <ul className="space-y-1.5">{lessonsToReview.map((l) => <li key={l.id}><Button size="sm" variant="soft" onClick={() => go(`funciones/${l.id}`)}>Repasar: {l.title} →</Button></li>)}</ul>
            ) : <p className="text-[14px] text-muted">Respondiste bien todos los temas. ¡Excelente!</p>}
          </Panel>
        </div>
        <Panel title="Revisión" eyebrow="Cada pregunta con su corrección">
          <ol className="space-y-3">
            {answers.map((a, k) => (
              <li key={k} className="rounded-lg border border-line p-3">
                <div className="flex flex-wrap items-center gap-2 text-[13px]"><span className={a.r.correct ? 'text-ok' : 'text-bad'}>{a.r.correct ? '✓' : '✗'}</span><span className="num text-muted">{k + 1}.</span><Badge>{FN_TOPICS[a.p.topic]}</Badge><span className="font-semibold">{a.p.title}</span></div>
                <p className="mt-1 text-[14.5px]"><RichText text={a.p.statement} /></p>
                <p className="mt-1 text-[14px]">Tu respuesta: <span className="num">{a.r.given ? <RichText text={a.r.given} /> : '—'}</span> · Correcta: <span className="num font-semibold"><RichText text={a.p.expected} /></span></p>
                {!a.r.correct && a.r.diagnosis && <div className="mt-1 text-[14px]"><Badge tone="warn" className="mr-1">{a.r.diagnosis.label}</Badge><RichText text={a.r.diagnosis.explain} /></div>}
                {!a.r.correct && (
                  <details className="mt-1"><summary className="cursor-pointer text-[13.5px] text-accent">Ver el procedimiento correcto</summary>
                    <ol className="mt-1 space-y-1 text-[14.5px]">{a.p.steps.map((s, j) => <li key={j} className="overflow-x-auto"><RichText text={s} /></li>)}</ol>
                  </details>
                )}
              </li>
            ))}
          </ol>
        </Panel>
        <div className="flex flex-wrap gap-2"><Button variant="primary" onClick={begin}>Rendir otra vez</Button><Button variant="ghost" onClick={() => go(isFinal ? 'funciones' : `funciones/${scope}`)}>Volver</Button><Button variant="ghost" onClick={() => go('funciones/progreso')}>Ver mi progreso</Button></div>
      </div>
    );
  }

  const i = answers.length;
  return (
    <div className="space-y-3">
      <h1 className="text-[22px] font-semibold leading-tight">{title}</h1>
      <div className="flex flex-wrap items-center gap-3">
        <span className="num text-[13px] text-muted">Pregunta {i + 1} de {problems.length}</span>
        <div className="h-1.5 min-w-[120px] flex-1 overflow-hidden rounded-full bg-panel2"><div className="bar h-full bg-accent" style={{ transform: `scaleX(${i / problems.length})` }} /></div>
        <span className="num text-[13px]">⏱ {mmss(Math.round((now - start) / 1000))}</span>
      </div>
      <ExerciseCard key={problems[i].id} problem={problems[i]} exam onExamAnswer={onAnswer} />
      <p className="text-[12.5px] text-muted">Si no sabes una respuesta, escribe tu mejor intento: el resultado te mostrará qué repasar.</p>
    </div>
  );
}
