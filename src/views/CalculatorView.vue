<template>
  <div class="app-layout">
    <AppHeader @calculate="runCalculation" @export="exportPDF" />
    <main class="app-main">
      <aside class="input-panel">
        <FluidPanel title="壳程流体" v-model="shellFluid" />
        <FluidPanel title="管程流体" v-model="tubeFluid" />
        <GeometryPanel v-model="geometry" />
      </aside>
      <section class="results-panel">
        <ThermalResults :data="results?.thermal ?? null" />
        <StructuralResults :data="results?.structural ?? null" />
        <PressureDropResults :data="results?.pressureDrop ?? null" />
      </section>
    </main>
    <AppFooter />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { FluidInput, GeometryInput, CalcResults } from '@/engine'
import { calculateThermal, calculateStructural, calculatePressureDrop, generateReportHTML } from '@/engine'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import FluidPanel from '@/components/input/FluidPanel.vue'
import GeometryPanel from '@/components/input/GeometryPanel.vue'
import ThermalResults from '@/components/results/ThermalResults.vue'
import StructuralResults from '@/components/results/StructuralResults.vue'
import PressureDropResults from '@/components/results/PressureDropResults.vue'

const shellFluid = reactive<FluidInput>({
  name: '热水',
  inletTemp: 90,
  outletTemp: 70,
  flowRate: 10,
  density: 971.8,
  viscosity: 0.000355,
  specificHeat: 4195,
  thermalConductivity: 0.674,
  foulingResistance: 0.00017,
})

const tubeFluid = reactive<FluidInput>({
  name: '冷水',
  inletTemp: 25,
  outletTemp: 50,
  flowRate: 8,
  density: 992.2,
  viscosity: 0.000653,
  specificHeat: 4174,
  thermalConductivity: 0.635,
  foulingResistance: 0.00017,
})

const geometry = reactive<GeometryInput>({
  tubeOD: 19,
  tubeWT: 2.0,
  tubeLength: 3000,
  tubePitch: 25,
  layoutAngle: 30,
  baffleCut: 25,
  baffleSpacing: 200,
  tubePasses: 2,
  shellPasses: 1,
})

const results = ref<CalcResults | null>(null)

function validateInputs(): boolean {
  const errors: string[] = []
  for (const [label, f] of [['壳程', shellFluid], ['管程', tubeFluid]] as const) {
    if (!f.name) errors.push(`${label}: 请输入介质名称`)
    if (f.flowRate <= 0) errors.push(`${label}: 质量流量需大于 0`)
    if (f.density <= 0) errors.push(`${label}: 密度需大于 0`)
    if (f.viscosity <= 0) errors.push(`${label}: 粘度需大于 0`)
    if (f.specificHeat <= 0) errors.push(`${label}: 比热需大于 0`)
    if (f.thermalConductivity <= 0) errors.push(`${label}: 导热系数需大于 0`)
  }
  if (geometry.tubeOD <= geometry.tubeWT * 2) errors.push('壁厚不能大于等于外径的 1/2')
  if (geometry.tubeLength <= 0) errors.push('换热管长度需大于 0')
  if (geometry.tubePitch <= geometry.tubeOD) errors.push('管间距需大于换热管外径')
  if (geometry.tubePasses <= 0) errors.push('管程数需大于 0')

  if (errors.length > 0) {
    errors.forEach(e => ElMessage.warning(e))
    return false
  }
  return true
}

function runCalculation() {
  if (!validateInputs()) return

  const thermal = calculateThermal(shellFluid, tubeFluid, geometry)
  const structural = calculateStructural(thermal, geometry)
  const pressureDrop = calculatePressureDrop(shellFluid, tubeFluid, geometry, thermal, structural)

  // Update actual area from structural
  const d_o = geometry.tubeOD / 1000
  const L = geometry.tubeLength / 1000
  const actualArea = structural.tubeCount * Math.PI * d_o * L
  thermal.actualArea = actualArea
  thermal.areaMargin = (actualArea - thermal.requiredArea) / thermal.requiredArea * 100

  results.value = { thermal, structural, pressureDrop }
  ElMessage.success('计算完成')
}

async function exportPDF() {
  if (!results.value) {
    ElMessage.warning('请先点击「开始计算」')
    return
  }
  const html = generateReportHTML(shellFluid, tubeFluid, geometry, results.value)

  // Dynamically import html2pdf
  const html2pdf = (await import('html2pdf.js')).default
  const opt = {
    margin: [10, 10, 10, 10] as [number, number, number, number],
    filename: `换热器计算报告_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '')}.pdf`,
    image: { type: 'jpeg' as const, quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const },
  }
  html2pdf().set(opt).from(html).save()
  ElMessage.success('报告导出成功')
}
</script>
