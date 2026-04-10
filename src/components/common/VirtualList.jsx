/**
 * VirtualList - 虚拟列表组件
 * 使用@tanstack/react-virtual实现大数据列表渲染
 */
import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import './VirtualList.css'

/**
 * VirtualList组件属性
 * @typedef {Object} VirtualListProps
 * @property {Array} items - 数据列表
 * @property {Function} renderItem - 渲染函数
 * @property {number} itemHeight - 列表项高度
 * @property {string} [className] - 自定义类名
 * @property {string} [height] - 容器高度
 */

/**
 * VirtualList - 虚拟列表组件
 * @param {VirtualListProps} props - 组件属性
 */
export function VirtualList({
  items,
  renderItem,
  itemHeight = 120,
  className = '',
  height = '600px'
}) {
  const parentRef = useRef(null)

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => itemHeight,
    overscan: 5
  })

  return (
    <div
      ref={parentRef}
      className={`virtual-list ${className}`}
      style={{ height }}
    >
      <div
        className="virtual-list__inner"
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          position: 'relative'
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => (
          <div
            key={virtualItem.key}
            className="virtual-list__item"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualItem.size}px`,
              transform: `translateY(${virtualItem.start}px)`
            }}
            data-index={virtualItem.index}
          >
            {renderItem(items[virtualItem.index], virtualItem.index)}
          </div>
        ))}
      </div>
    </div>
  )
}
