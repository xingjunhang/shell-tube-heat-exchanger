<template>
  <el-card class="result-card" shadow="hover" v-if="data">
    <div class="section-title">结构参数计算结果</div>
    <div class="result-grid">
      <div class="result-item">
        <span class="label">换热管数量</span>
        <span class="value" style="color: #1890ff; font-size: 16px">{{ data.tubeCount }}</span>
      </div>
      <div class="result-item">
        <span class="label">壳体内径</span>
        <span class="value">{{ data.shellID.toFixed(1) }} mm</span>
      </div>
      <div class="result-item">
        <span class="label">管束直径</span>
        <span class="value">{{ data.bundleDiameter.toFixed(1) }} mm</span>
      </div>
      <div class="result-item">
        <span class="label">管束与壳体间隙</span>
        <span class="value">{{ data.tubeBundleGap.toFixed(1) }} mm</span>
      </div>
      <div class="result-item">
        <span class="label">折流板数量</span>
        <span class="value">{{ data.baffleCount }}</span>
      </div>
    </div>
  </el-card>
  <el-card class="result-card" shadow="hover" v-else>
    <el-empty description="点击「开始计算」按钮查看结构计算结果" :image-size="80" />
  </el-card>
</template>

<script setup lang="ts">
import type { StructuralResult } from '@/engine'

defineProps<{
  data: StructuralResult | null
}>()
</script>
