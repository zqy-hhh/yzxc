import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Info } from 'lucide-react'

export function PageHeader({ eyebrow, title, description, actions, badge }) {
  return (
    <header className="page-header">
      <div>
        <div className="page-eyebrow">
          <span>{eyebrow}</span>
          {badge && <span className="soft-badge">{badge}</span>}
        </div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  )
}

export function Panel({ title, subtitle, action, children, className = '', noPadding = false }) {
  return (
    <section className={`panel ${className}`}>
      {(title || action) && (
        <div className="panel-header">
          <div>
            {title && <h2>{title}</h2>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action && <div className="panel-action">{action}</div>}
        </div>
      )}
      <div className={noPadding ? 'panel-body no-padding' : 'panel-body'}>{children}</div>
    </section>
  )
}

export function CountUp({ value, decimals = 0, duration = 850 }) {
  const [display, setDisplay] = useState(0)
  const previous = useRef(0)

  useEffect(() => {
    const from = previous.current
    const start = performance.now()
    let frame
    const tick = now => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(from + (value - from) * eased)
      if (progress < 1) frame = requestAnimationFrame(tick)
      else previous.current = value
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return display.toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

export function MetricCard({ label, value, unit, decimals = 0, delta, deltaType = 'up', icon: Icon, tone = 'green', hint, progress }) {
  return (
    <article className={`metric-card tone-${tone}`}>
      <div className="metric-card-top">
        <span>{label}</span>
        {Icon && <span className="metric-icon"><Icon size={19} strokeWidth={1.8} /></span>}
      </div>
      <div className="metric-value">
        <strong><CountUp value={Number(value)} decimals={decimals} /></strong>
        {unit && <span>{unit}</span>}
      </div>
      <div className="metric-footer">
        {delta && <span className={`metric-delta ${deltaType}`}>{delta}</span>}
        {hint && <span>{hint}</span>}
      </div>
      {progress !== undefined && <div className="metric-progress"><span style={{ width: `${progress}%` }} /></div>}
    </article>
  )
}

export function StatusPill({ children, tone = 'green', dot = false }) {
  return <span className={`status-pill ${tone}`}>{dot && <i />}{children}</span>
}

export function SelectField({ label, value, onChange, options, hint, className = '' }) {
  return (
    <label className={`field ${className}`}>
      {label && <span className="field-label">{label}</span>}
      <span className="select-wrap">
        <select value={value} onChange={event => onChange?.(event.target.value)}>
          {options.map(option => {
            const item = typeof option === 'object' ? option : { value: option, label: option }
            return <option key={item.value} value={item.value}>{item.label}</option>
          })}
        </select>
        <ChevronDown size={15} />
      </span>
      {hint && <small>{hint}</small>}
    </label>
  )
}

export function NumberField({ label, value, onChange, unit, min, max, step = 1, hint, required = false }) {
  return (
    <label className="field">
      {label && <span className="field-label">{label}{required && <b> *</b>}</span>}
      <span className="number-wrap">
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={event => onChange?.(Number(event.target.value))}
        />
        {unit && <span>{unit}</span>}
      </span>
      {hint && <small>{hint}</small>}
    </label>
  )
}

export function SliderField({ label, value, onChange, min, max, step = 1, unit, hint }) {
  const percentage = ((value - min) / (max - min)) * 100
  return (
    <label className="slider-field">
      <span className="slider-label"><span>{label}</span><strong>{value}<small>{unit}</small></strong></span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--range-progress': `${percentage}%` }}
        onChange={event => onChange(Number(event.target.value))}
      />
      <span className="slider-limits"><small>{min}{unit}</small>{hint && <small>{hint}</small>}<small>{max}{unit}</small></span>
    </label>
  )
}

export function Notice({ children, tone = 'info', title }) {
  return (
    <div className={`notice ${tone}`}>
      <Info size={17} />
      <div>{title && <strong>{title}</strong>}<p>{children}</p></div>
    </div>
  )
}

export function Segmented({ value, onChange, options, small = false }) {
  return (
    <div className={`segmented ${small ? 'small' : ''}`}>
      {options.map(option => {
        const item = typeof option === 'object' ? option : { value: option, label: option }
        return <button key={item.value} className={value === item.value ? 'active' : ''} onClick={() => onChange(item.value)}>{item.label}</button>
      })}
    </div>
  )
}

export function SourceNote({ children }) {
  return <div className="source-note">数据来源：{children}</div>
}
