import { BookOpen, Copy, FolderOpen, Heart, Info, Trash2 } from 'lucide-vue-next'
import { api } from './api'
import { host } from './host'
import { confirmDialog, toast } from './ui'
import type { MenuItem } from './components/ContextMenu.vue'
import type { LibraryItem } from './types'

/**
 * 书架与最近阅读共用的基础菜单项（打开/详情/收藏/显示路径/复制路径/删除）。
 * 各视图在返回数组前后自行追加分组/重命名/封面等扩展项。
 */
export function baseMenuItems(it: LibraryItem, dividerKey = 'd'): MenuItem[] {
  return [
    { key: 'open', label: '打开阅读', icon: BookOpen, disabled: it.missing },
    { key: 'detail', label: '书籍详情', icon: Info },
    { key: 'fav', label: it.favorite ? '取消收藏' : '加入收藏', icon: Heart },
    { key: 'reveal', label: '在文件夹中显示', icon: FolderOpen },
    { key: 'copy', label: '复制文件路径', icon: Copy },
    { key: dividerKey, label: '', divider: true },
    { key: 'delete', label: '从书架移除', icon: Trash2, danger: true },
  ]
}

export interface BaseMenuCtx {
  open: (it: LibraryItem) => void
  detail: (it: LibraryItem) => void
  favChanged: (it: LibraryItem) => void
  refresh: () => void
  /** 删除确认文案；缺省使用通用文案。 */
  deleteNote?: string
}

/**
 * 处理基础菜单动作（open/detail/fav/reveal/copy/delete）。
 * 返回 true 表示已处理；false 表示 key 属于视图自身的扩展项。
 */
export async function handleBaseMenuAction(key: string, it: LibraryItem, ctx: BaseMenuCtx): Promise<boolean> {
  switch (key) {
    case 'open':
      ctx.open(it)
      return true
    case 'detail':
      ctx.detail(it)
      return true
    case 'fav':
      it.favorite = await api.flipFavorite(it.hash, it.favorite)
      ctx.favChanged(it)
      return true
    case 'reveal': {
      const d = await api.detail(it.hash)
      host.reveal(d.filePath)
      return true
    }
    case 'copy': {
      const d = await api.detail(it.hash)
      await navigator.clipboard.writeText(d.filePath)
      toast('路径已复制')
      return true
    }
    case 'delete': {
      const ok = await confirmDialog({
        title: '从书架移除',
        content: ctx.deleteNote || `确定移除《${it.title}》吗？阅读进度与笔记会一并移除，原文件不会被删除。`,
        positiveText: '移除',
        danger: true,
      })
      if (!ok) return true
      await api.deleteBook(it.hash)
      toast('已移除')
      ctx.refresh()
      return true
    }
    default:
      return false
  }
}
