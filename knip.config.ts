import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  ignore: ['src/tanstack-table.d.ts'],
  ignoreIssues: { 'src/components/ui/**': ['exports', 'types'] },
}

export default config
