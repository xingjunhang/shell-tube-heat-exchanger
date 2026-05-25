import type { FluidInput, GeometryInput, CalcResults } from './types'

function formatNum(v: number, decimals = 2): string {
  if (Math.abs(v) >= 1e6 || (Math.abs(v) < 1e-3 && v !== 0)) {
    return v.toExponential(decimals)
  }
  return v.toFixed(decimals)
}

function fluidToRows(fluid: FluidInput, label: string): string {
  return `
    <tr><td colspan="2"><strong>${label}</strong></td></tr>
    <tr><td>介质名称</td><td>${fluid.name}</td></tr>
    <tr><td>进口温度</td><td>${fluid.inletTemp} ℃</td></tr>
    <tr><td>出口温度</td><td>${fluid.outletTemp} ℃</td></tr>
    <tr><td>质量流量</td><td>${fluid.flowRate} kg/s</td></tr>
    <tr><td>密度</td><td>${fluid.density} kg/m³</td></tr>
    <tr><td>动力粘度</td><td>${formatNum(fluid.viscosity)} Pa·s</td></tr>
    <tr><td>比热</td><td>${fluid.specificHeat} J/(kg·K)</td></tr>
    <tr><td>导热系数</td><td>${fluid.thermalConductivity} W/(m·K)</td></tr>
    <tr><td>污垢热阻</td><td>${formatNum(fluid.foulingResistance)} m²·K/W</td></tr>
  `
}

function geomToRows(geom: GeometryInput): string {
  return `
    <tr><td colspan="2"><strong>结构参数</strong></td></tr>
    <tr><td>换热管外径</td><td>${geom.tubeOD} mm</td></tr>
    <tr><td>换热管壁厚</td><td>${geom.tubeWT} mm</td></tr>
    <tr><td>换热管长度</td><td>${geom.tubeLength} mm</td></tr>
    <tr><td>管间距</td><td>${geom.tubePitch} mm</td></tr>
    <tr><td>布管角度</td><td>${geom.layoutAngle}°</td></tr>
    <tr><td>折流板缺口</td><td>${geom.baffleCut}%</td></tr>
    <tr><td>折流板间距</td><td>${geom.baffleSpacing} mm</td></tr>
    <tr><td>管程数</td><td>${geom.tubePasses}</td></tr>
    <tr><td>壳程数</td><td>${geom.shellPasses}</td></tr>
  `
}

export function generateReportHTML(
  shell: FluidInput,
  tube: FluidInput,
  geom: GeometryInput,
  results: CalcResults
): string {
  const t = results.thermal
  const s = results.structural
  const p = results.pressureDrop

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>管壳式换热器设计计算报告</title>
  <style>
    body { font-family: "SimSun", "Microsoft YaHei", serif; max-width: 800px; margin: auto; padding: 20px; color: #333; }
    h1 { text-align: center; border-bottom: 2px solid #1890ff; padding-bottom: 10px; }
    h2 { color: #1890ff; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-top: 24px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0; }
    td, th { border: 1px solid #ddd; padding: 6px 10px; text-align: left; }
    th { background: #f0f5ff; }
    .footer { text-align: center; margin-top: 30px; color: #999; font-size: 12px; }
    .warning { color: #e74c3c; }
    .ok { color: #27ae60; }
  </style>
</head>
<body>
  <h1>管壳式换热器设计计算报告</h1>
  <p>生成日期：${new Date().toLocaleDateString('zh-CN')}</p>

  <h2>一、输入参数</h2>
  <table>
    ${fluidToRows(shell, '壳程流体')}
    ${fluidToRows(tube, '管程流体')}
    ${geomToRows(geom)}
  </table>

  <h2>二、热力计算结果</h2>
  <table>
    <tr><td>热负荷</td><td>${formatNum(t.heatLoad / 1000)} kW</td></tr>
    <tr><td>热平衡偏差</td><td class="${t.heatBalanceError > 5 ? 'warning' : 'ok'}">${formatNum(t.heatBalanceError)}%</td></tr>
    <tr><td>对数平均温差 (LMTD)</td><td>${formatNum(t.lmtd)} ℃</td></tr>
    <tr><td>LMTD 修正系数</td><td>${formatNum(t.lmtdCorrectionFactor)}</td></tr>
    <tr><td>管程流速</td><td>${formatNum(t.tubeSideVelocity)} m/s</td></tr>
    <tr><td>壳程流速</td><td>${formatNum(t.shellSideVelocity)} m/s</td></tr>
    <tr><td>管程雷诺数</td><td>${formatNum(t.tubeSideRe, 0)}</td></tr>
    <tr><td>壳程雷诺数</td><td>${formatNum(t.shellSideRe, 0)}</td></tr>
    <tr><td>管程换热系数</td><td>${formatNum(t.tubeSideHTC)} W/(m²·K)</td></tr>
    <tr><td>壳程换热系数</td><td>${formatNum(t.shellSideHTC)} W/(m²·K)</td></tr>
    <tr><td>总换热系数</td><td>${formatNum(t.overallHTC)} W/(m²·K)</td></tr>
    <tr><td>所需换热面积</td><td>${formatNum(t.requiredArea)} m²</td></tr>
    <tr><td>实际换热面积</td><td>${formatNum(t.actualArea)} m²</td></tr>
    <tr><td>面积裕度</td><td class="${t.areaMargin > 0 ? 'ok' : 'warning'}">${formatNum(t.areaMargin)}%</td></tr>
  </table>

  <h2>三、结构参数计算结果</h2>
  <table>
    <tr><td>换热管数量</td><td>${s.tubeCount}</td></tr>
    <tr><td>壳体内径</td><td>${s.shellID} mm</td></tr>
    <tr><td>管束直径</td><td>${s.bundleDiameter} mm</td></tr>
    <tr><td>管束与壳体间隙</td><td>${s.tubeBundleGap} mm</td></tr>
    <tr><td>折流板数量</td><td>${s.baffleCount}</td></tr>
  </table>

  <h2>四、压降计算结果</h2>
  <table>
    <tr><td>管程压降</td><td>${formatNum(p.tubeSideDP / 1000)} kPa</td></tr>
    <tr><td>壳程压降</td><td>${formatNum(p.shellSideDP / 1000)} kPa</td></tr>
    <tr><td>管程摩擦因子</td><td>${formatNum(p.tubeFrictionFactor, 4)}</td></tr>
    <tr><td>壳程摩擦因子</td><td>${formatNum(p.shellFrictionFactor, 4)}</td></tr>
  </table>

  <div class="footer">本报告由管壳式换热器设计计算软件自动生成，仅供参考。</div>
</body>
</html>`
}

export function exportPDF(_html: string): void {
  // PDF export is handled in CalculatorView.vue via html2pdf.js dynamic import
}
