<template>
  <el-card class="geometry-panel" shadow="hover">
    <div class="section-title">结构参数</div>
    <el-form :model="model" label-width="140px" label-position="left" size="default">
      <el-form-item label="换热管外径 (mm)">
        <el-select v-model="model.tubeOD" style="width: 100%">
          <el-option :value="14" label="Φ14" />
          <el-option :value="19" label="Φ19 (常用)" />
          <el-option :value="25" label="Φ25" />
          <el-option :value="32" label="Φ32" />
          <el-option :value="38" label="Φ38" />
        </el-select>
      </el-form-item>
      <el-form-item label="换热管壁厚 (mm)">
        <el-select v-model="model.tubeWT" style="width: 100%">
          <el-option :value="1.5" label="1.5" />
          <el-option :value="2.0" label="2.0 (常用)" />
          <el-option :value="2.5" label="2.5" />
          <el-option :value="3.0" label="3.0" />
        </el-select>
      </el-form-item>
      <el-form-item label="换热管长度 (mm)">
        <el-select v-model="model.tubeLength" style="width: 100%">
          <el-option :value="1500" label="1500" />
          <el-option :value="2000" label="2000" />
          <el-option :value="2500" label="2500" />
          <el-option :value="3000" label="3000 (常用)" />
          <el-option :value="4500" label="4500" />
          <el-option :value="6000" label="6000" />
          <el-option :value="9000" label="9000" />
        </el-select>
      </el-form-item>
      <el-form-item label="管间距 (mm)">
        <el-input-number v-model="model.tubePitch" :min="10" :max="100" :step="1" style="width: 100%" />
      </el-form-item>
      <el-form-item label="布管角度">
        <el-select v-model="model.layoutAngle" style="width: 100%">
          <el-option :value="30" label="30° (三角形)" />
          <el-option :value="45" label="45° (转角正方形)" />
          <el-option :value="60" label="60° (转角三角形)" />
          <el-option :value="90" label="90° (正方形)" />
        </el-select>
      </el-form-item>
      <el-form-item label="折流板缺口 (%)">
        <el-slider v-model="model.baffleCut" :min="15" :max="45" :step="1" show-input />
      </el-form-item>
      <el-form-item label="折流板间距 (mm)">
        <el-input-number v-model="model.baffleSpacing" :min="50" :max="2000" :step="10" style="width: 100%" />
      </el-form-item>
      <el-form-item label="管程数">
        <el-select v-model="model.tubePasses" style="width: 100%">
          <el-option :value="1" label="1" />
          <el-option :value="2" label="2 (常用)" />
          <el-option :value="4" label="4" />
          <el-option :value="6" label="6" />
          <el-option :value="8" label="8" />
        </el-select>
      </el-form-item>
      <el-form-item label="壳程数">
        <el-select v-model="model.shellPasses" style="width: 100%">
          <el-option :value="1" label="1 (常用)" />
          <el-option :value="2" label="2" />
          <el-option :value="3" label="3" />
          <el-option :value="4" label="4" />
        </el-select>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup lang="ts">
import type { GeometryInput } from '@/engine'

const model = defineModel<GeometryInput>({ required: true })
</script>

<style scoped lang="scss">
:deep(.el-form-item) {
  margin-bottom: 10px;
}

:deep(.el-form-item__label) {
  font-size: 13px;
}
</style>
