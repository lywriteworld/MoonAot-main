<script setup lang="ts">
import { ref, watch } from 'vue'
import { Image as ImageIcon, Globe2, LoaderCircle, X } from 'lucide-vue-next'
import { api } from '../api'
import type { CoverPickerResult } from '../api'
import type { LibraryItem } from '../types'
import { toast, toastError } from '../ui'

const props = defineProps<{ show: boolean; item: LibraryItem | null }>()
const emit = defineEmits<{ 'update:show': [boolean]; applied: [] }>()

const loading = ref(false)
const applying = ref(-1)
const data = ref<CoverPickerResult | null>(null)
const tab = ref<'inner' | 'online'>('inner')

watch(
  () => [props.show, props.item?.hash],
  async () => {
    if (!props.show || !props.item) return
    data.value = null
    loading.value = true
    tab.value = 'inner'
    try {
      data.value = await api.coverPicker(props.item.hash)
    } catch (e) {
      toastError(e)
    } finally {
      loading.value = false
    }
  },
  { immediate: true },
)

async function apply(payload: { id: string; url?: string; index?: number }, key: number) {
  if (!props.item || applying.value >= 0) return
  applying.value = key
  try {
    const r = await api.coverApply(payload)
    if (!r.ok) {
      toast(r.error || '更换失败', 'warning')
      return
    }
    toast('封面已更换')
    emit('applied')
    emit('update:show', false)
  } catch (e) {
    toastError(e)
  } finally {
    applying.value = -1
  }
}

function applyInner(index: number) {
  if (props.item) void apply({ id: props.item.hash, index }, index)
}
function applyOnline(url: string, i: number) {
  if (props.item) void apply({ id: props.item.hash, url }, 100 + i)
}
</script>

<template>
  <teleport to="body">
    <div v-if="show" class="cp-mask" @click.self="emit('update:show', false)">
      <div class="cp-panel">
        <header class="cp-head">
          <div>
            <strong>选择封面</strong>
            <span>《{{ item?.title }}》</span>
          </div>
          <button class="cp-close" @click="emit('update:show', false)"><x :size="18" /></button>
        </header>

        <div class="cp-tabs">
          <button :class="{ active: tab === 'inner' }" @click="tab = 'inner'">
            <ImageIcon :size="14" />书内图片 <em>{{ data?.inner?.length ?? 0 }}</em>
          </button>
          <button :class="{ active: tab === 'online' }" @click="tab = 'online'">
            <Globe2 :size="14" />在线封面 <em>{{ data?.online?.length ?? 0 }}</em>
          </button>
          <span v-if="data?.query" class="cp-query">搜索词：{{ data.query }}</span>
        </div>

        <div v-if="loading" class="cp-loading">
          <LoaderCircle :size="22" class="cp-spin" />正在查找封面（书内图片 + 豆瓣图书）…
        </div>
        <div v-else-if="data?.error" class="cp-empty">查找失败：{{ data.error }}</div>
        <div v-else class="cp-grid">
          <template v-if="tab === 'inner'">
            <button
              v-for="c in data?.inner || []"
              :key="'i' + c.index"
              class="cp-card"
              :disabled="applying >= 0"
              @click="applyInner(c.index)"
            >
              <img :src="c.dataUrl" alt="" />
              <span>{{ c.label }}</span>
            </button>
            <div v-if="!data?.inner?.length" class="cp-empty">
              这本书没有提取到书内图片，可切换到「在线封面」或在书籍详情里上传图片。
            </div>
          </template>
          <template v-else>
            <button
              v-for="(h, i) in data?.online || []"
              :key="'o' + i"
              class="cp-card"
              :disabled="applying >= 0"
              @click="applyOnline(h.url, i)"
            >
              <img :src="h.thumbData || h.thumbUrl" alt="" />
              <span>{{ h.title }}</span>
              <small>{{ h.subtitle }}</small>
            </button>
            <div v-if="!data?.online?.length" class="cp-empty">
              没有找到匹配的在线封面，可试试在书籍详情里手动上传。
            </div>
          </template>
        </div>

        <footer class="cp-foot">
          单击图片即可设为封面；手动选择的封面不会被「重建封面」覆盖。
          <span v-if="applying >= 0">正在应用…</span>
        </footer>
      </div>
    </div>
  </teleport>
</template>

<style scoped>
.cp-mask {
  position: fixed; inset: 0; z-index: 3000;
  display: grid; place-items: center;
  background: rgba(0, 0, 0, 0.62); backdrop-filter: blur(3px);
}
.cp-panel {
  width: min(880px, 92vw); max-height: 86vh;
  display: flex; flex-direction: column;
  background: var(--panel); border: 1px solid var(--border);
  border-radius: 16px; box-shadow: 0 24px 80px rgba(0, 0, 0, 0.55);
  overflow: hidden;
}
.cp-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px 12px; border-bottom: 1px solid var(--border);
}
.cp-head strong { font-size: 16px; color: var(--text); }
.cp-head span { margin-left: 12px; font-size: 12px; color: var(--text-3); }
.cp-close {
  width: 30px; height: 30px; display: grid; place-items: center;
  border: 0; border-radius: 8px; background: transparent; color: var(--text-2); cursor: pointer;
}
.cp-close:hover { background: var(--panel-3); color: var(--text); }
.cp-tabs {
  display: flex; align-items: center; gap: 8px; padding: 12px 20px;
  border-bottom: 1px solid var(--border);
}
.cp-tabs button {
  display: inline-flex; align-items: center; gap: 6px;
  height: 30px; padding: 0 12px; border-radius: 8px;
  border: 1px solid var(--border); background: transparent;
  color: var(--text-2); font-size: 12px; cursor: pointer;
}
.cp-tabs button.active { color: var(--accent); border-color: var(--accent-ring); background: var(--accent-soft); }
.cp-tabs em { font-style: normal; opacity: 0.7; }
.cp-query { margin-left: auto; font-size: 11px; color: var(--text-3); }
.cp-loading, .cp-empty {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  min-height: 220px; padding: 30px; font-size: 13px; color: var(--text-3); text-align: center;
}
.cp-spin { animation: cp-spin 1s linear infinite; }
@keyframes cp-spin { to { transform: rotate(360deg); } }
.cp-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
  gap: 14px; padding: 18px 20px; overflow-y: auto;
}
.cp-card {
  display: flex; flex-direction: column; gap: 6px; padding: 0;
  border: 1px solid var(--border); border-radius: 10px; overflow: hidden;
  background: var(--panel-2); color: var(--text-2); cursor: pointer;
  text-align: left; transition: border-color 0.15s, transform 0.15s;
}
.cp-card:hover { border-color: var(--accent-ring); transform: translateY(-2px); }
.cp-card:disabled { opacity: 0.6; cursor: wait; }
.cp-card img { width: 100%; height: 186px; object-fit: cover; background: var(--cover-bg); }
.cp-card span {
  padding: 0 8px; font-size: 11px; line-height: 1.35;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.cp-card small {
  padding: 0 8px 8px; font-size: 10px; color: var(--text-3);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.cp-foot {
  padding: 10px 20px; border-top: 1px solid var(--border);
  font-size: 11px; color: var(--text-3);
}
.cp-foot span { color: var(--accent); margin-left: 8px; }
</style>
