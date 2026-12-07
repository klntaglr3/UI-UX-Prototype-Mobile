// Auto-built from src/assets/solutions/e8*.svg  (e8CI.svg -> id "ci")
const files = import.meta.glob('../assets/solutions/e8*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

export const solutionLogo = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [
    path.split('/').pop().replace(/^e8/i, '').replace(/\.svg$/i, '').toLowerCase(),
    url,
  ]),
)

export const solutionAlt = (id) => (id ? `enov8tive${id.toUpperCase()}` : '')

export { solutionGroups, solutionLabel } from './chw/solutions'