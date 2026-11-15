import { useCallback, useState } from 'react';
import { generateFn } from '../exercises';
import { FN_LEVEL_NAMES, type FnLevel, type FnProblem } from '../exercises/types';
import { FN_LESSON_GOAL } from '../data';
import { useStore } from '../../store/store';
import { Badge, Segmented } from '../../components/ui';
import { ExerciseCard } from './ExerciseCard';

/**
 * Práctica adaptativa de una lección: alterna sus habilidades y ajusta la dificultad.
 * Dos aciertos seguidos a la primera → sube un nivel; ver la solución → baja uno.
 * El estudiante también puede fijar el nivel a mano.
 */
export function FnPractice({ lesson, skills }: { lesson: string; skills: string[] }) {
  const { state } = useStore();
  const [level, setLevel] = useState<FnLevel>(1);
  const [auto, setAuto] = useState(true);
  const [turn, setTurn] = useState(0);
  const [run, setRun] = useState(0);
  const [problem, setProblem] = useState<FnProblem>(() => generateFn(skills[0], 1));
  const lp = state.functions.lessons[lesson];
  const done = lp?.correct ?? 0;

  const next = useCallback((lv: FnLevel = level) => {
    const t = turn + 1;
    setTurn(t);
    setProblem(generateFn(skills[t % skills.length], lv));
  }, [turn, skills, level]);

  const onDone = (ok: boolean, firstTry: boolean) => {
    if (!auto) return;
    if (ok && firstTry) {
      const r = run + 1;
      setRun(r);
      if (r >= 2 && level < 3) { setLevel((level + 1) as FnLevel); setRun(0); }
    } else {
      setRun(0);
      if (!ok && level > 1) setLevel((level - 1) as FnLevel);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented size="sm" ariaLabel="Dificultad" value={auto ? 'auto' : String(level)}
            onChange={(v) => { if (v === 'auto') { setAuto(true); return; } const l = Number(v) as FnLevel; setAuto(false); setLevel(l); setProblem(generateFn(problem.skill, l)); }}
            options={[{ value: 'auto', label: 'Adaptativa' }, ...([1, 2, 3] as FnLevel[]).map((l) => ({ value: String(l), label: FN_LEVEL_NAMES[l] }))]} />
          {auto && <Badge tone="accent">Nivel actual: {FN_LEVEL_NAMES[level]}</Badge>}
        </div>
        <div className="flex items-center gap-2 text-[13px] text-muted">
          <span>Para completar la lección: <span className="num font-semibold text-ink">{Math.min(done, FN_LESSON_GOAL)}/{FN_LESSON_GOAL}</span> correctos</span>
          {lp?.completed && <Badge tone="ok">✓ lección completada</Badge>}
        </div>
      </div>
      <ExerciseCard problem={problem} lesson={lesson} goal={FN_LESSON_GOAL} onDone={onDone}
        onNext={() => next()} onSimilar={() => setProblem(generateFn(problem.skill, level))} />
    </div>
  );
}
