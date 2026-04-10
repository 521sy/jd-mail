/**
 * StoreMap - 仓库地图组件
 * 使用原生Leaflet地图展示仓库位置标记点
 */
import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './StoreMap.css'

// 修复Leaflet默认图标问题
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

/**
 * 仓库位置数据
 * @typedef {Object} StoreLocation
 * @property {string} id - 仓库ID
 * @property {string} name - 仓库名称
 * @property {number} lat - 纬度
 * @property {number} lng - 经度
 * @property {string} address - 详细地址
 */

/**
 * StoreMap组件属性
 * @typedef {Object} StoreMapProps
 * @property {StoreLocation[]} locations - 仓库位置列表
 * @property {Function} [onMarkerClick] - 标记点点击回调
 * @property {string} [className] - 自定义类名
 */

/**
 * StoreMap - 仓库地图组件
 * @param {StoreMapProps} props - 组件属性
 */
export function StoreMap({
  locations,
  onMarkerClick,
  className = ''
}) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])
  const [selectedLocation, setSelectedLocation] = useState(null)

  /**
   * 初始化地图
   */
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    // 计算地图中心点
    const center = locations.length > 0
      ? [locations[0].lat, locations[0].lng]
      : [35.8617, 104.1954] // 中国中心点

    // 创建地图实例 - 模拟高德地图风格
    mapInstanceRef.current = L.map(mapRef.current, {
      center,
      zoom: 5,
      zoomControl: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      boxZoom: true,
      keyboard: true,
      dragging: true,
      touchZoom: true,
      // 高德地图风格的控制选项
      zoomAnimation: true,
      fadeAnimation: true,
      markerZoomAnimation: true,
      inertia: true,
      inertiaDeceleration: 3000,
      inertiaMaxSpeed: 1500,
      easeLinearity: 0.2,
      worldCopyJump: false,
      maxBoundsViscosity: 1.0
    })

    // 使用高德地图风格的瓦片图层（高清模式）
    const tileLayer = L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=2&style=7&x={x}&y={y}&z={z}', {
      attribution: '地图切片由 <a href="https://www.amap.com/">高德地图</a> 提供',
      subdomains: ['1', '2', '3', '4'],
      minZoom: 3,
      maxZoom: 18,
      tileSize: 256,
      detectRetina: true,
      keepBuffer: 2
    }).addTo(mapInstanceRef.current)

    tileLayer.on('tileerror', () => {
      // 如果高德切片不可用，则尝试另一组高德中文切片
      if (mapInstanceRef.current && mapInstanceRef.current.hasLayer(tileLayer)) {
        mapInstanceRef.current.removeLayer(tileLayer)
        const fallbackLayer = L.tileLayer('https://webst0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=2&style=7&x={x}&y={y}&z={z}', {
          attribution: '地图切片由 <a href="https://www.amap.com/">高德地图</a> 提供',
          subdomains: ['1', '2', '3', '4'],
          minZoom: 3,
          maxZoom: 18,
          tileSize: 256,
          detectRetina: true,
          keepBuffer: 2
        })
        fallbackLayer.addTo(mapInstanceRef.current)
      }
    })

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  /**
   * 添加标记点
   */
  useEffect(() => {
    if (!mapInstanceRef.current || locations.length === 0) return

    // 清除现有标记点
    markersRef.current.forEach(marker => mapInstanceRef.current.removeLayer(marker))
    markersRef.current = []

    // 添加新标记点 - 使用高德地图风格的标记
    locations.forEach(location => {
      // 创建自定义图标，模拟高德地图风格
      const customIcon = L.divIcon({
        className: 'store-map__marker-icon',
        html: `
          <div class="store-map__marker-pin">
            <div class="store-map__marker-dot"></div>
            <div class="store-map__marker-pulse"></div>
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 30],
        popupAnchor: [0, -30]
      })

      const marker = L.marker([location.lat, location.lng], { icon: customIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup(`
          <div class="store-map__popup">
            <h4>${location.name}</h4>
            <p>${location.address}</p>
            <p>坐标: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}</p>
          </div>
        `, {
          // 高德地图风格的弹窗配置
          closeButton: true,
          autoClose: false,
          closeOnEscapeKey: true,
          className: 'store-map__popup-container'
        })

      // 点击事件
      marker.on('click', () => {
        setSelectedLocation(location)
        onMarkerClick?.(location)
      })

      markersRef.current.push(marker)
    })

    // 调整视野以显示所有标记点
    if (locations.length > 1) {
      const group = new L.featureGroup(markersRef.current)
      mapInstanceRef.current.fitBounds(group.getBounds().pad(0.1))
    }
  }, [locations, onMarkerClick])

  /**
   * 处理侧边栏点击
   */
  const handleSidebarClick = (location) => {
    setSelectedLocation(location)
    onMarkerClick?.(location)

    // 移动地图中心并缩放
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([location.lat, location.lng], 10)
    }
  }

  return (
    <div className={`store-map ${className}`}>
      {/* 地图容器 */}
      <div className="store-map__container">
        <div ref={mapRef} className="store-map__canvas" />
      </div>

      {/* 仓库列表 */}
      <aside className="store-map__sidebar">
        <h3 className="store-map__sidebar-title">仓库位置</h3>
        <ul className="store-map__location-list">
          {locations.map(location => (
            <li
              key={location.id}
              className={`store-map__location-item ${selectedLocation?.id === location.id ? 'active' : ''}`}
              onClick={() => handleSidebarClick(location)}
            >
              <div className="store-map__location-marker">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
              </div>
              <div className="store-map__location-info">
                <span className="store-map__location-name">{location.name}</span>
                <span className="store-map__location-address">{location.address}</span>
              </div>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}

/**
 * 默认仓库位置数据
 * 用于开发和测试
 */
export const DEFAULT_STORE_LOCATIONS = [
  {
    id: '1',
    name: '北京仓库',
    lat: 39.9042,
    lng: 116.4074,
    address: '北京市朝阳区建国路88号'
  },
  {
    id: '2',
    name: '上海仓库',
    lat: 31.2304,
    lng: 121.4737,
    address: '上海市浦东新区世纪大道100号'
  },
  {
    id: '3',
    name: '广州仓库',
    lat: 23.1291,
    lng: 113.2644,
    address: '广州市天河区天河路123号'
  },
  {
    id: '4',
    name: '深圳仓库',
    lat: 22.5431,
    lng: 114.0579,
    address: '深圳市南山区科技园路1号'
  },
  {
    id: '5',
    name: '成都仓库',
    lat: 30.5728,
    lng: 104.0668,
    address: '成都市高新区天府大道999号'
  },
  {
    id: '6',
    name: '武汉仓库',
    lat: 30.5928,
    lng: 114.3055,
    address: '武汉市洪山区珞喻路888号'
  },
  {
    id: '7',
    name: '杭州仓库',
    lat: 30.2741,
    lng: 120.1551,
    address: '杭州市西湖区文三路398号'
  },
  {
    id: '8',
    name: '西安仓库',
    lat: 34.3416,
    lng: 108.9398,
    address: '西安市雁塔区雁展路666号'
  }
]