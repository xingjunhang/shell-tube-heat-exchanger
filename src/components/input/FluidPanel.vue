<template>
  <el-card class="fluid-panel" shadow="hover">
    <div class="section-title">{{ title }}</div>
    <el-form :model="model" label-width="120px" label-position="left" size="default">
      <el-form-item label="介质名称">
        <el-input v-model="model.name" placeholder="如水、蒸汽、油等" />
      </el-form-item>
      <el-form-item label="进口温度 (℃)">
        <el-input-number v-model="model.inletTemp" :precision="1" :step="10" style="width: 100%" />
      </el-form-item>
      <el-form-item label="出口温度 (℃)">
        <el-input-number v-model="model.outletTemp" :precision="1" :step="10" style="width: 100%" />
      </el-form-item>
      <el-form-item label="质量流量 (kg/s)">
        <el-input-number v-model="model.flowRate" :precision="3" :step="1" :min="0" style="width: 100%" />
      </el-form-item>
      <el-divider content-position="left">物性参数</el-divider>
      <el-form-item label="密度 (kg/m³)">
        <el-input-number v-model="model.density" :precision="1" :step="10" :min="0.1" style="width: 100%" />
      </el-form-item>
      <el-form-item label="动力粘度 (Pa·s)">
        <el-input-number v-model="model.viscosity" :precision="6" :step="0.0001" :min="0" style="width: 100%" />
      </el-form-item>
      <el-form-item label="比热 J/(kg·K)">
        <el-input-number v-model="model.specificHeat" :precision="0" :step="100" :min="1" style="width: 100%" />
      </el-form-item>
      <el-form-item label="导热系数 W/(m·K)">
        <el-input-number v-model="model.thermalConductivity" :precision="3" :step="0.1" :min="0.001" style="width: 100%" />
      </el-form-item>
      <el-form-item label="污垢热阻 m²·K/W">
        <el-input-number v-model="model.foulingResistance" :precision="6" :step="0.0001" :min="0" style="width: 100%" />
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup lang="ts">
import type { FluidInput } from '@/engine'

defineProps<{
  title: string
}>()

const model = defineModel<FluidInput>({ required: true })
</script>

<style scoped lang="scss">
.fluid-panel {
  .el-divider {
    margin: 12px 0;
  }
}

:deep(.el-form-item) {
  margin-bottom: 10px;
}

:deep(.el-form-item__label) {
  font-size: 13px;
}
</style>
