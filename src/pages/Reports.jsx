import { useState } from 'react'
import { BarChart3, Check, ChevronRight, Download, FileSpreadsheet, FileText, Leaf, Printer, Scale, ShieldCheck } from 'lucide-react'
import * as XLSX from 'xlsx'
import Chart from '../components/Chart'
import { MetricCard, Notice, PageHeader, Panel, StatusPill } from '../components/UI'
import { COLORS, formatNumber, reportSections, scenarioComparison } from '../data'

export default function Reports({ notify }) {
  const [selected, setSelected] = useState(['A', 'B', 'C'])
  const [sections, setSections] = useState(reportSections.map(item => item.id))
  const [reportTitle, setReportTitle] = useState('X 号线车站全生命周期碳排放核算与减排建议书')
  const scenarios = scenarioComparison.filter(item => selected.includes(item.id))
  const toggleScenario = id => setSelected(previous => previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id])
  const toggleSection = id => setSections(previous => previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id])
  const best = scenarioComparison[2]

  const comparisonOption = {
    color: [COLORS.navy, COLORS.green],
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { right: 0, top: 0, textStyle: { color: '#6f7f86', fontSize: 11 } },
    grid: { left: 56, right: 48, top: 45, bottom: 32 },
    xAxis: { type: 'category', data: scenarios.map(item => `${item.id} · ${item.name}`), axisTick: { show: false }, axisLine: { lineStyle: { color: '#dce5e6' } }, axisLabel: { color: '#5f727a' } },
    yAxis: [{ type: 'value', name: '总碳排 / 万tCO₂e', min: 0, max: 20, axisLabel: { color: '#819096' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } }, { type: 'value', name: '减排率 / %', min: 0, max: 30, axisLabel: { color: '#819096' }, splitLine: { show: false } }],
    series: [{ name: '生命周期总碳排', type: 'bar', barMaxWidth: 46, data: scenarios.map(item => ({ value: item.total / 10000, itemStyle: { borderRadius: [4, 4, 0, 0] } })), label: { show: true, position: 'top', formatter: params => formatNumber(params.value), color: '#5f727a', fontSize: 11 } }, { name: '相对基准减排率', type: 'line', yAxisIndex: 1, smooth: true, symbolSize: 8, data: scenarios.map(item => item.reduction), lineStyle: { width: 3 }, label: { show: true, position: 'top', formatter: '{c}%', color: COLORS.green, fontSize: 11 } }],
  }

  const exportExcel = () => {
    const comparisonSheet = XLSX.utils.json_to_sheet(scenarioComparison.map(item => ({ 方案: `${item.id} · ${item.name}`, 生命周期总碳排_tCO2e: item.total, 年减碳量_tCO2e_a: item.annual, 相对基准减排率_percent: item.reduction, 投资_万元: item.cost, 技术说明: item.description })))
    const boundarySheet = XLSX.utils.aoa_to_sheet([['核算边界', '车站建设 + 50 年运营'], ['车站建筑面积_m2', 16579.34], ['建设阶段碳排放_tCO2e', 52536.34], ['运营阶段碳排放_tCO2e', 129555.50], ['电网排放因子_kgCO2_kWh', 0.742], ['标准依据', 'ISO 14064 / GHG Protocol / GB/T 51366']])
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, comparisonSheet, '多方案对比')
    XLSX.utils.book_append_sheet(book, boundarySheet, '核算边界与结果')
    XLSX.writeFile(book, '轨道交通碳排放_多方案对比.xlsx')
    notify('多方案对比 Excel 已导出。')
  }

  const printReport = () => {
    if (!sections.length) { notify('请至少选择一个报告章节。', 'info'); return }
    notify('已打开打印对话框，可选择“另存为 PDF”。', 'info')
    window.setTimeout(() => window.print(), 200)
  }

  return (
    <>
      <PageHeader eyebrow="08 · REPORT & COMPARISON" title="报表导出与多方案对比" description="并排比较基准、协同与深度低碳方案，一键形成核算报告和申报附表。" badge="可审计成果输出" actions={<><button className="button secondary" onClick={exportExcel}><FileSpreadsheet size={16} />导出 Excel</button><button className="button primary" onClick={printReport}><Printer size={16} />打印 / 导出 PDF</button></>} />
      <div className="metrics-grid four-columns">
        <MetricCard label="可对比方案" value={scenarioComparison.length} unit="套" icon={Scale} delta={`${selected.length} 套已选`} hint="支持 A / B / C 并排对比" />
        <MetricCard label="最大年减碳潜力" value={best.annual} decimals={2} unit="tCO₂e/a" icon={Leaf} tone="green" delta="深度低碳情景" hint="相对基准减排 25.01%" />
        <MetricCard label="推荐方案总碳排" value={scenarioComparison[1].total} decimals={2} unit="tCO₂e" icon={BarChart3} tone="blue" delta="较基准减少 32,303 t" deltaType="down" hint="协同减排情景 B" />
        <MetricCard label="报告完整性" value={sections.length / reportSections.length * 100} decimals={0} unit="%" icon={ShieldCheck} tone="amber" delta={`${sections.length} / ${reportSections.length} 个章节`} hint="满足竞赛申报附表结构" progress={sections.length / reportSections.length * 100} />
      </div>

      <Panel title="方案选择与关键指标" subtitle="点击卡片加入或移出对比；方案 C 为技术叠加扩展演示">
        <div className="scenario-cards">
          {scenarioComparison.map(item => <button key={item.id} className={`scenario-card ${selected.includes(item.id) ? 'selected' : ''}`} onClick={() => toggleScenario(item.id)}>
            <div className="scenario-card-head"><span className="scenario-letter">{item.id}</span><div><strong>{item.name}</strong><small>{item.description}</small></div><span className="scenario-check">{selected.includes(item.id) && <Check size={14} />}</span></div>
            <div className="scenario-card-metrics"><span><small>总碳排</small><strong>{formatNumber(item.total / 10000)} 万t</strong></span><span><small>年减碳</small><strong>{formatNumber(item.annual)} t</strong></span><span><small>减排率</small><strong>{item.reduction}%</strong></span></div>
          </button>)}
        </div>
      </Panel>

      <div className="content-grid report-chart-grid">
        <Panel title="多方案排放与减排率对比" subtitle="柱形为 50 年总碳排，折线为相对基准减排率">
          {scenarios.length ? <Chart option={comparisonOption} height={310} /> : <div className="empty-chart"><Scale size={32} /><strong>请至少选择一套方案</strong></div>}
        </Panel>
        <Panel title="对比结论" subtitle="减排效果与投资强度联合判断">
          <div className="recommendation-banner"><span><Leaf size={23} /></span><div><small>推荐申报方案</small><strong>B · 协同减排情景</strong><p>兼顾 17.74% 减排效果与技术可实施性，50 年累计减碳 32,303 tCO₂e。</p></div></div>
          <div className="comparison-conclusions"><div><span>01</span><p><strong>优先高效机房</strong>年减碳 259.10 tCO₂e，单项贡献最高。</p></div><div><span>02</span><p><strong>强化系统协同</strong>地热、机房与牵引节能覆盖车站和区间。</p></div><div><span>03</span><p><strong>保留深度路径</strong>方案 C 可作为后续设备升级与资金落实后的储备。</p></div></div>
        </Panel>
      </div>

      <div className="content-grid report-builder-grid">
        <Panel title="报告内容配置" subtitle="选择导出章节，打印时将保留当前预览结构">
          <label className="report-title-field"><span>报告名称</span><input value={reportTitle} onChange={event => setReportTitle(event.target.value)} /></label>
          <div className="report-section-list">{reportSections.map((item, index) => <button key={item.id} onClick={() => toggleSection(item.id)} className={sections.includes(item.id) ? 'selected' : ''}><span className="report-section-check">{sections.includes(item.id) && <Check size={14} />}</span><span className="report-section-number">0{index + 1}</span><div><strong>{item.name}</strong><p>{item.detail}</p></div><ChevronRight size={16} /></button>)}</div>
          <div className="report-export-actions"><button className="button secondary" onClick={exportExcel}><Download size={16} />申报附表.xlsx</button><button className="button primary" onClick={printReport}><FileText size={16} />生成核算报告.pdf</button></div>
        </Panel>
        <div className="report-preview-wrap">
          <div className="preview-label"><span>报告预览</span><StatusPill tone="gray">A4 · 自动分页</StatusPill></div>
          <article className="report-sheet">
            <header><div className="report-brand"><span><Leaf size={19} /></span><strong>轨碳云<small>RAIL CARBON OS</small></strong></div><span>工程级 LCA 核算成果</span></header>
            <div className="report-title"><small>石家庄铁道大学第九届节能减排社会实践与科技竞赛</small><h2>{reportTitle}</h2><p>基于生命周期评价（LCA）方法 · 建设与 50 年运营边界</p></div>
            <div className="report-meta"><span><small>项目对象</small><strong>北方某地铁 X 号线车站工程</strong></span><span><small>报告版本</small><strong>V1.0 · 2026-12-25</strong></span></div>
            <section><h3>01　核算结果摘要</h3><div className="report-summary-grid"><span><small>全生命周期总碳排</small><strong>182,091.84 tCO₂e</strong></span><span><small>运营阶段占比</small><strong>71.15%</strong></span><span><small>推荐组合年减碳</small><strong>646.06 tCO₂e/a</strong></span></div></section>
            <section><h3>02　核算边界与方法</h3><p>采用“活动数据 × 排放因子”法，对车站建设期材料隐含碳、施工机械碳及运营期通风空调、照明、扶梯与区间牵引排放进行核算。运营评价期取 50 年，电网排放因子基准值取 0.742 kgCO₂/kWh。</p></section>
            <section><h3>03　减排决策建议</h3><ul><li>优先实施高效制冷机房，预期年减碳 259.10 tCO₂e。</li><li>协同浅层地热能与列车牵引节能，推荐组合年减碳 646.06 tCO₂e。</li><li>建立分年度绩效核查与区域电网因子动态更新机制。</li></ul></section>
            <footer><span>核算依据：ISO 14064 · GHG Protocol · GB/T 51366</span><span>第 1 页 / 共 1 页</span></footer>
          </article>
        </div>
      </div>
      <Notice title="导出说明">Excel 导出包含多方案对比与核算边界两个工作表；PDF 通过浏览器打印功能生成，打印样式已隐藏导航与操作按钮，仅保留报告预览。</Notice>
    </>
  )
}
