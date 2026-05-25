<template>
  <header class="app-header">
    <div class="header-title">
      <h1>管壳式换热器设计计算</h1>
      <span class="header-subtitle">GB/T 151 标准</span>
    </div>
    <div class="header-actions">
      <el-button type="primary" :icon="Check" @click="$emit('calculate')">开始计算</el-button>
      <el-button type="success" :icon="Download" @click="$emit('export')">导出报告</el-button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { Check, Download } from '@element-plus/icons-vue'

defineEmits<{
  calculate: []
  export: []
}>()
</script>

<style scoped lang="scss">
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 56px;
  background: linear-gradient(135deg, #1890ff, #096dd9);
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  flex-shrink: 0;
  z-index: 10;
}

.header-title {
  display: flex;
  align-items: baseline;
  gap: 12px;

  h1 {
    font-size: 18px;
    font-weight: 600;
    letter-spacing: 1px;
  }

  .header-subtitle {
    font-size: 12px;
    opacity: 0.8;
  }
}

.header-actions {
  display: flex;
  gap: 8px;
}
</style>
