/**
 * ProductCard - 产品卡片组件
 * 展示单个产品的关键信息
 */
import { Button } from '../common/Button'
import { formatPrice, formatStock } from '../../utils/format'
import './ProductCard.css'

/**
 * ProductCard组件属性
 * @typedef {Object} ProductCardProps
 * @property {Product} product - 产品数据
 * @property {Function} onEdit - 编辑回调
 * @property {Function} onDelete - 删除回调
 * @property {Function} [onViewDetail] - 查看详情回调
 */

/**
 * ProductCard - 产品卡片组件
 * @param {ProductCardProps} props - 组件属性
 */
export function ProductCard({
  product,
  onEdit,
  onDelete,
  onViewDetail
}) {
  const {
    name,
    price,
    category,
    image,
    stock,
    featured
  } = product

  return (
    <article className={`product-card ${featured ? 'product-card--featured' : ''}`}>
      {/* 产品图片 */}
      <div className="product-card__image-wrapper">
        <img
          src={image}
          alt={name}
          className="product-card__image"
          loading="lazy"
        />
        {featured && (
          <span className="product-card__badge">推荐</span>
        )}
      </div>

      {/* 产品信息 */}
      <div className="product-card__content">
        <span className="product-card__category">{category}</span>
        <h3 className="product-card__name" title={name}>
          {name}
        </h3>
        <p className="product-card__price">{formatPrice(price)}</p>
        <p className={`product-card__stock ${stock === 0 ? 'product-card__stock--empty' : ''}`}>
          {formatStock(stock)}
        </p>
      </div>

      {/* 操作按钮 */}
      <div className="product-card__actions">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onViewDetail?.(product)}
        >
          查看
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(product)}
        >
          编辑
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(product.id)}
        >
          删除
        </Button>
      </div>
    </article>
  )
}
