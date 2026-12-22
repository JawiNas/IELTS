export type ChartData = { kind: string; label: string; x?: string[]; max?: number; series?: { name: string; v: number[] }[]; steps?: string[] }
const C = ['var(--c1)', 'var(--c2)', 'var(--c3)']

export function Chart({ d }: { d: ChartData }) {
  if (d.kind === 'process') return <figure className="chart"><figcaption>{d.label}</figcaption><ol className="steps">{d.steps!.map((s, i) => <li key={i}><b>{i + 1}</b>{s}</li>)}</ol></figure>
  if (d.kind === 'maps') return <figure className="chart"><figcaption>{d.label}</figcaption><div className="maps"><Village /><Village now /></div></figure>
  if (d.kind === 'bars') return (
    <figure className="chart"><figcaption>{d.label}</figcaption>
      {d.x!.map((x, i) => <div className="bgroup" key={x}><b>{x}</b>{d.series!.map((s, k) => <div className="brow" key={s.name}><span>{s.name}</span><i style={{ width: `${(s.v[i] / d.max!) * 60}%`, background: C[k] }} /><em style={{ '--w': `${(s.v[i] / d.max!) * 60}%` } as React.CSSProperties}>{s.v[i]}</em></div>)}</div>)}
    </figure>)
  const W = 590, H = 300, l = 34, r = 148, t = 16, b = 28, X = (i: number) => l + (i / (d.x!.length - 1)) * (W - l - r), Y = (v: number) => t + (1 - v / d.max!) * (H - t - b)
  return (
    <figure className="chart"><figcaption>{d.label}</figcaption><div className="scroll"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={d.series!.map(s => `${s.name}: ${s.v.map((v, i) => `${d.x![i]} ${v}%`).join(', ')}`).join('. ')}>
      {[0, 20, 40, 60].map(v => <g key={v}><line x1={l} x2={W - r} y1={Y(v)} y2={Y(v)} stroke="var(--line)" /><text x={l - 8} y={Y(v) + 4} textAnchor="end">{v}</text></g>)}
      {d.x!.map((x, i) => <text key={x} x={X(i)} y={H - 6} textAnchor="middle">{x}</text>)}
      {d.series!.map((s, k) => <g key={s.name} className="ln"><polyline pathLength={1} points={s.v.map((v, i) => `${X(i)},${Y(v)}`).join(' ')} fill="none" stroke={C[k]} strokeWidth={3} strokeLinejoin="round" />
        {s.v.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r={4} fill={C[k]} />)}
        {[0, 3].map(i => <text key={i} x={X(i)} y={Y(s.v[i]) - 10} textAnchor="middle" className="v">{s.v[i]}</text>)}
        <text x={W - r + 12} y={Y(s.v.at(-1)!) + (k === 0 ? 12 : k === 1 ? -2 : 4)} className="v">{s.v.at(-1)} {s.name}</text></g>)}
    </svg></div></figure>)
}

const Village = ({ now }: { now?: boolean }) => (
  <svg viewBox="0 0 260 200" role="img" aria-label={now ? 'Today: houses in the north-west, a longer road, a hotel in the north-east with a car park south of it, a marina in the west, and a café on the beach' : '1995: houses in the north-west, a short road, farmland in the east, a fishing port in the west, and a beach'}>
    <rect width="260" height="200" fill="var(--soft)" /><rect y="160" width="260" height="40" fill="#bcdcf5" /><rect x="72" y="138" width="188" height="24" fill="#f3dfae" />
    <text x="10" y="18" className="v">{now ? 'Today' : '1995'}</text><text x="238" y="18" className="v">N ↑</text>
    {[14, 38, 62, 86].map(x => <path key={x} d={`M${x} 50v-12l9-8 9 8v12z`} fill="#fff" stroke="#0d2a1e" />)}<text x="34" y="66">Houses</text>
    <rect x="0" y="80" width={now ? 214 : 108} height="9" fill="#5c6475" /><text x="40" y="104">Road</text>
    {now ? <><Box x={164} y={30} w={84} h={40} t="Hotel" /><Box x={164} y={96} w={84} h={30} t="Car park" /><Box x={10} y={122} w={58} h={54} t="Marina" /><Box x={96} y={128} w={46} h={24} t="Café" /></>
      : <><Box x={146} y={30} w={102} h={98} t="Farmland" f="#cfe6b8" /><Box x={10} y={122} w={58} h={54} t="Port" /></>}
    <text x="176" y="154" className="d">Beach</text><text x="150" y="186" className="d">Sea</text>
  </svg>)
const Box = ({ x, y, w, h, t, f = '#fff' }: { x: number; y: number; w: number; h: number; t: string; f?: string }) => <g><rect x={x} y={y} width={w} height={h} fill={f} stroke="#0d2a1e" /><text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" className="d">{t}</text></g>
