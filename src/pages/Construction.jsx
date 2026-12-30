import { useMemo, useState } from 'react'
import { ArrowRight, Building2, ChevronRight, Download, HardHat, Layers3, Ruler, Scale } from 'lucide-react'
import * as XLSX from 'xlsx'
import Chart from '../components/Chart'
import { MetricCard, Notice, PageHeader, Panel, SourceNote, StatusPill } from '../components/UI'
import { COLORS, constructionRows, formatNumber } from '../data'

const categories = ['全部工程', ...new Set(constructionRows.map(row => row.category))]

export default function Construction({ navigate, notify }) {
  const [category, setCategory] = useState('全部工程')
  const rows = category === '全部工程' ? constructionRows : constructionRows.filter(row => row.category === category)
  const totals = useMemo(() => rows.reduce((sum, row) => ({ material: sum.material + row.material, machinery: sum.machinery + row.machinery, total: sum.total + row.total }), { material: 0, machinery: 0, total: 0 }), [rows])
  const materialRatio = totals.material / totals.total * 100
  const exportDetails = () => {
    const sheet = XLSX.utils.json_to_sheet(rows.map(row => ({ 工序编码: row.id, 分部工程: row.category, 工序名称: row.item, 工程量: row.quantity, 单位: row.unit, 材料隐含碳_tCO2e: row.material, 施工机械碳_tCO2e: row.machinery, 碳排放合计_tCO2e: row.total, 因子来源: row.source })))
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, sheet, '建设阶段核算明细')
    XLSX.writeFile(book, `建设阶段核算_${category}.xlsx`)
    notify('建设阶段工程量—碳排放明细 Excel 已导出。')
  }

  const stackedOption = {
    color: [COLORS.green, COLORS.amber],
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { right: 0, top: 0, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 11, color: '#6d7d84' } },
    grid: { left: 70, right: 20, top: 38, bottom: 48 },
    xAxis: { type: 'category', data: rows.map(row => row.item), axisLabel: { rotate: rows.length > 3 ? 18 : 0, color: '#6e7f86', fontSize: 10, interval: 0 }, axisTick: { show: false }, axisLine: { lineStyle: { color: '#dce5e6' } } },
    yAxis: { type: 'value', name: 'tCO₂e', axisLabel: { color: '#819096' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    series: [{ name: '材料隐含碳', type: 'bar', stack: 'total', barMaxWidth: 38, data: rows.map(row => row.material) }, { name: '施工机械碳', type: 'bar', stack: 'total', data: rows.map(row => row.machinery), itemStyle: { borderRadius: [3, 3, 0, 0] } }],
  }

  return (
    <>
      <PageHeader eyebrow="03 · CONSTRUCTION LCA" title="建设阶段碳排放核算" description="按分部工程逐工序拆分材料隐含碳、施工机械碳与施工用电排放。" badge="E = AD × EF / 1000" actions={<><button className="button secondary" onClick={exportDetails}><Download size={16} />导出明细</button><button className="button primary" onClick={() => navigate('operation')}>进入运营核算<ArrowRight size={16} /></button></>} />
      <div className="metrics-grid four-columns">
        <MetricCard label="车站建设总碳排" value={52536.34} decimals={2} unit="tCO₂e" icon={Building2} delta="6 个分部工程" hint="材料 + 机械 + 施工用电" />
        <MetricCard label="建材隐含碳占比" value={91.51} decimals={2} unit="%" icon={Layers3} tone="green" delta="与文献案例一致" hint="建材为建设阶段重点" progress={91.51} />
        <MetricCard label="车站建设碳强度" value={3.16} decimals={2} unit="tCO₂e/m²" icon={Scale} tone="blue" delta="对标值 3.16" hint="建筑面积 16,579.34 m²" />
        <MetricCard label="区间建设碳强度" value={12.72} decimals={2} unit="tCO₂e/m" icon={Ruler} tone="amber" delta="区间总长 3,077.25 m" hint="区间建设 39,150.24 t" />
      </div>

      <div className="content-grid construction-chart-grid">
        <Panel title="分部工程树" subtitle="点击节点筛选右侧图表与明细">
          <div className="division-tree">
            <div className="tree-root"><span><Building2 size={17} /></span><strong>X 号线车站主体工程</strong><StatusPill>6 项</StatusPill></div>
            {categories.map((item, index) => <button key={item} onClick={() => setCategory(item)} className={category === item ? 'active' : ''}><ChevronRight size={14} /><span>{item}</span><small>{index === 0 ? formatNumber(52536.34) : formatNumber(constructionRows.find(row => row.category === item)?.total || 0)}</small></button>)}
          </div>
          <div className="tree-summary"><span>当前筛选排放合计</span><strong>{formatNumber(totals.total)} <small>tCO₂e</small></strong><div><i style={{ width: `${materialRatio}%` }} /><i style={{ width: `${100 - materialRatio}%` }} /></div><p><span>材料 {materialRatio.toFixed(2)}%</span><span>机械 {(100 - materialRatio).toFixed(2)}%</span></p></div>
        </Panel>
        <Panel title="工程量—碳排放构成" subtitle={category === '全部工程' ? '各分部工程材料与机械碳排堆叠对比' : `当前节点：${category}`} action={<StatusPill tone="blue">逐工序核算</StatusPill>}>
          <Chart option={stackedOption} height={323} />
        </Panel>
      </div>

      <Notice tone="success" title="结构合理性校验通过">全部工程的建材隐含碳占比为 91.51%，与文献案例一致；施工机械碳占比 8.49%。土方工程机械台班占比较高，建议结合施工组织设计复核。</Notice>

      <Panel title="工程量—碳排放明细表" subtitle={`${category} · 共 ${rows.length} 条工序记录 · 数值单位：tCO₂e`} noPadding action={<span className="table-legend"><i className="green" />材料隐含碳<i className="amber" />施工机械碳</span>}>
        <div className="table-scroll"><table className="data-table construction-table"><thead><tr><th>工序编码</th><th>分部工程</th><th>工序名称</th><th>工程量</th><th>单位</th><th>材料隐含碳</th><th>施工机械碳</th><th>碳排放合计</th><th>因子来源</th></tr></thead><tbody>{rows.map(row => <tr key={row.id}><td><code>{row.id}</code></td><td>{row.category}</td><td><strong>{row.item}</strong></td><td className="number-cell">{formatNumber(row.quantity, row.quantity % 1 ? 2 : 0)}</td><td>{row.unit}</td><td className="number-cell">{formatNumber(row.material)}</td><td className="number-cell">{formatNumber(row.machinery)}</td><td className="number-cell emphasis">{formatNumber(row.total)}</td><td><StatusPill tone="gray">{row.source}</StatusPill></td></tr>)}</tbody><tfoot><tr><td colSpan="5">当前范围合计</td><td className="number-cell">{formatNumber(totals.material)}</td><td className="number-cell">{formatNumber(totals.machinery)}</td><td className="number-cell">{formatNumber(totals.total)}</td><td /></tr></tfoot></table></div>
      </Panel>
      <div className="method-note"><HardHat size={19} /><div><strong>核算公式</strong><p>Ebuild = Σᵢ Qᵢ [Σⱼ(mᵢⱼ × EFmat,j) + Tᵢ × qfuel × EFfuel + Ei,elec × EFgrid]。所有材料与机械记录均可回溯至活动数据及因子版本。</p></div></div>
      <SourceNote>建设总量与结构比例取自方案所列北方某地铁 X 号线案例；分部拆分为界面演示数据结构。</SourceNote>
    </>
  )
}
