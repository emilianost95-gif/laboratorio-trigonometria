import { useMemo, useState } from 'react';
import { Badge, Button, Callout, Panel, Readout, Segmented, Slider, Toggle } from '../../components/ui';
import { RichText, Tex } from '../../components/Tex';
import { DraggablePoint, Dot, Label, Poly } from '../../visualizations/Plane';
import { fmt } from '../../math/core';
import { compile } from '../../math/calculator';
import { AxisBand, CurvePoint, GraphCanvas, PlotFn, Points, Projections, VLine, useViewport, type Fn } from '../graph/Graph';
import { ValueTable, xsFrom } from '../graph/ValueTable';
import { MissionList, type LabProps } from '../components/LessonParts';
import { generateFn } from '../exercises';
import { checkFn } from '../exercises/check';
import type { FnCheck, FnProblem } from '../exercises/types';
import { intervalTex, n, polyRangeOn, polyTex, rangeOn, substSteps } from '../math';
import { quadOf, tripFn } from '../exercises/genBasics';

const QN = ['I', 'II', 'III', 'IV'];
const QS = ['(+, +)', '(−, +)', '(−, −)', '(+, −)'];

// ======================= Módulo 1 · Lección 1: ejes y cuadrantes =======================

export function PlaneLab({ lesson }: LabProps) {
  const vp = useViewport({ x: [-8, 8], y: [-5, 5] });
  const [P, setP] = useState({ x: 3, y: 2 });
  const [snap, setSnap] = useState(true);
  const q = quadOf(P.x, P.y);
  const where = P.x === 0 && P.y === 0 ? 'En el origen' : q >= 0 ? `Cuadrante ${QN[q]}` : P.y === 0 ? 'Sobre el eje X' : 'Sobre el eje Y';
  const big = 50;
  const rect = [
    [{ x: 0, y: 0 }, { x: big, y: 0 }, { x: big, y: big }, { x: 0, y: big }],
    [{ x: 0, y: 0 }, { x: -big, y: 0 }, { x: -big, y: big }, { x: 0, y: big }],
    [{ x: 0, y: 0 }, { x: -big, y: 0 }, { x: -big, y: -big }, { x: 0, y: -big }],
    [{ x: 0, y: 0 }, { x: big, y: 0 }, { x: big, y: -big }, { x: 0, y: -big }],
  ];
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
      <Panel pad={false} eyebrow="Laboratorio" title="Arrastra el punto P por el plano">
        <GraphCanvas vp={vp} ariaLabel="Plano cartesiano con un punto arrastrable">
          {q >= 0 && <Poly pts={rect[q]} tone="accent" fillOpacity={0.07} stroke={false} />}
          {[[4, 3.5], [-4, 3.5], [-4, -3.5], [4, -3.5]].map(([x, y], i) => <Label key={i} at={{ x, y }} tone="muted" size={20} weight={700}>{QN[i]}</Label>)}
          <Dot at={{ x: 0, y: 0 }} tone="ink" r={4} />
          <Label at={{ x: 0, y: 0 }} dx={-8} dy={14} anchor="end" tone="muted" size={11}>origen</Label>
          <Projections at={P} />
          <DraggablePoint at={P} onChange={setP} label="P" showCoords snap={snap ? 1 : 0.5} name="Punto P" />
        </GraphCanvas>
      </Panel>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Readout label="x (horizontal)" value={fmt(P.x)} tone="adj" sub={P.x > 0 ? 'a la derecha' : P.x < 0 ? 'a la izquierda' : 'sobre el eje Y'} />
          <Readout label="y (vertical)" value={fmt(P.y)} tone="opp" sub={P.y > 0 ? 'arriba' : P.y < 0 ? 'abajo' : 'sobre el eje X'} />
          <Readout label="Ubicación" value={where} tone="accent" sub={q >= 0 ? `signos ${QS[q]}` : 'no pertenece a ningún cuadrante'} />
          <Readout label="Par ordenado" value={`(${fmt(P.x)}; ${fmt(P.y)})`} />
        </div>
        <Toggle id={`${lesson}-snap`} checked={snap} onChange={setSnap} label="Ajustar a números enteros" />
        <MissionList lesson={lesson} items={[
          { text: 'Lleva P al **cuadrante III**.', ok: q === 2 },
          { text: 'Ubica P **sobre el eje X**, a la izquierda del origen.', ok: P.y === 0 && P.x < 0 },
          { text: 'Ubica P **sobre el eje Y**, debajo del origen.', ok: P.x === 0 && P.y < 0 },
          { text: 'Lleva P exactamente al **origen**.', ok: P.x === 0 && P.y === 0 },
          { text: 'Encuentra un punto del **cuadrante IV** con $x = 5$.', ok: P.x === 5 && P.y < 0 },
        ]} />
      </div>
    </div>
  );
}

// ======================= Módulo 1 · Lección 2: pares ordenados =======================

export function PairsLab({ lesson }: LabProps) {
  const vp = useViewport({ x: [-7, 7], y: [-6, 6] });
  const [p, setP] = useState<FnProblem>(() => generateFn('ubicar', 2));
  const [pt, setPt] = useState<{ x: number; y: number } | null>(null);
  const [res, setRes] = useState<FnCheck | null>(null);
  const [hits, setHits] = useState(0);
  const [hitZero, setHitZero] = useState(false);
  const [sawSwap, setSawSwap] = useState(false);
  const [showSwap, setShowSwap] = useState(false);
  const t = p.target!;
  const check = () => {
    if (!pt) return;
    const r = checkFn(p, { point: pt });
    setRes(r);
    if (r.correct) { setHits((h) => h + 1); if (t.x === 0 || t.y === 0) setHitZero(true); }
  };
  const next = () => { const lv = hits >= 2 ? 3 : 2; setP(generateFn('ubicar', lv)); setPt(null); setRes(null); setShowSwap(false); };
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
      <Panel pad={false} eyebrow="Juego de ubicación" title={<span>Toca el plano donde está <Tex>{`P = (${n(t.x)};\\ ${n(t.y)})`}</Tex></span>}>
        <GraphCanvas vp={vp} ariaLabel="Plano para ubicar puntos" onPlaneClick={res?.correct ? undefined : (q) => { const s = p.level === 3 ? 0.5 : 1; setPt({ x: Math.round(q.x / s) * s + 0, y: Math.round(q.y / s) * s + 0 }); setRes(null); }}>
          {showSwap && t.x !== t.y && <><Dot at={{ x: t.y, y: t.x }} tone="hyp" r={6} /><Label at={{ x: t.y, y: t.x }} dx={10} dy={-14} anchor="start" tone="hyp" bg>({fmt(t.y)}; {fmt(t.x)})</Label><Dot at={t} tone="ok" r={6} /><Label at={t} dx={10} dy={-14} anchor="start" tone="ok" bg>({fmt(t.x)}; {fmt(t.y)})</Label></>}
          {pt && <><Projections at={pt} /><Dot at={pt} tone={res?.correct ? 'ok' : 'accent'} r={6.5} /></>}
        </GraphCanvas>
      </Panel>
      <div className="space-y-3">
        <div className="rounded-xl border border-line bg-panel p-3.5 text-[14.5px]">
          {!pt && <p className="text-muted">Primero x (horizontal), después y (vertical). Toca el plano para dejar el punto.</p>}
          {pt && !res && <div className="flex flex-wrap items-center gap-2"><span>Elegiste <span className="num font-semibold">({fmt(pt.x)}; {fmt(pt.y)})</span></span><Button size="sm" variant="primary" onClick={check}>Comprobar</Button></div>}
          {res?.correct && <div className="space-y-2"><p className="font-semibold text-ok">¡Correcto!</p><Button size="sm" variant="primary" onClick={next}>Otro punto →</Button></div>}
          {res && !res.correct && (
            <div className="space-y-2">
              <p className="font-semibold text-warn">Todavía no.</p>
              {res.diagnosis ? <p><Badge tone="warn" className="mr-1">{res.diagnosis.label}</Badge><RichText text={res.diagnosis.explain} /></p> : <p>Cuenta desde el origen: primero {fmt(Math.abs(t.x))} en horizontal, luego {fmt(Math.abs(t.y))} en vertical.</p>}
              <p className="text-muted">Toca otra vez el plano para corregir.</p>
            </div>
          )}
        </div>
        <div className="rounded-xl border border-line bg-panel p-3.5 text-[14.5px]">
          <div className="eyebrow mb-1">¿Importa el orden?</div>
          <p className="mb-2"><RichText text="Compara el punto pedido con el que se obtiene al **invertir** las coordenadas." /></p>
          <Button size="sm" variant={showSwap ? 'outline' : 'soft'} onClick={() => { setShowSwap(!showSwap); setSawSwap(true); }}>{showSwap ? 'Ocultar comparación' : 'Mostrar (x; y) y (y; x)'}</Button>
        </div>
        <div className="num text-[13px] text-muted">Aciertos: {hits}</div>
        <MissionList lesson={lesson} items={[
          { text: 'Ubica correctamente **3 puntos**.', ok: hits >= 3 },
          { text: 'Compara un punto con su versión invertida (y; x).', ok: sawSwap },
          { text: 'Ubica bien un punto que tenga una coordenada **igual a 0** (aparecen a partir del tercer acierto).', ok: hitZero },
        ]} />
      </div>
    </div>
  );
}

// ======================= Módulo 2 · Lección 1: ¿qué es una función? =======================

const RULES: { label: string; tex: string; f: Fn }[] = [
  { label: 'El doble más uno', tex: '2x + 1', f: (x) => 2 * x + 1 },
  { label: 'El cuadrado', tex: 'x^2', f: (x) => x * x },
  { label: 'La mitad menos dos', tex: '\\tfrac{x}{2} - 2', f: (x) => x / 2 - 2 },
];
const RELATIONS: { id: string; name: string; fns: { f: Fn; domain?: [number, number] }[]; isFn: boolean; inter: (k: number) => number }[] = [
  { id: 'par', name: 'Parábola', fns: [{ f: (x) => 0.5 * x * x - 2 }], isFn: true, inter: () => 1 },
  { id: 'cir', name: 'Circunferencia', fns: [{ f: (x) => Math.sqrt(9 - x * x), domain: [-3, 3] }, { f: (x) => -Math.sqrt(9 - x * x), domain: [-3, 3] }], isFn: false, inter: (k) => (Math.abs(k) < 3 ? 2 : Math.abs(k) === 3 ? 1 : 0) },
  { id: 'rec', name: 'Recta', fns: [{ f: (x) => -0.75 * x + 1 }], isFn: true, inter: () => 1 },
  { id: 'aco', name: 'Parábola acostada', fns: [{ f: (x) => Math.sqrt(x + 2), domain: [-2, 8] }, { f: (x) => -Math.sqrt(x + 2), domain: [-2, 8] }], isFn: false, inter: (k) => (k > -2 ? 2 : k === -2 ? 1 : 0) },
];

export function MachineLab({ lesson }: LabProps) {
  const vp = useViewport({ x: [-6, 6], y: [-4, 8] });
  const vp2 = useViewport({ x: [-6, 6], y: [-4, 4] });
  const [rule, setRule] = useState(0);
  const [x, setX] = useState(2);
  const [pairs, setPairs] = useState<{ x: number; y: number }[]>([]);
  const [rel, setRel] = useState(1);
  const [k, setK] = useState(0);
  const [verdict, setVerdict] = useState<Record<string, boolean>>({});
  const [sawDouble, setSawDouble] = useState(false);
  const R = RULES[rule];
  const y = R.f(x);
  const Rel = RELATIONS[rel];
  const cuts = Rel.inter(k);
  if (cuts >= 2 && !sawDouble && !Rel.isFn) setSawDouble(true);
  const classified = RELATIONS.filter((r) => verdict[r.id] === r.isFn).length;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel pad={false} eyebrow="Máquina de funciones" title={<span>Regla: <Tex>{`f(x) = ${R.tex}`}</Tex></span>}>
          <GraphCanvas vp={vp} ariaLabel="Pares generados por la máquina">
            <PlotFn f={R.f} tone="accent" opacity={0.25} dash={5} width={2} />
            <Points pts={pairs} tone="hyp" r={5} />
            <Dot at={{ x, y }} tone="accent" r={6} />
            <Projections at={{ x, y }} />
          </GraphCanvas>
        </Panel>
        <div className="space-y-3">
          <Panel eyebrow="Entrada → salida">
            <div className="space-y-3">
              <Segmented size="sm" value={String(rule)} onChange={(v) => { setRule(Number(v)); setPairs([]); }} options={RULES.map((r, i) => ({ value: String(i), label: r.label }))} />
              <Slider id={`${lesson}-x`} label={<span>entrada <Tex>x</Tex></span>} value={x} min={-5} max={5} step={0.5} onChange={setX} color="adj" />
              <div className="flex items-center justify-center gap-2 rounded-lg bg-panel2/70 py-3 text-[17px]">
                <span className="num rounded-md border border-adj/50 px-2 py-0.5 text-adj">{fmt(x)}</span>
                <span className="text-muted">→</span>
                <span className="rounded-md border border-line bg-panel px-2 py-0.5 text-[13px]"><Tex>{`f(x) = ${R.tex}`}</Tex></span>
                <span className="text-muted">→</span>
                <span className="num rounded-md border border-opp/50 px-2 py-0.5 text-opp">{fmt(y)}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="primary" onClick={() => setPairs((ps) => (ps.some((p) => p.x === x) ? ps : [...ps, { x, y }]))}>Anotar el par ({fmt(x)}; {fmt(y)})</Button>
                {pairs.length > 0 && <Button size="sm" variant="ghost" onClick={() => setPairs([])}>Borrar</Button>}
              </div>
              <p className="text-[13px] text-muted"><RichText text="La misma entrada **siempre** da la misma salida: por eso es una función. Los pares anotados son puntos del gráfico." /></p>
            </div>
          </Panel>
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel pad={false} eyebrow="Prueba de la recta vertical" title={`${Rel.name}: la recta x = ${fmt(k)} la corta ${cuts} ${cuts === 1 ? 'vez' : 'veces'}`}>
          <GraphCanvas vp={vp2} ariaLabel={`Prueba de la recta vertical sobre ${Rel.name}`}>
            {Rel.fns.map((fn, i) => <PlotFn key={i} f={fn.f} domain={fn.domain} tone="accent" />)}
            <VLine x={k} tone={cuts >= 2 ? 'bad' : 'ang'} dash={0} width={2} />
            {Rel.fns.map((fn, i) => (fn.domain && (k < fn.domain[0] || k > fn.domain[1]) ? null : <Dot key={i} at={{ x: k, y: fn.f(k) }} tone={cuts >= 2 ? 'bad' : 'ang'} r={5.5} />))}
          </GraphCanvas>
        </Panel>
        <div className="space-y-3">
          <Panel eyebrow="Relación">
            <div className="space-y-3">
              <Segmented size="sm" value={String(rel)} onChange={(v) => setRel(Number(v))} options={RELATIONS.map((r, i) => ({ value: String(i), label: r.name }))} />
              <Slider id={`${lesson}-k`} label="Mueve la recta vertical" value={k} min={-5} max={5} step={0.25} decimals={2} onChange={setK} color="ang" />
              <div className="text-[14px]">¿Es función?{' '}
                <span className="ml-1 inline-flex gap-1.5">
                  <Button size="sm" variant={verdict[Rel.id] === true ? 'primary' : 'outline'} onClick={() => setVerdict((v) => ({ ...v, [Rel.id]: true }))}>Sí</Button>
                  <Button size="sm" variant={verdict[Rel.id] === false ? 'primary' : 'outline'} onClick={() => setVerdict((v) => ({ ...v, [Rel.id]: false }))}>No</Button>
                </span>
              </div>
              {verdict[Rel.id] !== undefined && (verdict[Rel.id] === Rel.isFn
                ? <Callout tone="ok">Correcto. {Rel.isFn ? 'Ninguna recta vertical la corta más de una vez.' : 'Hay rectas verticales que la cortan dos veces: un mismo x tendría dos y.'}</Callout>
                : <Callout tone="warn">Revisa: mueve la recta por todo el gráfico. {Rel.isFn ? '¿Encuentras alguna posición con 2 cortes?' : 'Busca una posición donde haya 2 cortes.'}</Callout>)}
            </div>
          </Panel>
          <MissionList lesson={lesson} items={[
            { text: 'Anota **4 pares** con la máquina.', ok: pairs.length >= 4 },
            { text: 'Encuentra una recta vertical que corte una relación **dos veces**.', ok: sawDouble },
            { text: 'Clasifica bien las **4 relaciones** (función o no).', ok: classified === RELATIONS.length },
          ]} />
        </div>
      </div>
    </div>
  );
}

// ======================= Módulo 2 · Lección 2: notación y tablas =======================

const PRESETS: { tex: string; abc: [number, number, number] }[] = [
  { tex: '2x + 1', abc: [0, 2, 1] }, { tex: 'x^2 - 3', abc: [1, 0, -3] }, { tex: '-x + 4', abc: [0, -1, 4] }, { tex: '0{,}5x^2 - x', abc: [0.5, -1, 0] },
];

export function NotationLab({ lesson }: LabProps) {
  const vp = useViewport({ x: [-6, 6], y: [-5, 9] });
  const [sel, setSel] = useState<number | 'custom'>(0);
  const [expr, setExpr] = useState('x^2 - 2x');
  const [x, setX] = useState(1);
  const [start, setStart] = useState(-2);
  const [step, setStep] = useState(1);
  const [usedCustom, setUsedCustom] = useState(false);
  const custom = useMemo(() => { try { return { f: compile(expr), err: '' }; } catch (e) { return { f: null, err: (e as Error).message }; } }, [expr]);
  const abc = sel === 'custom' ? null : PRESETS[sel].abc;
  const f: Fn = abc ? (t) => abc[0] * t * t + abc[1] * t + abc[2] : custom.f ?? (() => NaN);
  const texF = abc ? polyTex(...abc) : expr;
  const y = f(x);
  const steps = abc ? substSteps(abc[0], abc[1], abc[2], x) : null;
  const xs = xsFrom(start, step, 7);
  if (sel === 'custom' && custom.f && !usedCustom && expr.trim() !== 'x^2 - 2x') setUsedCustom(true);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel pad={false} eyebrow="Laboratorio" title={<span>{abc ? <Tex>{`f(x) = ${texF}`}</Tex> : <span className="num">f(x) = {expr}</span>}</span>}>
          <GraphCanvas vp={vp} ariaLabel="Gráfico de la función con tabla sincronizada">
            <PlotFn f={f} glow />
            <Points pts={xs.map((t) => ({ x: t, y: f(t) }))} tone="hyp" r={3.5} />
            <CurvePoint f={f} x={x} onX={setX} step={0.5} />
          </GraphCanvas>
        </Panel>
        <div className="space-y-3">
          <Panel eyebrow="Elige una función">
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p, i) => <button key={i} type="button" onClick={() => setSel(i)} aria-pressed={sel === i} className={`press rounded-lg border px-2.5 py-1 text-[13px] ${sel === i ? 'border-accent bg-accent/10' : 'border-line hover:border-accent'}`}><Tex>{p.tex}</Tex></button>)}
                <button type="button" onClick={() => setSel('custom')} aria-pressed={sel === 'custom'} className={`press rounded-lg border px-2.5 py-1 text-[13px] ${sel === 'custom' ? 'border-accent bg-accent/10' : 'border-line hover:border-accent'}`}>Escribir la mía</button>
              </div>
              {sel === 'custom' && (
                <div>
                  <label htmlFor={`${lesson}-expr`} className="text-[12.5px] text-muted">f(x) =</label>
                  <input id={`${lesson}-expr`} value={expr} onChange={(e) => setExpr(e.target.value)} className="num h-10 w-full rounded-lg border border-line bg-panel2 px-3 text-[15px]" placeholder="por ejemplo 3x - 2 o x^2 + 1" />
                  {custom.err ? <p className="mt-1 text-[12.5px] text-warn">{custom.err}</p> : <p className="mt-1 text-[12.5px] text-muted">Usa x, + − * / ^, paréntesis y raíz (sqrt).</p>}
                </div>
              )}
            </div>
          </Panel>
          <Panel eyebrow="Evaluar" title={<span><Tex>{`f(${n(x)})`}</Tex> = <span className="num text-opp">{Number.isFinite(y) ? fmt(y, 3) : 'no definida'}</span></span>}>
            {steps ? (
              <ol className="space-y-1 text-[14.5px]">
                <li><Tex>{`f(${n(x)}) = ${steps[0]}`}</Tex></li>
                <li><Tex>{`= ${steps[1]}`}</Tex></li>
                <li><Tex>{`= ${steps[2]}`}</Tex></li>
              </ol>
            ) : <p className="text-[14px] text-muted">Reemplaza cada x por {fmt(x)} y calcula.</p>}
            <p className="mt-2 text-[13px] text-muted">Arrastra P por la curva o toca una fila de la tabla.</p>
          </Panel>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel eyebrow="Tabla de valores" title="Cada fila es un punto del gráfico">
          <ValueTable f={f} xs={xs} activeX={x} onPick={setX} start={start} step={step} onStart={setStart} onStep={setStep} caption="Tabla de valores" />
        </Panel>
        <MissionList lesson={lesson} items={[
          { text: 'Con $f(x) = x^2 - 3$, lleva P a $x = -2$ y lee $f(-2)$.', ok: sel === 1 && x === -2 },
          { text: 'Encuentra con P un valor de x donde $f(x) = 2x + 1$ valga **7**.', ok: sel === 0 && Math.abs(y - 7) < 1e-9 },
          { text: 'Cambia la tabla para que empiece en $x = -3$ con paso 0,5.', ok: start === -3 && step === 0.5 },
          { text: 'Escribe y grafica **tu propia** función.', ok: usedCustom },
        ]} />
      </div>
    </div>
  );
}

// ======================= Módulo 2 · Lección 3: dominio e imagen =======================

const DOM_FNS: { tex: string; abc: [number, number, number] }[] = [
  { tex: 'x^2', abc: [1, 0, 0] }, { tex: '2x - 1', abc: [0, 2, -1] }, { tex: '-x^2 + 4', abc: [-1, 0, 4] }, { tex: '0{,}5x + 2', abc: [0, 0.5, 2] },
];

export function DomainLab({ lesson }: LabProps) {
  const vp = useViewport({ x: [-6, 6], y: [-6, 10] });
  const [sel, setSel] = useState(0);
  const [lo, setLo] = useState(-1);
  const [hi, setHi] = useState(2);
  const [a, b, c] = DOM_FNS[sel].abc;
  const f: Fn = (t) => a * t * t + b * t + c;
  const L = Math.min(lo, hi), H = Math.max(lo, hi);
  const r = polyRangeOn(a, b, c, L, H);
  const sampled = rangeOn(f, L, H);
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Panel pad={false} eyebrow="Laboratorio" title={<span><Tex>{`f(x) = ${DOM_FNS[sel].tex}`}</Tex>, con <Tex>{`x \\in ${intervalTex(L, H)}`}</Tex></span>}>
        <GraphCanvas vp={vp} ariaLabel="Dominio e imagen de una función">
          <PlotFn f={f} tone="muted" width={1.4} dash={5} opacity={0.6} />
          <AxisBand axis="x" from={L} to={H} tone="adj" />
          <AxisBand axis="y" from={r.min} to={r.max} tone="opp" />
          <PlotFn f={f} domain={[L, H]} ends={[true, true]} glow />
        </GraphCanvas>
      </Panel>
      <div className="space-y-3">
        <Panel eyebrow="Elige la función y su dominio">
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">{DOM_FNS.map((d, i) => <button key={i} type="button" aria-pressed={sel === i} onClick={() => setSel(i)} className={`press rounded-lg border px-2.5 py-1 text-[13px] ${sel === i ? 'border-accent bg-accent/10' : 'border-line hover:border-accent'}`}><Tex>{d.tex}</Tex></button>)}</div>
            <Slider id={`${lesson}-lo`} label="desde x =" value={lo} min={-5} max={5} step={0.5} onChange={setLo} color="adj" />
            <Slider id={`${lesson}-hi`} label="hasta x =" value={hi} min={-5} max={5} step={0.5} onChange={setHi} color="adj" />
          </div>
        </Panel>
        <div className="grid gap-2">
          <Readout label="Dominio (eje X, azul)" value={<Tex>{intervalTex(L, H)}</Tex>} tone="adj" sub="los x que se usan" />
          <Readout label="Codominio" value={<Tex>{'\\mathbb{R}'}</Tex>} sub="donde podrían caer los resultados" />
          <Readout label="Imagen (eje Y, rojo)" value={<Tex>{intervalTex(r.min, r.max)}</Tex>} tone="opp" sub={Math.abs(sampled.min - r.min) < 1e-6 ? 'los y que realmente salen' : ''} />
        </div>
        <MissionList lesson={lesson} items={[
          { text: 'Con $f(x) = x^2$, elige un dominio cuya imagen sea exactamente $[0,\\ 4]$.', ok: sel === 0 && Math.abs(r.min) < 1e-9 && Math.abs(r.max - 4) < 1e-9 },
          { text: 'Con $f(x) = 2x - 1$, consigue la imagen $[-1,\\ 5]$.', ok: sel === 1 && Math.abs(r.min + 1) < 1e-9 && Math.abs(r.max - 5) < 1e-9 },
          { text: 'Con $f(x) = -x^2 + 4$, encuentra un dominio donde la imagen **incluya** el máximo 4 pero no llegue a valores negativos.', ok: sel === 2 && Math.abs(r.max - 4) < 1e-9 && r.min >= 0 },
        ]} />
      </div>
    </div>
  );
}

// ======================= Historias: interpretar gráficos =======================

export interface Story {
  id: string; name: string; f: Fn; domain: [number, number]; view: { x: [number, number]; y: [number, number] };
  axisNames: { x: string; y: string }; step: number; tex?: string;
  narrate: (x: number, y: number) => string;
  marks?: { x: number; y: number; label: string }[];
  missions: { text: string; ok: (x: number, y: number) => boolean }[];
}

export const STORIES_F2: Story[] = [
  {
    id: 'taxi', name: 'Taxi', f: (x) => 600 + 450 * x, domain: [0, 12], view: { x: [-1, 13], y: [-600, 7000] }, step: 0.5, tex: 'C(x) = 600 + 450x',
    axisNames: { x: 'kilómetros recorridos', y: 'costo del viaje ($)' },
    narrate: (x, y) => `Un viaje de **${fmt(x)} km** cuesta $\\$${fmt(y, 0)}$: son $\\$600$ de bajada de bandera más $\\$450 \\times ${fmt(x)}$ km.`,
    marks: [{ x: 0, y: 600, label: 'bajada de bandera' }],
    missions: [{ text: 'Taxi: ¿cuánto cuesta subirse y no avanzar? Lleva P a $x = 0$.', ok: (x) => x === 0 }, { text: 'Taxi: encuentra cuántos km se recorren con $\\$3.300$.', ok: (_x, y) => Math.abs(y - 3300) < 1e-6 }],
  },
  {
    id: 'viaje', name: 'Viaje en bus', f: tripFn(2, 120, 3, 5, 260), domain: [0, 5], view: { x: [-0.5, 5.5], y: [-30, 300] }, step: 0.25,
    axisNames: { x: 'tiempo de viaje (h)', y: 'distancia recorrida (km)' },
    narrate: (x, y) => x <= 2 ? `A las **${fmt(x)} h** lleva **${fmt(y)} km**: va a 60 km/h (la recta sube).` : x <= 3 ? `A las **${fmt(x)} h** sigue en **${fmt(y)} km**: está **detenido** (la recta es horizontal).` : `A las **${fmt(x)} h** lleva **${fmt(y)} km**: va a 70 km/h, más rápido que al principio (la recta es más empinada).`,
    missions: [{ text: 'Viaje: ubica P en el tramo donde el bus está **detenido**.', ok: (x) => x > 2 && x < 3 }, { text: 'Viaje: lleva P al final del viaje. ¿Cuántos km recorrió en total?', ok: (x) => x === 5 }],
  },
  {
    id: 'tanque', name: 'Tanque de agua', f: (x) => 200 - 25 * x, domain: [0, 8], view: { x: [-0.5, 9], y: [-25, 230] }, step: 0.5, tex: 'V(t) = 200 - 25t',
    axisNames: { x: 'tiempo (min)', y: 'agua en el tanque (L)' },
    narrate: (x, y) => `A los **${fmt(x)} min** quedan **${fmt(y)} L**. Cada minuto salen 25 L: la función es **decreciente**.`,
    missions: [{ text: 'Tanque: ¿cuándo queda vacío? Lleva P al corte con el eje X.', ok: (_x, y) => Math.abs(y) < 1e-9 }],
  },
];

export const STORIES_F5: Story[] = [
  {
    id: 'pelota', name: 'Pelota lanzada', f: (t) => -5 * t * t + 20 * t + 1, domain: [0, 4.05], view: { x: [-0.5, 4.8], y: [-3, 25] }, step: 0.25, tex: 'h(t) = -5t^2 + 20t + 1',
    axisNames: { x: 'tiempo (s)', y: 'altura (m)' },
    narrate: (t, h) => t < 2 ? `A los **${fmt(t)} s** la pelota está a **${fmt(h)} m** y todavía **sube**.` : t === 2 ? `A los **2 s** llega al punto más alto: **${fmt(h)} m**. Es el **vértice**.` : `A los **${fmt(t)} s** está a **${fmt(h)} m** y **baja**.`,
    marks: [{ x: 2, y: 21, label: 'vértice (2; 21)' }],
    missions: [{ text: 'Pelota: lleva P a la **altura máxima**.', ok: (t) => t === 2 }, { text: 'Pelota: encuentra **otro instante** en que esté a 16 m (hay dos).', ok: (_t, h) => Math.abs(h - 16) < 1e-9 }],
  },
  {
    id: 'area', name: 'Área de un corral', f: (x) => x * (10 - x), domain: [0, 10], view: { x: [-1, 11], y: [-3, 30] }, step: 0.5, tex: 'A(x) = x(10 - x)',
    axisNames: { x: 'largo de un lado (m)', y: 'área del corral (m²)' },
    narrate: (x, y) => `Con 20 m de reja, si un lado mide **${fmt(x)} m** el otro mide **${fmt(10 - x)} m** y el área es **${fmt(y)} m²**.`,
    missions: [{ text: 'Corral: encuentra el lado que da el **área máxima**.', ok: (x) => x === 5 }, { text: 'Corral: ubica P en una raíz. ¿Por qué el área es 0 ahí?', ok: (_x, y) => Math.abs(y) < 1e-9 }],
  },
];

export function StoryLab({ lesson, stories }: LabProps & { stories: Story[] }) {
  const [i, setI] = useState(0);
  const S = stories[i];
  const vp = useViewport(S.view);
  const [x, setX] = useState(S.domain[0] + S.step * 2);
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({});
  const y = S.f(x);
  const pick = (k: number) => { setI(k); vp.show(stories[k].view); setX(stories[k].domain[0] + stories[k].step * 2); };
  const all = stories.flatMap((s) => s.missions.map((m, j) => ({ key: `${s.id}${j}`, s, m })));
  const items = all.map(({ key, s, m }) => {
    const ok = doneMap[key] || (s.id === S.id && m.ok(x, y));
    if (ok && !doneMap[key]) queueMicrotask(() => setDoneMap((d) => ({ ...d, [key]: true })));
    return { text: m.text, ok };
  });
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Panel pad={false} eyebrow="Historia" title={<span className="flex flex-wrap items-center gap-2">{S.name}{S.tex && <Tex>{S.tex}</Tex>}</span>}>
        <GraphCanvas vp={vp} ariaLabel={`Gráfico: ${S.name}`} axisNames={S.axisNames}>
          <PlotFn f={S.f} domain={S.domain} ends={[true, true]} glow />
          {S.marks?.map((m, k) => <g key={k}><Dot at={m} tone="ang" r={5} /><Label at={m} dy={-16} tone="ang" bg size={12}>{m.label}</Label></g>)}
          <CurvePoint f={S.f} x={x} onX={setX} step={S.step} domain={S.domain} />
        </GraphCanvas>
      </Panel>
      <div className="space-y-3">
        <Segmented size="sm" value={String(i)} onChange={(v) => pick(Number(v))} options={stories.map((s, k) => ({ value: String(k), label: s.name }))} />
        <div className="rounded-xl border border-line bg-panel p-3.5 text-[15px] leading-relaxed"><RichText text={S.narrate(x, y)} /></div>
        <div className="grid grid-cols-2 gap-2">
          <Readout label={S.axisNames.x} value={fmt(x)} tone="adj" />
          <Readout label={S.axisNames.y} value={fmt(y)} tone="opp" />
        </div>
        <MissionList lesson={lesson} items={items} />
      </div>
    </div>
  );
}
