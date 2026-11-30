<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { fetchTierList } from '../api/tierList';
import { READINESS_PATH, TARGET_SET } from '../meta/readiness';

const ready = ref(false);
onMounted(async () => {
  try {
    const data = await fetchTierList('champion');
    ready.value = data.summary.aggregate_set_number === TARGET_SET &&
      (data.status === 'confirmed' || data.status === 'estimated') &&
      data.rows.some(row => row.tier !== null);
  } catch {
    // The readiness page can still show collection and diagnostic states.
  }
});
</script>

<template>
  <a v-if="ready" href="/tier-list/champions">시즌19 챔피언 티어리스트 →</a>
  <a v-else :href="READINESS_PATH">시즌19 메타 집계 상태 →</a>
</template>
