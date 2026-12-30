import { useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Download, FileSpreadsheet, Globe2, Leaf, Network, TrendingUp } from 'lucide-react'
import * as XLSX from 'xlsx'
import Chart from '../components/Chart'
import { Notice, PageHeader, Panel, Segmented, SelectField, SourceNote, StatusPill } from '../components/UI'
import { COLORS, formatNumber, historyData, regionalFactors, stationRanking } from '../data'

function quadraticRegression(xs, ys) {
  const n = xs.length
  if (n < 3) {
    const slope = (ys.at(-1) - ys[0]) / ((xs.at(-1) - xs[0]) || 1)
    return [ys[0] - slope * xs[0], slope, 0]
  }
  const sum = power => xs.reduce((total, value) => total + Math.pow(value, power), 0)
  const [sx, sx2, sx3, sx4] = [sum(1), sum(2), sum(3), sum(4)]
  const sy = ys.reduce((a, b) => a + b, 0)
  const sxy = xs.reduce((total, value, index) => total + value * ys[index], 0)
  const sx2y = xs.reduce((total, value, index) => total + value * value * ys[index], 0)
  const matrix = [[n, sx, sx2, sy], [sx, sx2, sx3, sxy], [sx2, sx3, sx4, sx2y]]
  for (let i = 0; i < 3; i++) {
    const pivot = matrix[i][i]
    for (let j = i; j < 4; j++) matrix[i][j] /= pivot
    for (let k = 0; k < 3; k++) {
      if (k === i) continue
      const factor = matrix[k][i]
      for (let j = i; j < 4; j++) matrix[k][j] -= factor * matrix[i][j]
    }
  }
  return matrix.map(row => row[3])
}

const cityProfiles = {
  重庆: [82, 76, 48, 80, 58, 86],
  成都: [68, 62, 65, 52, 44, 63],
  上海: [91, 54, 78, 38, 52, 35],
  北京: [86, 48, 82, 34, 61, 28],
}
const regionConfig = {
  重庆市: { scale: 1, efficiency: 1, note: '方案所列文献序列' },
  成都市: { scale: 0.78, efficiency: 1.16, note: '交互映射演示' },
  上海市: { scale: 2.3, efficiency: 1.28, note: '交互映射演示' },
}

export default function History({ notify }) {
  const [region, setRegion] = useState('重庆市')
  const [start, setStart] = useState(2015)
  const [end, setEnd] = useState(2023)
  const [metric, setMetric] = useState('排放总量 + 碳效率')
  const [structure, setStructure] = useState('区域电网因子')
  const [cities, setCities] = useState(['重庆', '成都', '上海'])
  const [rankMetric, setRankMetric] = useState('碳强度')
  const startIndex = historyData.years.indexOf(start)
  const endIndex = historyData.years.indexOf(end)
  const years = historyData.years.slice(startIndex, endIndex + 1)
  const config = regionConfig[region]
  const emissions = historyData.emissions.slice(startIndex, endIndex + 1).map(value => value * config.scale)
  const efficiency = historyData.efficiency.slice(startIndex, endIndex + 1).map(value => value * config.efficiency)
  const gdp = historyData.gdpIndex.slice(startIndex, endIndex + 1)
  const grid = historyData.gridFactor.slice(startIndex, endIndex + 1)
  const intervals = Math.max(1, endIndex - startIndex)
  const emissionCagr = (Math.pow(emissions.at(-1) / emissions[0], 1 / intervals) - 1) * 100
  const gdpCagr = (Math.pow(gdp.at(-1) / gdp[0], 1 / intervals) - 1) * 100
  const elasticity = emissionCagr / gdpCagr
  const emissionChange = (emissions.at(-1) / emissions[0] - 1) * 100
  const efficiencyChange = (efficiency.at(-1) / efficiency[0] - 1) * 100
  const tapioType = gdpCagr > 0 && emissionCagr < 0 ? '强脱钩' : elasticity < 0.8 ? '弱脱钩' : elasticity <= 1.2 ? '增长连接' : '扩张性负脱钩'

  const trendSeries = metric === '排放总量 + 碳效率' ? [
    { name: '碳排放量', type: 'line', smooth: true, data: emissions, symbolSize: 7, lineStyle: { width: 3 }, areaStyle: { color: 'rgba(76,136,165,.08)' } },
    { name: '碳效率', type: 'line', yAxisIndex: 1, smooth: true, data: efficiency, symbolSize: 7, lineStyle: { width: 3 } },
  ] : metric === '碳强度' ? [
    { name: '碳强度（排放 / GDP 指数）', type: 'line', smooth: true, data: emissions.map((value, index) => value / gdp[index] * 100), symbolSize: 7, lineStyle: { width: 3 }, areaStyle: { color: 'rgba(21,154,131,.08)' } },
  ] : [
    { name: '碳排放量', type: 'line', smooth: true, data: emissions, symbolSize: 7, lineStyle: { width: 3 } },
    { name: '区域电网因子', type: 'line', yAxisIndex: 1, smooth: true, data: grid, symbolSize: 7, lineStyle: { width: 3, type: 'dashed' } },
  ]
  const trendOption = {
    color: metric === '排放总量 + 碳效率' ? [COLORS.blue, COLORS.green] : [COLORS.green, COLORS.amber],
    tooltip: { trigger: 'axis' },
    legend: { right: 0, top: 0, textStyle: { color: '#6f7f86', fontSize: 11 } },
    grid: { left: 56, right: 58, top: 44, bottom: 32 },
    xAxis: { type: 'category', data: years, boundaryGap: false, axisTick: { show: false }, axisLine: { lineStyle: { color: '#dce5e6' } }, axisLabel: { color: '#7b8a90' } },
    yAxis: [{ type: 'value', name: metric === '碳强度' ? '指数化碳强度' : '碳排放量 / 万t', axisLabel: { color: '#819096' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } }, { type: 'value', name: metric === '电网因子对照' ? 'kgCO₂/kWh' : '万人次/t', show: metric !== '碳强度', min: 0, axisLabel: { color: '#819096' }, splitLine: { show: false } }],
    series: trendSeries,
  }

  const [beta0, beta1, beta2] = quadraticRegression(gdp, emissions)
  const minGdp = Math.min(...gdp)
  const maxGdp = Math.max(...gdp)
  const fitPoints = Array.from({ length: 40 }, (_, index) => {
    const x = minGdp + (maxGdp - minGdp) * index / 39
    return [x, beta0 + beta1 * x + beta2 * x * x]
  })
  const ekcOption = {
    color: [COLORS.blue, COLORS.green],
    tooltip: { trigger: 'item', formatter: params => params.seriesType === 'scatter' ? `${params.data[2]} 年<br/>GDP 指数：${formatNumber(params.data[0], 1)}<br/>碳排放：${formatNumber(params.data[1])} 万t` : `拟合值：${formatNumber(params.data[1])} 万t` },
    legend: { right: 0, top: 0, textStyle: { fontSize: 11, color: '#6f7f86' } },
    grid: { left: 55, right: 22, top: 43, bottom: 44 },
    xAxis: { type: 'value', name: 'GDP 指数（2015=100）', min: minGdp - 4, max: maxGdp + 4, axisLabel: { color: '#819096' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    yAxis: { type: 'value', name: '碳排放 / 万t', axisLabel: { color: '#819096' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    series: [{ name: '年度观测值', type: 'scatter', symbolSize: 10, data: gdp.map((value, index) => [value, emissions[index], years[index]]) }, { name: '二次多项式拟合', type: 'line', smooth: true, showSymbol: false, data: fitPoints, lineStyle: { width: 3 } }],
  }

  const tapioPoints = years.slice(1).map((year, index) => {
    const actualIndex = index + 1
    const gdpGrowth = (gdp[actualIndex] / gdp[actualIndex - 1] - 1) * 100
    const carbonGrowth = (emissions[actualIndex] / emissions[actualIndex - 1] - 1) * 100
    const e = carbonGrowth / gdpGrowth
    const color = carbonGrowth < 0 && gdpGrowth > 0 ? COLORS.green : e < 0.8 ? COLORS.greenLight : e <= 1.2 ? COLORS.amber : COLORS.red
    return { value: [gdpGrowth, carbonGrowth, year, e], itemStyle: { color } }
  })
  const tapioOption = {
    tooltip: { trigger: 'item', formatter: params => `${params.value[2]} 年<br/>GDP 增速：${formatNumber(params.value[0])}%<br/>碳排增速：${formatNumber(params.value[1])}%<br/>Tapio 弹性：${formatNumber(params.value[3])}` },
    grid: { left: 55, right: 24, top: 25, bottom: 46 },
    xAxis: { type: 'value', name: 'GDP 增速 gGDP / %', axisLabel: { color: '#819096' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    yAxis: { type: 'value', name: '碳排增速 gC / %', axisLabel: { color: '#819096' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    series: [{ type: 'scatter', symbolSize: 14, data: tapioPoints, label: { show: true, position: 'top', formatter: params => params.value[2], fontSize: 9, color: '#6c7c83' }, markLine: { silent: true, symbol: 'none', lineStyle: { color: '#9eacb1', type: 'solid' }, label: { show: false }, data: [{ xAxis: 0 }, { yAxis: 0 }] }, markArea: { silent: true, itemStyle: { color: 'rgba(21,154,131,.035)' }, data: [[{ xAxis: 0, yAxis: -20 }, { xAxis: 20, yAxis: 0 }]] } }],
  }

  const structureData = structure === '区域电网因子' ? regionalFactors : structure === '运营能耗结构' ? [{ name: '牵引能耗', value: 40 }, { name: '动力设备', value: 53 }, { name: '照明系统', value: 7 }] : regionalFactors.map((item, index) => ({ name: item.name, value: [22, 8, 24, 13, 10, 12, 11][index] }))
  const structureOption = {
    color: [COLORS.navy, COLORS.blue, COLORS.green, COLORS.greenLight, COLORS.amber, '#8c9eb7', '#a4b2b7'],
    tooltip: { trigger: 'item', formatter: params => `${params.name}<br/>${params.value}${structure === '区域电网因子' ? ' kgCO₂/kWh' : '%'} · ${params.percent}%` },
    legend: { orient: 'vertical', right: 0, top: 'center', icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { color: '#64767e', fontSize: 10 } },
    series: [{ type: 'pie', radius: ['48%', '72%'], center: ['35%', '50%'], itemStyle: { borderColor: '#fff', borderWidth: 3, borderRadius: 3 }, label: { show: false }, data: structureData }],
  }

  const radarOption = {
    color: [COLORS.green, COLORS.blue, COLORS.amber, '#8c9eb7'],
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, left: 'center', icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { color: '#64767e', fontSize: 10 } },
    radar: { center: ['50%', '46%'], radius: '65%', splitNumber: 4, indicator: ['排放总量', '碳强度', '碳效率', '脱钩表现', '电网因子', '气候负担'].map(name => ({ name, max: 100 })), axisName: { color: '#5f727a', fontSize: 10 }, splitArea: { areaStyle: { color: ['#fbfcfc', '#f4f7f7'] } }, axisLine: { lineStyle: { color: '#dce5e6' } }, splitLine: { lineStyle: { color: '#dce5e6' } } },
    series: [{ type: 'radar', symbolSize: 5, data: cities.map(city => ({ name: city, value: cityProfiles[city], areaStyle: { opacity: 0.08 }, lineStyle: { width: 2 } })) }],
  }

  const rankData = stationRanking.map((item, index) => ({ name: item.name, value: rankMetric === '碳强度' ? item.value : rankMetric === '排放总量' ? [1.82, 2.15, 2.68, 3.14, 3.86, 4.22][index] : [2.82, 2.64, 2.48, 2.21, 1.96, 1.74][index] })).sort((a, b) => rankMetric === '碳效率' ? b.value - a.value : a.value - b.value)
  const rankUnit = rankMetric === '碳强度' ? 'tCO₂e/(万人·km)' : rankMetric === '排放总量' ? '万tCO₂e' : '万人次/t'
  const rankOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: params => `${params[0].name}<br/>${params[0].value} ${rankUnit}` },
    grid: { left: 78, right: 45, top: 15, bottom: 38 },
    xAxis: { type: 'value', name: rankUnit, axisLabel: { color: '#819096' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    yAxis: { type: 'category', data: rankData.map(item => item.name), axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: '#4b5f67' } },
    series: [{ type: 'bar', barWidth: 15, data: rankData.map(item => ({ value: item.value, itemStyle: { color: rankMetric === '碳强度' && item.value > 0.16 ? COLORS.red : COLORS.green, borderRadius: [0, 3, 3, 0] } })), label: { show: true, position: 'right', color: '#5f727a', fontSize: 10 }, markLine: rankMetric === '碳强度' ? { silent: true, symbol: 'none', data: [{ xAxis: 0.16, name: '基准' }], lineStyle: { color: COLORS.amber, type: 'dashed' }, label: { formatter: '基准 0.16', color: '#9b7739', fontSize: 10 } } : undefined }],
  }

  const lmdiOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: params => { const index = params[0].dataIndex; return `${params[0].name}<br/>贡献：${[42.6, 8.3, -12.7, -4.04, 34.16][index]} 万tCO₂e` } },
    grid: { left: 48, right: 18, top: 20, bottom: 35 },
    xAxis: { type: 'category', data: ['经济规模', '运输结构', '能源强度', '能源结构', '累计变化'], axisTick: { show: false }, axisLabel: { color: '#66777e', fontSize: 10 } },
    yAxis: { type: 'value', name: 'ΔC / 万t', axisLabel: { color: '#819096' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    series: [{ type: 'bar', stack: 'lmdi', itemStyle: { color: 'transparent' }, data: [0, 42.6, 38.2, 34.16, 0], silent: true }, { type: 'bar', stack: 'lmdi', barMaxWidth: 40, data: [42.6, 8.3, 12.7, 4.04, 34.16].map((value, index) => ({ value, itemStyle: { color: index === 4 ? COLORS.navy : index > 1 ? COLORS.green : COLORS.blue, borderRadius: [3, 3, 0, 0] } })), label: { show: true, position: 'top', formatter: params => ['+42.60', '+8.30', '−12.70', '−4.04', '+34.16'][params.dataIndex], color: '#5f727a', fontSize: 10 } }],
  }

  const toggleCity = city => {
    if (cities.includes(city) && cities.length === 1) return
    setCities(previous => previous.includes(city) ? previous.filter(item => item !== city) : [...previous, city])
  }
  const changeStart = value => {
    const year = Number(value)
    setStart(year)
    if (year >= end) setEnd(year + 1)
  }
  const exportHistory = () => {
    try {
      const rows = years.map((year, index) => ({ 地域: region, 年份: year, 碳排放量_万t: emissions[index], 碳效率_万人次每t: efficiency[index], GDP指数_2015等于100: gdp[index], 区域电网因子: grid[index], 数据口径: config.note }))
      const sheet = XLSX.utils.json_to_sheet(rows)
      const book = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(book, sheet, '区域历史面板')
      notify(`正在下载 ${region}_${start}-${end}_历史综合分析.xlsx`)
      XLSX.writeFile(book, `${region}_${start}-${end}_历史综合分析.xlsx`)
    } catch {
      notify('面板导出失败，请检查浏览器下载权限后重试。', 'info')
    }
  }

  return (
    <>
      <PageHeader eyebrow="09 · REGIONAL HISTORICAL INTELLIGENCE" title="区域 · 站点 · 年份历史综合分析" description="以三维面板数据回答排放是否下降、经济是否增长，以及二者是否实现脱钩。" badge="城市 / 线网级 · 独立口径" actions={<><button className="button secondary" onClick={exportHistory}><FileSpreadsheet size={16} />导出面板</button><button className="button primary" onClick={() => notify('历史综合分析简报已生成，可在浏览器打印中另存为 PDF。')}><Download size={16} />生成分析简报</button></>} />
      <div className="history-filter-bar">
        <SelectField label="地域 R" value={region} onChange={setRegion} options={Object.keys(regionConfig)} />
        <SelectField label="起始年份 T₀" value={start} onChange={changeStart} options={historyData.years.slice(0, -1)} />
        <span className="filter-arrow"><ArrowRight size={16} /></span>
        <SelectField label="结束年份 T₁" value={end} onChange={value => setEnd(Number(value))} options={historyData.years.filter(year => year > start)} />
        <SelectField label="指标口径 M" value={metric} onChange={setMetric} options={['排放总量 + 碳效率', '碳强度', '电网因子对照']} className="metric-filter" />
        <div className="filter-summary"><Globe2 size={17} /><div><small>当前分析样本</small><strong>{region} · {end - start + 1} 年 · {config.note}</strong></div></div>
      </div>

      <div className="history-conclusion-grid">
        <article className="history-conclusion"><span className="conclusion-icon red"><TrendingUp size={22} /></span><div><small>排放降没降？</small><strong>排放持续上升</strong><p>{start}→{end} 累计增长 <b>{formatNumber(emissionChange, 1)}%</b>，年均变化 {formatNumber(emissionCagr)}%。</p></div><StatusPill tone="red">未达峰</StatusPill></article>
        <article className="history-conclusion"><span className="conclusion-icon blue"><TrendingUp size={22} /></span><div><small>经济升没升？</small><strong>GDP 指数持续增长</strong><p>区间年均增长 <b>{formatNumber(gdpCagr)}%</b>，运输与经济规模保持扩张。</p></div><StatusPill tone="blue">增长</StatusPill></article>
        <article className="history-conclusion"><span className="conclusion-icon amber"><Network size={22} /></span><div><small>二者是否脱钩？</small><strong>{tapioType}</strong><p>Tapio 弹性 e = <b>{formatNumber(elasticity)}</b>，排放增速快于经济增速。</p></div><StatusPill tone="amber">需干预</StatusPill></article>
      </div>

      <Panel title="排放总量与碳效率逐年趋势" subtitle={`${region} · ${start}—${end} · 悬停查看逐年数值与指标变化`} action={<StatusPill tone={emissionCagr < 0 ? 'green' : 'red'}>{emissionCagr < 0 ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}{formatNumber(Math.abs(emissionCagr))}% / 年</StatusPill>}>
        <Chart option={trendOption} height={335} />
      </Panel>

      <div className="content-grid history-two-charts">
        <Panel title="排放—经济耦合曲线（EKC）" subtitle={`二次拟合：β₂ = ${beta2.toFixed(5)} · ${beta2 < 0 ? '存在倒 U 型迹象' : '仍处于排放随经济上升阶段'}`} action={<StatusPill tone={beta2 < 0 ? 'green' : 'amber'}>{beta2 < 0 ? '倒 U 型' : '正向扩张'}</StatusPill>}>
          <Chart option={ekcOption} height={330} />
        </Panel>
        <Panel title="经济—碳排脱钩诊断" subtitle="横轴 GDP 增速 · 纵轴碳排增速 · 每点为相邻年份区间" action={<StatusPill tone="amber">{tapioType}</StatusPill>}>
          <Chart option={tapioOption} height={330} />
        </Panel>
      </div>

      <div className="content-grid history-two-charts">
        <Panel title="结构与份额占比" subtitle={structure === '区域电网因子' ? '2023 年区域电网排放因子相对份额' : structure === '运营能耗结构' ? '牵引 / 动力 / 照明能耗结构参考' : '区域排放份额演示'} action={<Segmented small value={structure} onChange={setStructure} options={['区域电网因子', '运营能耗结构', '地域排放份额']} />}>
          <Chart option={structureOption} height={305} />
        </Panel>
        <Panel title="城市多维综合画像" subtitle="6 维归一化对比 · 点击标签切换城市" action={<div className="city-checks">{Object.keys(cityProfiles).map(city => <button key={city} className={cities.includes(city) ? 'active' : ''} onClick={() => toggleCity(city)}>{city}</button>)}</div>}>
          <Chart option={radarOption} height={305} />
        </Panel>
      </div>

      <div className="content-grid history-two-charts">
        <Panel title="站点横向排名与基准对标" subtitle="红色站点高于 0.16 碳强度基准 · 站点数据为画像演示" action={<Segmented small value={rankMetric} onChange={setRankMetric} options={['碳强度', '排放总量', '碳效率']} />}>
          <Chart option={rankOption} height={310} />
        </Panel>
        <Panel title="碳排放变动归因（LMDI）" subtitle={`${start}→${end} · 经济 / 结构 / 强度 / 能源结构四因素分解`} action={<StatusPill tone="blue">无残差分解</StatusPill>}>
          <Chart option={lmdiOption} height={310} />
        </Panel>
      </div>

      <section className="history-final-conclusion">
        <div className="final-conclusion-label"><span><Leaf size={22} /></span><small>自动生成结论卡</small></div>
        <div><h2>{start}→{end}：排放上升、经济增长，处于“{tapioType}”阶段</h2><p>{region}样本期碳排放累计变化 {formatNumber(emissionChange, 1)}%，碳效率变化 {formatNumber(efficiencyChange, 1)}%；GDP 指数年均增长 {formatNumber(gdpCagr)}%。建议优先推进能源结构优化、车站通风空调节能与气候适应技术，并建立分年度区域电网因子动态匹配机制。</p></div>
        <button className="button on-dark" onClick={exportHistory}>导出结论与数据<Download size={16} /></button>
      </section>
      <Notice title="数据与结论边界">重庆碳排放与碳效率采用方案所列文献序列，区域电网因子采用方案列示值；GDP 指数、其他城市映射、站点排名、城市雷达及 LMDI 数值为交互演示，正式结论须接入统计年鉴与运营面板库复核。</Notice>
      <SourceNote>侯雨含等《中国铁路》2025、生态环境部公告（按设计方案转录）。本页结果不可与工程级 LCA 结果直接相加。</SourceNote>
    </>
  )
}
