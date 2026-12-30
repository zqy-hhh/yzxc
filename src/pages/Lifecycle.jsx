import { useState } from 'react'
import { ArrowRight, Award, Building2, Download, Gauge, Layers3, Ruler, Target, TrainFront, TrendingDown } from 'lucide-react'
import * as XLSX from 'xlsx'
import Chart from '../components/Chart'
import { MetricCard, Notice, PageHeader, Panel, Segmented, SourceNote, StatusPill } from '../components/UI'
import { COLORS, formatNumber } from '../data'

const scopeData = {
  车站工程: { build: 52536.34, operation: 129555.50, operationRatio: 71.15, buildIntensity: 3.16, buildUnit: 'tCO₂e/m²', operationIntensity: 0.16, operationUnit: 'tCO₂e/(m²·a)', icon: Building2 },
  区间工程: { build: 39150.24, operation: 68519.00, operationRatio: 63.64, buildIntensity: 12.72, buildUnit: 'tCO₂e/m', operationIntensity: 1370.38, operationUnit: 'tCO₂e/a · 牵引', icon: Ruler },
}

export default function Lifecycle({ navigate, notify }) {
  const [scope, setScope] = useState('车站工程')
  const [comparison, setComparison] = useState('基准结构')
  const data = scopeData[scope]
  const total = data.build + data.operation
  const buildRatio = 100 - data.operationRatio
  const yearAxis = [0, 10, 20, 30, 40, 50]
  const buildDetails = scope === '车站工程' ? [48065.69, 4470.65] : [data.build * 0.9151, data.build * 0.0849]
  const operationDetails = scope === '车站工程' ? [data.operation * 0.5851, data.operation * 0.3119, data.operation * 0.103] : [data.operation]
  const labels = scope === '车站工程' ? ['建设 · 建材', '建设 · 机械', '运营 · 通风空调', '运营 · 照明', '运营 · 扶梯'] : ['建设 · 建材', '建设 · 机械', '运营 · 区间牵引']
  const values = [...buildDetails, ...operationDetails]
  const exportAnalysis = () => {
    const summary = XLSX.utils.aoa_to_sheet([['核算对象', scope], ['全生命周期总碳排_tCO2e', total], ['建设阶段碳排放_tCO2e', data.build], ['运营阶段碳排放_tCO2e', data.operation], ['运营阶段占比_%', data.operationRatio], ['建设单位强度', data.buildIntensity], ['强度单位', data.buildUnit]])
    const details = XLSX.utils.json_to_sheet(labels.map((label, index) => ({ 排放来源: label, 碳排放_tCO2e: values[index] })))
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, summary, '生命周期汇总')
    XLSX.utils.book_append_sheet(book, details, '排放来源明细')
    XLSX.writeFile(book, `${scope}_全生命周期分析.xlsx`)
    notify(`${scope}生命周期分析 Excel 已导出。`)
  }

  const pieOption = {
    color: [COLORS.navy, COLORS.green],
    tooltip: { trigger: 'item', formatter: params => `${params.name}<br/>${formatNumber(params.value)} tCO₂e · ${params.percent}%` },
    legend: { bottom: 4, left: 'center', icon: 'circle', itemWidth: 9, itemHeight: 9, textStyle: { color: '#66777e', fontSize: 11 } },
    series: [{ type: 'pie', radius: ['58%', '78%'], center: ['50%', '43%'], itemStyle: { borderColor: '#fff', borderWidth: 4, borderRadius: 4 }, label: { show: false }, data: [{ name: `运营阶段 · ${data.operationRatio}%`, value: data.operation }, { name: `建设阶段 · ${buildRatio.toFixed(2)}%`, value: data.build }] }],
    graphic: [{ type: 'text', left: 'center', top: '32%', style: { text: formatNumber(total), fill: '#17313b', fontSize: 22, fontWeight: 700 } }, { type: 'text', left: 'center', top: '44%', style: { text: 'tCO₂e · 50 年', fill: '#859298', fontSize: 11 } }],
  }

  const structureOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: params => `${params[0].name}<br/>${formatNumber(params[0].value)} tCO₂e` },
    grid: { left: 112, right: 46, top: 10, bottom: 28 },
    xAxis: { type: 'value', name: 'tCO₂e', axisLabel: { color: '#819096', formatter: value => `${value / 10000}万` }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    yAxis: { type: 'category', inverse: true, data: labels, axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: '#4b5f67', fontSize: 11 } },
    series: [{ type: 'bar', barWidth: 17, data: values.map((value, index) => ({ value, itemStyle: { color: index < 2 ? [COLORS.navy, '#65808d'][index] : [COLORS.green, COLORS.blue, COLORS.amber][index - 2], borderRadius: [0, 3, 3, 0] } })), label: { show: true, position: 'right', formatter: params => formatNumber(params.value), color: '#63767e', fontSize: 10 } }],
  }

  const cumulativeOption = {
    color: [COLORS.navy, COLORS.green],
    tooltip: { trigger: 'axis', valueFormatter: value => `${formatNumber(value)} tCO₂e` },
    legend: { right: 0, top: 0, itemWidth: 15, itemHeight: 3, textStyle: { fontSize: 11, color: '#6f7f86' } },
    grid: { left: 65, right: 20, top: 42, bottom: 30 },
    xAxis: { type: 'category', data: yearAxis.map(year => year === 0 ? '建成' : `${year} 年`), axisTick: { show: false }, axisLine: { lineStyle: { color: '#dce5e6' } }, axisLabel: { color: '#7b8a90' } },
    yAxis: { type: 'value', name: '累计排放 tCO₂e', axisLabel: { color: '#819096', formatter: value => `${value / 10000}万` }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    series: [{ name: '基准情景', type: 'line', smooth: true, symbolSize: 7, data: yearAxis.map(year => data.build + data.operation / 50 * year), lineStyle: { width: 3 }, areaStyle: { opacity: 0.05 } }, { name: '协同减排情景', type: 'line', smooth: true, symbolSize: 7, data: yearAxis.map(year => data.build + Math.max(0, data.operation / 50 - (scope === '车站工程' ? 646.06 : 205.56)) * year), lineStyle: { width: 3 }, areaStyle: { color: 'rgba(21,154,131,.08)' } }],
  }

  return (
    <>
      <PageHeader eyebrow="05 · LIFE CYCLE ASSESSMENT" title="全生命周期汇总分析" description="统一呈现建设期与 50 年运营期的排放结构、累计路径和单位碳强度。" badge="不混用区域历史口径" actions={<><Segmented value={scope} onChange={setScope} options={['车站工程', '区间工程']} /><button className="button secondary" onClick={exportAnalysis}><Download size={16} />导出分析</button></>} />
      <div className="metrics-grid four-columns">
        <MetricCard label="全生命周期总碳排" value={total} decimals={2} unit="tCO₂e" icon={Layers3} delta={`${scope} · 50 年`} hint="建设 + 运营阶段" />
        <MetricCard label="运营阶段排放占比" value={data.operationRatio} decimals={2} unit="%" icon={TrainFront} tone="green" delta="文献案例对标一致" hint={`建设阶段占 ${buildRatio.toFixed(2)}%`} progress={data.operationRatio} />
        <MetricCard label="建设阶段单位强度" value={data.buildIntensity} decimals={2} unit={data.buildUnit} icon={data.icon} tone="blue" delta="工程规模归一化" hint="支持不同线路横向对标" />
        <MetricCard label={scope === '车站工程' ? '运营年均碳强度' : '区间年牵引排放'} value={data.operationIntensity} decimals={scope === '车站工程' ? 2 : 2} unit={data.operationUnit} icon={Gauge} tone="amber" delta="单位能耗 × 动态因子" hint="可回溯至运营核算参数" />
      </div>

      <div className="content-grid lifecycle-grid">
        <Panel title="生命周期排放构成" subtitle={`${scope} · 建设与运营阶段占比`} action={<StatusPill>已锁定边界</StatusPill>}>
          <Chart option={pieOption} height={315} />
        </Panel>
        <Panel title="排放来源明细" subtitle="阶段—系统二级拆解，定位主要减排贡献项">
          <Chart option={structureOption} height={315} />
        </Panel>
      </div>

      <Panel title="50 年累计排放路径" subtitle="基准与协同减排情景对比；建设期排放在第 0 年计入" action={<Segmented small value={comparison} onChange={setComparison} options={['基准结构', '减排路径']} />}>
        <Chart option={cumulativeOption} height={310} />
      </Panel>

      <div className="insight-grid three-columns">
        <article className="insight-card"><span className="insight-number">01</span><span className="insight-icon green"><Target size={20} /></span><h3>运营期是减排主战场</h3><p>{scope}运营排放占 <strong>{data.operationRatio}%</strong>，应优先保障运营节能技术的投资与实施。</p><button onClick={() => navigate('scenarios')}>配置减排技术<ArrowRight size={15} /></button></article>
        <article className="insight-card"><span className="insight-number">02</span><span className="insight-icon blue"><Award size={20} /></span><h3>建设期聚焦建材隐含碳</h3><p>车站建材占建设阶段 <strong>91.51%</strong>，低碳水泥、钢筋替代与结构减量具有针对性。</p><button onClick={() => navigate('construction')}>查看建设明细<ArrowRight size={15} /></button></article>
        <article className="insight-card"><span className="insight-number">03</span><span className="insight-icon amber"><TrendingDown size={20} /></span><h3>协同组合具备累计效益</h3><p>推荐组合年减碳 <strong>646.06 tCO₂e</strong>，50 年累计减排约 32,303 tCO₂e。</p><button onClick={() => navigate('reports')}>对比多方案<ArrowRight size={15} /></button></article>
      </div>
      <Notice title="口径边界">本页为工程项目级“自下而上”LCA 核算，区域历史页为城市/线网级“自上而下”趋势分析。两者结果分开呈现、不可直接相加。</Notice>
      <SourceNote>北方某地铁 X 号线案例；车站运营 71.15%、区间运营 63.64%，具体公式见方案式 (1)—式 (8)。</SourceNote>
    </>
  )
}
