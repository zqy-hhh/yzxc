import { useState } from 'react'
import { BadgeDollarSign, Check, CheckCircle2, Download, Leaf, Save, SlidersHorizontal, TimerReset, TrendingDown } from 'lucide-react'
import * as XLSX from 'xlsx'
import Chart from '../components/Chart'
import { MetricCard, Notice, PageHeader, Panel, Segmented, SliderField, SourceNote, StatusPill } from '../components/UI'
import { formatNumber, technologies } from '../data'

const defaultRates = Object.fromEntries(technologies.map(item => [item.id, item.rate]))

export default function Scenarios({ navigate, notify }) {
  const [selected, setSelected] = useState(['geothermal', 'plant', 'traction'])
  const [rates, setRates] = useState(defaultRates)
  const [preset, setPreset] = useState('协同减排')
  const [scenarioName, setScenarioName] = useState('X 号线车站协同减排方案')
  const [expanded, setExpanded] = useState('plant')
  const activeTechs = technologies.filter(item => selected.includes(item.id))
  const annual = activeTechs.reduce((sum, item) => sum + item.reduction * rates[item.id] / item.rate, 0)
  const investment = activeTechs.reduce((sum, item) => sum + item.investment * rates[item.id] / item.rate, 0)
  const saving = activeTechs.reduce((sum, item) => sum + item.saving * rates[item.id] / item.rate, 0)
  const lifetime = annual * 50
  const reductionRate = annual / (129555.50 / 50) * 100
  const payback = saving ? investment / saving : 0

  const toggle = id => {
    setSelected(previous => previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id])
    setPreset('自定义')
  }
  const updateRate = (id, value) => { setRates(previous => ({ ...previous, [id]: value })); setSelected(previous => previous.includes(id) ? previous : [...previous, id]); setPreset('自定义') }
  const applyPreset = value => {
    setPreset(value)
    if (value === '基准情景') setSelected([])
    if (value === '协同减排') { setSelected(['geothermal', 'plant', 'traction']); setRates(defaultRates) }
    if (value === '深度低碳') { setSelected(technologies.map(item => item.id)); setRates(Object.fromEntries(technologies.map(item => [item.id, Math.min(item.rate * 1.25, 35)]))) }
  }

  const sorted = [...activeTechs].sort((a, b) => b.reduction * rates[b.id] / b.rate - a.reduction * rates[a.id] / a.rate)
  const exportScenario = () => {
    const details = XLSX.utils.json_to_sheet(activeTechs.map(item => ({ 技术名称: item.name, 技术类别: item.category, '节能率_%': rates[item.id], 年减碳量_tCO2e_a: item.reduction * rates[item.id] / item.rate, 投资_万元: item.investment * rates[item.id] / item.rate, 年节约费用_万元: item.saving * rates[item.id] / item.rate })))
    const summary = XLSX.utils.aoa_to_sheet([['情景名称', scenarioName], ['组合年减碳量_tCO2e_a', annual], ['50年累计减碳_tCO2e', lifetime], ['运营年排放降低_%', reductionRate], ['总投资_万元', investment], ['静态回收期_年', payback]])
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, summary, '情景汇总')
    XLSX.utils.book_append_sheet(book, details, '技术组合明细')
    const filename = scenarioName.replace(/[\\/:*?"<>|]/g, '_').trim() || '减排情景'
    XLSX.writeFile(book, `${filename}.xlsx`)
    notify('当前技术组合与测算结果 Excel 已导出。')
  }
  const contributionOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: params => `${params[0].name}<br/>年减碳量：${formatNumber(params[0].value)} tCO₂e` },
    grid: { left: 90, right: 52, top: 10, bottom: 30 },
    xAxis: { type: 'value', name: 'tCO₂e/a', splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } }, axisLabel: { color: '#819096' } },
    yAxis: { type: 'category', inverse: true, data: sorted.map(item => item.short), axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: '#4b5f67' } },
    series: [{ type: 'bar', barWidth: 20, data: sorted.map(item => ({ value: item.reduction * rates[item.id] / item.rate, itemStyle: { color: item.color, borderRadius: [0, 3, 3, 0] } })), label: { show: true, position: 'right', formatter: params => formatNumber(params.value), color: '#5f727a', fontSize: 11 }, showBackground: true, backgroundStyle: { color: '#f3f6f7' } }],
  }

  return (
    <>
      <PageHeader eyebrow="06 · DECARBONIZATION SCENARIO" title="减排技术情景模拟" description="叠加浅层地热、高效机房、牵引节能等技术，实时权衡减碳贡献、投资与回收期。" badge="What-if 动态模拟" actions={<><button className="button secondary" onClick={exportScenario}><Download size={16} />导出情景</button><button className="button primary" onClick={() => { notify(`情景“${scenarioName}”已保存。`); navigate('reports') }}><Save size={16} />保存并对比</button></>} />
      <div className="scenario-toolbar">
        <label><span>情景名称</span><input value={scenarioName} onChange={event => setScenarioName(event.target.value)} /></label>
        <div><span>快速方案</span><Segmented value={preset} onChange={applyPreset} options={['基准情景', '协同减排', '深度低碳', '自定义']} /></div>
      </div>
      <div className="metrics-grid four-columns">
        <MetricCard label="组合年减碳量" value={annual} decimals={2} unit="tCO₂e/a" icon={Leaf} delta={`运营年排放降低 ${reductionRate.toFixed(2)}%`} deltaType="down" hint={`${selected.length} 项技术协同`} />
        <MetricCard label="50 年累计减碳" value={lifetime} decimals={0} unit="tCO₂e" icon={TrendingDown} tone="blue" delta="未折现静态测算" hint="与基准路径对比" />
        <MetricCard label="技术组合总投资" value={investment} decimals={1} unit="万元" icon={BadgeDollarSign} tone="amber" delta={`年节约费用 ${formatNumber(saving, 1)} 万元`} hint="演示经济参数，可编辑" />
        <MetricCard label="静态投资回收期" value={payback} decimals={1} unit="年" icon={TimerReset} tone="green" delta={payback && payback < 15 ? '经济性良好' : '需优化技术组合'} hint="总投资 ÷ 年节约费用" />
      </div>

      <div className="content-grid scenario-layout">
        <Panel title="减排技术库" subtitle="勾选技术并展开调整节能率；减排量与投资按比例联动" action={<StatusPill tone="blue">{selected.length} / {technologies.length} 已选</StatusPill>}>
          <div className="technology-list">
            {technologies.map(item => {
              const checked = selected.includes(item.id)
              const isExpanded = expanded === item.id
              const currentReduction = item.reduction * rates[item.id] / item.rate
              return <article key={item.id} className={`technology-item ${checked ? 'selected' : ''} ${isExpanded ? 'expanded' : ''}`}>
                <div className="technology-main">
                  <button className={`check-control ${checked ? 'checked' : ''}`} onClick={() => toggle(item.id)} aria-label={`选择${item.name}`}>{checked && <Check size={14} />}</button>
                  <span className="technology-color" style={{ background: item.color }} />
                  <button className="technology-copy" onClick={() => setExpanded(isExpanded ? null : item.id)}><span><strong>{item.name}</strong><StatusPill tone="gray">{item.category}</StatusPill></span><p>{item.description}</p></button>
                  <div className="technology-result"><strong>{formatNumber(currentReduction)}</strong><span>tCO₂e/a</span></div>
                  <button className="technology-expand" onClick={() => setExpanded(isExpanded ? null : item.id)}><SlidersHorizontal size={16} /></button>
                </div>
                {isExpanded && <div className="technology-control"><SliderField label="技术节能率" value={Number(rates[item.id].toFixed(1))} onChange={value => updateRate(item.id, value)} min={0} max={35} step={0.5} unit="%" /><div><span>单位投资<strong>{formatNumber(item.investment * rates[item.id] / item.rate, 1)} 万元</strong></span><span>年节约费用<strong>{formatNumber(item.saving * rates[item.id] / item.rate, 1)} 万元</strong></span></div></div>}
              </article>
            })}
          </div>
        </Panel>
        <div className="scenario-side-stack">
          <Panel title="技术减碳贡献" subtitle="按当前节能率排序">
            {activeTechs.length ? <Chart option={contributionOption} height={270} /> : <div className="empty-chart"><Leaf size={32} /><strong>尚未选择减排技术</strong><p>从左侧技术库勾选后开始模拟。</p></div>}
          </Panel>
          <Panel title="组合决策建议" subtitle="基于减排效率与投资强度综合判断">
            <div className="decision-score"><div className="score-ring" style={{ '--score': `${Math.min(95, 55 + selected.length * 9)}%` }}><strong>{Math.min(95, 55 + selected.length * 9)}</strong><span>综合评分</span></div><div><StatusPill tone={selected.length ? 'green' : 'gray'}>{selected.length ? '推荐实施' : '基准方案'}</StatusPill><p>{selected.length ? '技术覆盖车站能源与列车运行，具备跨系统协同减碳效益。' : '当前维持既有运行方式，不产生新增减排量。'}</p></div></div>
            <div className="decision-list"><span><CheckCircle2 size={15} />优先实施高效制冷机房</span><span><CheckCircle2 size={15} />同步优化列车牵引策略</span><span><CheckCircle2 size={15} />分年度核查实际减排绩效</span></div>
          </Panel>
        </div>
      </div>
      <Notice title="模拟假设">技术年减碳量按节能率线性缩放，投资与节约费用采用演示经济参数；实际工程需结合设备选型、能源价格与折现率开展全成本评价。</Notice>
      <SourceNote>浅层地热 181.40、高效机房 259.10、牵引节能 205.56 tCO₂e/a 为方案算例；其余技术用于交互扩展演示。</SourceNote>
    </>
  )
}
