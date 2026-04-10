/**
 * ProductList - 产品列表组件
 * 支持虚拟滚动的大列表展示
 */
import { useState, useMemo } from 'react'
import { VirtualList } from '../common'
import { ProductCard } from './ProductCard'
import { Button, Input, Select } from '../common'
import './ProductList.css'

/**
 * 分类选项
 */
const CATEGORY_FILTER_OPTIONS = [
  { value: '', label: '全部分类' },
  { value: '数码', label: '数码' },
  { value: '家电', label: '家电' },
  { value: '服装', label: '服装' },
  { value: '美妆', label: '美妆' }
]

/**
 * ProductList组件属性
 * @typedef {Object} ProductListProps
 * @property {Product[]} products - 产品列表
 * @property {Function} onEdit - 编辑回调
 * @property {Function} onDelete - 删除回调
 * @property {Function} [onViewDetail] - 查看详情回调
 * @property {Function} onAdd - 添加产品回调
 */

/**
 * ProductList - 产品列表组件
 * @param {ProductListProps} props - 组件属性
 */
export function ProductList({
  products,
  onEdit,
  onDelete,
  onViewDetail,
  onAdd
}) {
  // 搜索和筛选状态
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [viewMode, setViewMode] = useState('grid') // grid | list

  /**
   * 过滤后的产品列表
   */
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // 分类筛选
      if (categoryFilter && product.category !== categoryFilter) {
        return false
      }

      // 搜索筛选（名称或描述）
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)
        )
      }

      return true
    })
  }, [products, searchQuery, categoryFilter])

  /**
   * 渲染产品卡片（网格视图）
   */
  const renderGridItem = (product, index) => (
    <ProductCard
      key={product.id}
      product={product}
      onEdit={onEdit}
      onDelete={onDelete}
      onViewDetail={onViewDetail}
      style={{ animationDelay: `${index * 50}ms` }}
    />
  )

  return (
    <section className="product-list">
      {/* 工具栏 */}
      <header className="product-list__toolbar">
        <div className="product-list__filters">
          {/* 搜索框 */}
          <Input
            placeholder="搜索产品..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="product-list__search"
          />

          {/* 分类筛选 */}
          <Select
            options={CATEGORY_FILTER_OPTIONS}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="product-list__category-filter"
          />
        </div>

        {/* 视图切换和添加按钮 */}
        <div className="product-list__actions">
          <div className="product-list__view-toggle">
            <button
              className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              aria-label="网格视图"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                <rect x="1" y="1" width="6" height="6" rx="1"/>
                <rect x="11" y="1" width="6" height="6" rx="1"/>
                <rect x="1" y="11" width="6" height="6" rx="1"/>
                <rect x="11" y="11" width="6" height="6" rx="1"/>
              </svg>
            </button>
            <button
              className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              aria-label="列表视图"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                <rect x="1" y="2" width="16" height="3" rx="1"/>
                <rect x="1" y="7.5" width="16" height="3" rx="1"/>
                <rect x="1" y="13" width="16" height="3" rx="1"/>
              </svg>
            </button>
          </div>

          <Button variant="primary" onClick={onAdd}>
            添加产品
          </Button>
        </div>
      </header>

      {/* 产品统计 */}
      <div className="product-list__stats">
        共 {filteredProducts.length} 个产品
        {filteredProducts.length !== products.length && (
          <span className="product-list__stats-filtered">
            （已筛选）
          </span>
        )}
      </div>

      {/* 产品列表内容 */}
      {filteredProducts.length === 0 ? (
        <div className="product-list__empty">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="var(--color-text-muted)">
            <path d="M32 8L8 20v24l24 12 24-12V20L32 8zm0 4.8l18.4 9.2L32 31.2 13.6 22 32 12.8zM12 25.6l18 9v16.8l-18-9V25.6zm40 16.8l-18 9V34.6l18-9v16.8z"/>
          </svg>
          <p>没有找到匹配的产品</p>
          <Button variant="outline" onClick={() => {
            setSearchQuery('')
            setCategoryFilter('')
          }}>
            清除筛选
          </Button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="product-list__grid">
          {filteredProducts.map((product, index) => renderGridItem(product, index))}
        </div>
      ) : (
        <VirtualList
          items={filteredProducts}
          itemHeight={140}
          height="600px"
          renderItem={(product) => (
            <div className="product-list__virtual-item">
              <ProductCard
                product={product}
                onEdit={onEdit}
                onDelete={onDelete}
                onViewDetail={onViewDetail}
              />
            </div>
          )}
        />
      )}
    </section>
  )
}
