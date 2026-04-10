import { useState, useEffect, useCallback } from 'react'

/**
 * useWatermark - 水印Hook
 * 用于在页面上添加自定义水印
 *
 * @param {Object} options - 配置选项
 * @param {string} options.text - 水印文本
 * @param {string} options.font - 字体
 * @param {string} options.color - 颜色
 * @param {number} options.fontSize - 字体大小
 * @param {number} options.opacity - 透明度
 * @param {number} options.spacingX - 水平间距
 * @param {number} options.spacingY - 垂直间距
 * @param {number} options.angle - 旋转角度
 */
export function useWatermark({
  text = 'JD MALL',
  font = '16px Arial',
  color = 'rgba(0, 0, 0, 0.08)',
  fontSize = 16,
  opacity = 0.08,
  spacingX = 100,
  spacingY = 80,
  angle = -30
} = {}) {
  const [canvasUrl, setCanvasUrl] = useState('')

  /**
   * 生成水印Canvas
   * @returns {string} 水印图片URL
   */
  const generateWatermark = useCallback(() => {
    // 创建Canvas元素
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    // 设置Canvas尺寸
    const width = spacingX * 5
    const height = spacingY * 5
    canvas.width = width
    canvas.height = height

    // 设置透明度
    ctx.globalAlpha = opacity

    // 设置字体和颜色
    ctx.font = font
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // 应用旋转
    ctx.translate(width / 2, height / 2)
    ctx.rotate((angle * Math.PI) / 180)

    // 绘制水印文字
    ctx.fillText(text, 0, 0)

    // 返回Canvas URL
    return canvas.toDataURL('image/png')
  }, [text, font, color, fontSize, opacity, spacingX, spacingY, angle])

  useEffect(() => {
    const url = generateWatermark()
    setCanvasUrl(url)
  }, [generateWatermark])

  /**
   * 清除水印
   */
  const clearWatermark = useCallback(() => {
    setCanvasUrl('')
  }, [])

  return {
    canvasUrl,
    clearWatermark
  }
}
