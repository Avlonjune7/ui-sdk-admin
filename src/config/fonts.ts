export const fonts = ['geist', 'manrope', 'system'] as const

// Keep complete class names visible to Tailwind's source scanner.
export const fontOptions = {
  geist: { label: 'Geist Sans', className: 'font-geist' },
  manrope: { label: 'Manrope', className: 'font-manrope' },
  system: { label: 'System', className: 'font-system' },
} as const
