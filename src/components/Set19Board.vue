<script setup lang="ts">
import { computed } from 'vue';
import type { Set19Board } from '../content/set19Boards';

const props = defineProps<{ board: Set19Board; label: string }>();
const roles = {
  tank: { label: '탱커', symbol: '◆' },
  carry: { label: '주력 딜러', symbol: '★' },
  flex: { label: '교체 자리', symbol: '↔' },
  instrument: { label: '비치 팝 악기', symbol: '♫' },
  support: { label: '보조 기물', symbol: '' },
};
const cells = computed(() => {
  const slots = new Map(props.board.slots.map((slot) => [(slot[0] - 1) * 7 + slot[1] - 1, slot]));
  return Array.from({ length: 28 }, (_, index) => slots.get(index));
});
</script>

<template>
  <figure class="board">
    <div class="orientation" aria-hidden="true">앞줄 · 상대 방향</div>
    <div class="cells" role="group" :aria-label="label">
      <div
        v-for="(slot, index) in cells"
        :key="index"
        class="cell"
        :data-role="slot?.[3]"
        :aria-hidden="!slot || undefined"
      >
        <template v-if="slot">
          <span v-if="roles[slot[3]].symbol" aria-hidden="true">{{ roles[slot[3]].symbol }}</span>
          <span class="sr-only"
            >{{ roles[slot[3]].label }} · {{ slot[0] }}행 {{ slot[1] }}열 ·
          </span>
          <span>{{ slot[2] }}</span>
        </template>
      </div>
    </div>
    <div class="orientation" aria-hidden="true">뒷줄</div>
    <figcaption>{{ board.note }}</figcaption>
  </figure>
</template>

<style scoped>
.board {
  margin: 10px 0 0;
}
.orientation {
  font-size: 11px;
  color: var(--muted);
  margin: 3px 0;
}
.cells {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
}
.cell {
  min-height: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: 5px;
  background: #111c2a;
  text-align: center;
  font-size: 10px;
  line-height: 1.2;
  overflow-wrap: anywhere;
}
.cell[data-role='tank'] {
  color: #96e5fa;
  border-color: #427f97;
}
.cell[data-role='carry'] {
  color: #ffe896;
  border-color: #a78840;
}
.cell[data-role='flex'] {
  border-style: dashed;
  color: #b4dfcf;
}
.cell[data-role='instrument'] {
  color: #f3c9ff;
  border-color: #a077bc;
}
figcaption {
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.5;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
