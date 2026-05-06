/**
 * Header - 页面头部组件
 * 包含Logo、导航和用户操作区域
 */
import { useState } from 'react'
import './Header.css'

/**
 * 导航项配置
 */
const NAV_ITEMS = [
  { id: 'products', label: '商品管理', icon: '📦' },
  { id: 'upload', label: '文件上传', icon: '📤' },
  { id: 'map', label: '仓库地图', icon: '📍' },
  { id: 'railway', label: '铁路线路', icon: '🚂' }
]

/**
 * Header组件属性
 * @typedef {Object} HeaderProps
 * @property {string} [activeNav] - 当前激活的导航项
 * @property {Function} [onNavChange] - 导航变更回调
 */

/**
 * Header - 页面头部组件
 * @param {HeaderProps} props - 组件属性
 */
export function Header({ activeNav = 'products', onNavChange }) {
  const [isScrolled, setIsScrolled] = useState(false)

  // 监听滚动事件
  useState(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={`app-header ${isScrolled ? 'app-header--scrolled' : ''}`}>
      <div className="app-header__container">
        {/* Logo区域 */}
        <div className="app-header__brand">
          <a href="/" className="app-header__logo">
            <svg className="app-header__logo-icon" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="6" fill="#e1251b"/>
              <path d="M8 16h4v8H8v-8zm6-6h4v14h-4V10zm6 4h4v10h-4V14z" fill="white"/>
            </svg>
            <span className="app-header__logo-text">JD Mall</span>
          </a>
        </div>

        {/* 导航菜单 */}
        <nav className="app-header__nav" role="navigation" aria-label="主导航">
          <ul className="app-header__nav-list">
            {NAV_ITEMS.map(item => (
              <li key={item.id}>
                <button
                  className={`app-header__nav-item ${activeNav === item.id ? 'active' : ''}`}
                  onClick={() => onNavChange?.(item.id)}
                  aria-current={activeNav === item.id ? 'page' : undefined}
                >
                  <span className="app-header__nav-icon">{item.icon}</span>
                  <span className="app-header__nav-label">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* 用户区域 */}
        <div className="app-header__user">
          <button className="app-header__user-btn" aria-label="通知">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z"/>
            </svg>
            <span className="app-header__notification-badge">3</span>
          </button>
          <div className="app-header__user-avatar">
            <span>JD</span>
          </div>
        </div>
      </div>
    </header>
  )
}
