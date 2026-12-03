<script setup lang="ts">
import { ref, watch } from 'vue'
import { FolderPlus, Layers3, Plus, X } from 'lucide-vue-next'
import type { LibraryItem } from '../types'
import { api } from '../api'
import { toast, toastError } from '../ui'

const props = defineProps<{ show: boolean; item: LibraryItem | null }>()
const emit = defineEmits<{ 'update:show': [boolean]; joined: [] }>()

const groups = ref<string[]>([])
const newName = ref('')
const busy = ref('')

watch(
  () => [props.show, props.item?.hash],
  async () => {
    if (!props.show || !props.item) return
    newName.value = ''
    try { groups.value = await api.listGroups() } catch { groups.value = [] }
  },
  { immediate: true },
)

async function join(name: string) {
  if (!props.item || busy.value) return
  busy.value = name
  try {
    const r = await api.setGroup([props.item.hash], name)
    toast(`已加入「${name}」（${r.count ?? 1} 本）`)
    emit('joined')
    emit('update:show', false)
  } catch (e) { toastError(e) } finally { busy.value = '' }
}

async function createAndJoin() {
  const name = newName.value.trim()
  if (!name) { toast('请输入新分组名称', 'warning'); return }
  await join(name)
}
</script>

<template>
  <teleport to="body">
    <div v-if="show && item" class="jg-mask" @click.self="emit('update:show', false)">
      <div class="jg-panel">
        <header class="jg-head">
          <div><strong>加入分组</strong><span>{{ item.title }}</span></div>
          <button class="jg-close" @click="emit('update:show', false)"><x :size="18" /></button>
        </header>

        <div class="jg-body">
          <template v-if="groups.length">
            <div v-for="g in groups" :key="g" class="jg-group" @click="join(g)">
              <layers-3 :size="16" />
              <span class="jg-name">{{ g }}</span>
              <small v-if="busy === g">加入中…</small>
              <small v-else>加入 →</small>
            </div>
          </template>
          <div v-else class="jg-empty">还没有分组，可在下面新建。</div>

          <div class="jg-new">
            <label>新分组</label>
            <div class="jg-new-row">
              <input
                v-model="newName"
                type="text"
                placeholder="输入分组名称"
                maxlength="60"
                @keydown.enter="createAndJoin"
              />
              <button :disabled="!newName.trim() || !!busy" @click="createAndJoin">
                <plus :size="14" />新建并加入
              </button>
            </div>
          </div>
        </div>

        <footer class="jg-foot">
          <folder-plus :size="13" /> 一本书只能属于一个分组；加入新组会从上一个组移出。
        </footer>
      </div>
    </div>
  </teleport>
</template>

<style scoped>
.jg-mask {
  position: fixed; inset: 0; z-index: 3100;
  display: grid; place-items: center;
  background: rgba(0, 0, 0, .62); backdrop-filter: blur(3px);
}
.jg-panel {
  width: min(460px, 92vw); max-height: 82vh;
  display: flex; flex-direction: column;
  background: var(--panel); border: 1px solid var(--border);
  border-radius: 14px; box-shadow: 0 24px 70px rgba(0, 0, 0, .5);
  overflow: hidden;
}
.jg-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 15px 18px; border-bottom: 1px solid var(--border);
}
.jg-head strong { font-size: 15px; color: var(--text); }
.jg-head span { display: block; margin-top: 3px; font-size: 11px; color: var(--text-3); }
.jg-close {
  width: 28px; height: 28px; display: grid; place-items: center;
  border: 0; border-radius: 7px; background: transparent; color: var(--text-2); cursor: pointer;
}
.jg-close:hover { background: var(--panel-3); }
.jg-body { padding: 12px 18px; overflow-y: auto; }
.jg-group {
  display: flex; align-items: center; gap: 9px;
  padding: 11px 12px; margin-bottom: 7px; border-radius: 9px;
  border: 1px solid var(--border); background: var(--panel-2);
  color: var(--text-2); cursor: pointer; transition: border-color .15s, background .15s;
}
.jg-group:hover { border-color: var(--accent-ring); background: var(--accent-soft); }
.jg-name { flex: 1; font-size: 13px; color: var(--text); }
.jg-group small { font-size: 11px; color: var(--accent); }
.jg-empty { padding: 18px; text-align: center; font-size: 12px; color: var(--text-3); }
.jg-new { margin-top: 14px; padding-top: 13px; border-top: 1px solid var(--border); }
.jg-new label { display: block; margin-bottom: 7px; font-size: 11px; color: var(--text-3); }
.jg-new-row { display: flex; gap: 7px; }
.jg-new-row input {
  flex: 1; min-width: 0; height: 31px; padding: 0 10px;
  border: 1px solid var(--border); border-radius: 7px;
  background: var(--panel-2); color: var(--text); font-size: 12px; font-family: inherit;
}
.jg-new-row button {
  display: inline-flex; align-items: center; gap: 4px;
  height: 31px; padding: 0 11px; border: 0; border-radius: 7px;
  background: var(--accent); color: #fff; font-size: 11px; cursor: pointer;
}
.jg-new-row button:disabled { opacity: .45; cursor: default; }
.jg-foot {
  display: flex; align-items: center; gap: 6px;
  padding: 10px 18px; border-top: 1px solid var(--border);
  font-size: 10.5px; color: var(--text-3);
}
</style>
