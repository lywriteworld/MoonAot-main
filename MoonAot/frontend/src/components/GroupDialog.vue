<script setup lang="ts">
import { computed, ref } from 'vue'
import { Layers3, X } from 'lucide-vue-next'
import type { LibraryItem } from '../types'
import { urls } from '../api'
import { formatKind } from '../utils'

const props = defineProps<{ show: boolean; group: LibraryItem | null }>()
const emit = defineEmits<{
  'update:show': [boolean]
  open: [LibraryItem]
  ungroup: [LibraryItem]
  reorder: [ids: string[]]
}>()

const books = computed(() => props.group?.groupItems ?? [])
const count = computed(() => props.group?.groupCount ?? books.value.length)
const dragHash = ref<string | null>(null)

function onDragStart(ev: DragEvent, b: LibraryItem) {
  dragHash.value = b.hash
  try {
    ev.dataTransfer?.setData('text/plain', b.hash)
    if (ev.dataTransfer) ev.dataTransfer.effectAllowed = 'move'
  } catch { }
}
function onDrop(target: LibraryItem) {
  if (!dragHash.value || dragHash.value === target.hash) return
  const ids = books.value.map(b => b.hash)
  const from = ids.indexOf(dragHash.value)
  const to = ids.indexOf(target.hash)
  if (from < 0 || to < 0) return
  ids.splice(from, 1)
  ids.splice(to, 0, dragHash.value)
  dragHash.value = null
  emit('reorder', ids)
}
</script>

<template>
  <teleport to="body">
    <div v-if="show && group" class="gd-mask" @click.self="emit('update:show', false)">
      <div class="gd-panel">
        <header class="gd-head">
          <div class="gd-title">
            <layers-3 :size="18" />
            <strong>{{ group.title }}</strong>
            <span>{{ count }} 册</span>
          </div>
          <button class="gd-close" @click="emit('update:show', false)"><x :size="18" /></button>
        </header>

        <div class="gd-grid">
          <button
            v-for="b in books"
            :key="b.hash"
            class="gd-book"
            :class="{ 'is-dragging': dragHash === b.hash }"
            :title="b.title"
            draggable="true"
            @dragstart="onDragStart($event, b)"
            @dragend="dragHash = null"
            @dragover.prevent
            @drop.prevent="onDrop(b)"
            @click="emit('open', b)"
          >
            <div class="gd-cover">
              <img v-if="b.hasCover" :src="urls.thumb(b)" alt="" loading="lazy" />
              <div v-else class="gd-ph"><span>{{ formatKind(b.format) }}</span></div>
              <span v-if="b.missing" class="gd-miss">文件缺失</span>
            </div>
            <div class="gd-name">{{ b.title }}</div>
          </button>
          <div v-if="!books.length" class="gd-empty">这个分组里还没有书。</div>
        </div>

        <footer class="gd-foot">
          <span>点封面打开该书；拖动可调整组内顺序。多本书归在同一组后，书架上只显示这一项。</span>
          <button class="gd-ungroup" @click="emit('ungroup', group)">解散分组</button>
        </footer>
      </div>
    </div>
  </teleport>
</template>

<style scoped>
.gd-mask {
  position: fixed; inset: 0; z-index: 3000;
  display: grid; place-items: center;
  background: rgba(0, 0, 0, .62); backdrop-filter: blur(3px);
}
.gd-panel {
  width: min(760px, 92vw); max-height: 84vh;
  display: flex; flex-direction: column;
  background: var(--panel); border: 1px solid var(--border);
  border-radius: 16px; box-shadow: 0 24px 80px rgba(0, 0, 0, .55);
  overflow: hidden;
}
.gd-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px; border-bottom: 1px solid var(--border);
}
.gd-title { display: flex; align-items: center; gap: 10px; color: var(--accent); }
.gd-title strong { font-size: 16px; color: var(--text); }
.gd-title span { font-size: 11px; color: var(--text-3); }
.gd-close {
  width: 30px; height: 30px; display: grid; place-items: center;
  border: 0; border-radius: 8px; background: transparent; color: var(--text-2); cursor: pointer;
}
.gd-close:hover { background: var(--panel-3); color: var(--text); }
.gd-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 16px; padding: 20px; overflow-y: auto;
}
.gd-book {
  display: flex; flex-direction: column; gap: 6px; padding: 0;
  border: 0; background: transparent; color: var(--text-2); cursor: grab; text-align: left;
}
.gd-book:active { cursor: grabbing; }
.gd-book.is-dragging { opacity: .42; transform: scale(.95); }
.gd-cover {
  position: relative; aspect-ratio: 2 / 3; border-radius: 8px; overflow: hidden;
  background: var(--cover-bg); border: 1px solid var(--border);
  transition: transform .15s, border-color .15s;
}
.gd-book:hover .gd-cover { transform: translateY(-2px); border-color: var(--accent-ring); }
.gd-cover img { width: 100%; height: 100%; object-fit: cover; }
.gd-ph { width: 100%; height: 100%; display: grid; place-items: center; font-size: 11px; color: var(--text-3); }
.gd-miss {
  position: absolute; left: 6px; bottom: 6px; font-size: 9px; color: #fff;
  background: rgba(220, 38, 60, .85); border-radius: 4px; padding: 1px 5px;
}
.gd-name {
  font-size: 11px; line-height: 1.35; color: var(--text-2);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.gd-empty { grid-column: 1 / -1; padding: 40px; text-align: center; color: var(--text-3); font-size: 13px; }
.gd-foot {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 12px 20px; border-top: 1px solid var(--border);
  font-size: 11px; color: var(--text-3);
}
.gd-ungroup {
  flex: none; height: 30px; padding: 0 14px; border-radius: 8px;
  border: 1px solid var(--border); background: transparent;
  color: var(--text-2); font-size: 12px; cursor: pointer;
}
.gd-ungroup:hover { color: #ff7a90; border-color: rgba(255, 122, 144, .5); }
</style>
