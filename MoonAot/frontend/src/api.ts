import type {
  AppInfo, AppSettings, BookDetail, Facets, FontsDto, ImportResult, JobStatus, LibraryItem, LibraryPage,
  NoteView, StatsDto,
} from './types'

export interface CoverPickerResult {
  ok: boolean
  error?: string
  query: string
  online: { title: string; subtitle: string; url: string; thumbUrl: string; thumbData?: string; score: number }[]
  inner: { index: number; label: string; source: string; dataUrl: string }[]
}

const jsonHeaders = { 'Content-Type': 'application/json' }

function queryString(params?: Record<string, any>): string {
  if (!params) return ''
  const parts: string[] = []
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue
    parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(v)))
  }
  return parts.length ? '?' + parts.join('&') : ''
}

async function parseError(res: Response): Promise<Error> {
  let text = ''
  try { text = await res.text() } catch { /* ignore */ }
  try {
    const j = JSON.parse(text)
    if (j && (j.error || j.message)) return new Error(j.error || j.message)
  } catch { /* ignore */ }
  return new Error(text || `请求失败 (${res.status})`)
}

export async function apiGet<T>(path: string, params?: Record<string, any>, init?: RequestInit): Promise<T> {
  const res = await fetch(path + queryString(params), { cache: 'no-cache', ...init })
  if (!res.ok) throw await parseError(res)
  if (res.status === 204) return undefined as unknown as T
  const text = await res.text()
  return (text ? JSON.parse(text) : null) as T
}

export async function apiPost<T = any>(path: string, body?: any, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: jsonHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
    ...init,
  })
  if (!res.ok) throw await parseError(res)
  const text = await res.text()
  return (text ? JSON.parse(text) : null) as T
}

export async function apiPut<T = any>(path: string, body?: any): Promise<T> {
  const res = await fetch(path, { method: 'PUT', headers: jsonHeaders, body: JSON.stringify(body ?? {}) })
  if (!res.ok) throw await parseError(res)
  const text = await res.text()
  return (text ? JSON.parse(text) : null) as T
}

export async function apiDelete<T = any>(path: string): Promise<T> {
  const res = await fetch(path, { method: 'DELETE' })
  if (!res.ok) throw await parseError(res)
  const text = await res.text()
  return (text ? JSON.parse(text) : null) as T
}

export async function postKeepalive(path: string, body: any): Promise<void> {
  try {
    await fetch(path, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(body),
      keepalive: true,
    })
  } catch { /* 页面关闭时忽略 */ }
}

export const api = {
  // ---------- 书库 ----------
  libraryPage: (params: Record<string, any>) => apiGet<LibraryPage>('/api/library/page', params),
  recent: (limit = 12, inProgress = false) =>
    apiGet<LibraryItem[]>('/api/library/recent', { limit, inProgress: inProgress ? 1 : undefined }),
  facets: () => apiGet<Facets>('/api/library/facets'),
  stats: () => apiGet<StatsDto>('/api/library/stats'),
  detail: (id: string) => apiGet<BookDetail>(`/api/books/${encodeURIComponent(id)}`),
  updateBook: (id: string, patch: Record<string, any>) =>
    apiPost(`/api/books/${encodeURIComponent(id)}`, patch),
  favorite: (id: string, favorite: boolean) =>
    apiPost(`/api/books/${encodeURIComponent(id)}/favorite`, { favorite }),
  /** 收藏切换：统一"取反→提交→返回新状态"的样板，避免各组件重复。 */
  flipFavorite: async (id: string, current: boolean) => {
    const next = !current
    await api.favorite(id, next)
    return next
  },
  deleteBook: (id: string) => apiDelete(`/api/books/${encodeURIComponent(id)}`),
  removeBooks: (ids: string[]) => apiPost<{ ok: boolean; count: number; error?: string }>('/api/library/remove-books', { ids }),
  revealBook: (id: string) => apiPost(`/api/books/${encodeURIComponent(id)}/reveal`),
  bookConfig: (id: string) => apiGet<any>(`/api/bookconfig/${encodeURIComponent(id)}`),

  // ---------- 笔记 ----------
  notes: (bookId?: string) =>
    apiGet<NoteView[]>(bookId ? `/api/notes/${encodeURIComponent(bookId)}` : '/api/notes'),
  updateNote: (id: string, note: string) =>
    apiPut(`/api/notes/${encodeURIComponent(id)}`, { note }),
  deleteNote: (id: string) => apiDelete(`/api/notes/${encodeURIComponent(id)}`),

  // ---------- 设置 ----------
  appSettings: () => apiGet<AppSettings>('/api/appsettings'),
  saveAppSettings: (patch: Record<string, any>) => apiPost('/api/appsettings', patch),
  readerSettings: () => apiGet<{ json: string }>('/api/settings'),
  saveReaderSettings: (json: string) => apiPost('/api/settings', { json }),
  fonts: () => apiGet<FontsDto>('/api/fonts'),
  appInfo: () => apiGet<AppInfo>('/api/appinfo'),

  // ---------- 文件 ----------
  fsOpen: (path: string) => apiPost('/api/fs/open', { path }),
  fsReveal: (path: string) => apiPost('/api/fs/reveal', { path }),
  fileText: (path: string) => apiGet<{ ok: boolean; path: string; name: string; ext: string; size: number; encoding: string; text: string; modified: number }>('/api/filetext', { path }),
  saveFileText: (path: string, text: string, encoding = 'utf-8') =>
    apiPost('/api/filetext', { path, text, encoding }),

  // ---------- 后台任务 ----------
  latestJob: (kind: string) => apiGet<JobStatus | null>('/api/jobs/latest', { kind }),
  job: (id: string) => apiGet<JobStatus>(`/api/jobs/${encodeURIComponent(id)}`),
  cancelJob: (id: string) => apiPost(`/api/jobs/${encodeURIComponent(id)}/cancel`),

  rebuildCovers: () => apiPost<JobStatus>('/api/library/rebuild-covers'),
  // 书籍分组（同组书在书架合并成一项）
  setGroup: (ids: string[], name: string) =>
    apiPost<{ ok: boolean; count: number }>('/api/library/set-group', { ids, name }),
  reorder: (ids: string[]) =>
    apiPost<{ ok: boolean; count: number }>('/api/library/reorder', { ids }),
  listGroups: () => apiGet<string[]>('/api/library/groups'),
  purgeMissing: () => apiPost<JobStatus>('/api/library/purge-missing'),
  // 选封面：书内候选 + 在线候选（参考静读天下「封面」功能）
  coverPicker: (id: string) => apiPost<CoverPickerResult>('/api/library/cover-picker', { id }),
  coverApply: (payload: { id: string; url?: string; index?: number }) =>
    apiPost<{ ok: boolean; error?: string }>('/api/library/cover-apply', payload),
  repairMetadata: () => apiPost<JobStatus>('/api/library/repair-metadata'),
  cleanupLegacy: () => apiPost<{ ok: boolean; count: number; message?: string; error?: string }>('/api/library/cleanup-legacy'),

  defaultCover: () => apiPost<{ ok: boolean; applied: number }>('/api/defaultcover', {}),
  setDefaultCover: (dataUrl: string) => apiPost<{ ok: boolean; applied: number; error?: string }>('/api/defaultcover', { dataUrl }),
}

// ---------- URL 构造 ----------
export const urls = {
  // 书架/详情统一使用封面主文件（≤48KB），不再单独保存 320×480 缩略图
  thumb: (item: { hash: string; coverVersion?: number }) =>
    `/cover/${encodeURIComponent(item.hash)}?v=${item.coverVersion ?? 0}`,
  cover: (hash: string, v = 0) => `/cover/${encodeURIComponent(hash)}?v=${v}`,
  defaultCover: () => `/api/defaultcover`,
  thumbPath: (path: string, w = 320, h = 320) =>
    `/thumbpath?path=${encodeURIComponent(path)}&w=${w}&h=${h}`,
  image: (path: string) => `/image?path=${encodeURIComponent(path)}`,
  media: (path: string) => `/media?path=${encodeURIComponent(path)}`,
  book: (hash: string) => `/book/${encodeURIComponent(hash)}`,
  reader: (hash: string) => `/reader.html?ids=${encodeURIComponent(hash)}`,
}

export interface UploadHandle { promise: Promise<string> }

/** 分块上传书籍副本（浏览器拖拽/文件选择用）。 */
export async function uploadBook(file: File, onProgress?: (done: number, total: number) => void): Promise<string> {
  if (file.size === 0) throw new Error('空文件')
  const begin = await apiPost<{ uploadId: string }>('/api/import/begin', { name: file.name, size: file.size })
  const uploadId = begin.uploadId
  const CHUNK = 2 * 1024 * 1024
  for (let off = 0; off < file.size; off += CHUNK) {
    const end = Math.min(off + CHUNK, file.size)
    const blob = file.slice(off, end)
    const res = await fetch(`/api/import/chunk/${uploadId}?offset=${off}`, { method: 'PUT', body: blob })
    if (!res.ok) throw await parseError(res)
    onProgress?.(end, file.size)
  }
  const fin = await apiPost<{ ok: boolean; id?: string; error?: string }>(`/api/import/finish/${uploadId}`)
  if (!fin.ok || !fin.id) throw new Error(fin.error || '导入失败')
  return fin.id
}
