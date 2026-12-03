import { computed, onBeforeUnmount, ref, type Ref } from 'vue'
import { api } from '../api'
import type { JobStatus } from '../types'

/**
 * 维护任务轮询（SettingsView 与 StatsView 共用）。
 * 用法：const { job, jobPct, startJob, clearJob } = useJobPolling(onDone)
 */
export function useJobPolling(onDone?: () => void) {
  const job = ref<JobStatus | null>(null) as Ref<JobStatus | null>
  let timer: ReturnType<typeof setTimeout> | null = null

  const jobPct = computed(() => {
    const j = job.value
    if (!j) return 0
    if (!j.total) return 5
    return Math.max(2, Math.min(100, Math.round((j.done / j.total) * 100)))
  })

  function pollJob() {
    if (!job.value) return
    if (timer) clearTimeout(timer)
    timer = setTimeout(async () => {
      if (!job.value) return
      try {
        const j = await api.job(job.value.id)
        job.value = j
        if (j.running) pollJob()
        else if (onDone) onDone()
      } catch {
        timer = null
      }
    }, 800)
  }

  function startJob(j: JobStatus | null) {
    job.value = j
    pollJob()
  }

  function clearJob() {
    if (timer) clearTimeout(timer)
    timer = null
    job.value = null
  }

  onBeforeUnmount(clearJob)
  return { job, jobPct, startJob, clearJob }
}
