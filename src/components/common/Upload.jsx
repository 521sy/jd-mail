import { useState, useRef, useCallback } from 'react'
import { calculateFileHash, sliceFile, uploadFile, formatFileSize } from '../../utils/uploader'
import { Button } from './Button'
import './Upload.css'

const FILE_STATUS = {
  pending: 'pending',
  hashing: 'hashing',
  uploading: 'uploading',
  success: 'success',
  error: 'error'
}

export function Upload({
  accept,
  maxSize = 50,
  maxSizeUnit = 'MB',
  multiple = false,
  disabled = false,
  label,
  helperText,
  error,
  className = '',
  id,
  onChange
}) {
  const inputRef = useRef(null)
  const dragCounter = useRef(0)
  const [files, setFiles] = useState([])
  const [isDragOver, setIsDragOver] = useState(false)

  const maxBytes = maxSize * (maxSizeUnit === 'GB' ? 1024 * 1024 * 1024 : 1024 * 1024)

  const updateFile = useCallback((fileId, update) => {
    setFiles(prev => prev.map(f => f.id === fileId ? { ...f, ...update } : f))
  }, [])

  const notifyChange = useCallback((fileList) => {
    const data = fileList
      .filter(f => f.status === FILE_STATUS.success)
      .map(f => ({ name: f.name, size: f.size, objectUrl: f.objectUrl, fileId: f.fileId }))
    onChange?.(multiple ? data : data[0] || null)
  }, [onChange, multiple])

  const handleFiles = useCallback(async (newFiles) => {
    const entries = Array.from(newFiles).map(file => {
      if (file.size > maxBytes) {
        return {
          id: Math.random().toString(36).substr(2, 9),
          file,
          name: file.name,
          size: file.size,
          status: FILE_STATUS.error,
          error: `文件大小超过限制（最大 ${formatFileSize(maxBytes)}）`,
          progress: 0,
          objectUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
        }
      }
      return {
        id: Math.random().toString(36).substr(2, 9),
        file,
        name: file.name,
        size: file.size,
        status: FILE_STATUS.pending,
        progress: 0,
        objectUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
      }
    })

    setFiles(prev => multiple ? [...prev, ...entries] : entries)

    for (const entry of entries) {
      if (entry.status === FILE_STATUS.error) continue

      // 计算 hash
      updateFile(entry.id, { status: FILE_STATUS.hashing, progress: 0 })
      try {
        const hash = await calculateFileHash(entry.file, (p) => {
          updateFile(entry.id, { progress: Math.round(p), status: FILE_STATUS.hashing })
        })
        const fileId = hash

        // 上传
        const chunks = sliceFile(entry.file)
        updateFile(entry.id, { fileId, status: FILE_STATUS.uploading, progress: 0 })

        await uploadFile(entry.file, {
          fileId,
          chunks,
          onProgress: (p) => updateFile(entry.id, { progress: p }),
          onChunkProgress: ({ chunkIndex, progress }) => {
            setFiles(prev => prev.map(f =>
              f.id === entry.id
                ? { ...f, chunkProgress: { ...f.chunkProgress, [chunkIndex]: progress } }
                : f
            ))
          },
          onStatusChange: (status) => {
            updateFile(entry.id, { status: status === 'success' ? FILE_STATUS.success : FILE_STATUS.error })
          }
        })
      } catch {
        updateFile(entry.id, { status: FILE_STATUS.error, error: '上传失败' })
      }
    }

    setFiles(prev => {
      notifyChange(prev)
      return prev
    })
  }, [maxBytes, multiple, updateFile, notifyChange])

  const handleDragEnter = (e) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounter.current++
    if (e.dataTransfer.items?.length) setIsDragOver(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounter.current--
    if (dragCounter.current === 0) setIsDragOver(false)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    dragCounter.current = 0
    if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files)
  }

  const handleClick = () => {
    inputRef.current?.click()
  }

  const handleInputChange = (e) => {
    if (e.target.files?.length) handleFiles(e.target.files)
    e.target.value = ''
  }

  const handleRemove = (fileId) => {
    setFiles(prev => {
      const next = prev.filter(f => f.id !== fileId)
      // 清理 object URL
      const removed = prev.find(f => f.id === fileId)
      if (removed?.objectUrl) URL.revokeObjectURL(removed.objectUrl)
      notifyChange(next)
      return next
    })
  }

  const getStatusText = (status) => {
    switch (status) {
      case FILE_STATUS.hashing: return '计算指纹...'
      case FILE_STATUS.uploading: return '上传中...'
      case FILE_STATUS.success: return '上传完成'
      case FILE_STATUS.error: return '失败'
      default: return '等待中'
    }
  }

  const inputId = id || `upload-${Math.random().toString(36).substr(2, 9)}`

  return (
    <div className={`jd-upload ${error ? 'jd-upload--error' : ''} ${className}`}>
      {label && <label className="jd-upload__label">{label}</label>}

      <div
        className={`jd-upload__zone ${isDragOver ? 'jd-upload__zone--drag-over' : ''} ${disabled ? 'jd-upload__zone--disabled' : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClick() }}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleInputChange}
          className="jd-upload__input"
        />
        <div className="jd-upload__zone-content">
          <svg className="jd-upload__icon" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 16V4m0 0L8 8m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
          </svg>
          <div className="jd-upload__zone-text">
            <span className="jd-upload__zone-link">点击上传</span>
            <span> 或拖拽文件到此处</span>
          </div>
          <div className="jd-upload__zone-hint">
            {accept ? `支持 ${accept}` : '支持所有文件类型'}，单文件最大 {formatFileSize(maxBytes)}
          </div>
        </div>
      </div>

      {error && <span className="jd-upload__error">{error}</span>}
      {helperText && !error && <span className="jd-upload__helper">{helperText}</span>}

      {files.length > 0 && (
        <ul className="jd-upload__file-list">
          {files.map((f) => (
            <li key={f.id} className={`jd-upload__file-item jd-upload__file-item--${f.status}`}>
              {f.objectUrl && (
                <img src={f.objectUrl} alt={f.name} className="jd-upload__file-preview" />
              )}
              <div className="jd-upload__file-info">
                <span className="jd-upload__file-name">{f.name}</span>
                <span className="jd-upload__file-meta">
                  {formatFileSize(f.size)}
                  {f.status !== FILE_STATUS.error && ` · ${getStatusText(f.status)}`}
                  {f.error && <span className="jd-upload__file-error"> · {f.error}</span>}
                </span>
                {(f.status === FILE_STATUS.hashing || f.status === FILE_STATUS.uploading) && (
                  <div className="jd-upload__progress-bar">
                    <div
                      className="jd-upload__progress-fill"
                      style={{ width: `${f.progress}%` }}
                    />
                  </div>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleRemove(f.id) }}
              >
                移除
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
