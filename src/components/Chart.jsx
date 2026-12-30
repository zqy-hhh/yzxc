import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

export default function Chart({ option, height = 300, className = '', onEvents = {} }) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)
  const eventsRef = useRef(onEvents)

  useEffect(() => {
    eventsRef.current = onEvents
  }, [onEvents])

  useEffect(() => {
    const chart = echarts.init(containerRef.current, null, { renderer: 'canvas' })
    chartRef.current = chart
    const observer = new ResizeObserver(() => chart.resize())
    observer.observe(containerRef.current)
    const handleClick = params => eventsRef.current.click?.(params)
    chart.on('click', handleClick)
    return () => {
      observer.disconnect()
      chart.off('click', handleClick)
      chart.dispose()
    }
  }, [])

  useEffect(() => {
    chartRef.current?.setOption({
      backgroundColor: 'transparent',
      textStyle: { fontFamily: 'Inter, PingFang SC, Microsoft YaHei, sans-serif' },
      animationDuration: 700,
      animationEasing: 'cubicOut',
      ...option,
    }, true)
  }, [option])

  return <div ref={containerRef} className={`chart ${className}`} style={{ height }} role="img" />
}
