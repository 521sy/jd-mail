/**
 * App - 商城应用主组件
 * 整合所有功能模块：产品管理、地图展示、水印效果
 */
import { useState } from 'react'
import { ProductProvider, useProducts } from './context/ProductContext'
import { Header } from './components/layout/Header'
import { Watermark, Modal, Button } from './components/common'
import { ProductList, ProductForm, FileUpload } from './components/product'
import { StoreMap, DEFAULT_STORE_LOCATIONS, RailwayMap } from './components/map'
import './App.css'

/**
 * AppContent - 应用内容组件
 * 包含主要业务逻辑
 */
function AppContent() {
  // 获取产品上下文
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct
  } = useProducts()

  // 组件状态
  const [activeNav, setActiveNav] = useState('products')
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [deletingProductId, setDeletingProductId] = useState(null)
  const [showWatermark, setShowWatermark] = useState(true)

  /**
   * 打开添加产品弹窗
   */
  const handleOpenAddModal = () => {
    setEditingProduct(null)
    setIsFormModalOpen(true)
  }

  /**
   * 打开编辑产品弹窗
   * @param {Product} product - 要编辑的产品
   */
  const handleOpenEditModal = (product) => {
    setEditingProduct(product)
    setIsFormModalOpen(true)
  }

  /**
   * 处理产品表单提交
   * @param {Object} formData - 表单数据
   */
  const handleFormSubmit = (formData) => {
    if (editingProduct) {
      updateProduct({ ...formData, id: editingProduct.id })
    } else {
      addProduct(formData)
    }
    setIsFormModalOpen(false)
    setEditingProduct(null)
  }

  /**
   * 查看产品详情
   * @param {Product} product - 产品
   */
  const handleViewDetail = (product) => {
    setSelectedProduct(product)
    setIsDetailModalOpen(true)
  }

  /**
   * 打开删除确认弹窗
   * @param {string} productId - 产品ID
   */
  const handleOpenDeleteModal = (productId) => {
    setDeletingProductId(productId)
    setIsDeleteModalOpen(true)
  }

  /**
   * 确认删除产品
   */
  const handleConfirmDelete = () => {
    if (deletingProductId) {
      deleteProduct(deletingProductId)
    }
    setIsDeleteModalOpen(false)
    setDeletingProductId(null)
  }

  return (
    <div className="app">
      {/* 全局水印 */}
      {showWatermark && <Watermark text="JD MALL 内部系统" />}

      {/* 头部导航 */}
      <Header activeNav={activeNav} onNavChange={setActiveNav} />

      {/* 主内容区 */}
      <main className="app__main">
        <div className="app__container">
          {/* 页面标题栏 */}
          <div className="app__page-header">
            <div className="app__page-title-group">
              <h1 className="app__page-title">
                {activeNav === 'products' ? '商品管理' : activeNav === 'map' ? '仓库地图' : '铁路线路图'}
              </h1>
              <p className="app__page-subtitle">
                {activeNav === 'products'
                  ? '管理系统中的所有商品信息'
                  : activeNav === 'upload'
                  ? '大文件分片上传，支持断点续传、秒传检测'
                  : activeNav === 'map'
                  ? '查看全国各地仓库的位置分布'
                  : '查看铁路线路综合图'}
              </p>
            </div>

            {/* 水印开关 */}
            <div className="app__watermark-toggle">
              <label className="watermark-switch">
                <input
                  type="checkbox"
                  checked={showWatermark}
                  onChange={(e) => setShowWatermark(e.target.checked)}
                />
                <span className="watermark-switch__slider" />
                <span className="watermark-switch__label">水印</span>
              </label>
            </div>
          </div>

          {/* 商品管理页面 */}
          {activeNav === 'products' && (
            <ProductList
              products={products}
              onEdit={handleOpenEditModal}
              onDelete={handleOpenDeleteModal}
              onViewDetail={handleViewDetail}
              onAdd={handleOpenAddModal}
            />
          )}

          {/* 文件上传页面 */}
          {activeNav === 'upload' && (
            <FileUpload />
          )}

          {/* 仓库地图页面 */}
          {activeNav === 'map' && (
            <StoreMap
              locations={DEFAULT_STORE_LOCATIONS}
              className="app__store-map"
            />
          )}

          {/* 铁路线路图页面 */}
          {activeNav === 'railway' && (
            <RailwayMap className="app__railway-map" />
          )}
        </div>
      </main>

      {/* 产品表单弹窗 */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingProduct ? '编辑产品' : '添加产品'}
        size="lg"
      >
        <ProductForm
          initialData={editingProduct}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsFormModalOpen(false)}
        />
      </Modal>

      {/* 产品详情弹窗 */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="产品详情"
        size="md"
      >
        {selectedProduct && (
          <div className="product-detail">
            <div className="product-detail__image-wrapper">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="product-detail__image"
              />
            </div>
            <div className="product-detail__info">
              <span className="product-detail__category">{selectedProduct.category}</span>
              <h2 className="product-detail__name">{selectedProduct.name}</h2>
              <p className="product-detail__price">¥{selectedProduct.price.toLocaleString()}</p>
              <p className="product-detail__description">{selectedProduct.description}</p>
              <div className="product-detail__meta">
                <span>库存: {selectedProduct.stock}</span>
                <span>仓库: {selectedProduct.location}</span>
                {selectedProduct.featured && (
                  <span className="product-detail__badge">推荐商品</span>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* 删除确认弹窗 */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="确认删除"
        size="sm"
      >
        <div className="delete-confirm">
          <p className="delete-confirm__message">
            确定要删除这个产品吗？此操作无法撤销。
          </p>
          <div className="delete-confirm__actions">
            <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>
              取消
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              删除
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

/**
 * App - 商城应用根组件
 */
function App() {
  return (
    <ProductProvider>
      <AppContent />
    </ProductProvider>
  )
}

export default App
