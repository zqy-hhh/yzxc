import { useState } from 'react'
import { ArrowRight, Building2, Calculator, Fan, Gauge, Lightbulb, Settings2, TrainFront, Zap } from 'lucide-react'
import Chart from '../components/Chart'
import { MetricCard, Notice, NumberField, PageHeader, Panel, Segmented, SliderField, SourceNote, StatusPill } from '../components/UI'
import { COLORS, formatNumber } from '../data'

export default function Operation({ navigate, notify }) {
  const [trains, setTrains] = useState(783)
  const [energy, setEnergy] = useState(2.1)
  const [years, setYears] = useState(50)
  const [factor, setFactor] = useState(0.742)
  const [chartMode, setChartMode] = useState('累计排放')
  const length = 3.07725
  const area = 16579.34
  const factorScale = factor / 0.742
  const annualEnergy = trains * energy * length * 365 / 1000
  const annualTraction = annualEnergy * factor
  const stationAnnual = 129555.50 / 50 * factorScale
  const stationTotal = stationAnnual * years
  const tractionTotal = annualTraction * years
  const systemAnnual = [stationAnnual * 0.5851, stationAnnual * 0.3119, stationAnnual * 0.103]
  const intensity = stationTotal / (area * years)

  const yearAxis = Array.from({ length: Math.floor(years / 10) + 1 }, (_, index) => index * 10).filter(year => year <= years)
  if (yearAxis.at(-1) !== years) yearAxis.push(years)
  const cumulativeOption = {
    color: [COLORS.green, COLORS.blue, COLORS.navy],
    tooltip: { trigger: 'axis', valueFormatter: value => `${formatNumber(value)} tCO₂e` },
    legend: { right: 0, top: 0, itemWidth: 15, itemHeight: 3, textStyle: { color: '#6f7f86', fontSize: 11 } },
    grid: { left: 62, right: 20, top: 42, bottom: 30 },
    xAxis: { type: 'category', name: '运营年份', data: yearAxis.map(year => `第 ${year} 年`), axisTick: { show: false }, axisLine: { lineStyle: { color: '#dce5e6' } }, axisLabel: { color: '#7b8a90' } },
    yAxis: { type: chartMode === '累计排放' ? 'value' : 'value', name: chartMode === '累计排放' ? 'tCO₂e' : 'tCO₂e/a', axisLabel: { color: '#819096', formatter: value => value >= 10000 ? `${value / 10000}万` : value }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    series: chartMode === '累计排放' ? [
      { name: '车站系统', type: 'line', smooth: true, data: yearAxis.map(year => stationAnnual * year), symbolSize: 6, lineStyle: { width: 3 }, areaStyle: { opacity: 0.06 } },
      { name: '区间牵引', type: 'line', smooth: true, data: yearAxis.map(year => annualTraction * year), symbolSize: 6, lineStyle: { width: 2 } },
      { name: '运营合计', type: 'line', smooth: true, data: yearAxis.map(year => (stationAnnual + annualTraction) * year), symbolSize: 6, lineStyle: { width: 2, type: 'dashed' } },
    ] : [
      { name: '车站系统', type: 'line', data: yearAxis.map(() => stationAnnual), symbolSize: 6, lineStyle: { width: 3 } },
      { name: '区间牵引', type: 'line', data: yearAxis.map(() => annualTraction), symbolSize: 6, lineStyle: { width: 2 } },
      { name: '运营合计', type: 'line', data: yearAxis.map(() => stationAnnual + annualTraction), symbolSize: 6, lineStyle: { width: 2, type: 'dashed' } },
    ],
  }

  const systemOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: params => `${params[0].name}<br/>${formatNumber(params[0].value)} tCO₂e/a` },
    grid: { left: 82, right: 36, top: 12, bottom: 30 },
    xAxis: { type: 'value', name: 'tCO₂e/a', splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } }, axisLabel: { color: '#819096' } },
    yAxis: { type: 'category', data: ['通风空调', '照明系统', '电梯扶梯'], axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: '#4b5f67' } },
    series: [{ type: 'bar', barWidth: 22, data: systemAnnual.map((value, index) => ({ value, itemStyle: { color: [COLORS.green, COLORS.blue, COLORS.amber][index], borderRadius: [0, 3, 3, 0] } })), label: { show: true, position: 'right', formatter: params => `${formatNumber(params.value)}  ·  ${[58.51, 31.19, 10.30][params.dataIndex]}%`, color: '#5f727a', fontSize: 11 } }],
  }

  return (
    <>
      <PageHeader eyebrow="04 · OPERATION LCA" title="运营阶段碳排放核算" description="联动列车牵引、通风空调、照明与扶梯系统，动态测算典型年及全运营期排放。" badge="参数实时联动" actions={<><button className="button secondary" onClick={() => notify('EnergyPlus 典型年能耗结果已接入（演示）。', 'info')}><Settings2 size={16} />接入 EnergyPlus</button><button className="button primary" onClick={() => navigate('lifecycle')}>汇总生命周期<ArrowRight size={16} /></button></>} />
      <div className="metrics-grid four-columns">
        <MetricCard label="区间年牵引排放" value={annualTraction} decimals={2} unit="tCO₂e/a" icon={TrainFront} delta={`${formatNumber(annualEnergy)} MWh/a`} hint="日均列次 × 单耗 × 里程" tone="blue" />
        <MetricCard label="车站年运营排放" value={stationAnnual} decimals={2} unit="tCO₂e/a" icon={Building2} delta="通风空调占 58.51%" hint="含照明与电梯扶梯" />
        <MetricCard label="运营期排放合计" value={stationTotal + tractionTotal} decimals={2} unit="tCO₂e" icon={Gauge} tone="green" delta={`${years} 年 · 车站 + 区间`} hint={`累计用电 ${formatNumber(annualEnergy * years)} MWh`} />
        <MetricCard label="车站运营碳强度" value={intensity} decimals={3} unit="tCO₂e/(m²·a)" icon={Zap} tone="amber" delta="文献对标约 0.16" hint={`建筑面积 ${formatNumber(area)} m²`} />
      </div>

      <div className="content-grid operation-control-grid">
        <Panel title="运营参数动态测算" subtitle="拖动滑杆，图表与指标将即时重算" action={<StatusPill dot>实时计算</StatusPill>}>
          <div className="slider-stack">
            <SliderField label="日均开行列次 n" value={trains} onChange={setTrains} min={300} max={1200} step={1} unit=" 列次/日" />
            <SliderField label="单位走行牵引能耗 q" value={energy} onChange={setEnergy} min={1.2} max={3.5} step={0.1} unit=" kWh/(车·km)" />
            <SliderField label="运营年限 T" value={years} onChange={setYears} min={10} max={100} step={5} unit=" 年" />
            <NumberField label="电网排放因子 EFgrid" value={factor} onChange={setFactor} min={0.1} max={1.2} step={0.001} unit="kgCO₂/kWh" hint="按运营年份与区域动态匹配" />
          </div>
          <div className="live-formula"><Calculator size={19} /><div><span>区间年用电量</span><strong>{trains} × {energy} × {length} × 365 ÷ 1000 = <b>{formatNumber(annualEnergy)} MWh</b></strong><small>年牵引排放 = {formatNumber(annualEnergy)} × {factor} = {formatNumber(annualTraction)} tCO₂e</small></div></div>
        </Panel>
        <Panel title="运营期排放路径" subtitle="车站系统与区间牵引的年度 / 累计排放" action={<Segmented small value={chartMode} onChange={setChartMode} options={['累计排放', '年度排放']} />}>
          <Chart option={cumulativeOption} height={337} />
        </Panel>
      </div>

      <div className="content-grid two-thirds">
        <Panel title="车站分系统年排放" subtitle="通风空调 / 照明 / 扶梯为 58.51% / 31.19% / 10.30%">
          <Chart option={systemOption} height={255} />
        </Panel>
        <Panel title="系统运行画像" subtitle="典型年能耗系数与设备运行建议">
          <div className="system-list">
            <div><span className="system-icon green"><Fan size={20} /></span><div><strong>通风空调</strong><p>58.51% · 高效机房与地热替代优先</p></div><b>{formatNumber(systemAnnual[0])}<small> t/a</small></b></div>
            <div><span className="system-icon blue"><Lightbulb size={20} /></span><div><strong>照明系统</strong><p>31.19% · 建议客流联动分区调光</p></div><b>{formatNumber(systemAnnual[1])}<small> t/a</small></b></div>
            <div><span className="system-icon amber"><Building2 size={20} /></span><div><strong>电梯扶梯</strong><p>10.30% · 建议变频与闲时待机</p></div><b>{formatNumber(systemAnnual[2])}<small> t/a</small></b></div>
          </div>
        </Panel>
      </div>
      <Notice title="核算边界说明">车站系统按单位面积年能耗法测算，区间牵引按“列次 × 单耗 × 里程”测算。二者可在本页并列展示，但与区域历史面板数据不可直接相加。</Notice>
      <SourceNote>公式与基准参数取自设计方案第 5 章；运营年限、列次、单耗与电网因子可在线调整。</SourceNote>
    </>
  )
}
