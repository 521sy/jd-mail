/**
 * ProductForm - 产品表单组件
 * 用于添加和编辑产品信息
 */
import { useState, useEffect } from 'react'
import { Input, Textarea, Select, Button, Upload } from '../common'
import './ProductForm.css'

/**
 * 产品分类选项
 */
const CATEGORY_OPTIONS = [
  { value: '数码', label: '数码' },
  { value: '家电', label: '家电' },
  { value: '服装', label: '服装' },
  { value: '美妆', label: '美妆' },
  { value: '食品', label: '食品' },
  { value: '图书', label: '图书' }
]

/**
 * 产品表单属性
 * @typedef {Object} ProductFormProps
 * @property {Product} [initialData] - 初始数据（编辑时）
 * @property {Function} onSubmit - 提交回调
 * @property {Function} onCancel - 取消回调
 */

/**
 * ProductForm - 产品表单组件
 * @param {ProductFormProps} props - 组件属性
 */
export function ProductForm({ initialData, onSubmit, onCancel }) {
  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '数码',
    image: '',
    description: '',
    stock: '',
    featured: false,
    location: ''
  })

  // 验证错误
  const [errors, setErrors] = useState({})

  // 初始化表单数据
  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        price: String(initialData.price),
        stock: String(initialData.stock)
      })
    }
  }, [initialData])

  /**
   * 处理输入变化
   * @param {Event} e - 事件对象
   */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))

    // 清除对应字段的错误
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  /**
   * 表单验证
   * @returns {boolean} 是否通过验证
   */
  const validateForm = () => {
    const newErrors = {}

    // 名称验证
    if (!formData.name.trim()) {
      newErrors.name = '请输入产品名称'
    }

    // 价格验证
    const price = parseFloat(formData.price)
    if (isNaN(price) || price <= 0) {
      newErrors.price = '请输入有效的价格'
    }

    // 库存验证
    const stock = parseInt(formData.stock)
    if (isNaN(stock) || stock < 0) {
      newErrors.stock = '请输入有效的库存数量'
    }

    // 描述验证
    if (!formData.description.trim()) {
      newErrors.description = '请输入产品描述'
    }

    // 图片验证（可选字段，Upload 组件自行校验）

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  /**
   * 处理表单提交
   * @param {Event} e - 事件对象
   */
  const handleSubmit = (e) => {
    e.preventDefault()

    if (!validateForm()) return

    // 提交数据
    onSubmit({
      ...formData,
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock),
      // 如果没有提供图片，使用默认占位图
      image: formData.image || `https://picsum.photos/400/400?random=${Date.now()}`
    })
  }

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      {/* 产品名称 */}
      <Input
        label="产品名称"
        name="name"
        value={formData.name}
        onChange={handleChange}
        placeholder="请输入产品名称"
        error={errors.name}
        required
      />

      {/* 产品分类 */}
      <Select
        label="产品分类"
        name="category"
        value={formData.category}
        onChange={handleChange}
        options={CATEGORY_OPTIONS}
      />

      {/* 价格和库存 */}
      <div className="product-form__row">
        <Input
          label="价格"
          name="price"
          type="number"
          value={formData.price}
          onChange={handleChange}
          placeholder="0.00"
          error={errors.price}
          required
        />
        <Input
          label="库存"
          name="stock"
          type="number"
          value={formData.stock}
          onChange={handleChange}
          placeholder="0"
          error={errors.stock}
          required
        />
      </div>

      {/* 产品描述 */}
      <Textarea
        label="产品描述"
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="请输入产品描述..."
        error={errors.description}
        rows={3}
        required
      />

      {/* 产品图片上传 */}
      <Upload
        label="产品图片"
        accept="image/*"
        maxSize={50}
        helperText="支持 JPG、PNG、WebP，最大 50MB，留空使用默认图片"
        error={errors.image}
        onChange={(data) => {
          setFormData(prev => ({
            ...prev,
            image: data?.objectUrl || ''
          }))
          if (errors.image) setErrors(prev => ({ ...prev, image: '' }))
        }}
      />

      {/* 仓库位置 */}
      <Input
        label="仓库位置"
        name="location"
        value={formData.location}
        onChange={handleChange}
        placeholder="如：北京仓库"
      />

      {/* 推荐开关 */}
      <label className="product-form__checkbox">
        <input
          type="checkbox"
          name="featured"
          checked={formData.featured}
          onChange={handleChange}
        />
        <span>设为推荐商品</span>
      </label>

      {/* 操作按钮 */}
      <div className="product-form__actions">
        <Button type="button" variant="ghost" onClick={onCancel}>
          取消
        </Button>
        <Button type="submit" variant="primary">
          {initialData ? '保存修改' : '添加产品'}
        </Button>
      </div>
    </form>
  )
}
