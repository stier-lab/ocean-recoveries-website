import { useEffect, useId, useRef, useState } from 'react';
import { area, line, scaleLinear, scaleSqrt } from 'd3';
import './study-result-chart.css';

type Point = { id: string; x?: number; y: number; group: string; tank?: string; initial?: number; final?: number; site?: string; year?: string; transect?: number; supply?: number; consumption?: number; precision?: number; species?: string; study?: string };
type Estimate = { x: number; y: number; low: number; high: number; group: string; n?: number };
type Data = { points: Point[]; summaries?: Estimate[]; curves?: Estimate[]; pooled?: { y: number; low: number; high: number } };
type Props = { study: 'vega' | 'rennick' | 'stier'; data: Data };
const colors: Record<string, string> = { 'Fish present': '#226c9c', 'Fish absent': '#a34d16', 'Supply meets consumption': '#35753d', 'Consumption exceeds supply': '#6750a4', present: '#226c9c', absent: '#a34d16' };
const number = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 3 });
const jitter = (i: number) => ((i * 0.61803398875) % 1) - .5;

export default function StudyResultChart({ study, data }: Props) {
  const uid = useId();
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [first, setFirst] = useState('All');
  const [second, setSecond] = useState('All');
  const [hidden, setHidden] = useState<string[]>([]);
  const [selected, setSelected] = useState('');
  useEffect(() => {
    if (!host.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(260, entry.contentRect.width)));
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  const coral = study === 'vega';
  const kelp = study === 'rennick';
  const groups = [...new Set(data.points.map(p => p.group))];
  const firstLabel = coral ? 'Wound size' : kelp ? 'Site' : 'Species';
  const firstOptions = coral ? ['Small', 'Large'] : [...new Set(data.points.map(p => kelp ? p.site! : p.species!))].sort();
  const secondOptions = kelp ? [...new Set(data.points.map(p => p.year!))].sort() : [];
  const visible = data.points.filter(p => !hidden.includes(p.group) && (first === 'All' || (coral ? (p.x === 0 ? 'Small' : 'Large') : kelp ? p.site : p.species) === first) && (second === 'All' || p.year === second));
  const active = visible.find(p => p.id === selected);
  const height = width < 460 ? 340 : 390;
  const left = coral ? 58 : 66, right = width - 18, top = 26, bottom = height - (kelp ? 60 : 44);
  const x = scaleLinear().domain(coral ? [-.6, 1.6] : [0, 3200]).range([left, right]);
  const y = scaleLinear().domain(coral ? [0, .35] : kelp ? [0, 25000] : [Math.asinh(-500), Math.asinh(10000)]).range([bottom, top]);
  const py = (value: number) => y(coral || kelp ? value : Math.asinh(value));
  const precision = scaleSqrt().domain([Math.min(...data.points.map(p => p.precision ?? 1)), Math.max(...data.points.map(p => p.precision ?? 1))]).range([3, 8]);
  const px = (point: Point) => coral ? x(point.x!) + (point.group === 'Fish present' ? -16 : 16) + jitter(data.points.indexOf(point)) * 20 : kelp ? x(point.x!) : left + (right - left) * (.5 + jitter(data.points.indexOf(point)) * .72);
  const ticks = coral ? [0, .1, .2, .3] : kelp ? [0, 5000, 10000, 15000, 20000, 25000] : [-500, -100, -10, -1, 0, 1, 10, 100, 1000, 10000];
  const label = (p: Point) => coral ? `Coral ${p.id} · ${p.x === 0 ? 'Small' : 'Large'} · ${p.group}` : kelp ? `${p.site} · ${p.year} · transect ${p.transect}` : `${p.study} · substudy ${p.id}`;
  const yLabel = coral ? 'Healing rate (cm²/day)' : kelp ? 'Attached kelp biomass (g/m²)' : 'Density-dependent mortality, β (cm²/fish/day)';
  const reset = () => { setFirst('All'); setSecond('All'); setHidden([]); setSelected(''); };
  const chooseFilter = (setter: (v: string) => void, value: string) => { setter(value); setSelected(''); };
  const paths = (group: string) => data.curves?.filter(p => p.group === group) ?? [];
  return <div className="result-explorer" ref={host} data-study={study}>
    <div className="result-filters">
      <label>{firstLabel}<select value={first} onChange={e => chooseFilter(setFirst, e.target.value)}><option value="All">All {coral ? 'wounds' : kelp ? 'sites' : 'species'}</option>{firstOptions.map(v => <option key={v}>{v}</option>)}</select></label>
      {kelp && <label>Year<select value={second} onChange={e => chooseFilter(setSecond, e.target.value)}><option value="All">All years</option>{secondOptions.map(v => <option key={v}>{v}</option>)}</select></label>}
      <button type="button" onClick={reset}>Reset</button>
    </div>
    <fieldset className="result-key"><legend>{coral ? 'Fish treatment' : kelp ? 'Estimated detrital balance' : 'Predators'}</legend>{groups.map(group => <label key={group}>
      <input type="checkbox" checked={!hidden.includes(group)} onChange={() => { setHidden(hidden.includes(group) ? hidden.filter(g => g !== group) : [...hidden, group]); setSelected(''); }} />
      <span className="result-swatch" style={{ backgroundColor: colors[group] ?? '#52675e' }} />{group === 'present' ? 'Present' : group === 'absent' ? 'Absent' : group}
    </label>)}</fieldset>
    <p className="result-count" role="status">{visible.length} of {data.points.length} {coral ? 'fragments' : kelp ? 'observations' : 'substudies'}</p>
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} aria-labelledby={`${uid}-title ${uid}-desc`} role="group" tabIndex={0}
      onKeyDown={e => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key) || !visible.length) return;
        e.preventDefault();
        const index = visible.findIndex(p => p.id === selected);
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? visible.length - 1 : (index + (e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 1) + visible.length) % visible.length;
        setSelected(visible[next].id);
      }}>
      <title id={`${uid}-title`}>{`${yLabel}${kelp ? ' versus combined urchin biomass' : coral ? ' by wound size and fish treatment' : ' across substudies'}`}</title>
      <desc id={`${uid}-desc`}>Source data redrawn from the study archive. {coral ? 'Large points and bars are treatment means and 95% confidence intervals.' : kelp ? 'Lines and 95% confidence bands use the full-data model, unchanged by filters.' : 'The vertical axis uses an inverse hyperbolic sine transformation. Point size reflects precision; the black interval is the full-data pooled estimate.'} Select an observation below for exact values, or use arrow keys while this graph is focused.</desc>
      <defs><clipPath id={`${uid}-clip`}><rect x={left - 8} y={top - 10} width={right - left + 16} height={bottom - top + 20} /></clipPath></defs>
      {ticks.map(t => <g key={t}><line x1={left} x2={right} y1={py(t)} y2={py(t)} stroke={t === 0 ? '#8b9d95' : '#dfe6e1'} strokeDasharray={t === 0 ? undefined : '3 4'} /><text x={left - 9} y={py(t) + 4} textAnchor="end">{number(t)}</text></g>)}
      <line x1={left} x2={left} y1={top} y2={bottom} stroke="#8b9d95" />
      <text transform={`translate(15 ${(top + bottom) / 2}) rotate(-90)`} textAnchor="middle" className="result-axis-title">{yLabel}</text>
      {kelp && <>{[0, 1000, 2000, 3000].map(t => <text key={t} x={x(t)} y={bottom + 22} textAnchor="middle">{number(t)}</text>)}<text x={(left + right) / 2} y={height - 10} textAnchor="middle" className="result-axis-title">Combined urchin biomass (g/m²)</text></>}
      {coral && [0, 1].map(t => <text key={t} x={x(t)} y={bottom + 27} textAnchor="middle">{t === 0 ? 'Small wound' : 'Large wound'}</text>)}
      <g clipPath={`url(#${uid}-clip)`}>
        {kelp && groups.filter(g => !hidden.includes(g)).map(group => <g key={group}>
          <path d={area<Estimate>().x(p => x(p.x)).y0(p => py(p.low)).y1(p => py(p.high))(paths(group)) ?? ''} fill={colors[group]} opacity=".13" />
          <path data-fit={group} d={line<Estimate>().x(p => x(p.x)).y(p => py(p.y))(paths(group)) ?? ''} fill="none" stroke={colors[group]} strokeWidth="2" strokeDasharray={group === 'Supply meets consumption' ? '8 4 2 4' : undefined} />
        </g>)}
        {visible.map(point => <g key={point.id} data-observation={point.id} className="result-point" onClick={() => setSelected(point.id)}>
          <circle cx={px(point)} cy={py(point.y)} r={kelp ? 11 : 13} fill="transparent" />
          {kelp && point.group === 'Consumption exceeds supply' ? <path d={`M${px(point)},${py(point.y)-4}l4,8h-8z`} fill={colors[point.group]} opacity={active?.id === point.id ? 1 : .6} /> : <circle cx={px(point)} cy={py(point.y)} r={coral ? 4 : kelp ? 3.5 : precision(point.precision!)} fill={point.group === 'Fish absent' ? '#fff' : colors[point.group] ?? '#52675e'} stroke={colors[point.group] ?? '#52675e'} opacity={active?.id === point.id ? 1 : .65} />}
        </g>)}
        {coral && data.summaries?.filter(p => !hidden.includes(p.group) && (first === 'All' || first === (p.x === 0 ? 'Small' : 'Large'))).map(p => {
          const xx = x(p.x) + (p.group === 'Fish present' ? -16 : 16);
          return <g key={`${p.x}-${p.group}`} stroke={colors[p.group]} strokeWidth="2"><line x1={xx} x2={xx} y1={py(p.low)} y2={py(p.high)} /><line x1={xx-5} x2={xx+5} y1={py(p.low)} y2={py(p.low)} /><line x1={xx-5} x2={xx+5} y1={py(p.high)} y2={py(p.high)} /><circle cx={xx} cy={py(p.y)} r="6" fill={p.group === 'Fish absent' ? '#fff' : colors[p.group]} /></g>;
        })}
        {!coral && !kelp && data.pooled && <g stroke="#182c26" strokeWidth="3" data-pooled="true"><line x1={right-8} x2={right-8} y1={py(data.pooled.low)} y2={py(data.pooled.high)} /><circle cx={right-8} cy={py(data.pooled.y)} r="6" fill="#182c26" /></g>}
        {active && <circle cx={px(active)} cy={py(active.y)} r="10" fill="none" stroke="#182c26" strokeWidth="2" pointerEvents="none" />}
      </g>
      {!visible.length && <text x={(left + right) / 2} y={(top + bottom) / 2} textAnchor="middle">No matching observations</text>}
    </svg>
    <label className="result-picker">{coral ? 'Fragment' : kelp ? 'Observation' : 'Substudy'}<select value={active?.id ?? ''} onChange={e => setSelected(e.target.value)} disabled={!visible.length}><option value="">Select a record</option>{visible.map(p => <option key={p.id} value={p.id}>{label(p)}</option>)}</select></label>
    <div className="result-readout" aria-live="polite" aria-atomic="true">
      {active ? <><strong>{label(active)}</strong><p>{coral ? `Healing: ${number(active.y)} cm²/day. Initial wound: ${number(active.initial!)} cm²; final wound: ${number(active.final!)} cm². Tank ${active.tank}.` : kelp ? `Urchins: ${number(active.x!)} g/m²; attached kelp: ${number(active.y)} g/m². Estimated supply: ${number(active.supply!)} g/m²/day; consumption: ${number(active.consumption!)} g/m²/day.` : `${active.species}. β = ${number(active.y)} cm²/fish/day. Predators ${active.group}.`}</p></> : <p>{coral ? 'Treatment means and bars show 95% confidence intervals; individual points retain the measured rates.' : kelp ? 'The fitted relationships and 95% confidence bands use all 595 observations, regardless of the selected site or year.' : `Full-data pooled β: ${number(data.pooled!.y)} (95% CI ${number(data.pooled!.low)}–${number(data.pooled!.high)}) cm²/fish/day. This estimate stays fixed when filtering.`}</p>}
    </div>
    <p className="result-method">{coral ? '21-day experiment. Coral 95, which lost tissue, is excluded here as in the archived analysis. Display offsets separate overlapping points.' : kelp ? 'Supply is estimated from local kelp biomass; consumption is estimated from urchin biomass and aquarium grazing trials. These categories are not independent experimental treatments.' : 'Inverse hyperbolic sine (arcsinh) axis. Horizontal offsets separate overlapping estimates and carry no ecological meaning. Larger points have greater precision. Black point and interval: full-data pooled estimate.'}</p>
  </div>;
}
