const studioProjectId = process.env.SANITY_STUDIO_PROJECT_ID
const studioDataset = process.env.SANITY_STUDIO_DATASET

if (!studioProjectId || !studioDataset) {
  throw new Error('Set SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET in the Studio environment.')
}

export const projectId = studioProjectId
export const dataset = studioDataset
export const apiVersion = '2026-12-05'
