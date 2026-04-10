/**
 * Button - 通用按钮组件
 * 提供多种变体和尺寸的按钮样式
 */
import './Button.css'

/**
 * Button组件属性
 * @typedef {Object} ButtonProps
 * @property {string} [variant] - 变体类型: primary|secondary|outline|danger|ghost
 * @property {string} [size] - 尺寸: sm|md|lg
 * @property {boolean} [disabled] - 是否禁用
 * @property {boolean} [loading] - 是否加载中
 * @property {Function} [onClick] - 点击事件处理
 * @property {React.ReactNode} children - 按钮内容
 * @property {string} [className] - 自定义类名
 * @property {string} [type] - button类型
 */

/**
 * Button - 通用按钮组件
 * @param {ButtonProps} props - 组件属性
 */
export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  children,
  className = '',
  type = 'button',
  ...restProps
}) {
  const classNames = [
    'jd-button',
    `jd-button--${variant}`,
    `jd-button--${size}`,
    loading && 'jd-button--loading',
    disabled && 'jd-button--disabled',
    className
  ].filter(Boolean).join(' ')

  return (
    <button
      type={type}
      className={classNames}
      disabled={disabled || loading}
      onClick={onClick}
      {...restProps}
    >
      {loading && (
        <span className="jd-button__spinner">
          <svg viewBox="0 0 24 24" className="spinner-icon">
            <circle cx="12" cy="12" r="10" fill="none" strokeWidth="3" />
          </svg>
        </span>
      )}
      <span className={loading ? 'jd-button__text--hidden' : ''}>
        {children}
      </span>
    </button>
  )
}
