<template>
  <el-card class="result-card" shadow="hover" v-if="data">
    <div class="section-title">压降计算结果</div>
    <div class="result-grid">
      <div class="result-item">
        <span class="label">管程压降</span>
        <span class="value">{{ formatPressure(data.tubeSideDP) }}</span>
      </div>
      <div class="result-item">
        <span class="label">壳程压降</span>
        <span class="value">{{ formatPressure(data.shellSideDP) }}</span>
      </div>
      <div class="result-item">
        <span class="label">管程摩擦因子</span>
        <span class="value">{{ data.tubeFrictionFactor.toFixed(4) }}</span>
      </div>
      <div class="result-item">
        <span class="label">壳程摩擦因子</span>
        <span class="value">{{ data.shellFrictionFactor.toFixed(4) }}</span>
      </div>
    </div>
  </el-card>
  <el-card class="result-card" shadow="hover" v-else>
    <el-empty description="点击「开始计算」按钮查看压降计算结果" :image-size="80" />
  </el-card>
</template>

<script setup lang="ts">
import type { PressureDropResult } from '@/engine'

defineProps<{
  data: PressureDropResult | null
}>()

function formatPressure(pa: number): string {
  if (pa >= 1e6) return (pa / 1e6).toFixed(2) + ' MPa'
  if (pa >= 1e3) return (pa / 1e3).toFixed(1) + ' kPa'
  return pa.toFixed(0) + ' Pa'
}
</script>
