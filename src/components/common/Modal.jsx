/**
 * Modal - 模态框组件
 * 提供弹窗遮罩层和内容展示
 */
import { useEffect, useCallback } from 'react'
import './Modal.css'

/**
 * Modal组件属性
 * @typedef {Object} ModalProps
 * @property {boolean} isOpen - 是否打开
 * @property {Function} onClose - 关闭回调
 * @property {string} [title] - 标题
 * @property {React.ReactNode} children - 内容
 * @property {string} [size] - 尺寸: sm|md|lg|xl
 * @property {boolean} [showClose] - 是否显示关闭按钮
 */

/**
 * Modal - 模态框组件
 * @param {ModalProps} props - 组件属性
 */
export function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showClose = true
}) {
  /**
   * 处理ESC按键
   */
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      onClose()
    }
  }, [onClose])

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, handleKeyDown])

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`modal-container modal--${size}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
      >
        {(title || showClose) && (
          <div className="modal-header">
            {title && (
              <h2 id="modal-title" className="modal-title">
                {title}
              </h2>
            )}
            {showClose && (
              <button
                className="modal-close"
                onClick={onClose}
                aria-label="关闭"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/>
                </svg>
              </button>
            )}
          </div>
        )}
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  )
}
