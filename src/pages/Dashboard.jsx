import { ArrowRight, CheckCircle2, CircleAlert, CloudDownload, Factory, Leaf, MoveDownRight, MoveUpRight, ShieldCheck, TrainFront, Zap } from 'lucide-react'
import Chart from '../components/Chart'
import { MetricCard, Panel, SourceNote, StatusPill } from '../components/UI'
import { COLORS, technologies } from '../data'
import heroImage from '../assets/rail-hero.jpg'

const flowSteps = [
  { id: 'data', number: '01', label: '数据准备', detail: '工程清单与参数' },
  { id: 'construction', number: '02', label: '建设核算', detail: '材料与机械隐含碳' },
  { id: 'operation', number: '03', label: '运营核算', detail: '牵引与车站系统' },
  { id: 'lifecycle', number: '04', label: '周期汇总', detail: '强度与结构对标' },
  { id: 'scenarios', number: '05', label: '减排决策', detail: '技术组合与优化' },
  { id: 'reports', number: '06', label: '成果输出', detail: '报告与多方案对比' },
]

export default function Dashboard({ navigate, notify }) {
  const trendOption = {
    color: [COLORS.gray, COLORS.green],
    tooltip: { trigger: 'axis', backgroundColor: '#152c35', borderWidth: 0, textStyle: { color: '#fff' } },
    legend: { top: 0, right: 0, itemWidth: 16, itemHeight: 3, textStyle: { color: '#6f7f86', fontSize: 11 } },
    grid: { left: 48, right: 18, top: 42, bottom: 28 },
    xAxis: { type: 'category', boundaryGap: false, data: ['2023', '2024', '2025', '2026', '2027'], axisLine: { lineStyle: { color: '#dce5e6' } }, axisTick: { show: false }, axisLabel: { color: '#7b8a90' } },
    yAxis: { type: 'value', name: 'tCO₂e / a', min: 1800, max: 2700, axisLabel: { color: '#7b8a90' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    series: [
      { name: '基准排放', type: 'line', smooth: true, symbol: 'circle', symbolSize: 6, data: [2591.11, 2591.11, 2591.11, 2591.11, 2591.11], lineStyle: { width: 2, type: 'dashed' }, areaStyle: { opacity: 0 } },
      { name: '减排情景', type: 'line', smooth: true, symbol: 'circle', symbolSize: 7, data: [2591.11, 2468.4, 2345.2, 2222.4, 2099.1], lineStyle: { width: 3 }, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(21,154,131,.24)' }, { offset: 1, color: 'rgba(21,154,131,0)' }] } } },
    ],
  }

  const structureOption = {
    color: [COLORS.navy, COLORS.green],
    tooltip: { trigger: 'item', formatter: '{b}<br/>{c} tCO₂e · {d}%' },
    legend: { bottom: 4, left: 'center', itemWidth: 9, itemHeight: 9, icon: 'circle', textStyle: { color: '#66777e', fontSize: 11 } },
    series: [{ type: 'pie', radius: ['57%', '77%'], center: ['50%', '43%'], avoidLabelOverlap: true, itemStyle: { borderColor: '#fff', borderWidth: 4, borderRadius: 4 }, label: { show: false }, emphasis: { scaleSize: 5 }, data: [{ name: '运营阶段 · 71.15%', value: 129555.50 }, { name: '建设阶段 · 28.85%', value: 52536.34 }] }],
    graphic: [{ type: 'text', left: 'center', top: '32%', style: { text: '182,091.84', fill: '#17313b', fontSize: 21, fontWeight: 700 } }, { type: 'text', left: 'center', top: '43%', style: { text: 'tCO₂e · 50 年', fill: '#859298', fontSize: 11 } }],
  }

  const techOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: params => `${params[0].name}<br/>年减碳量：<b>${params[0].value} tCO₂e</b>` },
    grid: { left: 86, right: 40, top: 12, bottom: 25 },
    xAxis: { type: 'value', name: 'tCO₂e/a', splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } }, axisLabel: { color: '#819096' } },
    yAxis: { type: 'category', inverse: true, data: technologies.slice(0, 4).map(item => item.short), axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: '#42575f', fontSize: 12 } },
    series: [{ type: 'bar', barWidth: 15, data: technologies.slice(0, 4).map((item, index) => ({ value: item.reduction, itemStyle: { color: [COLORS.green, COLORS.blue, COLORS.amber, '#7a91ba'][index], borderRadius: [0, 3, 3, 0] } })), label: { show: true, position: 'right', color: '#52676f', fontSize: 11, formatter: '{c}' }, showBackground: true, backgroundStyle: { color: '#f3f6f7', borderRadius: 3 } }],
  }

  return (
    <>
      <section className="dashboard-hero" style={{ backgroundImage: `url(${heroImage})` }}>
        <div className="hero-grid-overlay" />
        <div className="hero-content">
          <div className="hero-status-row"><StatusPill tone="glass" dot>核算引擎在线</StatusPill><span>工程级 LCA · 50 年评价周期</span></div>
          <div className="hero-main-copy">
            <p>轨道交通全生命周期碳排放核算与减排管理平台</p>
            <h1>让每一吨碳可核算，<br />让每一程出行更低碳。</h1>
            <span>从工程清单到减排决策，建立可审计、可复现、可优化的轨道碳管理工作流。</span>
          </div>
          <div className="hero-bottom-row">
            <div className="hero-facts"><span><small>当前项目</small><strong>X 号线车站工程</strong></span><i /><span><small>建筑面积</small><strong>16,579.34 m²</strong></span><i /><span><small>电网排放因子</small><strong>0.742 kgCO₂/kWh</strong></span></div>
            <button className="hero-action" onClick={() => navigate('data')}>进入核算工作流<ArrowRight size={18} /></button>
          </div>
        </div>
        <div className="hero-route" aria-hidden="true"><span className="route-line" /><i className="route-station s1" /><i className="route-station s2" /><i className="route-station s3" /><span className="route-train"><TrainFront size={15} /></span></div>
      </section>

      <div className="dashboard-section-heading"><div><span className="live-dot" />实时核算概览</div><button className="text-button" onClick={() => notify('当前已是最新核算结果，数据同步时间：刚刚。')}><CloudDownload size={15} />同步数据</button></div>
      <div className="metrics-grid four-columns">
        <MetricCard label="全生命周期总碳排" value={182091.84} decimals={2} unit="tCO₂e" delta="较基准情景可降 17.74%" deltaType="down" icon={Factory} hint="建设与 50 年运营" />
        <MetricCard label="运营阶段排放占比" value={71.15} decimals={2} unit="%" delta="文献对标值 71.15%" icon={TrainFront} tone="blue" hint="运营为减排主战场" progress={71.15} />
        <MetricCard label="推荐组合年减碳量" value={646.06} decimals={2} unit="tCO₂e/a" delta="3 项技术协同" deltaType="down" icon={Leaf} tone="green" hint="50 年累计 32,303 t" />
        <MetricCard label="活动数据质量评分" value={96.8} decimals={1} unit="分" delta="128 / 132 项已核验" icon={ShieldCheck} tone="amber" hint="4 项待补充凭证" progress={96.8} />
      </div>

      <div className="dashboard-grid">
        <Panel className="grid-span-8" title="运营排放与减排目标" subtitle="基准情景与推荐技术组合的年度排放路径" action={<button className="text-button" onClick={() => navigate('scenarios')}>配置情景<ArrowRight size={14} /></button>}>
          <Chart option={trendOption} height={282} />
        </Panel>
        <Panel className="grid-span-4" title="生命周期排放构成" subtitle="车站工程 · 建设 + 运营" action={<StatusPill>已核算</StatusPill>}>
          <Chart option={structureOption} height={282} />
        </Panel>
        <Panel className="grid-span-7" title="减碳潜力技术排行" subtitle="按推荐节能率测算的年均减碳贡献" action={<button className="text-button" onClick={() => navigate('scenarios')}>查看技术库<ArrowRight size={14} /></button>}>
          <Chart option={techOption} height={250} />
        </Panel>
        <Panel className="grid-span-5" title="需要关注的核算事项" subtitle="数据质量与运行异常联动提醒" action={<span className="count-badge">3 项</span>}>
          <div className="attention-list">
            <button onClick={() => navigate('operation')}><span className="attention-icon warning"><Zap size={17} /></span><div><strong>通风空调能耗高于对标值</strong><p>近 7 日单位面积能耗偏高 6.2%，建议检查机房群控策略。</p></div><MoveUpRight size={16} /></button>
            <button onClick={() => navigate('construction')}><span className="attention-icon success"><CheckCircle2 size={17} /></span><div><strong>建材碳排结构通过合理性校验</strong><p>建材占建设阶段 91.51%，与文献案例结构一致。</p></div><MoveDownRight size={16} /></button>
            <button onClick={() => navigate('data')}><span className="attention-icon info"><CircleAlert size={17} /></span><div><strong>4 项活动数据待补充凭证</strong><p>涉及装饰装修与机电预留，暂采用因子库推荐值。</p></div><ArrowRight size={16} /></button>
          </div>
        </Panel>
      </div>

      <Panel className="workflow-panel" title="工程级 LCA 核算工作流" subtitle="当前主线已完成 4 / 6 个环节，点击进入对应页面" action={<span className="workflow-progress"><i style={{ width: '66.7%' }} /></span>}>
        <div className="workflow-steps">
          {flowSteps.map((step, index) => <button key={step.id} onClick={() => navigate(step.id)} className={index < 4 ? 'complete' : ''}><span className="step-number">{index < 4 ? <CheckCircle2 size={17} /> : step.number}</span><div><strong>{step.label}</strong><small>{step.detail}</small></div>{index < flowSteps.length - 1 && <i className="step-connector" />}</button>)}
        </div>
        <SourceNote>鲁华伟等《城市轨道交通全生命周期碳排放构成分析》案例数据；减排路径为平台情景测算。</SourceNote>
      </Panel>
    </>
  )
}
