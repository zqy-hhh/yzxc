import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Activity, Bell, Building2, CalendarDays, CheckCircle2, ChevronDown,
  CircleHelp, ClipboardList, Database, FileBarChart, GitBranch,
  HardHat, LayoutDashboard, Leaf, LineChart, Menu, PieChart, Search, Settings,
  ShieldCheck, TrainFront, X, Zap,
} from 'lucide-react'
import Dashboard from './pages/Dashboard'
import DataManagement from './pages/DataManagement'
import Construction from './pages/Construction'
import Operation from './pages/Operation'
import Lifecycle from './pages/Lifecycle'
import Scenarios from './pages/Scenarios'
import Optimization from './pages/Optimization'
import Reports from './pages/Reports'
import History from './pages/History'
import './App.css'

const navSections = [
  {
    label: '工程级 LCA 管理',
    items: [
      { id: 'dashboard', label: '数据驾驶舱', icon: LayoutDashboard, code: '01' },
      { id: 'data', label: '参数与数据管理', icon: Database, code: '02' },
      { id: 'construction', label: '建设阶段核算', icon: HardHat, code: '03' },
      { id: 'operation', label: '运营阶段核算', icon: TrainFront, code: '04' },
      { id: 'lifecycle', label: '生命周期汇总', icon: PieChart, code: '05' },
      { id: 'scenarios', label: '减排情景模拟', icon: Leaf, code: '06' },
      { id: 'optimization', label: '列车运行优化', icon: GitBranch, code: '07' },
      { id: 'reports', label: '报表与方案对比', icon: FileBarChart, code: '08' },
    ],
  },
  {
    label: '区域级决策支持',
    items: [{ id: 'history', label: '区域历史综合分析', icon: LineChart, code: '09' }],
  },
]

const pages = { dashboard: Dashboard, data: DataManagement, construction: Construction, operation: Operation, lifecycle: Lifecycle, scenarios: Scenarios, optimization: Optimization, reports: Reports, history: History }
const allNavItems = navSections.flatMap(section => section.items)

function App() {
  const initialHash = window.location.hash.slice(1)
  const [activePage, setActivePage] = useState(pages[initialHash] ? initialHash : 'dashboard')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [time, setTime] = useState(new Date(2026, 11, 25))
  const [project, setProject] = useState('北方某地铁 X 号线 · 车站工程')
  const mainRef = useRef(null)
  const ActiveComponent = pages[activePage]
  const activeItem = allNavItems.find(item => item.id === activePage)

  useEffect(() => {
    const timer = window.setInterval(() => setTime(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const handleKey = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
      if (event.key === 'Escape') {
        setSearchOpen(false)
        setNotificationsOpen(false)
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const navigate = useCallback(id => {
    if (!pages[id]) return
    setActivePage(id)
    window.location.hash = id
    setMobileOpen(false)
    setSearchOpen(false)
    setSearchQuery('')
    requestAnimationFrame(() => mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' }))
  }, [])

  const notify = useCallback((message, type = 'success') => setToast({ message, type, stamp: Date.now() }), [])

  useEffect(() => {
    window.railCarbonNavigate = navigate
    return () => delete window.railCarbonNavigate
  }, [navigate])

  const filteredNav = allNavItems.filter(item => item.label.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      {mobileOpen && <button className="mobile-backdrop" aria-label="关闭导航" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><TrainFront size={25} /><span className="brand-leaf"><Leaf size={11} /></span></div>
          <div className="brand-copy"><strong>轨碳云</strong><span>RAIL CARBON OS</span></div>
          <button className="mobile-close icon-button" onClick={() => setMobileOpen(false)}><X size={19} /></button>
        </div>
        <div className="project-mini">
          <span className="project-mini-icon"><Building2 size={18} /></span>
          <div><small>当前核算项目</small><strong>X 号线车站工程</strong></div>
          <span className="project-status" />
        </div>
        <nav className="main-nav">
          {navSections.map(section => (
            <div className="nav-section" key={section.label}>
              <div className="nav-section-label"><span>{section.label}</span><i /></div>
              {section.items.map(item => {
                const Icon = item.icon
                return (
                  <button key={item.id} className={`nav-item ${activePage === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)} title={collapsed ? item.label : ''}>
                    <span className="nav-icon"><Icon size={19} strokeWidth={1.75} /></span>
                    <span className="nav-label">{item.label}</span>
                    <span className="nav-code">{item.code}</span>
                  </button>
                )
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="standard-card">
            <span><ShieldCheck size={18} /></span>
            <div><strong>核算体系合规</strong><small>ISO 14064 · GHG Protocol</small></div>
            <CheckCircle2 size={15} />
          </div>
          <div className="sidebar-links">
            <button onClick={() => notify('帮助中心已准备，演示版本提供全流程指引。', 'info')}><CircleHelp size={17} /><span>帮助与文档</span></button>
            <button onClick={() => notify('系统设置将在企业版中开放。', 'info')}><Settings size={17} /><span>系统设置</span></button>
          </div>
          <button className="collapse-button" onClick={() => setCollapsed(!collapsed)}><span>{collapsed ? '»' : '«'}</span><small>收起导航</small></button>
        </div>
      </aside>

      <header className="topbar">
        <div className="topbar-left">
          <button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)}><Menu size={21} /></button>
          <div className="breadcrumb"><span>轨道交通碳管理</span><i>/</i><strong>{activeItem?.label}</strong></div>
        </div>
        <div className="topbar-right">
          <label className="project-select">
            <Building2 size={16} />
            <select value={project} onChange={event => {
              const value = event.target.value
              setProject(value)
              if (value.includes('成都')) navigate('optimization')
              else if (value.includes('重庆')) navigate('history')
              else navigate('dashboard')
              notify(`已切换至${value}`)
            }}>
              <option>北方某地铁 X 号线 · 车站工程</option>
              <option>成都地铁 3 号线 · 运行优化</option>
              <option>重庆轨道交通 · 区域历史分析</option>
            </select>
            <ChevronDown size={14} />
          </label>
          <div className="topbar-date"><CalendarDays size={16} /><div><strong>{time.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' })}</strong><span>{time.toLocaleTimeString('zh-CN', { hour12: false })}</span></div></div>
          <button className="search-trigger" onClick={() => setSearchOpen(true)}><Search size={17} /><span>搜索功能</span><kbd>Ctrl K</kbd></button>
          <div className="notification-wrap">
            <button className="icon-button notification-button" onClick={() => setNotificationsOpen(!notificationsOpen)} aria-label="通知"><Bell size={19} /><i /></button>
            {notificationsOpen && (
              <div className="notification-popover">
                <div className="popover-title"><strong>运行通知</strong><span>3 条未读</span></div>
                <div className="notification-item"><span className="notice-icon warning"><Zap size={16} /></span><div><strong>通风空调能耗高于基准</strong><p>近 7 日单位面积能耗偏高 6.2%</p><small>10 分钟前</small></div></div>
                <div className="notification-item"><span className="notice-icon success"><CheckCircle2 size={16} /></span><div><strong>建设阶段核算已完成</strong><p>6 个分部工程已通过完整性校验</p><small>1 小时前</small></div></div>
                <div className="notification-item"><span className="notice-icon info"><Activity size={16} /></span><div><strong>区域电网因子已更新</strong><p>2023 年分区因子序列可在线查询</p><small>昨天</small></div></div>
              </div>
            )}
          </div>
          <button className="user-avatar" onClick={() => notify('当前角色：核算管理员', 'info')}>碳<span /></button>
        </div>
      </header>

      <main className="main-content" ref={mainRef}>
        <div className="page-container" key={activePage}>
          <ActiveComponent navigate={navigate} notify={notify} project={project} />
          <footer className="app-footer"><span>轨碳云 · 轨道交通全生命周期碳排放核算与减排管理平台</span><span><i />核算引擎运行正常 · 数据截至 2026-12-25</span></footer>
        </div>
      </main>

      {searchOpen && (
        <div className="command-overlay" onMouseDown={event => { if (event.target === event.currentTarget) setSearchOpen(false) }}>
          <div className="command-panel">
            <div className="command-input"><Search size={20} /><input autoFocus value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder="搜索页面或功能，例如：建设核算" /><kbd>ESC</kbd></div>
            <div className="command-results">
              <small>快速跳转</small>
              {filteredNav.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => navigate(item.id)}><span><Icon size={18} /></span><div><strong>{item.label}</strong><small>{item.code} · {item.id === 'history' ? '城市 / 线网级历史面板' : '工程项目级 LCA 核算主链'}</small></div><span>↵</span></button> })}
              {!filteredNav.length && <div className="command-empty">未找到匹配功能</div>}
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`toast ${toast.type}`} key={toast.stamp}>{toast.type === 'success' ? <CheckCircle2 size={19} /> : <ClipboardList size={19} />}<span>{toast.message}</span><button onClick={() => setToast(null)}><X size={16} /></button></div>}
    </div>
  )
}

export default App
