<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { fetchTierList } from '../api/tierList';
import { seasonRelease } from '../data/seasonRelease';
import { READINESS_PATH } from '../meta/readiness';
import { set19TierStatus } from '../meta/set19Launch';

const status = ref(set19TierStatus(seasonRelease));
onMounted(async () => {
  if (status.value === 'publication-pending') return;
  try {
    status.value = set19TierStatus(seasonRelease, await fetchTierList('champion'));
  } catch {
    // The readiness page remains available when the tier API cannot be reached.
  }
});
</script>

<template>
  <a v-if="status === 'confirmed' || status === 'estimated'" href="/tier-list/champions">
    시즌19 챔피언 티어리스트{{ status === 'estimated' ? ' · 추정 집계' : '' }} →
  </a>
  <a v-else :href="READINESS_PATH">
    {{ status === 'insufficient' ? '시즌19 티어 산정 표본 부족' : '시즌19 메타 집계 상태' }} →
  </a>
</template>
