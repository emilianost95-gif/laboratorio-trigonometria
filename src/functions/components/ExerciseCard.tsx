import { useEffect, useRef, useState } from 'react';
import { checkFn, type FnAnswer } from '../exercises/check';
import { FN_LEVEL_NAMES, FN_TOPICS, type FnCheck, type FnProblem } from '../exercises/types';
import { useStore } from '../../store/store';
import { RichText, Tex } from '../../components/Tex';
import { Badge, Button } from '../../components/ui';
import { Dot, Label } from '../../visualizations/Plane';
import { GraphCanvas, useViewport } from '../graph/Graph';
import { GraphFigure } from './GraphFigure';

/** Plano para responder ubicando un punto con un toque (se ajusta a la cuadrícula). */
function PointAnswer({ p, value, onChange, disabled, reveal }: { p: FnProblem; value?: { x: number; y: number }; onChange: (v: { x: number; y: number }) => void; disabled: boolean; reveal: boolean }) {
  const vp = useViewport(p.pointView ?? { x: [-7, 7], y: [-6, 6] });
  const snap = p.level === 3 ? 0.5 : 1;
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <GraphCanvas vp={vp} ariaLabel="Plano para ubicar el punto" onPlaneClick={disabled ? undefined : (q) => onChange({ x: Math.round(q.x / snap) * snap + 0, y: Math.round(q.y / snap) * snap + 0 })}>
        {reveal && p.target && <><Dot at={p.target} tone="ok" r={6} /><Label at={p.target} dx={10} dy={-14} anchor="start" tone="ok" bg>correcto</Label></>}
        {value && <><Dot at={value} tone="accent" r={6} /><Label at={value} dx={10} dy={14} anchor="start" tone="accent" bg>({String(value.x).replace('.', ',')}, {String(value.y).replace('.', ',')})</Label></>}
      </GraphCanvas>
    </div>
  );
}

const cellCls = (ok?: boolean) => `num h-10 w-24 rounded-lg border bg-panel2 px-2.5 text-[15px] disabled:opacity-70 ${ok === true ? 'border-ok ring-1 ring-ok/40' : ok === false ? 'border-bad ring-1 ring-bad/30' : 'border-line'}`;

/**
 * Un ejercicio con el "profesor" incluido:
 * error → se identifica y explica + aparece una pista; más pistas a pedido;
 * el procedimiento correcto solo después de intentarlo (nunca de entrada);
 * al terminar, se propone un ejercicio similar para afianzar.
 * En modo `exam` no hay pistas ni corrección: solo se entrega la respuesta.
 */
export function ExerciseCard({ problem: p, lesson, goal, onDone, onNext, onSimilar, exam, onExamAnswer }: {
  problem: FnProblem; lesson?: string; goal?: number;
  onDone?: (correct: boolean, firstTry: boolean) => void; onNext?: () => void; onSimilar?: () => void;
  exam?: boolean; onExamAnswer?: (r: FnCheck) => void;
}) {
  const { dispatch } = useStore();
  const [text, setText] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [point, setPoint] = useState<{ x: number; y: number } | undefined>();
  const [tries, setTries] = useState(0);
  const [hints, setHints] = useState(0);
  const [res, setRes] = useState<FnCheck | null>(null);
  const [solved, setSolved] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [wrongChoices, setWrongChoices] = useState<number[]>([]);
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => { setText(''); setFields({}); setPoint(undefined); setTries(0); setHints(0); setRes(null); setSolved(false); setRevealed(false); setWrongChoices([]); }, [p.id]);
  const finished = solved || revealed;

  const submit = (a: FnAnswer) => {
    if (finished) return;
    const r = checkFn(p, a);
    setRes(r);
    if (r.parseError) return;
    if (exam) { onExamAnswer?.(r); return; }
    const firstTry = tries === 0;
    setTries((t) => t + 1);
    dispatch({ type: 'fnAttempt', lesson, topic: p.topic, title: p.title, correct: r.correct, firstTry, final: r.correct, error: r.correct ? undefined : r.diagnosis?.label ?? 'Sin diagnóstico', level: p.level, goal });
    if (r.correct) { setSolved(true); onDone?.(true, firstTry); }
    else {
      if (p.kind === 'choice' && a.choice !== undefined) setWrongChoices((w) => [...w, a.choice!]);
      setHints((h) => Math.max(h, Math.min(p.hints.length, tries + 1)));
    }
  };
  const reveal = () => { setRevealed(true); if (!solved) { dispatch({ type: 'fnReveal', lesson, topic: p.topic, title: p.title }); onDone?.(false, false); } };
  const moreHint = () => { setHints((h) => Math.min(p.hints.length, h + 1)); dispatch({ type: 'hint' }); };
  const canReveal = !finished && (tries >= 2 || (tries >= 1 && hints >= p.hints.length));

  const submitCurrent = () => submit(p.kind === 'numeric' ? { text } : p.kind === 'fields' ? { fields } : { point });
  const fieldInput = (key: string, label: string, idx: number) => (
    <input key={key} ref={idx === 0 ? first : undefined} aria-label={label} value={fields[key] ?? ''} disabled={finished} inputMode="text" autoComplete="off"
      onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))} className={cellCls(res?.fieldOk?.[key])} />
  );

  return (
    <article className="fade-up rounded-xl border border-line bg-panel" aria-live="polite">
      <header className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
        <Badge tone="accent">{FN_TOPICS[p.topic]}</Badge>
        {!exam && <Badge>{FN_LEVEL_NAMES[p.level]}</Badge>}
        <h3 className="ml-auto text-[14px] font-semibold">{p.title}</h3>
      </header>

      <div className={`grid gap-4 p-4 ${p.graph ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]' : ''}`}>
        <div className="min-w-0 space-y-3">
          <p className="text-[16px] leading-relaxed"><RichText text={p.statement} /></p>
          {p.data && (
            <div className="rounded-lg bg-panel2/70 px-3 py-2">
              <div className="eyebrow mb-1">Datos</div>
              <ul className="space-y-0.5 text-[14.5px]">{p.data.map((d, i) => <li key={i}><RichText text={d} /></li>)}</ul>
            </div>
          )}
        </div>
        {p.graph && <GraphFigure fig={p.graph} />}
      </div>

      <div className="space-y-3 border-t border-line px-4 py-3">
        {p.kind === 'choice' && (
          <div className="grid gap-2 sm:grid-cols-2">
            {p.choices!.map((c, i) => {
              const isWrong = wrongChoices.includes(i);
              const isRight = finished && i === p.answer;
              return (
                <button key={i} type="button" disabled={finished || isWrong} onClick={() => submit({ choice: i })}
                  className={`press min-h-[46px] rounded-lg border px-3 py-2 text-left text-[15px] ${isRight ? 'border-ok bg-ok/10' : isWrong ? 'border-bad/40 bg-bad/5 opacity-60 line-through' : 'border-line bg-panel hover:border-accent'}`}>
                  <span className="num mr-2 text-[12px] text-muted">{String.fromCharCode(65 + i)}</span><RichText text={c} />
                </button>
              );
            })}
          </div>
        )}

        {p.kind === 'numeric' && (
          <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); submitCurrent(); }}>
            <label htmlFor={`fa-${p.id}`} className="sr-only">Tu respuesta</label>
            <input id={`fa-${p.id}`} value={text} onChange={(e) => setText(e.target.value)} disabled={finished} placeholder="Tu respuesta" autoComplete="off" inputMode="text"
              className="num h-11 w-44 rounded-lg border border-line bg-panel2 px-3 text-[16px] disabled:opacity-60" />
            {p.unit && <span className="num text-muted">{p.unit}</span>}
            <Button type="submit" variant="primary" disabled={finished || !text.trim()}>{exam ? 'Responder' : 'Comprobar'}</Button>
            {p.answerHint && <p className="w-full text-[12.5px] text-muted">{p.answerHint}</p>}
          </form>
        )}

        {p.kind === 'fields' && (
          <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); submitCurrent(); }}>
            {p.table ? (
              <div className="overflow-x-auto">
                <table className="num text-[14.5px]">
                  <thead><tr className="text-muted"><th className="px-3 py-1 text-left font-medium text-adj"><Tex>{p.table.xHead}</Tex></th><th className="px-3 py-1 text-left font-medium text-opp"><Tex>{p.table.yHead}</Tex></th></tr></thead>
                  <tbody>
                    {p.table.rows.map((r, i) => {
                      const fx = p.fields!.find((f) => f.key === r.field);
                      const xIsBlank = r.x === '?' && !!fx;
                      return (
                        <tr key={i} className="border-t border-line">
                          <td className="px-3 py-1">{xIsBlank ? fieldInput(fx!.key, `x de la fila ${i + 1}`, p.fields!.indexOf(fx!)) : <Tex>{r.x}</Tex>}</td>
                          <td className="px-3 py-1">{!xIsBlank && fx ? fieldInput(fx.key, `y para x = ${r.x}`, p.fields!.indexOf(fx)) : <Tex>{r.y ?? ''}</Tex>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {p.fields!.map((f, i) => (
                  <label key={f.key} className="flex items-center gap-2 text-[15px]"><Tex>{`${f.label} =`}</Tex>{fieldInput(f.key, f.label, i)}</label>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" variant="primary" disabled={finished}>{exam ? 'Responder' : 'Comprobar'}</Button>
              {p.unordered && <span className="text-[12.5px] text-muted">El orden no importa.</span>}
              <span className="text-[12.5px] text-muted">Acepta decimales con coma y fracciones (3/4).</span>
            </div>
          </form>
        )}

        {p.kind === 'point' && (
          <div className="space-y-2">
            <PointAnswer p={p} value={point} onChange={setPoint} disabled={finished} reveal={revealed} />
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" disabled={finished || !point} onClick={submitCurrent}>{exam ? 'Responder' : 'Comprobar'}</Button>
              {p.answerHint && <span className="text-[12.5px] text-muted">{p.answerHint}</span>}
            </div>
          </div>
        )}

        {res?.parseError && <p className="text-[13.5px] text-warn">{res.parseError}</p>}

        {!exam && solved && (
          <div className="fade-up rounded-lg border border-ok/40 bg-ok/10 px-3.5 py-2.5">
            <div className="font-semibold text-ok">{tries <= 1 ? '¡Correcto a la primera!' : '¡Correcto! Corregiste el error.'}</div>
            <div className="text-[14px]">Respuesta: <span className="num font-semibold"><RichText text={p.expected} /></span></div>
          </div>
        )}
        {!exam && !finished && res && !res.correct && !res.parseError && (
          <div className="fade-up space-y-1 rounded-lg border border-warn/40 bg-warn/10 px-3.5 py-2.5">
            <div className="font-semibold text-warn">{res.diagnosis ? 'Encontré dónde está el error' : 'Todavía no es correcto'}</div>
            {res.diagnosis ? (
              <div className="text-[14.5px]"><Badge tone="warn" className="mr-1.5">{res.diagnosis.label}</Badge><RichText text={res.diagnosis.explain} /></div>
            ) : (
              <div className="text-[14.5px]">No reconozco un error típico en tu respuesta. Lee la pista y vuelve a intentarlo: no hay apuro.</div>
            )}
            {res.fieldOk && <div className="text-[13px] text-muted">Las casillas en verde están bien; corrige las rojas.</div>}
          </div>
        )}

        {!exam && hints > 0 && (
          <div className="space-y-1.5">
            {p.hints.slice(0, hints).map((h, i) => <div key={i} className="fade-up flex gap-2 text-[14.5px]"><span className="eyebrow mt-0.5 shrink-0 text-ang">Pista {i + 1}</span><RichText text={h} /></div>)}
          </div>
        )}

        {!exam && finished && (
          <details open={revealed || tries > 1} className="rounded-lg border border-line bg-panel2/50 px-3.5 py-2.5">
            <summary className="cursor-pointer text-[14px] font-semibold">Procedimiento correcto, paso a paso</summary>
            <ol className="mt-2 space-y-1.5">
              {p.steps.map((s, i) => <li key={i} className="flex gap-2.5 text-[15px]"><span className="num mt-0.5 text-[12px] text-muted">{i + 1}.</span><div className="min-w-0 overflow-x-auto"><RichText text={s} /></div></li>)}
            </ol>
            {revealed && !solved && <p className="mt-2 text-[13.5px] text-muted">Respuesta: <span className="font-semibold text-ink"><RichText text={p.expected} /></span>. Lo importante ahora es practicar uno parecido.</p>}
          </details>
        )}

        {!exam && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {!finished && hints < p.hints.length && <Button size="sm" variant="soft" onClick={moreHint}>{hints === 0 ? 'Pedir una pista' : 'Otra pista'} ({hints}/{p.hints.length})</Button>}
            {canReveal && <Button size="sm" variant="ghost" onClick={reveal}>Ver el procedimiento</Button>}
            {!finished && tries === 1 && hints < p.hints.length && <span className="text-[12.5px] text-muted">El procedimiento se habilita después de otro intento o de leer todas las pistas.</span>}
            {finished && onSimilar && <Button size="sm" variant={revealed || tries > 1 ? 'primary' : 'outline'} onClick={onSimilar}>{revealed || tries > 1 ? 'Practicar uno similar →' : 'Uno similar'}</Button>}
            {onNext && <Button size="sm" variant={finished && !(revealed || tries > 1) ? 'primary' : 'ghost'} className="ml-auto" onClick={onNext}>{finished ? 'Siguiente ejercicio →' : 'Saltar'}</Button>}
          </div>
        )}
      </div>
    </article>
  );
}
