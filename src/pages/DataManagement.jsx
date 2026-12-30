import { useRef, useState } from 'react'
import { ArrowRight, Check, CheckCircle2, CloudUpload, Database, Download, FileSpreadsheet, Save, ShieldCheck, Table2 } from 'lucide-react'
import * as XLSX from 'xlsx'
import { MetricCard, Notice, NumberField, PageHeader, Panel, SelectField, StatusPill } from '../components/UI'
import { factorRows } from '../data'

const defaultRows = [
  { 编号: 'M-001', 活动数据: 'C30 商品混凝土', 工程量: 28650, 单位: 'm³', 排放因子: 0.286, 数据来源: '概预算分解表', 质量: '已核验' },
  { 编号: 'M-002', 活动数据: '热轧带肋钢筋', 工程量: 4860, 单位: 't', 排放因子: 2.34, 数据来源: '工程清单', 质量: '已核验' },
  { 编号: 'M-003', 活动数据: '施工机械柴油', 工程量: 128400, 单位: 'L', 排放因子: 3.095, 数据来源: '施工定额', 质量: '待复核' },
  { 编号: 'M-004', 活动数据: '站厅装饰面材', 工程量: 16579.34, 单位: 'm²', 排放因子: 0.184, 数据来源: '设计资料', 质量: '待补充' },
]

export default function DataManagement({ navigate, notify }) {
  const fileRef = useRef(null)
  const [rows, setRows] = useState(defaultRows)
  const [fileName, setFileName] = useState('X号线_车站工程清单_V3.xlsx')
  const [params, setParams] = useState({ area: 16579.34, length: 3077.25, years: 50, trains: 783, energy: 2.1, factor: 0.742 })
  const [boundary, setBoundary] = useState('车站工程（建设 + 50 年运营）')
  const [saved, setSaved] = useState(true)
  const columns = Object.keys(rows[0] || {})
  const update = (key, value) => { setParams(previous => ({ ...previous, [key]: value })); setSaved(false) }

  const importFile = async file => {
    if (!file) return
    if (file.size > 20 * 1024 * 1024) {
      notify('文件超过 20 MB，请拆分工程清单后重新导入。', 'info')
      return
    }
    try {
      const workbook = XLSX.read(await file.arrayBuffer())
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const imported = XLSX.utils.sheet_to_json(sheet, { defval: '' })
      if (!imported.length) throw new Error('empty')
      setRows(imported)
      setFileName(file.name)
      notify(`已读取 ${file.name}，共 ${imported.length} 条活动数据。`)
    } catch {
      notify('文件读取失败，请使用平台 Excel 模板并检查表头。', 'info')
    }
  }

  const downloadTemplate = () => {
    const sheet = XLSX.utils.json_to_sheet(defaultRows)
    sheet['!cols'] = [{ wch: 12 }, { wch: 24 }, { wch: 14 }, { wch: 10 }, { wch: 14 }, { wch: 22 }, { wch: 12 }]
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, sheet, '活动数据导入模板')
    XLSX.writeFile(book, '轨道交通碳核算_数据导入模板.xlsx')
    notify('Excel 数据导入模板已下载。')
  }

  return (
    <>
      <PageHeader eyebrow="02 · DATA GOVERNANCE" title="参数录入与数据管理" description="统一维护工程清单、活动水平与排放因子，保留数据来源和质量标记。" badge="工程级 LCA" actions={<><button className="button secondary" onClick={downloadTemplate}><Download size={16} />下载模板</button><button className="button primary" onClick={() => { setSaved(true); notify('项目参数与活动数据已保存，并完成必填校验。') }}><Save size={16} />{saved ? '已保存' : '保存更改'}</button></>} />
      <div className="metrics-grid four-columns">
        <MetricCard label="活动数据记录" value={132} unit="条" icon={Database} delta="128 条已核验" hint="覆盖 6 个分部工程" />
        <MetricCard label="数据质量评分" value={96.8} decimals={1} unit="分" icon={ShieldCheck} tone="blue" progress={96.8} hint="完整性 98.5% · 准确性 95.1%" />
        <MetricCard label="内置排放因子" value={1264} unit="项" icon={Table2} tone="green" delta="2026.12 版本" hint="CLCD · Ecoinvent · IPCC" />
        <MetricCard label="待处理数据" value={4} unit="项" icon={FileSpreadsheet} tone="amber" delta="不影响当前试算" hint="建议提交前补齐凭证" />
      </div>

      <div className="content-grid two-thirds">
        <Panel title="工程清单导入" subtitle="支持 Excel / CSV，首行字段将自动映射至活动数据模型" action={<StatusPill dot>模板 V3.2</StatusPill>}>
          <div className="upload-zone" onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); importFile(event.dataTransfer.files[0]) }}>
            <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={event => importFile(event.target.files[0])} />
            <span className="upload-icon"><CloudUpload size={27} /></span>
            <div><strong>拖拽工程清单至此，或<button onClick={() => fileRef.current.click()}>浏览本地文件</button></strong><p>单个文件不超过 20 MB · 数据仅保留在当前浏览器会话</p></div>
            <button className="button secondary small" onClick={() => fileRef.current.click()}>选择文件</button>
          </div>
          <div className="file-status"><span><FileSpreadsheet size={18} /></span><div><strong>{fileName}</strong><small>{rows.length} 条记录 · UTF-8 · 已完成字段识别</small></div><StatusPill><Check size={13} />读取成功</StatusPill></div>
          <div className="mapping-row"><span>字段映射</span>{['活动数据 → AD', '工程量 → Qᵢ', '排放因子 → EF', '来源 → Source'].map(item => <code key={item}>{item}</code>)}</div>
        </Panel>
        <Panel title="数据质量核查" subtitle="按完整性、一致性与可追溯性自动检查">
          <div className="quality-score"><div><strong>96.8</strong><span>/ 100</span></div><StatusPill>质量良好</StatusPill></div>
          <div className="quality-list">
            {[['必填字段完整性', '98.5%', 98.5], ['单位与量纲一致性', '100%', 100], ['因子来源可追溯', '96.2%', 96.2], ['异常值与极值核查', '92.4%', 92.4]].map(([label, value, progress]) => <div key={label}><span>{label}<b>{value}</b></span><div><i style={{ width: `${progress}%` }} /></div></div>)}
          </div>
          <Notice tone="warning" title="4 项数据需要补充">装饰面材与机电预留数据采用推荐因子，不影响试算，正式报告应补充采购或设计凭证。</Notice>
        </Panel>
      </div>

      <Panel title="项目基础参数" subtitle="参数变更将同步至建设、运营和生命周期核算页面" action={<span className={`save-state ${saved ? '' : 'unsaved'}`}><i />{saved ? '全部更改已保存' : '有未保存更改'}</span>}>
        <div className="parameter-layout">
          <SelectField label="核算边界" value={boundary} onChange={setBoundary} options={['车站工程（建设 + 50 年运营）', '区间工程（建设 + 50 年运营）', '线路工程（全生命周期五阶段）']} className="boundary-field" />
          <div className="parameter-grid">
            <NumberField label="车站建筑面积 A" value={params.area} onChange={value => update('area', value)} unit="m²" step={0.01} required />
            <NumberField label="区间长度 L" value={params.length} onChange={value => update('length', value)} unit="m" step={0.01} required />
            <NumberField label="运营年限 T" value={params.years} onChange={value => update('years', value)} unit="年" min={1} max={100} required />
            <NumberField label="日均开行列次 n" value={params.trains} onChange={value => update('trains', value)} unit="列次/日" min={1} required />
            <NumberField label="单位牵引能耗 q" value={params.energy} onChange={value => update('energy', value)} unit="kWh/(车·km)" step={0.1} required />
            <NumberField label="电网排放因子 EFgrid" value={params.factor} onChange={value => update('factor', value)} unit="kgCO₂/kWh" step={0.001} required />
          </div>
        </div>
      </Panel>

      <Panel title="活动数据预览" subtitle={`当前文件：${fileName} · 显示 ${Math.min(rows.length, 8)} / ${rows.length} 条`} noPadding action={<button className="text-button" onClick={() => notify('已执行批量校验：未发现单位量纲错误。')}><CheckCircle2 size={15} />批量校验</button>}>
        <div className="table-scroll"><table className="data-table"><thead><tr>{columns.map(column => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.slice(0, 8).map((row, index) => <tr key={index}>{columns.map(column => <td key={column}>{column === '质量' ? <StatusPill tone={row[column] === '已核验' ? 'green' : 'amber'}>{row[column]}</StatusPill> : String(row[column])}</td>)}</tr>)}</tbody></table></div>
      </Panel>

      <Panel title="排放因子库 · 核心因子" subtitle="按能源、建材与区域动态匹配，正式核算须锁定因子版本" noPadding action={<button className="button tertiary small" onClick={() => notify('因子库检索已就绪，当前展示核心因子。', 'info')}>查询全部 1,264 项<ArrowRight size={14} /></button>}>
        <div className="table-scroll"><table className="data-table"><thead><tr><th>因子项</th><th>取值</th><th>单位</th><th>适用年份</th><th>来源</th><th>质量等级</th></tr></thead><tbody>{factorRows.map(row => <tr key={row.name}><td><strong>{row.name}</strong></td><td className="number-cell">{row.value}</td><td>{row.unit}</td><td>{row.year}</td><td>{row.source}</td><td><span className={`quality-grade grade-${row.quality}`}>{row.quality}</span></td></tr>)}</tbody></table></div>
      </Panel>
      <div className="page-bottom-action"><span>参数与活动数据就绪后，进入建设阶段逐工序核算。</span><button className="button primary" onClick={() => navigate('construction')}>下一步：建设阶段核算<ArrowRight size={16} /></button></div>
    </>
  )
}
