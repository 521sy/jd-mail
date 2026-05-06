/**
 * uploader.js - 大文件上传引擎
 * 分片、hash计算、断点续传、上传调度
 */

const DEFAULT_CHUNK_SIZE = 5 * 1024 * 1024 // 5MB
const MAX_RETRIES = 3
const CONCURRENCY = 3

/**
 * 计算文件 SHA-256 hash
 */
export async function calculateFileHash(file, onProgress) {
  const chunks = Math.ceil(file.size / DEFAULT_CHUNK_SIZE)
  const hashes = []

  for (let i = 0; i < chunks; i++) {
    const start = i * DEFAULT_CHUNK_SIZE
    const end = Math.min(start + DEFAULT_CHUNK_SIZE, file.size)
    const blob = file.slice(start, end)
    const buffer = await blob.arrayBuffer()
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
    hashes.push(hashHex)
    if (onProgress) onProgress((i + 1) / chunks * 100)
  }

  // 所有分片 hash 拼接后再 hash 一次得到最终文件 hash
  const combined = new TextEncoder().encode(hashes.join(''))
  const finalBuffer = await crypto.subtle.digest('SHA-256', combined)
  const finalArray = Array.from(new Uint8Array(finalBuffer))
  return finalArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * 将文件切割为分片
 */
export function sliceFile(file, chunkSize = DEFAULT_CHUNK_SIZE) {
  const chunks = []
  const total = Math.ceil(file.size / chunkSize)
  for (let i = 0; i < total; i++) {
    const start = i * chunkSize
    const end = Math.min(start + chunkSize, file.size)
    chunks.push({
      index: i,
      blob: file.slice(start, end),
      start,
      end,
      size: end - start
    })
  }
  return chunks
}

/**
 * 模拟上传单个分片
 * 实际接入后端时替换为 fetch/xhr 请求
 */
function uploadChunk(fileId, chunk, onChunkProgress) {
  return new Promise((resolve, reject) => {
    const delay = 200 + Math.random() * 400
    let progress = 0
    const timer = setInterval(() => {
      progress += Math.random() * 40
      if (progress >= 100) {
        progress = 100
        clearInterval(timer)
        onChunkProgress?.({ chunkIndex: chunk.index, progress: 100 })
        resolve({ index: chunk.index, success: true })
      } else {
        onChunkProgress?.({ chunkIndex: chunk.index, progress: Math.round(progress) })
      }
    }, delay / 10)
  })
}

/**
 * 带重试的上传单个分片
 */
async function uploadChunkWithRetry(fileId, chunk, onChunkProgress, maxRetries = MAX_RETRIES) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await uploadChunk(fileId, chunk, onChunkProgress)
      return result
    } catch (err) {
      if (attempt === maxRetries) throw err
    }
  }
}

/**
 * 并发上传调度器
 * @param {File} file - 文件对象
 * @param {string} fileId - 文件 hash
 * @param {Object[]} chunks - 分片数组
 * @param {Set<number>} uploadedChunks - 已上传分片索引集合
 * @param {Function} onProgress - 总体进度回调 { totalProgress }
 * @param {Function} onChunkProgress - 单分片进度回调
 * @param {Function} onStatusChange - 状态变更回调
 */
export async function uploadFile(file, {
  fileId,
  chunks,
  uploadedChunks = new Set(),
  onProgress,
  onChunkProgress,
  onStatusChange,
  concurrency = CONCURRENCY
}) {
  const pending = chunks.filter(c => !uploadedChunks.has(c.index))
  if (pending.length === 0) {
    onStatusChange?.('success')
    return { success: true, fileId, skipped: true }
  }

  let completedCount = chunks.length - pending.length
  let running = 0
  let idx = 0

  const updateProgress = () => {
    const total = completedCount / chunks.length * 100
    onProgress?.(Math.round(total))
  }

  return new Promise((resolve, reject) => {
    function startNext() {
      while (running < concurrency && idx < pending.length) {
        const chunk = pending[idx++]
        running++
        uploadChunkWithRetry(fileId, chunk, onChunkProgress)
          .then(() => {
            completedCount++
            running--
            updateProgress()
            if (completedCount >= chunks.length) {
              onStatusChange?.('success')
              resolve({ success: true, fileId })
            } else {
              startNext()
            }
          })
          .catch(err => {
            onStatusChange?.('error')
            reject(err)
          })
      }
    }

    updateProgress()
    startNext()
  })
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return parseFloat((bytes / Math.pow(1024, i)).toFixed(1)) + ' ' + units[i]
}
