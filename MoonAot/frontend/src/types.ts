export type AppTheme = 'dark' | 'light' | 'forest' | 'violet' | 'warm'

export interface MediaSettings {
  imageSlideSeconds: number
  comicMode: boolean
  comicWidth: 'full' | '2/3' | '1/2' | 'default'
  comicAutoPage: boolean
  recursiveImages: boolean
  musicBackgroundSeconds: number
  musicShowLyrics: boolean
  videoAutoResume: boolean
  imageTransition: 'none' | 'fade' | 'slide' | 'zoom'
  imageFitMode?: 'contain' | 'width' | 'height' | 'center' | 'actual'
  imageBackgroundMusic?: string | null
  imageBackgroundMusicFolder?: string | null
  imageBackgroundMusicPlaylist?: string | null
  imageBackgroundMusicIndex?: number
  imageSlideLoop: boolean
  musicVolume: number
  musicMode: 'order' | 'repeat' | 'shuffle'
  musicTab: 'list' | 'lyrics'
  videoVolume: number
  videoShowList: boolean
  musicBackgroundFolder?: string | null
  musicBackgroundIndex: number
  musicBackgroundRandom?: boolean
  musicBackgroundFit?: 'cover' | 'contain' | 'stretch' | 'center'
  musicBackgroundBlur?: number
  imageLastFolder?: string | null
}

export interface AppSettings {
  appTheme: AppTheme
  sortMode: string
  sortDesc: boolean
  showCovers: boolean
  libraryView: 'grid' | 'list'
  gridSize: number
  readerSettingsJson: string
  defaultCoverPath?: string | null
  importCovers: boolean
  useDefaultCover: boolean
  autoRefreshLibrary: boolean
  recentFolders: string[]
  lastFolder?: string | null
  shelfQueryJson?: string | null
  media: MediaSettings
}

export interface LibraryItem {
  hash: string
  title: string
  author: string
  format: string
  createdAt: number
  updatedAt: number
  progress: number
  coverVersion: number
  hasCover: boolean
  favorite: boolean
  fileSize: number
  category?: string | null
  folder?: string | null
  missing: boolean
  finished: boolean
  bookGroup?: string | null
  isGroup?: boolean
  groupCount?: number
  groupItems?: LibraryItem[]
  manualOrder?: number
}

export interface LibraryPage {
  total: number
  offset: number
  limit: number
  version: number
  items: LibraryItem[]
}

export interface BookDetail extends LibraryItem {
  id: string
  addedAt: number
  lastReadAt?: number | null
  location?: string | null
  filePath: string
  sourcePath?: string | null
  notes: number
  description?: string | null
  publisher?: string | null
  language?: string | null
  readingSeconds: number
}

export interface NoteView {
  id: string
  bookId: string
  bookTitle: string
  type: string
  cfi: string
  text?: string | null
  note: string
  style?: string | null
  color?: string | null
  page?: number | null
  progress: number
  label?: string | null
  createdAt: number
  updatedAt: number
  chapter?: string | null
}

export interface CountItem { name: string; count: number }

export interface Facets {
  total: number
  favorites: number
  finished: number
  reading: number
  unread: number
  formats: CountItem[]
  authors: CountItem[]
  folders: CountItem[]
}

export interface StatsDto {
  totalBooks: number
  finishedBooks: number
  readingBooks: number
  unreadBooks: number
  notes: number
  favorites: number
  readingSeconds: number
  covers: number
  coversBytes: number
  storageBytes?: number
  missing?: number
  formats: CountItem[]
  recentDays: CountItem[]
}

export interface JobStatus {
  id: string
  kind: string
  running: boolean
  done: number
  total: number
  message?: string | null
  startedAt: number
  finishedAt: number
}

export interface AppInfo {
  version: string
  dataDir: string
  baseUrl: string
  bookCount: number
  isAot: boolean
  os: string
  webViewVersion?: string | null
  startedAt: number
}

export interface FontsDto { fonts: string[]; embedded: string[] }

export interface ImportResult {
  ok: boolean
  imported: number
  skipped: number
  failed: number
  error?: string | null
}

export interface ImportState {
  active: boolean
  done: number
  total: number
  current: string
  result?: ImportResult | null
}
