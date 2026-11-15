import { useEffect, useRef, useState } from 'react';
import { useStore } from '../../store/store';
import type { FnStage } from '../../services/storage';
import { Badge, Button, Callout } from '../../components/ui';
import { RichText } from '../../components/Tex';
import { celebrate } from '../../utils/celebrate';
import { toast } from '../../utils/toast';
import { allLessons, fnLesson, FN_LESSON_GOAL, lessonUnlocked, moduleLessonsDone } from '../data';
import { LESSONS } from '../lessons';
import { ExampleView, TheoryView } from '../components/LessonParts';
import { FnPractice } from '../components/FnPractice';

const STAGES: { id: FnStage; n: number; label: string; hint: string }[] = [
  { id: 'teoria', n: 1, label: 'Teoría', hint: 'Qué es y por qué' },
  { id: 'ejemplo', n: 2, label: 'Ejemplo', hint: 'Resuelto paso a paso' },
  { id: 'interaccion', n: 3, label: 'Laboratorio', hint: 'Experimenta' },
  { id: 'practica', n: 4, label: 'Práctica', hint: 'Resuelve tú' },
];

export function LessonPage({ id, go }: { id: string; go: (r: string) => void }) {
  const { state, dispatch } = useStore();
  const found = fnLesson(id)!;
  const { module: m, lesson: l } = found;
  const content = LESSONS[id];
  const lp = state.functions.lessons[id];
  const firstOpen = STAGES.find((s) => !lp?.stages[s.id])?.id ?? 'teoria';
  const [stage, setStage] = useState<FnStage>(lp?.completed ? 'teoria' : firstOpen);
  const unlocked = lessonUnlocked(state, id);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => { if (unlocked) dispatch({ type: 'fnLast', route: `funciones/${id}`, title: `${m.n}.${l.n} ${l.title}` }); }, [id, unlocked, dispatch, m.n, l.n, l.title]);

  // Celebrar solo cuando la lección se completa con la página abierta
  const completed = !!lp?.completed;
  const seen = useRef(completed);
  useEffect(() => {
    if (!seen.current && completed) {
      celebrate();
      toast(`Lección completada · +25 XP`);
      if (moduleLessonsDone(state, m)) toast(`¡Se habilitó la evaluación del módulo ${m.n}!`, 'accent');
    }
    seen.current = completed;
  }, [completed]); // eslint-disable-line react-hooks/exhaustive-deps

  const goStage = (s: FnStage) => { setStage(s); top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const finish = (s: FnStage, next: FnStage) => { dispatch({ type: 'fnStage', lesson: id, stage: s }); goStage(next); };

  const list = allLessons();
  const idx = list.findIndex((x) => x.lesson.id === id);
  const prev = list[idx - 1], next = list[idx + 1];
  const lastOfModule = m.lessons[m.lessons.length - 1].id === id;

  return (
    <div className="space-y-5">
      <header className="space-y-3">
        <nav aria-label="Ruta" className="eyebrow flex flex-wrap items-center gap-1.5">
          <a href="#funciones" onClick={(e) => { e.preventDefault(); go('funciones'); }} className="hover:text-ink">Funciones</a><span>/</span>
          <a href={`#funciones/${m.id}`} onClick={(e) => { e.preventDefault(); go(`funciones/${m.id}`); }} className="hover:text-ink">Módulo {m.n} · {m.title}</a><span>/</span>
          <span>Lección {l.n} de {m.lessons.length}</span>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[28px] font-semibold leading-tight sm:text-[34px]">{l.title}</h1>
            <p className="mt-1 max-w-[65ch] text-[15.5px] text-muted"><RichText text={content.goal} /></p>
          </div>
          {lp?.completed ? <Badge tone="ok">✓ lección completada</Badge> : <Badge>{Math.min(lp?.correct ?? 0, FN_LESSON_GOAL)}/{FN_LESSON_GOAL} ejercicios</Badge>}
        </div>
      </header>

      {!unlocked ? (
        <Callout tone="warn" title="Lección todavía bloqueada">
          <div className="flex flex-wrap items-center gap-3">
            <span>Completa primero la lección anterior. Ir paso a paso evita lagunas que luego cuestan caro.</span>
            {prev && <Button size="sm" onClick={() => go(`funciones/${prev.lesson.id}`)}>Ir a «{prev.lesson.title}»</Button>}
            <Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'settings', patch: { freeMode: true } })}>Activar modo libre</Button>
          </div>
        </Callout>
      ) : (
        <>
          <div ref={top} className="scroll-mt-20">
            <ol className="grid grid-cols-4 gap-1.5 sm:gap-2" aria-label="Etapas de la lección">
              {STAGES.map((s) => {
                const done = !!lp?.stages[s.id];
                const active = stage === s.id;
                return (
                  <li key={s.id}>
                    <button type="button" onClick={() => goStage(s.id)} aria-current={active ? 'step' : undefined}
                      className={`press flex w-full flex-col items-start gap-0.5 rounded-xl border px-2.5 py-2 text-left sm:px-3 ${active ? 'border-accent bg-accent/10' : 'border-line bg-panel hover:border-accent/60'}`}>
                      <span className="flex items-center gap-1.5">
                        <span className={`num flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${done ? 'bg-ok text-white' : active ? 'bg-accent text-accentInk' : 'bg-panel2 text-muted'}`}>{done ? '✓' : s.n}</span>
                        <span className={`text-[13px] font-semibold sm:text-[14px] ${active ? 'text-ink' : ''}`}>{s.id === 'interaccion' ? <><span className="sm:hidden">Lab</span><span className="hidden sm:inline">{s.label}</span></> : s.label}</span>
                      </span>
                      <span className="hidden text-[12px] text-muted sm:block">{s.hint}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <div key={stage} className="page-in">
            {stage === 'teoria' && <TheoryView content={content} onDone={() => finish('teoria', 'ejemplo')} />}
            {stage === 'ejemplo' && <ExampleView content={content} onDone={() => finish('ejemplo', 'interaccion')} />}
            {stage === 'interaccion' && (
              <div className="space-y-3">
                <p className="max-w-[75ch] text-[15px] text-muted"><RichText text={content.labIntro} /></p>
                <content.Lab lesson={id} />
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="primary" onClick={() => finish('interaccion', 'practica')}>Ir a practicar →</Button>
                  {!lp?.stages.interaccion && <span className="text-[12.5px] text-muted">Te recomiendo cumplir las misiones antes: son la mejor preparación.</span>}
                </div>
              </div>
            )}
            {stage === 'practica' && (
              <div className="space-y-3">
                <p className="max-w-[75ch] text-[15px] text-muted">Ejercicios nuevos cada vez. Si te equivocas, te diré qué pasó y te daré una pista; el procedimiento completo está disponible después de intentarlo.</p>
                <FnPractice key={id} lesson={id} skills={l.skills} />
                {lp?.completed && (
                  <Callout tone="ok" title="¡Lección completada!">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>Puedes seguir practicando o avanzar.</span>
                      {lastOfModule ? <Button size="sm" variant="primary" onClick={() => go(`funciones/${m.id}/evaluacion`)}>Ir a la evaluación del módulo →</Button>
                        : next && <Button size="sm" variant="primary" onClick={() => go(`funciones/${next.lesson.id}`)}>Siguiente lección →</Button>}
                    </div>
                  </Callout>
                )}
              </div>
            )}
          </div>
        </>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
        {prev ? <Button variant="ghost" onClick={() => go(`funciones/${prev.lesson.id}`)}>← {prev.module.n}.{prev.lesson.n} {prev.lesson.title}</Button> : <span />}
        {lastOfModule ? <Button variant={lp?.completed ? 'primary' : 'outline'} onClick={() => go(`funciones/${m.id}/evaluacion`)}>Evaluación del módulo {m.n} →</Button>
          : next && <Button variant={lp?.completed ? 'primary' : 'outline'} onClick={() => go(`funciones/${next.lesson.id}`)}>{next.module.n}.{next.lesson.n} {next.lesson.title} →</Button>}
      </footer>
    </div>
  );
}
