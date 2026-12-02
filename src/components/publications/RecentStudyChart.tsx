import { useEffect, useId, useRef, useState } from 'react';
import { area, line, scaleLinear, scaleLog, format } from 'd3';
import { recentStudyData, programNames, type RecentStudy } from '@data/recentStudyData';
import './recent-study-chart.css';

const colors: Record<string, string> = { FCE: '#357b64', MCR: '#b05c38', PCCC: '#287b95', PCCS: '#86568c', SBC: '#b33551', VCR: '#777026' };
const speciesNames: Record<string, string> = { all: 'All three species', flavicaudus: 'Dascyllus flavicaudus', aruanus: 'Dascyllus aruanus', viridis: 'Chromis viridis' };
const strategies: Record<string, string> = { SQ: 'Fixed', update_10: '10-year updates', update_4: '4-year updates', GCA: 'Annual updates' };
const num = (n: number, digits = 2) => n.toLocaleString('en-US', { maximumFractionDigits: digits });
const signed = (n: number) => `${n > 0 ? '+' : ''}${num(n, 1)}%`;

export default function RecentStudyChart({ study }: { study: RecentStudy }) {
  const host = useRef<HTMLDivElement>(null);
  const uid = useId();
  const [width, setWidth] = useState(620);
  const [ready, setReady] = useState(false);
  const [program, setProgram] = useState('All');
  const [metric, setMetric] = useState('richness');
  const [species, setSpecies] = useState('all');
  const [occupancy, setOccupancy] = useState(false);
  const [parameter, setParameter] = useState('K');
  const [direction, setDirection] = useState('decrease');
  const [selected, setSelected] = useState('');
  const [assessmentSpecies, setAssessmentSpecies] = useState('hake');
  const [environment, setEnvironment] = useState('unchanged');
  const [recoveryMetric, setRecoveryMetric] = useState('partners');
  useEffect(() => {
    if (!host.current) return;
    setReady(true);
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(220, entry.contentRect.width)));
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  const white = recentStudyData.white;
  const detmer = recentStudyData.detmer;
  const samhouri = recentStudyData.samhouri;
  const height = 330, left = 56, right = width - 18, top = 24, bottom = height - 60;
  const axisTitleY = height - 10;
  const title = study === 'white' ? 'Community diversity and nitrogen stability' : study === 'detmer' ? 'Fish occupancy across coral sizes' : 'Biomass and harvest relative to fixed management';
  const reset = () => { setProgram('All'); setMetric('richness'); setSpecies('all'); setOccupancy(false); setParameter('K'); setDirection('decrease'); setSelected(''); setAssessmentSpecies('hake'); setEnvironment('unchanged'); setRecoveryMetric('partners'); };
  const whitePoints = white.points.filter(p => program === 'All' || p.program === program);
  const whiteValue = (p: typeof white.points[number]) => metric === 'richness' ? p.richness : p.synchrony;
  const fishCount = (p: typeof detmer.points[number]): number | null => species === 'all'
    ? p.flavicaudus == null || p.aruanus == null || p.viridis == null ? null : p.flavicaudus + p.aruanus + p.viridis
    : p[species as 'flavicaudus' | 'aruanus' | 'viridis'];
  const knownCorals = detmer.points.filter(p => fishCount(p) != null);
  const bins = detmer.bins.filter(p => p.species === species);
  const scenarios = samhouri.points.filter(p => p.parameter === parameter && p.direction === direction);
  const whiteCurves = white.curves.filter(p => p.metric === metric && (program === 'All' || p.program === program));
  const whiteX = scaleLinear().domain([0, Math.max(...white.points.map(whiteValue)) * 1.03]).range([left, right]);
  const whiteY = scaleLinear().domain([Math.min(0, ...whiteCurves.map(p => p.low)), Math.max(...white.points.map(p => p.stability), ...whiteCurves.map(p => p.high)) * 1.03]).nice().range([bottom, top]);
  const coralX = scaleLog().domain([Math.min(...detmer.points.map(p => p.area)) * .9, Math.max(...detmer.points.map(p => p.area)) * 1.1]).range([left, right]);
  const coralY = scaleLinear().domain([0, occupancy ? 100 : Math.max(1, ...knownCorals.map(p => fishCount(p)!)) * 1.08]).nice().range([bottom, top]);
  const changeValues = samhouri.points.flatMap(p => [p.biomass_change, p.harvest_change]);
  const changeX = scaleLinear().domain([Math.min(...changeValues, 0) * 1.15, Math.max(...changeValues, 0) * 1.15]).nice().range([left + 66, right]);
  const whiteActive = whitePoints.find(p => p.id === selected);
  const coralActive = knownCorals.find(p => p.id === selected);
  const annual = white.annual.filter(p => p.id === whiteActive?.id).sort((a, b) => a.year - b.year);
  const assessment = samhouri.assessment.filter(p => p.species === assessmentSpecies);
  const assessmentX = scaleLinear().domain([2005, 2022]).range([left, right]);
  const assessmentY = scaleLinear().domain([0, Math.max(...assessment.map(p => p.upper95 / 1e6)) * 1.08]).nice().range([bottom, top]);
  const recovery = recentStudyData.detmerRecovery.points.filter(p => p.environment === environment && p.month <= 375);
  const recoveryValue = (p: typeof recovery[number]) => recoveryMetric === 'partners' ? p.partners : p.coral_cover_percent;
  const recoveryX = scaleLinear().domain([0, 375]).range([left, right]);
  const recoveryY = scaleLinear().domain([0, Math.max(...recovery.map(recoveryValue)) * 1.08]).nice().range([bottom, top]);
  const xLabel = study === 'white' ? metric === 'richness' ? 'Mean species richness' : 'Biomass synchrony' : 'Coral area (cm²; log scale)';
  const yLabel = study === 'white' ? 'Nitrogen stability (mean / SD)' : occupancy ? 'Colonies occupied (%)' : 'Fish per colony';
  const points = study === 'white' ? whitePoints : knownCorals;
  const changeFilter = (setter: (s: string) => void, value: string) => { setter(value); setSelected(''); };
  const controls = (values: [string, string][], value: string, onChange: (s: string) => void, label: string) =>
    <div className="recent-segment" role="group" aria-label={label}>{values.map(([v, name]) => <button key={v} type="button" disabled={!ready} aria-pressed={v === value} onClick={() => onChange(v)}>{name}</button>)}</div>;
  return <div className="recent-explorer" ref={host} data-recent-study={study} data-ready={ready ? 'true' : 'false'}>
    <div className="recent-controls">
      {study === 'white' && <>
        {controls([['richness', 'Species richness'], ['synchrony', 'Synchrony']], metric, v => changeFilter(setMetric, v), 'Community measure')}
        <label>Monitoring program<select disabled={!ready} value={program} onChange={e => changeFilter(setProgram, e.target.value)}><option value="All">All six programs</option>{Object.entries(programNames).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      </>}
      {study === 'detmer' && <>
        <label>Resident fish<select disabled={!ready} value={species} onChange={e => changeFilter(setSpecies, e.target.value)}>{Object.entries(speciesNames).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        {controls([['counts', 'Fish counts'], ['occupancy', 'Occupied colonies']], occupancy ? 'occupancy' : 'counts', v => { setOccupancy(v === 'occupancy'); setSelected(''); }, 'Survey view')}
      </>}
      {study === 'samhouri' && <>
        <label>Climate changes<select disabled={!ready} value={parameter} onChange={e => setParameter(e.target.value)}><option value="K">Carrying capacity (K)</option><option value="r">Productivity (r)</option></select></label>
        {controls([['decrease', 'Decrease 75%'], ['increase', 'Increase 300%']], direction, setDirection, 'Parameter change')}
      </>}
      <button className="recent-reset" disabled={!ready} type="button" title="Reset all graph filters" aria-label="Reset all graph filters" onClick={reset}>↺</button>
    </div>
    {study === 'white' && <ul className="recent-key" aria-label="Program key">{Object.keys(programNames).filter(p => program === 'All' || program === p).map(p => <li key={p}><span style={{ background: colors[p] }} />{p}</li>)}</ul>}
    <p className="recent-count" role="status">{study === 'white' ? `${whitePoints.length} of 146 communities · archived posterior fits` : study === 'detmer' ? `${knownCorals.length} of ${detmer.points.length} colonies with known counts · Moorea, 2005` : `Archived model · ${direction === 'decrease' ? 'fourfold decline' : 'fourfold increase'} in ${parameter === 'K' ? 'carrying capacity' : 'productivity'} over 50 years`}</p>
    <svg className="recent-plot" width="100%" height={height} viewBox={`0 0 ${width} ${height}`} role={study === 'samhouri' ? 'img' : 'group'} aria-labelledby={`${uid}-title ${uid}-desc`} tabIndex={study === 'samhouri' || !ready ? undefined : 0}
      onKeyDown={e => {
        if (study === 'samhouri' || occupancy || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        const i = points.findIndex(p => p.id === selected);
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? points.length - 1 : (i + (e.key === 'ArrowLeft' ? -1 : 1) + points.length) % points.length;
        if (points[next]) setSelected(points[next].id);
      }}>
      <title id={`${uid}-title`}>{title}</title>
      <desc id={`${uid}-desc`}>{study === 'white' ? 'Each point is a monitored community. Lines and bands show posterior medians and 95% credible intervals from the published models, without refitting.' : study === 'detmer' ? 'Observed fish counts on individual coral colonies, or descriptive occupancy by log-area bin with Wilson 95% intervals. Zero and missing counts remain distinct.' : 'Blue circles show percent change in mean biomass and orange squares cumulative harvest, relative to fixed management. These are deterministic model outputs, not observations.'}</desc>
      <defs><clipPath id={`${uid}-clip`}><rect x={left} y={top - 8} width={Math.max(1, right - left)} height={bottom - top + 16} /></clipPath></defs>
      {study !== 'samhouri' ? <>
        {(study === 'white' ? whiteY : coralY).ticks(5).map(t => <g key={t}><line x1={left} x2={right} y1={(study === 'white' ? whiteY : coralY)(t)} y2={(study === 'white' ? whiteY : coralY)(t)} stroke="#dce5df" /><text x={left - 8} y={(study === 'white' ? whiteY : coralY)(t) + 4} textAnchor="end">{format('~g')(t)}</text></g>)}
        <line x1={left} x2={left} y1={top} y2={bottom} stroke="#8b9e93" />
        {(study === 'white' ? whiteX.ticks(4) : [10, 100, 1000, 10000].filter(v => v >= coralX.domain()[0] && v <= coralX.domain()[1])).map(t => <text key={t} x={(study === 'white' ? whiteX : coralX)(t)} y={bottom + 22} textAnchor="middle">{format('~g')(t)}</text>)}
        <text x={(left + right) / 2} y={axisTitleY} textAnchor="middle">{xLabel}</text>
        <text transform={`translate(14 ${(top + bottom) / 2}) rotate(-90)`} textAnchor="middle">{yLabel}</text>
        <g clipPath={`url(#${uid}-clip)`}>
          {study === 'white' && Object.keys(programNames).filter(p => program === 'All' || p === program).map(p => {
            const curve = whiteCurves.filter(c => c.program === p);
            return <g key={p}><path d={area<typeof curve[number]>().x(c => whiteX(c.x)).y0(c => whiteY(c.low)).y1(c => whiteY(c.high))(curve) ?? ''} fill={colors[p]} opacity=".1" /><path data-posterior={p} d={line<typeof curve[number]>().x(c => whiteX(c.x)).y(c => whiteY(c.y))(curve) ?? ''} fill="none" stroke={colors[p]} strokeWidth="2" /></g>;
          })}
          {study === 'white' && whitePoints.map(p => <circle key={p.id} data-record={p.id} cx={whiteX(whiteValue(p))} cy={whiteY(p.stability)} r={selected === p.id ? 6 : 3.8} fill={colors[p.program]} opacity=".8" stroke={selected === p.id ? '#172e24' : 'white'} onClick={() => setSelected(p.id)}><title>{`${programNames[p.program]} · ${p.site}: richness ${num(p.richness)}, synchrony ${num(p.synchrony)}, stability ${num(p.stability)}`}</title></circle>)}
          {study === 'detmer' && !occupancy && knownCorals.map(p => <g key={p.id} data-record={p.id} onClick={() => setSelected(p.id)}><circle cx={coralX(p.area)} cy={coralY(fishCount(p)!)} r="10" fill="transparent" /><circle cx={coralX(p.area)} cy={coralY(fishCount(p)!)} r={selected === p.id ? 6 : 3.2} fill="#397f87" opacity=".65" stroke={selected === p.id ? '#152e26' : undefined}><title>{`Coral ${p.id}: ${num(p.area)} cm², ${fishCount(p)} fish`}</title></circle></g>)}
          {study === 'detmer' && occupancy && bins.map(p => <g key={p.x} data-bin={p.x} stroke="#287481" strokeWidth="1.7"><line x1={coralX(p.x)} x2={coralX(p.x)} y1={coralY(p.low)} y2={coralY(p.high)} /><circle cx={coralX(p.x)} cy={coralY(p.y)} r="4" fill="#287481"><title>{`${num(p.min, 0)}–${num(p.max, 0)} cm²: ${p.occupied}/${p.n} occupied, ${num(p.y, 1)}%`}</title></circle></g>)}
        </g>
      </> : <>
        {[changeX.domain()[0], 0, 50, changeX.domain()[1]].map(t => <g key={t}><line x1={changeX(t)} x2={changeX(t)} y1={top} y2={bottom} stroke={t === 0 ? '#6a8175' : '#dce5df'} strokeDasharray={t === 0 ? undefined : '3 4'} /><text x={changeX(t)} y={bottom + 22} textAnchor="middle">{num(t, 0)}%</text></g>)}
        {['SQ', 'update_10', 'update_4', 'GCA'].map((strategy, i) => {
          const p = scenarios.find(p => p.strategy === strategy)!;
          const yy = top + 30 + i * 56;
          return <g key={strategy} data-scenario={p.id}><text x={left + 55} y={yy + 4} textAnchor="end">{strategies[strategy]}</text><line x1={changeX(p.biomass_change)} x2={changeX(p.harvest_change)} y1={yy} y2={yy} stroke="#b8c8be" strokeWidth="2" /><circle cx={changeX(p.biomass_change)} cy={yy} r="5" fill="#277799"><title>{`Mean biomass ${signed(p.biomass_change)}`}</title></circle><rect x={changeX(p.harvest_change) - 4} y={yy - 4} width="8" height="8" fill="#ad501f"><title>{`Cumulative harvest ${signed(p.harvest_change)}`}</title></rect></g>;
        })}
        <text x={(left + 66 + right) / 2} y={axisTitleY} textAnchor="middle">Change from fixed management</text>
      </>}
    </svg>
    {study === 'samhouri' && <ul className="recent-key"><li><span style={{ background: '#277799' }} />Mean biomass</li><li><span className="square" style={{ background: '#ad501f' }} />Cumulative harvest</li></ul>}
    {study !== 'samhouri' && !(study === 'detmer' && occupancy) && <label className="recent-picker">{study === 'white' ? 'Community record' : 'Colony record'}<select disabled={!ready} value={selected} onChange={e => setSelected(e.target.value)}><option value="">Select a record</option>{(study === 'white' ? whitePoints : knownCorals).map(p => <option key={p.id} value={p.id}>{study === 'white' ? p.id : `Colony ${p.id}`}</option>)}</select></label>}
    <div className="recent-readout" aria-live="polite">
      {study === 'white' && (whiteActive ? <><strong>{programNames[whiteActive.program]} · {whiteActive.site}</strong><p>Mean richness {num(whiteActive.richness)} species; biomass synchrony {num(whiteActive.synchrony, 3)}; nitrogen stability {num(whiteActive.stability)}.</p></> : <p>Each point is one monitored community. Stability is its mean estimated nitrogen supply divided by its temporal standard deviation. Bands are 95% credible intervals for the fitted mean, not the range of individual communities.</p>)}
      {study === 'detmer' && (!occupancy ? coralActive ? <><strong>Colony {coralActive.id}</strong><p>Area {num(coralActive.area)} cm²; {fishCount(coralActive)} fish for this selection. D. flavicaudus: {coralActive.flavicaudus ?? 'not recorded'}; D. aruanus: {coralActive.aruanus ?? 'not recorded'}; C. viridis: {coralActive.viridis ?? 'not recorded'}.</p></> : <p>Each point is a surveyed colony, including those with no fish. Larger occupied colonies do not, by themselves, demonstrate active host choice.</p> : <p>Points are the percentage of colonies occupied in each log-area bin. Bars are descriptive 95% Wilson intervals calculated from the survey counts, not uncertainty in the evolutionary model.</p>)}
      {study === 'samhouri' && <p><strong>Annual updates versus fixed:</strong> mean biomass {signed(scenarios.find(p => p.strategy === 'GCA')!.biomass_change)}; cumulative harvest {signed(scenarios.find(p => p.strategy === 'GCA')!.harvest_change)}. These deterministic scenarios have no sampling confidence intervals.</p>}
    </div>
    {study === 'white' && annual.length > 0 && <div className="recent-secondary"><h4>{whiteActive!.site}: estimated nitrogen supply through time</h4><svg width="100%" height="190" viewBox={`0 0 ${width} 190`} role="img" aria-label={`${whiteActive!.site}, annual nitrogen supply relative to its own temporal mean`}>
      {(() => { const xx = scaleLinear().domain([annual[0].year, annual[annual.length - 1].year]).range([left, right]); const yy = scaleLinear().domain([0, Math.max(...annual.map(p => p.relative)) * 1.05]).nice().range([146, 18]); return <>{yy.ticks(3).map(t => <g key={t}><text x={left - 8} y={yy(t) + 4} textAnchor="end">{num(t, 1)}×</text><line x1={left} x2={right} y1={yy(t)} y2={yy(t)} stroke="#dce5df" /></g>)}<path d={line<typeof annual[number]>().x(p => xx(p.year)).y(p => yy(p.relative))(annual) ?? ''} fill="none" stroke={colors[whiteActive!.program]} strokeWidth="2" />{xx.ticks(3).map(t => <text key={t} x={xx(t)} y="169" textAnchor="middle">{String(t)}</text>)}</>; })()}
    </svg><p>Relative to this community’s own mean (= 1×); not a comparison of absolute flux across monitoring programs.</p></div>}
    {study === 'samhouri' && <>
      <details className="recent-table"><summary>Exact scenario values</summary><table><thead><tr><th>Strategy</th><th>Biomass change</th><th>Harvest change</th></tr></thead><tbody>{['SQ', 'update_10', 'update_4', 'GCA'].map(s => { const p = scenarios.find(p => p.strategy === s)!; return <tr key={s}><th scope="row">{strategies[s]}</th><td>{signed(p.biomass_change)}</td><td>{signed(p.harvest_change)}</td></tr>; })}</tbody></table></details>
      <div className="recent-secondary"><p className="recent-eyebrow">Separate assessment example</p><h4>Even the reference point changes</h4><label>Groundfish stock<select value={assessmentSpecies} onChange={e => setAssessmentSpecies(e.target.value)}><option value="hake">Pacific hake</option><option value="petrale">Petrale sole</option><option value="sablefish">Sablefish</option></select></label>
        <svg className="recent-plot" width="100%" height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Estimates of unfished spawning biomass across successive stock assessments, with 95 percent uncertainty intervals">
          {assessmentY.ticks(4).map(t => <g key={t}><line x1={left} x2={right} y1={assessmentY(t)} y2={assessmentY(t)} stroke="#dce5df" /><text x={left - 8} y={assessmentY(t) + 4} textAnchor="end">{num(t, 2)}</text></g>)}
          {assessmentX.ticks(4).map(t => <text key={t} x={assessmentX(t)} y={bottom + 22} textAnchor="middle">{String(t)}</text>)}
          <text transform={`translate(14 ${(top + bottom) / 2}) rotate(-90)`} textAnchor="middle">Unfished biomass (million t)</text><text x={(left + right) / 2} y={axisTitleY} textAnchor="middle">Assessment year</text>
          {assessment.map(p => <g key={p.year} data-assessment={p.year} stroke="#397a70" strokeWidth="2"><line x1={assessmentX(p.year)} x2={assessmentX(p.year)} y1={assessmentY(p.lower95 / 1e6)} y2={assessmentY(p.upper95 / 1e6)} /><circle cx={assessmentX(p.year)} cy={assessmentY(p.median / 1e6)} r="4" fill="#397a70"><title>{`${p.year}: ${num(p.median / 1e6, 3)} million t (${num(p.lower95 / 1e6, 3)}–${num(p.upper95 / 1e6, 3)})`}</title></circle></g>)}
        </svg><p>{assessmentSpecies === 'hake' ? 'Posterior medians and 95% credible intervals.' : 'Mean estimates and 95% asymptotic confidence intervals.'} These are estimates of unfished spawning biomass, not the stock’s observed biomass. Assessment methods may change between years; this is not a test of adaptive management.</p>
      </div>
    </>}
    {study === 'detmer' && occupancy && <details className="recent-table"><summary>Occupancy counts and intervals</summary><table><thead><tr><th>Area (cm²)</th><th>Occupied / known</th><th>95% interval</th></tr></thead><tbody>{bins.map(p => <tr key={p.x}><td>{num(p.min, 0)}–{num(p.max, 0)}</td><td>{p.occupied} / {p.n}</td><td>{num(p.low, 0)}–{num(p.high, 0)}%</td></tr>)}</tbody></table></details>}
    {study === 'detmer' && <div className="recent-secondary" data-recovery-panel>
      <p className="recent-eyebrow">Separate model re-run</p><h4>Recovery after a disturbance</h4>
      <div className="recent-controls"><label>Conditions after disturbance<select value={environment} onChange={e => setEnvironment(e.target.value)}><option value="unchanged">No further environmental change</option><option value="growth">Host growth reduced 30%</option><option value="fecundity">Host fecundity reduced 30%</option><option value="mortality">Host mortality increased 30%</option></select></label>
        {controls([['partners', 'Partners'], ['cover', 'Coral cover']], recoveryMetric, setRecoveryMetric, 'Recovery measure')}
      </div>
      <svg className="recent-plot" width="100%" height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Archived model re-run: ${recoveryMetric === 'partners' ? 'partner abundance' : 'coral cover'} following a 99 percent reduction of all host and partner stages`}>
        {recoveryY.ticks(4).map(t => <g key={t}><line x1={left} x2={right} y1={recoveryY(t)} y2={recoveryY(t)} stroke="#dce5df" /><text x={left - 8} y={recoveryY(t) + 4} textAnchor="end">{num(t, 0)}</text></g>)}
        {[0, 125, 250, 375].map(t => <text key={t} x={recoveryX(t)} y={bottom + 22} textAnchor="middle">{t}</text>)}
        <text x={(left + right) / 2} y={axisTitleY} textAnchor="middle">Months since disturbance</text>
        <text transform={`translate(14 ${(top + bottom) / 2}) rotate(-90)`} textAnchor="middle">{recoveryMetric === 'partners' ? 'Partners per model patch' : 'Coral cover (% of patch)'}</text>
        {[.17, .9].map(phi => <path key={phi} data-recovery-phi={phi} d={line<typeof recovery[number]>().x(p => recoveryX(p.month)).y(p => recoveryY(recoveryValue(p)))(recovery.filter(p => p.phi === phi)) ?? ''} fill="none" stroke={phi === .17 ? '#277799' : '#ad501f'} strokeDasharray={phi === .9 ? '6 4' : undefined} strokeWidth="2.5" />)}
      </svg>
      <ul className="recent-key"><li><span style={{ background: '#277799' }} />Weaker preference (φ = 0.17; solid)</li><li><span style={{ background: '#ad501f' }} />Strong preference (φ = 0.90; dashed)</li></ul>
      <p>Both runs start from the same state after 99% of every host and partner stage is removed. The original demographic function and default parameters are re-run with nutritional mutualism strength 1. Preference values are rounded examples from the paper, not newly estimated optima. These deterministic trajectories are not field data and have no sampling intervals. The graph shows the first 375 months; the download includes states through month 1000 at five-month intervals.</p>
    </div>}
  </div>;
}
