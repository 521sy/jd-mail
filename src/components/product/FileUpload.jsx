import { useState, useRef, useCallback } from 'react'
import { calculateFileHash, sliceFile, uploadFile, formatFileSize } from '../../utils/uploader'
import { Button } from '../common'
import './FileUpload.css'

/**
 * 总体进度条 —— 汇总所有文件的整体上传进度
 */
function GlobalProgress({ files }) {
  if (files.length === 0) return null

  const totalBytes = files.reduce((sum, f) => sum + f.size, 0)
  const successBytes = files
    .filter(f => f.status === STATUS.success)
    .reduce((sum, f) => sum + f.size, 0)
  const uploadingFiles = files.filter(f => f.status === STATUS.uploading || f.status === STATUS.hashing)

  let uploadedBytes = successBytes
  uploadingFiles.forEach(f => {
    uploadedBytes += f.size * (f.progress / 100)
  })

  const overallProgress = totalBytes > 0 ? Math.round(uploadedBytes / totalBytes * 100) : 0
  const hashingFiles = files.filter(f => f.status === STATUS.hashing).length
  const uploadingCount = files.filter(f => f.status === STATUS.uploading).length
  const phase = hashingFiles > 0 ? 'hashing' : uploadingCount > 0 ? 'uploading' : overallProgress === 100 ? 'done' : 'idle'

  const phaseLabel = {
    idle: '等待上传',
    hashing: '正在计算文件指纹...',
    uploading: '分片上传中...',
    done: '全部上传完成'
  }

  return (
    <div className={`fug-progress fug-progress--${phase}`}>
      <div className="fug-progress__header">
        <div className="fug-progress__left">
          <span className="fug-progress__phase">{phaseLabel[phase]}</span>
          <span className="fug-progress__stats">
            已上传 {formatFileSize(uploadedBytes)} / {formatFileSize(totalBytes)}
          </span>
        </div>
        <span className="fug-progress__percent">{overallProgress}%</span>
      </div>
      <div className="fug-progress__track">
        <div
          className={`fug-progress__fill fug-progress__fill--${phase}`}
          style={{ width: `${overallProgress}%` }}
        />
      </div>
    </div>
  )
}

/**
 * 流程说明面板 —— 用通俗语言解释分片上传的每个阶段
 */
function ProcessGuide({ files }) {
  if (files.length === 0) return null

  const hasActive = files.some(f =>
    f.status === STATUS.uploading || f.status === STATUS.hashing
  )
  const allDone = files.every(f => f.status === STATUS.success)
  const hasError = files.some(f => f.status === STATUS.error)

  const steps = [
    {
      key: 'select',
      label: '选择文件',
      desc: '从本地选取需要上传的大文件，系统会检查文件大小是否符合限制。选中后进入就绪状态，等待上传指令。',
      active: files.some(f => f.status === STATUS.idle),
      done: files.some(f => f.status !== STATUS.idle)
    },
    {
      key: 'hash',
      label: '计算指纹',
      desc: '使用 SHA-256 算法逐片计算文件的唯一数字指纹。即使文件名相同，只要内容不同，指纹就不同——这就是"秒传"和"断点续传"的基础：服务端通过指纹判断文件是否已存在。',
      active: files.some(f => f.status === STATUS.hashing),
      done: files.some(f => f.hash)
    },
    {
      key: 'upload',
      label: '分片上传',
      desc: '将大文件切成 5MB 的"小块"，每 3 块并发上传。这样做的好处是：① 不占用过多内存 ② 某个分片失败只需重传那一小块，不用整个文件重来 ③ 支持断点续传——刷新页面后已上传的分片不用重传。',
      active: files.some(f => f.status === STATUS.uploading),
      done: files.some(f => f.status === STATUS.success)
    },
    {
      key: 'done',
      label: '上传完成',
      desc: '所有分片均已上传成功，服务端合并分片后还原为完整文件。此时文件的数字指纹已登记，下次上传相同文件时可"秒传"——服务端直接返回已有文件地址，无需再次上传。',
      active: false,
      done: allDone && files.length > 0
    }
  ]

  return (
    <div className="fug-guide">
      <div className="fug-guide__header">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
        </svg>
        <span>分片上传是怎么工作的？</span>
        {hasActive && <span className="fug-guide__badge">进行中</span>}
        {allDone && <span className="fug-guide__badge fug-guide__badge--done">全部完成</span>}
        {hasError && <span className="fug-guide__badge fug-guide__badge--error">部分失败</span>}
      </div>

      <div className="fug-guide__steps">
        {steps.map((step, i) => (
          <div
            key={step.key}
            className={`fug-step ${step.active ? 'fug-step--active' : ''} ${step.done ? 'fug-step--done' : ''}`}
          >
            <div className="fug-step__indicator">
              <div className="fug-step__circle">
                {step.done ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                ) : step.active ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="fug-spin">
                    <circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="32"/>
                  </svg>
                ) : (
                  <span className="fug-step__num">{i + 1}</span>
                )}
              </div>
              {i < steps.length - 1 && (
                <div className={`fug-step__line ${step.done ? 'fug-step__line--done' : ''}`} />
              )}
            </div>
            <div className="fug-step__content">
              <div className="fug-step__label">{step.label}</div>
              <div className="fug-step__desc">{step.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const STATUS = {
  idle: 'idle',
  hashing: 'hashing',
  uploading: 'uploading',
  success: 'success',
  error: 'error',
  paused: 'paused'
}

export function FileUpload() {
  const inputRef = useRef(null)
  const dragCounter = useRef(0)
  const abortRefs = useRef({})

  const [files, setFiles] = useState([])
  const [isDragOver, setIsDragOver] = useState(false)

  const updateFile = useCallback((fileId, update) => {
    setFiles(prev => prev.map(f => f.id === fileId ? { ...f, ...update } : f))
  }, [])

  const updateChunkStatus = useCallback((fileId, chunkIndex, data) => {
    setFiles(prev => prev.map(f => {
      if (f.id !== fileId) return f
      const chunks = f.chunks?.map(c =>
        c.index === chunkIndex ? { ...c, ...data } : c
      )
      return { ...f, chunks }
    }))
  }, [])

  const handleFiles = useCallback(async (newFiles) => {
    const entries = Array.from(newFiles).map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      name: file.name,
      size: file.size,
      sizeText: formatFileSize(file.size),
      status: STATUS.idle,
      progress: 0,
      hashProgress: 0,
      hash: '',
      chunks: [],
      error: '',
      retryCount: 0,
      activeChunks: 0,
      completedChunks: 0
    }))

    setFiles(prev => [...prev, ...entries])
  }, [])

  const processFile = useCallback(async (entry) => {
    const { id, file } = entry

    // 计算 hash
    updateFile(id, { status: STATUS.hashing, hashProgress: 0 })
    try {
      const hash = await calculateFileHash(file, (p) => {
        updateFile(id, { hashProgress: Math.round(p) })
      })
      updateFile(id, { hash, hashProgress: 100 })

      // 切割分片并初始化状态
      const chunks = sliceFile(file).map(c => ({
        ...c,
        status: 'pending',
        progress: 0,
        retryCount: 0
      }))
      const totalChunks = chunks.length
      updateFile(id, { chunks, totalChunks, completedChunks: 0, activeChunks: 0, status: STATUS.uploading })

      let completed = 0

      await uploadFile(file, {
        fileId: hash,
        chunks,
        concurrency: 3,
        onProgress: (p) => updateFile(id, { progress: p }),
        onChunkProgress: ({ chunkIndex, progress }) => {
          updateChunkStatus(id, chunkIndex, {
            status: progress >= 100 ? 'success' : 'uploading',
            progress
          })
          if (progress >= 100) {
            completed++
            updateFile(id, {
              completedChunks: completed,
              activeChunks: Math.max(0, (updateFile.activeChunks || 0) - 1)
            })
          }
        },
        onStatusChange: (status) => {
          if (status === 'success') {
            updateFile(id, { status: STATUS.success, progress: 100 })
          } else {
            updateFile(id, { status: STATUS.error, error: '上传失败' })
          }
        }
      })
    } catch (err) {
      updateFile(id, { status: STATUS.error, error: err.message || '处理失败' })
    }
  }, [updateFile, updateChunkStatus])

  const handleUploadAll = useCallback(() => {
    files.filter(f => f.status === STATUS.idle || f.status === STATUS.error).forEach(processFile)
  }, [files, processFile])

  const handleClear = useCallback(() => {
    setFiles([])
  }, [])

  const handleRemove = useCallback((fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId))
  }, [])

  // Drag events
  const handleDragEnter = (e) => {
    e.preventDefault(); e.stopPropagation()
    dragCounter.current++
    if (e.dataTransfer.items?.length) setIsDragOver(true)
  }
  const handleDragLeave = (e) => {
    e.preventDefault(); e.stopPropagation()
    dragCounter.current--
    if (dragCounter.current === 0) setIsDragOver(false)
  }
  const handleDragOver = (e) => { e.preventDefault(); e.stopPropagation() }
  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation()
    setIsDragOver(false)
    dragCounter.current = 0
    if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files)
  }

  const stats = {
    total: files.length,
    pending: files.filter(f => f.status === STATUS.idle).length,
    uploading: files.filter(f => f.status === STATUS.uploading || f.status === STATUS.hashing).length,
    success: files.filter(f => f.status === STATUS.success).length,
    error: files.filter(f => f.status === STATUS.error).length
  }

  const getChunkClass = (chunk) => {
    switch (chunk.status) {
      case 'success': return 'fu-chunk--success'
      case 'uploading': return 'fu-chunk--uploading'
      case 'error': return 'fu-chunk--error'
      default: return 'fu-chunk--pending'
    }
  }

  return (
    <div className="fu-page">
      {/* 上传区域 */}
      <div
        className={`fu-dropzone ${isDragOver ? 'fu-dropzone--active' : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          onChange={(e) => { if (e.target.files?.length) handleFiles(e.target.files); e.target.value = '' }}
          className="fu-dropzone__input"
        />
        <svg className="fu-dropzone__icon" viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
        </svg>
        <div className="fu-dropzone__title">点击或拖拽文件上传</div>
        <div className="fu-dropzone__hint">支持任意文件类型，大文件自动分片上传</div>
      </div>

      {/* 总体进度条 */}
      {files.length > 0 && (
        <GlobalProgress files={files} />
      )}

      {/* 上传流程说明 */}
      {files.length > 0 && (
        <ProcessGuide files={files} />
      )}

      {/* 统计栏 */}
      {files.length > 0 && (
        <div className="fu-toolbar">
          <div className="fu-stats">
            <span className="fu-stat">共 {stats.total} 个</span>
            {stats.pending > 0 && <span className="fu-stat fu-stat--pending">待上传 {stats.pending}</span>}
            {stats.uploading > 0 && <span className="fu-stat fu-stat--uploading">上传中 {stats.uploading}</span>}
            {stats.success > 0 && <span className="fu-stat fu-stat--success">已完成 {stats.success}</span>}
            {stats.error > 0 && <span className="fu-stat fu-stat--error">失败 {stats.error}</span>}
          </div>
          <div className="fu-actions">
            {(stats.pending > 0 || stats.error > 0) && (
              <Button variant="primary" size="sm" onClick={handleUploadAll}>全部上传</Button>
            )}
            <Button variant="ghost" size="sm" onClick={handleClear}>清空列表</Button>
          </div>
        </div>
      )}

      {/* 文件列表 */}
      {files.length > 0 && (
        <div className="fu-file-list">
          {files.map((f) => (
            <div key={f.id} className={`fu-file-card fu-file-card--${f.status}`}>
              {/* 文件头部 */}
              <div className="fu-file-header">
                <div className="fu-file-header-left">
                  <svg className="fu-file-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
                  </svg>
                  <span className="fu-file-name">{f.name}</span>
                  <span className="fu-file-size">{f.sizeText}</span>
                </div>
                <div className="fu-file-header-right">
                  {f.status === STATUS.idle && (
                    <Button variant="primary" size="sm" onClick={(e) => { e.stopPropagation(); processFile(f) }}>上传</Button>
                  )}
                  {f.status === STATUS.hashing && <span className="fu-tag fu-tag--hashing">计算指纹</span>}
                  {f.status === STATUS.uploading && <span className="fu-tag fu-tag--uploading">上传中</span>}
                  {f.status === STATUS.success && <span className="fu-tag fu-tag--success">已完成</span>}
                  {f.status === STATUS.error && <span className="fu-tag fu-tag--error">失败</span>}
                  <button
                    className="fu-remove-btn"
                    onClick={(e) => { e.stopPropagation(); handleRemove(f.id) }}
                  >移除</button>
                </div>
              </div>

              {/* 进度条 */}
              {(f.status === STATUS.hashing || f.status === STATUS.uploading) && (
                <div className="fu-overall-progress">
                  <div className="fu-overall-progress__bar">
                    <div
                      className={`fu-overall-progress__fill fu-overall-progress__fill--${f.status}`}
                      style={{ width: `${f.progress}%` }}
                    />
                  </div>
                  <span className="fu-overall-progress__text">{f.progress}%</span>
                </div>
              )}

              {/* Hash 信息 */}
              {f.hash && (
                <div className="fu-hash-info">
                  <span className="fu-hash-label">文件指纹 (SHA-256)：</span>
                  <code className="fu-hash-value">{f.hash}</code>
                </div>
              )}

              {/* 分片可视化 */}
              {f.chunks.length > 0 && (
                <div className="fu-chunk-grid">
                  <div className="fu-chunk-grid__header">
                    <span>分片列表（共 {f.totalChunks} 片，每片 5MB）</span>
                    <span className="fu-chunk-stats">
                      已完成 {f.completedChunks}/{f.totalChunks}
                    </span>
                  </div>
                  <div className="fu-chunk-grid__items">
                    {f.chunks.map((chunk) => (
                      <div
                        key={chunk.index}
                        className={`fu-chunk ${getChunkClass(chunk)}`}
                        title={`分片 ${chunk.index + 1} · ${formatFileSize(chunk.size)} · ${chunk.status} ${chunk.progress}%`}
                      >
                        <div className="fu-chunk__index">{(chunk.index + 1).toString().padStart(2, '0')}</div>
                        <div className="fu-chunk__bar">
                          <div
                            className="fu-chunk__fill"
                            style={{ width: `${chunk.progress}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {f.error && <div className="fu-error-msg">{f.error}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
