/**
 * Watermark - 页面水印组件
 * 使用Canvas生成背景水印图案
 */
import { useWatermark } from '../../hooks/useWatermark'
import './Watermark.css'

/**
 * Watermark组件属性
 * @typedef {Object} WatermarkProps
 * @property {string} [text] - 水印文本
 * @property {string} [className] - 自定义类名
 */

/**
 * Watermark - 页面水印组件
 * @param {WatermarkProps} props - 组件属性
 */
export function Watermark({ text = 'JD MALL', className = '' }) {
  const { canvasUrl } = useWatermark({ text, opacity: 0.3, color: 'rgba(0, 0, 0, 0.3)' })

  if (!canvasUrl) return null

  return (
    <div className={`watermark-container ${className}`}>
      <div
        className="watermark-content"
        style={{ backgroundImage: `url(${canvasUrl})` }}
      />
    </div>
  )
}
