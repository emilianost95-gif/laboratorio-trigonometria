import { useMemo, useState } from 'react';
import { useStore } from '../../store/store';
import { Badge, Button, Callout, Panel, Slider } from '../../components/ui';
import { RichText, Tex } from '../../components/Tex';
import { CurvePoint, GraphCanvas, PlotFn, useViewport } from '../graph/Graph';
import { linTex } from '../math';
import { bestEval, evalPassed, evalUnlocked, finalUnlocked, FN_MODULES, FN_PASS, lessonDone, lessonUnlocked, moduleProgress, moduleUnlocked, nextStep, type FnModuleMeta } from '../data';

function HeroGraph() {
  const vp = useViewport({ x: [-5, 5], y: [-3.1, 3.1] });
  const [m, setM] = useState(2);
  const [b, setB] = useState(1);
  const [x, setX] = useState(0.5);
  const f = useMemo(() => (t: number) => m * t + b, [m, b]);
  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border border-line shadow-[0_18px_50px_-28px_rgb(0_0_0/0.5)]">
        <GraphCanvas vp={vp} ariaLabel={`Ejemplo: f(x) = ${linTex(m, b)}`} toolbar={false}>
          <PlotFn f={(t) => m * t} tone="muted" dash={6} width={1.4} />
          <PlotFn f={f} glow />
          <CurvePoint f={f} x={x} onX={setX} step={0.5} />
        </GraphCanvas>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Slider id="hero-m" label={<span>pendiente <Tex>m</Tex></span>} value={m} min={-4} max={4} step={0.5} onChange={setM} color="opp" />
        <Slider id="hero-b" label={<span>ordenada <Tex>b</Tex></span>} value={b} min={-3} max={3} step={0.5} onChange={setB} color="ang" />
      </div>
      <p className="text-center text-[15px]"><Tex>{`f(x) = ${linTex(m, b)}`}</Tex></p>
    </div>
  );
}

function ModuleCard({ m, go }: { m: FnModuleMeta; go: (r: string) => void }) {
  const { state } = useStore();
  const unlocked = moduleUnlocked(state, m.id);
  const prog = moduleProgress(state, m);
  const best = bestEval(state, m.id);
  const passed = evalPassed(state, m.id);
  return (
    <li className={`flex h-full flex-col rounded-xl border bg-panel p-4 ${unlocked ? 'border-line' : 'border-line opacity-60'}`}>
      <div className="flex items-start gap-3">
        <span className={`num flex h-11 w-14 shrink-0 items-center justify-center rounded-lg border text-[13px] font-semibold ${passed ? 'border-ok/50 text-ok' : 'border-line'}`}>{m.glyph}</span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5"><span className="num text-[12px] text-muted">Módulo {m.n}</span>{passed && <Badge tone="ok">✓ dominado</Badge>}{!unlocked && <Badge>🔒 bloqueado</Badge>}</div>
          <h3 className="text-[17px] font-semibold leading-tight">{m.title}</h3>
          <p className="mt-0.5 text-[13.5px] text-muted">{m.summary}</p>
        </div>
      </div>
      <ol className="mt-3 space-y-1">
        {m.lessons.map((l) => {
          const open = lessonUnlocked(state, l.id);
          const done = lessonDone(state, l.id);
          return (
            <li key={l.id}>
              <a href={`#funciones/${l.id}`} onClick={(e) => { e.preventDefault(); go(`funciones/${l.id}`); }}
                className={`flex items-center gap-2 rounded-md px-2 py-1 text-[14px] hover:bg-panel2 ${open ? '' : 'pointer-events-none text-muted'}`} aria-disabled={!open}>
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10.5px] ${done ? 'border-ok bg-ok text-white' : 'border-line text-muted'}`}>{done ? '✓' : l.n}</span>
                <span className="min-w-0 flex-1 truncate">{l.title}</span>
                {!open && <span aria-label="bloqueada" className="text-[11px]">🔒</span>}
              </a>
            </li>
          );
        })}
        <li>
          <a href={`#funciones/${m.id}/evaluacion`} onClick={(e) => { e.preventDefault(); go(`funciones/${m.id}/evaluacion`); }}
            className={`flex items-center gap-2 rounded-md px-2 py-1 text-[14px] hover:bg-panel2 ${evalUnlocked(state, m) ? '' : 'pointer-events-none text-muted'}`}>
            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10.5px] ${passed ? 'border-ok bg-ok text-white' : 'border-accent text-accent'}`}>{passed ? '✓' : '★'}</span>
            <span className="min-w-0 flex-1 truncate font-medium">Evaluación del módulo</span>
            {best !== null && <span className={`num text-[12px] ${passed ? 'text-ok' : 'text-warn'}`}>{Math.round(best * 100)} %</span>}
          </a>
        </li>
      </ol>
      <div className="mt-auto pt-3">
        <div className="h-1.5 overflow-hidden rounded-full bg-panel2"><div className={`bar h-full ${passed ? 'bg-ok' : 'bg-accent'}`} style={{ transform: `scaleX(${prog})` }} /></div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="num text-[12px] text-muted">{Math.round(prog * 100)} %</span>
          <Button size="sm" variant="ghost" disabled={!unlocked} onClick={() => go(`funciones/${m.id}`)}>Ver módulo →</Button>
        </div>
      </div>
    </li>
  );
}

export function FunctionsHub({ go }: { go: (r: string) => void }) {
  const { state, dispatch } = useStore();
  const next = nextStep(state);
  const last = state.functions.last;
  const started = Object.keys(state.functions.lessons).length > 0;
  return (
    <div className="space-y-6">
      <section className="relative grid gap-6 overflow-hidden rounded-2xl border border-line bg-panel p-5 sm:p-7 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="aurora" aria-hidden />
        <div className="relative flex min-w-0 flex-col justify-center">
          <div className="eyebrow">Unidad · 5 módulos · {FN_MODULES.reduce((s, m) => s + m.lessons.length, 0)} lecciones</div>
          <h1 className="mt-2 text-[32px] font-semibold leading-[1.08] sm:text-[44px]">Laboratorio de funciones</h1>
          <p className="mt-3 max-w-[56ch] text-[16px] text-muted">
            <RichText text="Del plano cartesiano a la parábola. Cada lección tiene **teoría**, un **ejemplo resuelto**, un **laboratorio** para experimentar y **práctica** con pistas y corrección explicada. Mueve los deslizadores de la derecha: así se aprende aquí." />
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => go(next.route)}>{started ? 'Siguiente paso' : 'Empezar'}: {next.label} →</Button>
            {last && last.route !== next.route && <Button variant="outline" onClick={() => go(last.route)}>Volver a: {last.title}</Button>}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="ghost" onClick={() => go('funciones/graficador')}>Graficador libre</Button>
            <Button size="sm" variant="ghost" onClick={() => go('funciones/progreso')}>Mi progreso</Button>
          </div>
        </div>
        <div className="relative"><HeroGraph /></div>
      </section>

      {!state.settings.freeMode && (
        <Callout tone="muted" title="Cómo se avanza">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[14px]">Cada lección se completa con {''}<strong>4 ejercicios correctos</strong>. Al terminar las lecciones de un módulo se habilita su evaluación; con <strong>{Math.round(FN_PASS * 100)} %</strong> o más se abre el módulo siguiente. Así no avanzas a temas más difíciles sin dominar los anteriores.</span>
            <Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'settings', patch: { freeMode: true } })}>Prefiero el modo libre</Button>
          </div>
        </Callout>
      )}

      <ol className="stagger grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {FN_MODULES.map((m) => <ModuleCard key={m.id} m={m} go={go} />)}
        <li className="flex h-full flex-col justify-between rounded-xl border border-dashed border-line bg-panel p-4">
          <div>
            <div className="eyebrow">Cierre de la unidad</div>
            <h3 className="text-[17px] font-semibold">Evaluación final</h3>
            <p className="mt-1 text-[13.5px] text-muted">15 preguntas de los cinco módulos, sin pistas. Muestra qué temas dominas y cuáles reforzar.</p>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            {bestEval(state, 'final') !== null ? <span className="num text-[13px]">Mejor: {Math.round(bestEval(state, 'final')! * 100)} %</span> : <span className="text-[12.5px] text-muted">{finalUnlocked(state) ? 'Disponible' : 'Se abre al aprobar los 5 módulos'}</span>}
            <Button size="sm" variant={finalUnlocked(state) ? 'primary' : 'ghost'} disabled={!finalUnlocked(state)} onClick={() => go('funciones/final')}>Ir →</Button>
          </div>
        </li>
      </ol>

      <Panel title="Herramientas" eyebrow="Para estudiar a tu ritmo">
        <div className="grid gap-3 md:grid-cols-2">
          <a href="#funciones/graficador" onClick={(e) => { e.preventDefault(); go('funciones/graficador'); }} className="lift rounded-xl border border-line p-4 hover:border-accent">
            <div className="font-semibold">Graficador libre →</div>
            <p className="mt-1 text-[13.5px] text-muted">Escribe hasta cinco funciones, compáralas, acércate con zoom y lee su tabla de valores.</p>
          </a>
          <a href="#funciones/progreso" onClick={(e) => { e.preventDefault(); go('funciones/progreso'); }} className="lift rounded-xl border border-line p-4 hover:border-accent">
            <div className="font-semibold">Mi progreso en funciones →</div>
            <p className="mt-1 text-[13.5px] text-muted">Lecciones completadas, resultados de evaluaciones, temas dominados, dificultades frecuentes e historial.</p>
          </a>
        </div>
      </Panel>
    </div>
  );
}

export function ModuleOverview({ id, go }: { id: string; go: (r: string) => void }) {
  const { state } = useStore();
  const m = FN_MODULES.find((x) => x.id === id)!;
  const unlocked = moduleUnlocked(state, id);
  const evals = state.functions.evals.filter((e) => e.scope === id).slice().reverse();
  const idx = FN_MODULES.indexOf(m);
  return (
    <div className="space-y-5">
      <header>
        <a href="#funciones" onClick={(e) => { e.preventDefault(); go('funciones'); }} className="eyebrow hover:text-ink">← Unidad de funciones</a>
        <h1 className="mt-1 text-[28px] font-semibold leading-tight sm:text-[34px]">Módulo {m.n}: {m.title}</h1>
        <p className="mt-1 max-w-[65ch] text-[15px] text-muted">{m.question} {m.summary}</p>
      </header>
      {!unlocked && <Callout tone="warn" title="Módulo bloqueado">Primero aprueba la evaluación del módulo {FN_MODULES[idx - 1].n} («{FN_MODULES[idx - 1].title}») con {Math.round(FN_PASS * 100)} % o más. <Button size="sm" variant="ghost" onClick={() => go(`funciones/${FN_MODULES[idx - 1].id}`)}>Ir al módulo {FN_MODULES[idx - 1].n}</Button></Callout>}
      <ol className="grid gap-3 md:grid-cols-2">
        {m.lessons.map((l) => {
          const lp = state.functions.lessons[l.id];
          const open = lessonUnlocked(state, l.id);
          const stages = ['teoria', 'ejemplo', 'interaccion', 'practica'] as const;
          return (
            <li key={l.id}>
              <button type="button" disabled={!open} onClick={() => go(`funciones/${l.id}`)} className={`lift flex h-full w-full flex-col gap-2 rounded-xl border bg-panel p-4 text-left hover:border-accent disabled:cursor-not-allowed disabled:opacity-55 ${lp?.completed ? 'border-ok/50' : 'border-line'}`}>
                <div className="flex flex-wrap items-center gap-2"><span className="num text-[12px] text-muted">Lección {l.n}</span>{lp?.completed && <Badge tone="ok">✓ completada</Badge>}{!open && <Badge>🔒</Badge>}</div>
                <div className="text-[16px] font-semibold">{l.title}</div>
                <p className="text-[13.5px] text-muted">{l.summary}</p>
                <div className="flex flex-wrap gap-1.5">
                  {stages.map((s) => <span key={s} className={`rounded-full border px-2 py-0.5 text-[11.5px] ${lp?.stages[s] ? 'border-ok/50 text-ok' : 'border-line text-muted'}`}>{lp?.stages[s] ? '✓ ' : ''}{{ teoria: 'Teoría', ejemplo: 'Ejemplo', interaccion: 'Laboratorio', practica: 'Práctica' }[s]}</span>)}
                </div>
              </button>
            </li>
          );
        })}
      </ol>
      <Panel title="Evaluación del módulo" eyebrow={`${8} preguntas · aprobación ${Math.round(FN_PASS * 100)} %`} actions={<Button variant={evalUnlocked(state, m) ? 'primary' : 'ghost'} disabled={!evalUnlocked(state, m)} onClick={() => go(`funciones/${m.id}/evaluacion`)}>{evals.length ? 'Volver a rendir' : 'Rendir evaluación'}</Button>}>
        {!evalUnlocked(state, m) && <p className="mb-2 text-[14px] text-muted">Se habilita al completar todas las lecciones del módulo.</p>}
        {evals.length ? (
          <ul className="space-y-1 text-[14px]">
            {evals.slice(0, 6).map((e) => <li key={e.id} className="flex items-center gap-3 border-b border-line py-1 last:border-0"><span className={`num w-14 font-semibold ${e.correct / e.total >= FN_PASS ? 'text-ok' : 'text-warn'}`}>{Math.round((e.correct / e.total) * 100)} %</span><span className="num text-muted">{e.correct}/{e.total} correctas</span><span className="ml-auto text-[12.5px] text-muted">{new Date(e.date).toLocaleDateString('es')}</span></li>)}
          </ul>
        ) : <p className="text-[14px] text-muted">Todavía no la has rendido.</p>}
      </Panel>
    </div>
  );
}
