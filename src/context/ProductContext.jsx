/**
 * ProductContext - 产品数据上下文
 * 提供产品的增删改查功能
 */
import { createContext, useContext, useReducer, useCallback, useState } from 'react'

/**
 * 产品数据类型
 * @typedef {Object} Product
 * @property {string} id - 产品唯一标识
 * @property {string} name - 产品名称
 * @property {number} price - 产品价格
 * @property {string} category - 产品分类
 * @property {string} image - 产品图片URL
 * @property {string} description - 产品描述
 * @property {number} stock - 库存数量
 * @property {boolean} featured - 是否推荐
 * @property {string} location - 仓库位置
 */

// 初始产品数据
const initialProducts = [
  {
    id: '1',
    name: 'iPhone 15 Pro Max 256GB',
    price: 9999,
    category: '数码',
    image: 'https://picsum.photos/400/400?random=1',
    description: '苹果旗舰手机，A17 Pro芯片，钛金属设计',
    stock: 156,
    featured: true,
    location: '北京仓库'
  },
  {
    id: '2',
    name: 'MacBook Pro 14英寸 M3 Pro',
    price: 16999,
    category: '数码',
    image: 'https://picsum.photos/400/400?random=2',
    description: '专业级笔记本电脑，M3 Pro芯片',
    stock: 42,
    featured: true,
    location: '上海仓库'
  },
  {
    id: '3',
    name: '索尼 WH-1000XM5 降噪耳机',
    price: 2699,
    category: '数码',
    image: 'https://picsum.photos/400/400?random=3',
    description: '顶级降噪耳机，30小时续航',
    stock: 89,
    featured: false,
    location: '广州仓库'
  },
  {
    id: '4',
    name: '戴森 V15 吸尘器',
    price: 5499,
    category: '家电',
    image: 'https://picsum.photos/400/400?random=4',
    description: '智能无绳吸尘器，激光探测微尘',
    stock: 34,
    featured: true,
    location: '深圳仓库'
  },
  {
    id: '5',
    name: '海尔 冰箱 628L',
    price: 4299,
    category: '家电',
    image: 'https://picsum.photos/400/400?random=5',
    description: '对开门冰箱，变频节能',
    stock: 67,
    featured: false,
    location: '成都仓库'
  },
  {
    id: '6',
    name: '耐克 Air Jordan 1 运动鞋',
    price: 1499,
    category: '服装',
    image: 'https://picsum.photos/400/400?random=6',
    description: '经典复古篮球鞋，黑红配色',
    stock: 234,
    featured: true,
    location: '武汉仓库'
  },
  {
    id: '7',
    name: '小米 手环 8 Pro',
    price: 399,
    category: '数码',
    image: 'https://picsum.photos/400/400?random=7',
    description: '智能手环，1.74英寸大屏',
    stock: 456,
    featured: false,
    location: '北京仓库'
  },
  {
    id: '8',
    name: 'SK-II 护肤精华套装',
    price: 1999,
    category: '美妆',
    image: 'https://picsum.photos/400/400?random=8',
    description: '神仙水精华套装，护肤必备',
    stock: 123,
    featured: true,
    location: '杭州仓库'
  }
]

/**
 * Action类型常量
 */
const ActionTypes = {
  ADD_PRODUCT: 'ADD_PRODUCT',
  UPDATE_PRODUCT: 'UPDATE_PRODUCT',
  DELETE_PRODUCT: 'DELETE_PRODUCT',
  SET_SELECTED_PRODUCT: 'SET_SELECTED_PRODUCT'
}

/**
 * 产品Reducer - 处理产品状态变更
 * @param {Product[]} state - 当前产品列表
 * @param {Object} action - 操作对象
 * @returns {Product[]} 新状态
 */
function productReducer(state, action) {
  switch (action.type) {
    case ActionTypes.ADD_PRODUCT:
      return [...state, { ...action.payload, id: Date.now().toString() }]

    case ActionTypes.UPDATE_PRODUCT:
      return state.map(product =>
        product.id === action.payload.id
          ? { ...product, ...action.payload }
          : product
      )

    case ActionTypes.DELETE_PRODUCT:
      return state.filter(product => product.id !== action.payload)

    case ActionTypes.SET_SELECTED_PRODUCT:
      return state

    default:
      return state
  }
}

// 创建上下文
const ProductContext = createContext(null)

/**
 * ProductProvider - 产品上下文提供者
 * @param {Object} props - 组件属性
 * @param {React.ReactNode} props.children - 子组件
 */
export function ProductProvider({ children }) {
  const [products, dispatch] = useReducer(productReducer, initialProducts)
  const [selectedProduct, setSelectedProduct] = useState(null)

  /**
   * 添加产品
   * @param {Omit<Product, 'id'>} productData - 产品数据
   */
  const addProduct = useCallback((productData) => {
    dispatch({ type: ActionTypes.ADD_PRODUCT, payload: productData })
  }, [])

  /**
   * 更新产品
   * @param {Product} productData - 产品数据
   */
  const updateProduct = useCallback((productData) => {
    dispatch({ type: ActionTypes.UPDATE_PRODUCT, payload: productData })
  }, [])

  /**
   * 删除产品
   * @param {string} productId - 产品ID
   */
  const deleteProduct = useCallback((productId) => {
    dispatch({ type: ActionTypes.DELETE_PRODUCT, payload: productId })
  }, [])

  /**
   * 获取单个产品
   * @param {string} productId - 产品ID
   * @returns {Product|undefined}
   */
  const getProduct = useCallback((productId) => {
    return products.find(p => p.id === productId)
  }, [products])

  // 上下文值
  const value = {
    products,
    selectedProduct,
    setSelectedProduct,
    addProduct,
    updateProduct,
    deleteProduct,
    getProduct
  }

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  )
}

/**
 * useProducts - 产品上下文Hook
 * @returns {Object} 产品上下文值
 */
export function useProducts() {
  const context = useContext(ProductContext)
  if (!context) {
    throw new Error('useProducts必须在ProductProvider内使用')
  }
  return context
}
