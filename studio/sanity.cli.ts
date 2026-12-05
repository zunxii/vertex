import {defineCliConfig} from 'sanity/cli'
import {dataset, projectId} from './env'

export default defineCliConfig({
  api: {projectId, dataset},
  deployment: {autoUpdates: true},
  typegen: {
    path: '../sanity/lib/queries.ts',
    schema: 'schema.json',
    generates: '../sanity/types.ts',
  },
})
