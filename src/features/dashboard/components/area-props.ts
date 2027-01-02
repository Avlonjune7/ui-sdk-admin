export function areaProps(dataKey: string) {
  const color = `var(--color-${dataKey})`
  return {
    dataKey,
    type: 'monotone' as const,
    stroke: color,
    strokeWidth: 1.5,
    fill: color,
    fillOpacity: 0.062,
    animationDuration: 250,
  }
}
