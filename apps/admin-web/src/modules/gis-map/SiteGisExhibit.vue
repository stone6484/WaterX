<script setup lang="ts">
import {onBeforeUnmount, onMounted, ref} from 'vue'
import type {ApiClient} from '@safety/api-client'
import {WxState} from '../../components/waterx'
import './layout.css'

const props = defineProps<{api: ApiClient; siteId: string; userId: string; tenantId: string}>()
const emit = defineEmits<{exhibit: [name: string]; openTwin: []}>()
const loading = ref(true)
const failed = ref(false)
const scene = ref('')
const frame = ref<HTMLIFrameElement>()
const request = new AbortController()
let port: MessagePort | undefined

onMounted(async () => {
  try {
    const saved = await props.api.forSite(props.siteId).projectGisScene(request.signal)
    if (request.signal.aborted) return
    if (saved) {
      scene.value = saved.html
      emit('exhibit', saved.displayProject)
    }
  } catch {
    if (!request.signal.aborted) failed.value = true
  } finally {
    loading.value = false
  }
})

// A dedicated channel keeps the opaque frame away from the product's session and storage.
function connect() {
  const target = frame.value?.contentWindow
  if (!target || request.signal.aborted) return
  port?.close()
  const {port1,port2} = new MessageChannel()
  port = port1
  const storageKey = 'waterx:gis:exercise:v1:' + JSON.stringify([props.tenantId,props.siteId,props.userId])
  port1.onmessage = ({data}) => {
    if (request.signal.aborted || port1 !== port) return
    if (data?.type === 'openTwin') emit('openTwin')
    if (data?.type === 'ready') {
      try {
        const records = JSON.parse(localStorage.getItem(storageKey) || '[]')
        port1.postMessage({type:'init', available:true, records})
      } catch {
        port1.postMessage({type:'init', available:false, records:[]})
      }
    }
    if (data?.type === 'save' && Array.isArray(data.records)) {
      try { localStorage.setItem(storageKey, JSON.stringify(data.records)) }
      catch { port1.postMessage({type:'unavailable'}) }
    }
  }
  target.postMessage('waterx:gis:init', '*', [port2])
}
onBeforeUnmount(() => {
  request.abort()
  port?.close()
})
</script>
<template>
  <p v-if="loading" role="status">正在读取当前项目地图…</p>
  <WxState v-else-if="failed" kind="error" compact>项目地图读取失败，请返回后重新进入。</WxState>
  <iframe v-else-if="scene" ref="frame" title="项目管网与设施地图" sandbox="allow-scripts allow-forms" allow="fullscreen" :srcdoc="scene" @load="connect" />
  <slot v-else />
</template>
<style scoped>
iframe{display:block;flex:1;width:100%;min-height:0;border:0}
</style>
