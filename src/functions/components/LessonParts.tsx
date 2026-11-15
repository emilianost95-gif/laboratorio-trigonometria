import { useEffect, useRef, useState, type ComponentType } from 'react';
import { RichText, Tex } from '../../components/Tex';
import { Button, Callout } from '../../components/ui';
import { useStore } from '../../store/store';
import { GraphFigure } from './GraphFigure';
import type { GraphFig } from '../exercises/types';

export type Block =
  | { t: 'p'; text: string }
  | { t: 'key'; title: string; text: string }
  | { t: 'formula'; tex: string; note?: string }
  | { t: 'list'; items: string[] }
  | { t: 'graph'; fig: GraphFig; caption: string }
  | { t: 'table'; head: [string, string]; rows: [string, string][]; caption?: string }
  | { t: 'check'; q: string; options: string[]; answer: number; explain: string; wrong?: Record<number, string> };

export interface LabProps { lesson: string }

export interface LessonContent {
  /** Pregunta que guía la lección. */
  goal: string;
  theory: { title: string; blocks: Block[] }[];
  example: { problem: string; steps: string[]; graph?: GraphFig; takeaway?: string };
  labIntro: string;
  Lab: ComponentType<LabProps>;
}

/** "Comprueba que entendiste": no suma ni resta en el progreso; explica la respuesta al instante. */
function QuickCheck({ b }: { b: Extract<Block, { t: 'check' }> }) {
  const [sel, setSel] = useState<number | null>(null);
  const ok = sel === b.answer;
  return (
    <div className="rounded-lg border border-accent/40 bg-accent/5 p-3.5">
      <div className="eyebrow mb-1 text-accent">Comprueba que entendiste</div>
      <p className="mb-2 font-medium"><RichText text={b.q} /></p>
      <div className="grid gap-2 sm:grid-cols-2">
        {b.options.map((o, i) => (
          <button key={i} type="button" onClick={() => setSel(i)} aria-pressed={sel === i}
            className={`press min-h-[42px] rounded-lg border px-3 py-1.5 text-left text-[14.5px] ${sel === i ? (ok ? 'border-ok bg-ok/10' : 'border-warn bg-warn/10') : 'border-line bg-panel hover:border-accent'}`}>
            <RichText text={o} />
          </button>
        ))}
      </div>
      {sel !== null && (
        <p className={`fade-up mt-2 text-[14.5px] ${ok ? 'text-ok' : 'text-ink'}`}>
          {ok ? <><strong>¡Exacto!</strong> <RichText text={b.explain} /></> : <><strong className="text-warn">No del todo.</strong> <RichText text={b.wrong?.[sel] ?? 'Vuelve a leer la idea clave de arriba y prueba otra opción.'} /></>}
        </p>
      )}
    </div>
  );
}

export function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case 'p': return <p className="text-[16px] leading-relaxed"><RichText text={b.text} /></p>;
    case 'key': return <Callout tone="accent" title={b.title}><span className="text-[15.5px]"><RichText text={b.text} /></span></Callout>;
    case 'formula': return (
      <div className="rounded-lg bg-panel2/60 px-3 py-2">
        <div className="overflow-x-auto"><Tex display>{b.tex}</Tex></div>
        {b.note && <p className="text-[14px] text-muted"><RichText text={b.note} /></p>}
      </div>
    );
    case 'list': return <ul className="list-disc space-y-1 pl-5 text-[15.5px] marker:text-accent">{b.items.map((it, i) => <li key={i}><RichText text={it} /></li>)}</ul>;
    case 'graph': return <figure className="space-y-1.5"><GraphFigure fig={b.fig} label={b.caption} /><figcaption className="text-[13.5px] text-muted"><RichText text={b.caption} /></figcaption></figure>;
    case 'table': return (
      <figure>
        <div className="overflow-x-auto"><table className="num rounded-lg border border-line text-[14px]"><thead className="bg-panel2/70"><tr>{b.head.map((h, i) => <th key={i} className={`px-3 py-1.5 text-left font-medium ${i === 0 ? 'text-adj' : 'text-opp'}`}><Tex>{h}</Tex></th>)}</tr></thead>
          <tbody>{b.rows.map((r, i) => <tr key={i} className="border-t border-line">{r.map((c, j) => <td key={j} className="px-3 py-1"><RichText text={c} /></td>)}</tr>)}</tbody></table></div>
        {b.caption && <figcaption className="mt-1 text-[13.5px] text-muted"><RichText text={b.caption} /></figcaption>}
      </figure>
    );
    case 'check': return <QuickCheck b={b} />;
  }
}

/** Teoría en secciones cortas que se van abriendo de a una (para no abrumar). */
export function TheoryView({ content, onDone }: { content: LessonContent; onDone: () => void }) {
  const [open, setOpen] = useState(1);
  const total = content.theory.length;
  return (
    <div className="space-y-4">
      {content.theory.slice(0, open).map((sec, i) => (
        <section key={i} className="fade-up space-y-3 rounded-xl border border-line bg-panel p-4 sm:p-5">
          <h3 className="flex items-center gap-2.5 text-[18px] font-semibold"><span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10 text-[12px] text-accent">{i + 1}</span>{sec.title}</h3>
          <div className="max-w-[74ch] space-y-3">{sec.blocks.map((b, j) => <BlockView key={j} b={b} />)}</div>
        </section>
      ))}
      <div className="flex flex-wrap items-center gap-2">
        {open < total ? (
          <>
            <Button variant="primary" onClick={() => setOpen(open + 1)}>Seguir: {content.theory[open].title} →</Button>
            <Button variant="ghost" onClick={() => setOpen(total)}>Mostrar todo</Button>
            <span className="num text-[12.5px] text-muted">{open}/{total}</span>
          </>
        ) : <Button variant="primary" onClick={onDone}>Entendido: ver un ejemplo resuelto →</Button>}
      </div>
    </div>
  );
}

/** Ejemplo resuelto paso a paso: el estudiante decide cuándo ver el siguiente paso. */
export function ExampleView({ content, onDone }: { content: LessonContent; onDone: () => void }) {
  const ex = content.example;
  const [n, setN] = useState(1);
  const all = n >= ex.steps.length;
  return (
    <div className={`grid gap-4 ${ex.graph ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]' : ''}`}>
      <section className="space-y-3 rounded-xl border border-line bg-panel p-4 sm:p-5">
        <div className="eyebrow">Ejemplo resuelto</div>
        <p className="text-[16.5px] font-medium leading-relaxed"><RichText text={ex.problem} /></p>
        <ol className="space-y-2.5">
          {ex.steps.slice(0, n).map((s, i) => (
            <li key={i} className="fade-up flex gap-2.5">
              <span className="num mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-panel2 text-[12px] text-muted">{i + 1}</span>
              <div className="min-w-0 flex-1 overflow-x-auto text-[15.5px]"><RichText text={s} /></div>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2">
          {!all && <Button variant="soft" onClick={() => setN(n + 1)}>Siguiente paso →</Button>}
          {!all && <Button variant="ghost" onClick={() => setN(ex.steps.length)}>Ver todos los pasos</Button>}
        </div>
        {all && ex.takeaway && <Callout tone="ok" title="Para recordar"><RichText text={ex.takeaway} /></Callout>}
        {all && <Button variant="primary" onClick={onDone}>Ahora experimenta tú →</Button>}
      </section>
      {ex.graph && <div><GraphFigure fig={ex.graph} label="Gráfico del ejemplo" /></div>}
    </div>
  );
}

export interface Mission { text: string; ok: boolean }

/**
 * Misiones del laboratorio: retos que se comprueban en vivo con lo que el estudiante hace.
 * Una vez cumplida, una misión queda marcada aunque luego se mueva el gráfico.
 */
export function MissionList({ lesson, items }: { lesson: string; items: Mission[] }) {
  const { dispatch } = useStore();
  const [done, setDone] = useState<boolean[]>(() => items.map(() => false));
  const reported = useRef(0);
  useEffect(() => {
    setDone((d) => {
      const nd = items.map((it, i) => d[i] || it.ok);
      return nd.some((v, i) => v !== d[i]) ? nd : d;
    });
  }, [items]);
  const count = done.filter(Boolean).length;
  useEffect(() => {
    if (count > reported.current) {
      reported.current = count;
      dispatch({ type: 'fnMission', lesson, done: count });
      if (count === items.length) dispatch({ type: 'fnStage', lesson, stage: 'interaccion' });
    }
  }, [count, items.length, lesson, dispatch]);
  return (
    <div className="rounded-xl border border-line bg-panel p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="eyebrow">Misiones</span>
        <span className={`num text-[12px] ${count === items.length ? 'text-ok' : 'text-muted'}`}>{count}/{items.length}</span>
      </div>
      <ul className="space-y-1.5">
        {items.map((m, i) => (
          <li key={i} className="flex gap-2 text-[14px]">
            <span aria-hidden className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border text-[11px] ${done[i] ? 'border-ok bg-ok text-white' : 'border-line'}`}>{done[i] ? '✓' : ''}</span>
            <span className={done[i] ? 'text-muted' : ''}><span className="sr-only">{done[i] ? 'Cumplida: ' : 'Pendiente: '}</span><RichText text={m.text} /></span>
          </li>
        ))}
      </ul>
      {count === items.length && <p className="fade-up mt-2 text-[13.5px] text-ok">¡Todas cumplidas! Ya puedes pasar a la práctica.</p>}
    </div>
  );
}
