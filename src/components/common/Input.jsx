/**
 * Input - 输入框组件
 * 提供文本输入、带验证状态显示
 */
import './Input.css'

/**
 * Input组件属性
 * @typedef {Object} InputProps
 * @property {string} [label] - 标签文本
 * @property {string} [error] - 错误信息
 * @property {string} [helperText] - 辅助说明文本
 * @property {string} [className] - 自定义类名
 * @property {string} [type] - input类型
 * @property {*} rest - 其他Input属性
 */

/**
 * Input - 输入框组件
 * @param {InputProps} props - 组件属性
 */
export function Input({
  label,
  error,
  helperText,
  className = '',
  type = 'text',
  id,
  ...restProps
}) {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`

  const wrapperClassNames = [
    'jd-input',
    error && 'jd-input--error',
    className
  ].filter(Boolean).join(' ')

  return (
    <div className={wrapperClassNames}>
      {label && (
        <label htmlFor={inputId} className="jd-input__label">
          {label}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        className="jd-input__field"
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
        {...restProps}
      />
      {error && (
        <span id={`${inputId}-error`} className="jd-input__error">
          {error}
        </span>
      )}
      {helperText && !error && (
        <span id={`${inputId}-helper`} className="jd-input__helper">
          {helperText}
        </span>
      )}
    </div>
  )
}

/**
 * Textarea - 多行文本输入组件
 * @param {InputProps} props - 组件属性
 */
export function Textarea({
  label,
  error,
  helperText,
  className = '',
  id,
  rows = 4,
  ...restProps
}) {
  const inputId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`

  const wrapperClassNames = [
    'jd-input',
    error && 'jd-input--error',
    className
  ].filter(Boolean).join(' ')

  return (
    <div className={wrapperClassNames}>
      {label && (
        <label htmlFor={inputId} className="jd-input__label">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className="jd-input__field jd-input__textarea"
        rows={rows}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
        {...restProps}
      />
      {error && (
        <span id={`${inputId}-error`} className="jd-input__error">
          {error}
        </span>
      )}
      {helperText && !error && (
        <span id={`${inputId}-helper`} className="jd-input__helper">
          {helperText}
        </span>
      )}
    </div>
  )
}

/**
 * Select - 选择框组件
 * @param {Object} props - 组件属性
 * @param {string[]} props.options - 选项列表
 * @param {Function} props.onChange - 变更回调
 */
export function Select({
  label,
  error,
  helperText,
  options = [],
  className = '',
  id,
  onChange,
  value,
  ...restProps
}) {
  const inputId = id || `select-${Math.random().toString(36).substr(2, 9)}`

  const wrapperClassNames = [
    'jd-input',
    error && 'jd-input--error',
    className
  ].filter(Boolean).join(' ')

  return (
    <div className={wrapperClassNames}>
      {label && (
        <label htmlFor={inputId} className="jd-input__label">
          {label}
        </label>
      )}
      <select
        id={inputId}
        className="jd-input__field jd-input__select"
        onChange={onChange}
        value={value}
        aria-invalid={!!error}
        {...restProps}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <span className="jd-input__error">{error}</span>
      )}
      {helperText && !error && (
        <span className="jd-input__helper">{helperText}</span>
      )}
    </div>
  )
}
