/**
 * RailwayMap - 铁路线路综合图组件
 * 使用 Canvas 绘制铁路轨道、车站、信号灯和列车，并支持横向拖动与 dataZoom 风格滑块。
 */
import { useEffect, useRef } from 'react'
import './RailwayMap.css'

/**
 * RailwayMap组件属性
 * @typedef {Object} RailwayMapProps
 * @property {string} [className] - 自定义容器类名
 */

/**
 * RailwayMap - 铁路线路综合图组件
 * @param {RailwayMapProps} props - 组件属性
 */
export function RailwayMap({ className = '' }) {
  // Canvas 和 dataZoom 控件引用
  const canvasRef = useRef(null)
  const zoomBarRef = useRef(null)
  const zoomWindowRef = useRef(null)

  // 拖拽状态记录
  const dragInfoRef = useRef({
    dragging: false,
    startX: 0,
    startOffset: 0,
    source: null
  })

  // 当前视图区间，start 是内容起点比例，size 是可见比例
  const viewRef = useRef({ start: 0, size: 0.35 })

  const canvasWidth = 800
  const canvasHeight = 400
  const contentWidth = 2500

  // 线路上车站数据，x 为内容空间中的位置
  const stations = [
    { x: 200, name: '北京站' },
    { x: 700, name: '天津站' },
    { x: 1200, name: '济南站' },
    { x: 1800, name: '南京站' },
    { x: 2300, name: '上海站' }
  ]

  // 线路上信号灯位置及颜色
  const signals = [
    { x: 120, color: 'red' },
    { x: 850, color: 'yellow' },
    { x: 1550, color: 'green' },
    { x: 2200, color: 'green' }
  ]

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = canvasWidth
    canvas.height = canvasHeight

    // 初始渲染
    drawAll(ctx)
    updateZoomWindow()

    // 监听窗口尺寸变化，保持缩略滑块位置一致
    const handleResize = () => updateZoomWindow()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  /**
   * 限制视图起点值在合法范围内 [0, 1 - size]
   * @param {number} value - 计算后的起点比例
   */
  const clampStart = (value) => Math.max(0, Math.min(value, 1 - viewRef.current.size))

  const getCanvasContext = () => {
    const canvas = canvasRef.current
    return canvas ? canvas.getContext('2d') : null
  }

  const getVisibleOffset = () => viewRef.current.start * contentWidth

  /**
   * 统一绘制整个画面
   * @param {CanvasRenderingContext2D} ctx - Canvas 上下文
   */
  const drawAll = (ctx) => {
    if (!ctx) return

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvasWidth, canvasHeight)

    // 背景填充
    ctx.fillStyle = '#f0f8ff'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // 根据当前视图偏移绘制内容
    ctx.save()
    ctx.translate(-getVisibleOffset(), 0)

    drawTrack(ctx)
    drawStations(ctx)
    drawSignals(ctx)
    drawTrain(ctx)

    ctx.restore()
  }

  /**
   * 绘制铁路主轨道和枕木
   * @param {CanvasRenderingContext2D} ctx - Canvas 上下文
   */
  const drawTrack = (ctx) => {
    ctx.strokeStyle = '#666'
    ctx.lineWidth = 4

    ctx.beginPath()
    ctx.moveTo(50, 200)
    ctx.lineTo(contentWidth - 50, 200)
    ctx.stroke()

    ctx.strokeStyle = '#8B4513'
    ctx.lineWidth = 2
    for (let x = 60; x < contentWidth - 50; x += 80) {
      ctx.beginPath()
      ctx.moveTo(x, 190)
      ctx.lineTo(x, 210)
      ctx.stroke()
    }
  }

  /**
   * 绘制车站平台与名称
   * @param {CanvasRenderingContext2D} ctx - Canvas 上下文
   */
  const drawStations = (ctx) => {
    stations.forEach((station) => {
      ctx.fillStyle = '#87CEEB'
      ctx.fillRect(station.x - 25, 160, 50, 80)

      ctx.fillStyle = '#000'
      ctx.font = '14px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(station.name, station.x, 150)

      ctx.strokeStyle = '#4682B4'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(station.x, 160)
      ctx.lineTo(station.x, 140)
      ctx.stroke()
    })
  }

  /**
   * 绘制线路上的信号灯
   * @param {CanvasRenderingContext2D} ctx - Canvas 上下文
   */
  const drawSignals = (ctx) => {
    signals.forEach((signal) => {
      ctx.strokeStyle = '#333'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(signal.x, 120)
      ctx.lineTo(signal.x, 180)
      ctx.stroke()

      ctx.fillStyle = signal.color
      ctx.beginPath()
      ctx.arc(signal.x, 140, 8, 0, Math.PI * 2)
      ctx.fill()
    })
  }

  /**
   * 绘制一个示意列车
   * @param {CanvasRenderingContext2D} ctx - Canvas 上下文
   */
  const drawTrain = (ctx) => {
    const trainX = 520

    ctx.fillStyle = '#DC143C'
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(trainX + i * 70, 185, 50, 30)
    }

    ctx.fillStyle = '#000'
    for (let i = 0; i < 3; i++) {
      ctx.beginPath()
      ctx.arc(trainX + i * 70 + 15, 220, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(trainX + i * 70 + 35, 220, 5, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  /**
   * 更新缩略滑块的位置和宽度，使其与当前视图区间对应
   */
  const updateZoomWindow = () => {
    const bar = zoomBarRef.current
    const windowEl = zoomWindowRef.current
    if (!bar || !windowEl) return

    const barWidth = bar.clientWidth
    const windowWidth = Math.max(40, barWidth * viewRef.current.size)
    windowEl.style.width = `${windowWidth}px`
    windowEl.style.transform = `translateX(${barWidth * viewRef.current.start}px)`
  }

  /**
   * 根据拖拽变化量更新视图起点，并重新渲染画布与缩略滑块
   * @param {number} delta - 视图起点变化比例
   */
  const updateViewFromDelta = (delta) => {
    viewRef.current.start = clampStart(viewRef.current.start + delta)
    const ctx = getCanvasContext()
    if (ctx) drawAll(ctx)
    updateZoomWindow()
  }

  const handleCanvasPointerDown = (event) => {
    event.preventDefault()
    dragInfoRef.current = {
      dragging: true,
      startX: event.clientX,
      startOffset: viewRef.current.start,
      source: 'canvas'
    }
    const canvas = canvasRef.current
    if (canvas) canvas.setPointerCapture(event.pointerId)
  }

  const handleCanvasPointerMove = (event) => {
    if (!dragInfoRef.current.dragging || dragInfoRef.current.source !== 'canvas') return
    const bar = zoomBarRef.current
    if (!bar) return

    // 横向拖动使视图向相反方向移动，类似在内容上拖动
    const delta = (dragInfoRef.current.startX - event.clientX) / bar.clientWidth
    updateViewFromDelta(delta)
  }

  const handleCanvasPointerUp = (event) => {
    if (!dragInfoRef.current.dragging || dragInfoRef.current.source !== 'canvas') return
    dragInfoRef.current.dragging = false
    const canvas = canvasRef.current
    if (canvas) canvas.releasePointerCapture(event.pointerId)
  }

  const handleZoomPointerDown = (event) => {
    event.preventDefault()
    dragInfoRef.current = {
      dragging: true,
      startX: event.clientX,
      startOffset: viewRef.current.start,
      source: 'zoom'
    }
    window.addEventListener('pointermove', handleZoomPointerMove)
    window.addEventListener('pointerup', handleZoomPointerUp)
  }

  const handleZoomPointerMove = (event) => {
    if (!dragInfoRef.current.dragging || dragInfoRef.current.source !== 'zoom') return
    const bar = zoomBarRef.current
    if (!bar) return

    const delta = (event.clientX - dragInfoRef.current.startX) / bar.clientWidth
    viewRef.current.start = clampStart(dragInfoRef.current.startOffset + delta)
    const ctx = getCanvasContext()
    if (ctx) drawAll(ctx)
    updateZoomWindow()
  }

  const handleZoomPointerUp = () => {
    dragInfoRef.current.dragging = false
    window.removeEventListener('pointermove', handleZoomPointerMove)
    window.removeEventListener('pointerup', handleZoomPointerUp)
  }

  return (
    <div className={`railway-map ${className}`}>
      <h2>铁路线路综合图</h2>
      <canvas
        ref={canvasRef}
        className="railway-canvas"
        width={canvasWidth}
        height={canvasHeight}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
      />
      <div className="railway-zoombar" ref={zoomBarRef}>
        <div
          className="railway-zoom-window"
          ref={zoomWindowRef}
          onPointerDown={handleZoomPointerDown}
        />
      </div>
      <div className="railway-zoom-label">拖动滑块可左右平移，查看更长线路</div>
      <div className="railway-legend">
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#87CEEB' }}></div>
          <span>车站</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#DC143C' }}></div>
          <span>列车</span>
        </div>
        <div className="legend-item">
          <div className="legend-signal">
            <div className="signal-light red"></div>
            <div className="signal-light yellow"></div>
            <div className="signal-light green"></div>
          </div>
          <span>信号灯</span>
        </div>
      </div>
    </div>
  )
}
