<script setup lang="ts">
import { computed, ref, watch } from 'vue'

type Location = 'unlocated' | 'road-reference' | 'endpoints-verified'
type PlannedRow = {
 id: string
 label: string
 source: string
 location: Location
 quantities: Array<{ metres: number; source: string }>
 lengthConflict: boolean
}
const props = defineProps<{ view: { version: string; rows: PlannedRow[] } | null }>()
const query = ref('')
watch(() => props.view, () => { query.value = '' })
const locationLabel: Record<Location,string> = {
 unlocated:'位置待核',
 'road-reference':'仅道路参考',
 'endpoints-verified':'端点已有依据'
}
const matches = computed(() => {
 const keyword = query.value.trim().toLocaleLowerCase()
 return (props.view?.rows ?? []).filter(row =>
  [row.id,row.label,row.source,locationLabel[row.location]].some(value => value.toLocaleLowerCase().includes(keyword))
 )
})
</script>

<template>
 <section class="planned-work" aria-label="拟改造清单">
  <h2>拟改造清单</h2>
  <p>与现状管网分开。清单不用于判断管段是否已投运或可通水。</p>
  <template v-if="view">
   <p>资料版本：{{ view.version }}</p>
   <label>筛选 <input v-model="query" type="search" placeholder="编号、道路、来源或定位状态" /></label>
   <p aria-live="polite">{{ matches.length }} 项</p>
   <ul>
    <li v-for="row in matches" :key="row.id">
     <strong>{{ row.label }}</strong><span>（{{ row.id }}）</span>
     <p>{{ locationLabel[row.location] }} · 来源：{{ row.source }}</p>
     <p v-if="row.lengthConflict">工程量口径不一致，待复核。</p>
     <p v-if="!row.quantities.length">未列明长度</p>
     <ul v-else aria-label="分来源长度">
      <li v-for="(quantity,index) in row.quantities" :key="index">{{ quantity.metres }} m · {{ quantity.source }}</li>
     </ul>
    </li>
   </ul>
  </template>
  <p v-else>当前项目暂无可显示的已授权清单。</p>
 </section>
</template>

<style scoped>
.planned-work { overflow:auto; padding: .75rem; }
.planned-work h2 { margin: 0 0 .4rem; font-size: 1.1rem; }
.planned-work p { margin: .25rem 0 .6rem; }
.planned-work > ul { padding: 0; list-style: none; }
.planned-work > ul > li { padding: .6rem 0; border-block-end: 1px solid currentColor; }
</style>
