import { useEffect, useState } from 'react'
import { Clock3, Leaf, Play, RotateCcw, UsersRound, Zap } from 'lucide-react'
import Chart from '../components/Chart'
import { MetricCard, Notice, NumberField, PageHeader, Panel, Segmented, SliderField, SourceNote, StatusPill } from '../components/UI'
import { COLORS, formatNumber } from '../data'

export default function Optimization({ notify }) {
  const [headway, setHeadway] = useState(150)
  const [passengers, setPassengers] = useState(32000)
  const [capacity, setCapacity] = useState(1460)
  const [weights, setWeights] = useState({ service: 35, energy: 30, carbon: 35 })
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [optimized, setOptimized] = useState(true)
  const [view, setView] = useState('帕累托前沿')
  const weightSum = weights.service + weights.energy + weights.carbon || 1
  const carbonWeight = weights.carbon / weightSum
  const serviceWeight = weights.service / weightSum
  const carbonReduction = optimized ? 8.4 + carbonWeight * 12 + Math.min(2, Math.abs(headway - 150) / 60) : 0
  const serviceImprovement = optimized ? 18.2 + serviceWeight * 24 : 0
  const energySaving = optimized ? 7.6 + (weights.energy / weightSum) * 10 : 0
  const optimizedCarbon = 1370.38 * (1 - carbonReduction / 100)
  const strandedBefore = Math.max(420, passengers / 60 - 90)
  const strandedAfter = strandedBefore * (1 - serviceImprovement / 100)

  useEffect(() => {
    if (!running) return
    let current = 0
    const timer = window.setInterval(() => {
      current = Math.min(100, current + 4)
      setProgress(current)
      if (current === 100) {
        window.clearInterval(timer)
        setRunning(false)
        setOptimized(true)
        notify('改进多阶段混合遗传算法求解完成，已生成可行最优时刻表。')
      }
    }, 70)
    return () => window.clearInterval(timer)
  }, [running, notify])

  const startOptimization = () => {
    setProgress(0)
    setOptimized(false)
    setRunning(true)
  }

  const paretoOption = {
    color: [COLORS.blue, COLORS.green, COLORS.amber],
    tooltip: { trigger: 'item', formatter: params => `${params.seriesName}<br/>滞留乘客：${params.value[0]} 人<br/>牵引碳排：${params.value[1]} tCO₂e/a` },
    legend: { right: 0, top: 0, textStyle: { fontSize: 11, color: '#6f7f86' } },
    grid: { left: 62, right: 24, top: 42, bottom: 48 },
    xAxis: { type: 'value', name: '高峰滞留乘客 / 人', min: 150, max: 500, axisLabel: { color: '#819096' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    yAxis: { type: 'value', name: '年牵引碳排 / tCO₂e', min: 1150, max: 1400, axisLabel: { color: '#819096' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } },
    series: [
      { name: '可行解', type: 'scatter', symbolSize: 10, data: [[440, 1370], [410, 1348], [385, 1332], [355, 1310], [330, 1294], [305, 1278], [280, 1264], [255, 1245], [235, 1228], [215, 1212], [195, 1195], [180, 1182]], itemStyle: { opacity: 0.55 } },
      { name: '帕累托最优解', type: 'line', smooth: true, symbolSize: 9, data: [[355, 1310], [305, 1278], [255, 1245], [215, 1212], [180, 1182]], lineStyle: { width: 2 } },
      { name: '当前推荐解', type: 'scatter', symbol: 'diamond', symbolSize: 20, data: [[Math.round(strandedAfter), optimizedCarbon]], label: { show: true, position: 'top', formatter: '推荐', color: COLORS.green, fontWeight: 600 } },
    ],
  }

  const sensitivityOption = {
    color: [COLORS.green, COLORS.blue, COLORS.amber],
    tooltip: { trigger: 'axis' },
    legend: { right: 0, top: 0, textStyle: { fontSize: 11, color: '#6f7f86' } },
    grid: { left: 50, right: 25, top: 42, bottom: 45 },
    xAxis: { type: 'category', name: '碳排放权重 w₃', data: ['0.0', '0.2', '0.4', '0.6', '0.8', '1.0'], axisTick: { show: false }, axisLabel: { color: '#7b8a90' } },
    yAxis: [{ type: 'value', name: '减碳率 %', min: 0, max: 22, axisLabel: { color: '#819096' }, splitLine: { lineStyle: { color: '#edf1f2', type: 'dashed' } } }, { type: 'value', name: '滞留改善 %', min: 0, max: 45, axisLabel: { color: '#819096' }, splitLine: { show: false } }],
    series: [{ name: '减碳率', type: 'line', smooth: true, data: [4.2, 7.1, 10.6, 13.4, 16.8, 20.2], lineStyle: { width: 3 }, symbolSize: 7 }, { name: '滞留乘客改善', type: 'line', yAxisIndex: 1, smooth: true, data: [42, 37, 31, 26, 19, 12], lineStyle: { width: 2 }, symbolSize: 7 }],
  }

  return (
    <>
      <PageHeader eyebrow="07 · LOW-CARBON TIMETABLE" title="列车运行低碳优化" description="以高峰滞留乘客、运营能耗与碳排放为联合目标，开展时刻表求解与权重敏感性分析。" badge="改进多阶段混合 GA" actions={<><button className="button secondary" onClick={() => { setHeadway(150); setWeights({ service: 35, energy: 30, carbon: 35 }); notify('优化参数已恢复为文献案例推荐值。') }}><RotateCcw size={16} />重置参数</button><button className="button primary" onClick={startOptimization} disabled={running}><Play size={16} />{running ? '正在求解' : '开始优化'}</button></>} />
      {running && <div className="optimization-progress"><div><span className="spinner" /><strong>正在执行多阶段混合遗传算法</strong><span>选择 · 交叉 · 变异 · 局部搜索</span><b>{progress}%</b></div><div className="progress-track"><i style={{ width: `${progress}%` }} /></div><small>当前代数 {Math.min(200, Math.round(progress * 2))} / 200 · 种群规模 80 · 约束可行性校验已启用</small></div>}
      <div className="metrics-grid four-columns">
        <MetricCard label="推荐发车间隔" value={headway} unit="秒" icon={Clock3} delta="约束范围 120—360 秒" hint={`高峰客流 ${formatNumber(passengers, 0)} 人/h`} tone="blue" />
        <MetricCard label="年牵引碳排降幅" value={carbonReduction} decimals={1} unit="%" icon={Leaf} delta={optimized ? `减少 ${formatNumber(1370.38 - optimizedCarbon)} tCO₂e/a` : '等待求解'} deltaType="down" hint={`当前权重 w₃=${carbonWeight.toFixed(2)}`} />
        <MetricCard label="高峰滞留乘客改善" value={serviceImprovement} decimals={1} unit="%" icon={UsersRound} tone="green" delta={optimized ? `${formatNumber(strandedAfter, 0)} 人 · 优化后` : '等待求解'} deltaType="down" hint="兼顾运输服务质量" />
        <MetricCard label="运营能耗降低" value={energySaving} decimals={1} unit="%" icon={Zap} tone="amber" delta={optimized ? '满足停站与运行约束' : '等待求解'} deltaType="down" hint="再生制动协同利用" />
      </div>

      <div className="content-grid optimization-grid">
        <Panel title="优化参数与目标权重" subtitle="权重将归一化后进入联合目标函数" action={<StatusPill tone="blue">min Z = w₁fₚ + w₂fₑ + w₃f𝚌</StatusPill>}>
          <div className="optimization-controls">
            <SliderField label="高峰发车间隔 h" value={headway} onChange={value => { setHeadway(value); setOptimized(false) }} min={120} max={360} step={10} unit=" 秒" hint="建议 150—180 秒" />
            <SliderField label="高峰小时客流 D(t)" value={passengers} onChange={value => { setPassengers(value); setOptimized(false) }} min={10000} max={60000} step={1000} unit=" 人/h" />
            <NumberField label="单列额定载客能力 C" value={capacity} onChange={setCapacity} min={600} max={3000} step={20} unit="人/列" hint="载客率上限 100%" />
          </div>
          <div className="weight-controls"><span>目标权重设置</span><SliderField label="服务质量 w₁" value={weights.service} onChange={value => { setWeights(previous => ({ ...previous, service: value })); setOptimized(false) }} min={0} max={100} unit="%" /><SliderField label="运营能耗 w₂" value={weights.energy} onChange={value => { setWeights(previous => ({ ...previous, energy: value })); setOptimized(false) }} min={0} max={100} unit="%" /><SliderField label="碳排放 w₃" value={weights.carbon} onChange={value => { setWeights(previous => ({ ...previous, carbon: value })); setOptimized(false) }} min={0} max={100} unit="%" /></div>
        </Panel>
        <Panel title="多目标优化结果" subtitle="服务—能耗—碳排之间的可行权衡解" action={<Segmented small value={view} onChange={setView} options={['帕累托前沿', '权重敏感性']} />}>
          <Chart option={view === '帕累托前沿' ? paretoOption : sensitivityOption} height={425} />
        </Panel>
      </div>

      <Panel title="推荐列车运行图" subtitle="成都地铁 3 号线抽象区间 · 上行方向 · 08:00—08:12 高峰时段" action={<StatusPill dot>{optimized ? '最优解已收敛' : '参数已变更，待重新求解'}</StatusPill>}>
        <div className="timetable">
          <div className="timetable-stations">{['双流西站', '三里坝', '双流广场', '东升', '迎春桥', '航都大街'].map((station, index) => <span key={station} style={{ top: `${index * 20}%` }}>{station}</span>)}</div>
          <svg viewBox="0 0 1000 250" preserveAspectRatio="none" aria-label="列车运行图">
            {[0, 1, 2, 3, 4, 5].map(index => <line key={`h-${index}`} x1="0" y1={index * 50} x2="1000" y2={index * 50} className="time-grid-line" />)}
            {[0, 1, 2, 3, 4, 5, 6].map(index => <line key={`v-${index}`} x1={index * 166.7} y1="0" x2={index * 166.7} y2="250" className="time-grid-line vertical" />)}
            {[0, 1, 2, 3].map(index => <g key={`train-${index}`} className={optimized ? 'optimized-train-line' : 'base-train-line'} style={{ animationDelay: `${index * -.7}s` }}><line x1={index * 190 - 100} y1="0" x2={index * 190 + 220} y2="250" /><circle cx={index * 190 + 60} cy="125" r="5" /></g>)}
          </svg>
          <div className="timetable-times">{['08:00', '08:02', '08:04', '08:06', '08:08', '08:10', '08:12'].map(time => <span key={time}>{time}</span>)}</div>
        </div>
      </Panel>
      <Notice tone="success" title="约束可行性检查通过">推荐解满足发车间隔、站间运行时分、停站时分、滞留乘客上限与列车载客率约束。实际应用需接入 ATS 与 AFC 分时客流数据。</Notice>
      <SourceNote>优化模型参照 YU Rong、JIN Jianghe《Train timetable optimization considering carbon emission factors》；页面结果为交互演示测算。</SourceNote>
    </>
  )
}
