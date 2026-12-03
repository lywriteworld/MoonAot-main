<script setup lang="ts">
import { computed, ref } from 'vue'
import { AlertTriangle, Check, Heart, MoreHorizontal } from 'lucide-vue-next'
import type { LibraryItem } from '../types'
import { urls } from '../api'
import { state, saveSettings } from '../store'
import { api } from '../api'
import { formatKind, isCoverCapable, percent, placeholderCoverStyle } from '../utils'
import { toastError } from '../ui'

const props = defineProps<{ item: LibraryItem; width: number; selectable?: boolean; selected?: boolean; reorderable?: boolean; dragging?: boolean; dropBefore?: boolean }>()
const emit = defineEmits<{
  open: [item: LibraryItem]
  menu: [item: LibraryItem, event: MouseEvent]
  favorite: [item: LibraryItem]
  toggleSelect: [item: LibraryItem]
  dragStart: [item: LibraryItem]
  dragEnd: []
  dropOn: [item: LibraryItem]
}>()

function onDragStart(ev: DragEvent) {
  if (!props.reorderable || props.selectable) { ev.preventDefault(); return }
  try {
    ev.dataTransfer?.setData('text/plain', props.item.hash)
    if (ev.dataTransfer) ev.dataTransfer.effectAllowed = 'move'
  } catch { }
  emit('dragStart', props.item)
}
function onDragOver(ev: DragEvent) {
  if (!props.reorderable || props.selectable) return
  ev.preventDefault()
  if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move'
}
function onDrop(ev: DragEvent) {
  if (!props.reorderable || props.selectable) return
  ev.preventDefault()
  ev.stopPropagation()
  emit('dropOn', props.item)
}

const thumbFailed = ref(false)
const defaultFailed = ref(false)
const loaded = ref(false)

const coverable = computed(() => isCoverCapable(props.item.format))
const isGroup = computed(() => !!props.item.isGroup)
const groupCount = computed(() => props.item.groupCount ?? props.item.groupItems?.length ?? 0)
// 手机 App 文件夹式拼贴：组内书籍封面按比例缩小排成网格，最多 9 格
const groupBooks = computed(() => props.item.groupItems ?? [])
const tiles = computed(() => groupBooks.value.slice(0, 9))
const tileOverflow = computed(() => Math.max(0, groupCount.value - 9))
const gridCols = computed(() => {
  const n = Math.min(groupCount.value, 9)
  return n <= 1 ? 1 : n <= 4 ? 2 : 3
})
const gridRows = computed(() => Math.ceil(Math.min(groupCount.value, 9) / gridCols.value))
const tilesStyle = computed(() => ({
  gridTemplateColumns: `repeat(${gridCols.value}, 1fr)`,
  gridTemplateRows: `repeat(${gridRows.value}, 1fr)`,
}))
const emptyTiles = computed(() =>
  Math.max(0, gridCols.value * gridRows.value - tiles.value.length - (tileOverflow.value > 0 ? 1 : 0)))
// 只有已提取封面的书才请求缩略图；未提取的书显示缺省封面/占位，
// 绝不在滚动时逐本触发服务端封面提取（10 万本会拖死书架）。
const wantCover = computed(() => state.settings.showCovers && props.item.hasCover)
const useDefault = computed(() => coverable.value && !props.item.hasCover && state.settings.useDefaultCover && !!state.settings.defaultCoverPath)
const thumbSrc = computed(() => urls.thumb(props.item))
const pct = computed(() => percent(props.item.progress))
const phStyle = computed(() => placeholderCoverStyle(props.item.hash || props.item.title))
const showOverlay = computed(() => props.item.missing || props.item.favorite)

function onThumbError() {
  thumbFailed.value = true
  loaded.value = true
}

async function toggleFavorite(ev: Event) {
  ev.stopPropagation()
  try {
    props.item.favorite = await api.flipFavorite(props.item.hash, props.item.favorite)
    emit('favorite', props.item)
  } catch (e) { toastError(e) }
}
</script>

<template>
  <article
    class="book-card"
    :class="{ 'select-mode': selectable, 'is-selected': selectable && selected, 'is-dragging': dragging, 'drop-before': dropBefore, 'reorderable': reorderable && !selectable }"
    :style="{ width: width + 'px' }"
    :draggable="!!reorderable && !selectable"
    @dragstart="onDragStart"
    @dragend="emit('dragEnd')"
    @dragover="onDragOver"
    @drop="onDrop"
    @click="selectable ? emit('toggleSelect', item) : emit('open', item)"
    @contextmenu.prevent="emit('menu', item, $event)"
  >
    <div v-if="selectable && !isGroup" class="sel-check" :class="{ on: selected }">
      <Check :size="13" :stroke-width="3" />
    </div>
    <div class="cover" :class="{ 'group-cover': isGroup }" :style="{ height: Math.round(width * 1.5) + 'px' }">
      <template v-if="isGroup">
        <div class="group-tiles" :style="tilesStyle">
          <div v-for="(b, i) in tiles" :key="b.hash + '-' + i" class="group-tile">
            <img
              v-if="b.hasCover && state.settings.showCovers"
              :src="urls.thumb(b)"
              loading="lazy"
              decoding="async"
              alt=""
            />
            <div v-else class="group-tile-ph">
              <span>{{ formatKind(b.format) }}</span>
              <small>{{ b.title }}</small>
            </div>
          </div>
          <div v-for="i in emptyTiles" :key="'e' + i" class="group-tile group-tile-empty" />
          <div v-if="tileOverflow > 0" class="group-tile group-tile-more">+{{ tileOverflow }}</div>
        </div>
      </template>
      <template v-else>
        <img
          v-if="wantCover && !thumbFailed"
          class="cover-img"
          :class="{ loaded }"
          :src="thumbSrc"
          loading="lazy"
          decoding="async"
          alt=""
          @load="loaded = true"
          @error="onThumbError"
        />
        <img
          v-else-if="useDefault && !defaultFailed"
          class="cover-img cover-default"
          :src="urls.defaultCover()"
          loading="lazy"
          decoding="async"
          alt=""
          @error="defaultFailed = true"
        />
        <div v-else class="cov-ph" :style="phStyle">
          <span class="ph-format">{{ formatKind(item.format) }}</span>
          <strong class="ph-title">{{ item.title || '未命名' }}</strong>
          <i class="ph-spine" />
        </div>
      </template>

      <!-- 批量管理模式只保留勾选角标，隐藏收藏/更多等悬停操作与状态覆盖层 -->
      <div v-if="item.favorite && !isGroup && !selectable" class="fav-mark" title="已收藏"><Heart :size="13" fill="currentColor" /></div>
      <div v-if="item.missing && !isGroup && !selectable" class="miss-mark" title="文件缺失"><AlertTriangle :size="12" /> 文件缺失</div>

      <div v-if="!selectable" class="cover-actions">
        <button v-if="!isGroup" class="cover-btn" title="收藏" @click.stop="toggleFavorite">
          <Heart :size="14" :fill="item.favorite ? 'currentColor' : 'none'" />
        </button>
        <button class="cover-btn" title="更多" @click.stop="emit('menu', item, $event)"><MoreHorizontal :size="15" /></button>
      </div>

      <div v-if="pct > 0 && !isGroup && !selectable" class="cover-progress"><i :style="{ width: pct + '%' }" /></div>
      <div v-if="pct > 0 && !isGroup && !selectable" class="pct-badge">{{ pct }}%</div>
    </div>

    <div class="book-meta">
      <div class="book-title" :title="item.title">{{ item.title || '未命名' }}</div>
      <div class="book-row">
        <span v-if="isGroup" class="group-hint">{{ groupCount }} 册 · 合集</span>
        <span class="fmt-chip">{{ isGroup ? '合集' : formatKind(item.format) }}</span>
      </div>
      <div class="book-bar"><i :style="{ width: pct + '%' }" /></div>
    </div>
  </article>
</template>
