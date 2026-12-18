<script setup>
import { computed, ref } from 'vue'

const { english } = defineProps({ english: Boolean })
const copy = english ? {
  title: 'Can you keep the 7:59 announcement?',
  setup: 'Cutoff 8:00 · Collected at 8:15 · Limit 12',
  data: 'The 12 entries published after 8:00',
  cases: ['One duplicate', 'All distinct'],
  step: 'What should the collector do first?',
  options: ['Take 12', 'Deduplicate', 'Filter by time'],
  caption: 'Newest first. Crossed-out entries were dropped during collection.',
  yes: 'One item qualifies. The 7:59 announcement survives.',
  no: 'Nothing qualifies. The 7:59 announcement is gone.',
  why: [
    'Both copies of the 8:11 item take up space. All 12 entries reach the briefing after the cutoff and are excluded by publication time.',
    'Dropping the extra copy at 8:11 moves the announcement to slot 12. The briefing excludes the other 11 entries.',
    'All 12 later items are distinct. The announcement ranks 13th, so the briefing never sees it.',
    'Excluding later items first gives the only eligible entry the first slot.'
  ],
  note: 'Simulated data. Filtering by time first is a proposed alternative for a single briefing.'
} : {
  title: '试一试，能留下 7:59 的公告吗？',
  setup: '日报截止 8:00 · 采集时间 8:15 · 最多保留 12 条',
  data: '八点以后发布的 12 条记录',
  cases: ['有一条重复', '全部不同'],
  step: '采集时先做哪一步？',
  options: ['直接取 12 条', '先去重', '先筛时间'],
  caption: '按发布时间倒序排列，划线表示采集时已剔除',
  yes: '1 条入选，留下了 7:59 的公告',
  no: '0 条入选，7:59 的公告被挤掉了',
  why: [
    '两份 8:11 的记录各占一个位置。前 12 条全在截止时间之后，日报只能全部排除。',
    '去掉 8:11 的副本，公告排到第 12 位。日报再排除八点后发布的 11 条，恰好留下这一条。',
    '12 条新消息各不相同，去重也腾不出位置。排在第 13 位的公告进不了日报筛选程序。',
    '先排除截止之后的记录，唯一合格的公告排到了第一位。'
  ],
  note: '此处用模拟数据演示筛选顺序。「先筛时间」是供单份日报比较的改法。'
}

const sample = ref(0)
const method = ref(1)
// Minutes relative to 08:00. Only the two 08:11 copies share a URL in this fixture.
const rows = computed(() => {
  const times = [sample.value ? 12 : 11, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, -1]
  let slots = 12
  return times.map((minute, i) => {
    const eligible = minute <= 0
    const skip = (method.value === 2 && !eligible) || (method.value !== 0 && times.indexOf(minute) !== i)
    const kept = !skip && slots > 0
    if (kept) slots--
    return { label: eligible ? '7:59' : '8:' + String(minute).padStart(2, '0'), kept, eligible }
  })
})
const found = computed(() => rows.value.some(row => row.kept && row.eligible))
const explanation = computed(() => copy.why[method.value === 2 ? 3 : sample.value ? 2 : method.value])
</script>

<template>
  <aside class="cutoff" :aria-label="copy.title">
    <b>{{ copy.title }}</b>
    <small>{{ copy.setup }}</small>
    <fieldset>
      <legend>{{ copy.data }}</legend>
      <div class="choices">
        <label v-for="(option, i) in copy.cases" :key="i">
          <input v-model="sample" type="radio" name="brief-sample" :value="i" />
          <span>{{ option }}</span>
        </label>
      </div>
    </fieldset>
    <fieldset>
      <legend>{{ copy.step }}</legend>
      <div class="choices">
        <label v-for="(option, i) in copy.options" :key="i">
          <input v-model="method" type="radio" name="brief-method" :value="i" />
          <span>{{ option }}</span>
        </label>
      </div>
    </fieldset>
    <small>{{ copy.caption }}</small>
    <div class="times" aria-hidden="true">
      <span v-for="(row, i) in rows" :key="i" :class="{ dropped: !row.kept, target: row.eligible }">{{ row.label }}</span>
    </div>
    <output aria-live="polite" aria-atomic="true">
      <b :class="{ missed: !found }">{{ found ? copy.yes : copy.no }}</b>
      {{ explanation }}
    </output>
    <small>{{ copy.note }}</small>
  </aside>
</template>

<style scoped>
.cutoff { background:#112e2c; color:#f7f7f0; padding:clamp(14px,3vw,26px); border-radius:10px; margin:26px 0 32px; font-size:15px; line-height:1.65 }
b, small, output { display:block }
b { font-size:1.2em }
small, legend { color:#c4d9d4; font-size:13px }
fieldset { margin:18px 0; padding:0; border:none; min-width:0 }
legend { padding:0 0 6px }
.choices { display:flex; gap:6px }
label { flex:1; position:relative; cursor:pointer; display:flex; min-width:0 }
input { position:absolute; opacity:0 }
label span { display:grid; flex:1; place-items:center; text-align:center; border:1px solid #648580; padding:10px 1px; border-radius:6px; font-size:clamp(12px,2vw,14px); overflow-wrap:anywhere }
input:checked+span, .times .target { background:#c7ebc9; color:#14352e; font-weight:650; border-color:#c7ebc9 }
input:focus-visible+span { outline:2px solid #f9ce8b; outline-offset:2px }
.times { display:grid; grid-template-columns:repeat(auto-fit,minmax(40px,1fr)); gap:4px; margin:10px 0 16px }
.times span { background:#284a46; border:1px solid #375a56; border-radius:4px; font:500 13px/2.6 monospace; text-align:center; color:#e2efec }
.times .dropped { color:#acbfb9; text-decoration:line-through; background:transparent; border-style:dashed }
.times .target.dropped { background:#f3c395; color:#422710 }
output { border-top:1px solid #49615e; padding:14px 0; color:#e2efec }
output b { color:#c7ebc9 }
output .missed { color:#f3c395 }
@media print { .cutoff { display:none } }
</style>
