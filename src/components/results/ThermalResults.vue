<template>
  <el-card class="result-card" shadow="hover" v-if="data">
    <div class="section-title">热力计算结果</div>
    <div class="result-grid">
      <div class="result-item">
        <span class="label">热负荷</span>
        <span class="value">{{ formatHeatLoad(data.heatLoad) }}</span>
      </div>
      <div class="result-item">
        <span class="label">热平衡偏差</span>
        <span class="value" :class="data.heatBalanceError > 5 ? 'warning' : 'ok'">{{ data.heatBalanceError.toFixed(2) }}%</span>
      </div>
      <div class="result-item">
        <span class="label">对数平均温差</span>
        <span class="value">{{ data.lmtd.toFixed(2) }} ℃</span>
      </div>
      <div class="result-item">
        <span class="label">LMTD 修正系数</span>
        <span class="value">{{ data.lmtdCorrectionFactor.toFixed(3) }}</span>
      </div>
      <div class="result-item">
        <span class="label">管程流速</span>
        <span class="value">{{ data.tubeSideVelocity.toFixed(2) }} m/s</span>
      </div>
      <div class="result-item">
        <span class="label">壳程流速</span>
        <span class="value">{{ data.shellSideVelocity.toFixed(2) }} m/s</span>
      </div>
      <div class="result-item">
        <span class="label">管程雷诺数</span>
        <span class="value">{{ formatNum(data.tubeSideRe) }}</span>
      </div>
      <div class="result-item">
        <span class="label">壳程雷诺数</span>
        <span class="value">{{ formatNum(data.shellSideRe) }}</span>
      </div>
      <div class="result-item">
        <span class="label">管程换热系数</span>
        <span class="value">{{ formatNum(data.tubeSideHTC) }} W/(m²·K)</span>
      </div>
      <div class="result-item">
        <span class="label">壳程换热系数</span>
        <span class="value">{{ formatNum(data.shellSideHTC) }} W/(m²·K)</span>
      </div>
      <div class="result-item">
        <span class="label">总换热系数</span>
        <span class="value" style="color: #1890ff; font-size: 15px">{{ formatNum(data.overallHTC) }} W/(m²·K)</span>
      </div>
      <div class="result-item">
        <span class="label">所需换热面积</span>
        <span class="value">{{ data.requiredArea.toFixed(2) }} m²</span>
      </div>
      <div class="result-item">
        <span class="label">实际换热面积</span>
        <span class="value">{{ data.actualArea.toFixed(2) }} m²</span>
      </div>
      <div class="result-item">
        <span class="label">面积裕度</span>
        <span class="value" :class="data.areaMargin > 0 ? 'ok' : 'warning'">{{ data.areaMargin.toFixed(1) }}%</span>
      </div>
    </div>
  </el-card>
  <el-card class="result-card" shadow="hover" v-else>
    <el-empty description="点击「开始计算」按钮查看热力计算结果" :image-size="80" />
  </el-card>
</template>

<script setup lang="ts">
import type { ThermalResult } from '@/engine'

defineProps<{
  data: ThermalResult | null
}>()

function formatNum(v: number): string {
  if (v >= 1e6 || (v > 0 && v < 0.01)) return v.toExponential(1)
  if (v >= 10000) return v.toFixed(0)
  return v.toFixed(1)
}

function formatHeatLoad(v: number): string {
  if (v >= 1e6) return (v / 1e6).toFixed(2) + ' MW'
  if (v >= 1e3) return (v / 1e3).toFixed(1) + ' kW'
  return v.toFixed(0) + ' W'
}
</script>
