import { lazy } from 'react'

const Version1App = lazy(() => import('./features/chw/mobile/v1/index.jsx'))
const Version2App = lazy(() => import('./features/chw/mobile/v2/index.jsx'))
const Enov8tiveV2DesktopApp = lazy(() => import('./features/enov8tive-v2/desktop/index.jsx'))
const Enov8tiveV2MobileApp = lazy(() => import('./features/enov8tive-v2/mobile/index.jsx'))
const Yakap2DesktopApp = lazy(() => import('./features/yakap-2/desktop/index.jsx'))

const files = import.meta.glob('./assets/solutions/e8*.svg', {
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

export const solutions = [
  { id: 'ci', slug: 'community-intelligence', name: 'CI', group: 'Community Intelligence', desc: 'Community Intelligence' },
  { id: 'enov8tive-v2', slug: 'enov8tive-v2', name: 'V2', group: 'Mobile Apps' },
  { id: 'yakap-2', slug: 'yakap-2', name: 'YAKAP 2.0', group: 'Mobile Apps' },
  { id: 'md', name: 'MD', group: 'Mobile Apps' },
  { id: 'health', name: 'HEALTH', group: 'Mobile Apps' },
  { id: 'care', name: 'CARE', group: 'Mobile Apps' },
  { id: 'px', name: 'PX', group: 'Mobile Apps' },
  { id: 'chatme', name: 'ChatMe', group: 'Mobile Apps' },
  { id: 'clinic', name: 'CLINIC', group: 'Facilities · Primary Care' },
  { id: 'phc', name: 'PHC', group: 'Facilities · Primary Care' },
  { id: 'opt', name: 'OPt', group: 'Healthcare Facilities · Secondary Care' },
  { id: 'flex', name: 'FLEX', group: 'Healthcare Facilities · Secondary Care' },
  { id: 'acute', name: 'ACUTE', group: 'Facilities · Tertiary Care' },
  { id: 'lab', name: 'LAB', group: 'Ancillary Services' },
  { id: 'rx', name: 'RX', group: 'Ancillary Services' },
  { id: 'dialysis', name: 'DIALYSIS', group: 'Ancillary Services' },
  { id: 'ba', name: 'BA', group: 'Administration Support' },
  { id: 'sentry', name: 'SENTRY', group: 'Administration Support' },
  { id: 'payroll', name: 'PAYROLL', group: 'Administration Support' },
  { id: 'hr', name: 'HR', group: 'Administration Support' },
]

export const solutionById = Object.fromEntries(solutions.map((solution) => [solution.id, solution]))
export const solutionLabel = (id) => (solutionById[id] ? `enov8tive${solutionById[id].name}` : '')
const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const solutionSlug = (id) => solutionById[id]?.slug || slugify(solutionById[id]?.name || id)

export function solutionVersionPath(solutionId, versionId, path = '') {
  const base = `/${solutionSlug(solutionId)}/${versionId}`
  return path ? `${base}/${path.replace(/^\/+/, '')}` : base
}

export const solutionGroups = solutions.reduce((groups, solution) => {
  const group = groups.find((item) => item.label === solution.group)
  if (group) group.items.push(solution)
  else groups.push({ label: solution.group, items: [solution] })
  return groups
}, [])

export const features = [
  {
    id: 'enov8tive-v2',
    title: 'enov8tive V2',
    solution: 'enov8tive-v2',
    platform: 'both',
    updated: '2026-12-16',
    tone: 'cyan',
    versions: [
      {
        id: 'desktop',
        label: 'Desktop',
        description: 'Desktop home dashboard preview.',
        path: '/enov8tive-v2/desktop',
        component: Enov8tiveV2DesktopApp,
      },
      {
        id: 'mobile',
        label: 'Mobile',
        description: 'Standalone mobile prototype.',
        path: '/enov8tive-v2/mobile',
        component: Enov8tiveV2MobileApp,
      },
    ],
  },
  {
    id: 'yakap-2',
    title: 'Enov8tive Desktop',
    solution: 'yakap-2',
    platform: 'desktop',
    updated: '2026-12-22',
    tone: 'cyan',
    versions: [
      {
        id: 'desktop',
        label: 'Desktop',
                description: 'Enov8tive desktop preview.',
        path: '/yakap-2/desktop',
        component: Yakap2DesktopApp,
      },
    ],
  },
  {
    id: 'chw',
    title: 'Community Intelligence',
    solution: 'ci',
    platform: 'mobile',
    updated: '2026-12-07',
    tone: 'cyan',
    versions: [
      {
        id: 'v1',
        label: 'Version 1',
        tag: 'current', // ito ang sinusundin ng team
        description: 'Patient records, intake, vitals, and referrals.',
        path: solutionVersionPath('ci', 'v1'),
        component: Version1App,
      },
      {
        id: 'v2',
        label: 'Version 2',
        tag: 'pending', // hindi pa approved
        description: 'Redesigned home, patients, households, and surveys.',
        path: solutionVersionPath('ci', 'v2'),
        component: Version2App,
      },
    ],
  },
]

export function versionPath(path) {
  const suffix = path ? (path.startsWith('/') ? path : `/${path}`) : ''
  const standaloneBase = '/enov8tive-v2'
  const standaloneLayouts = [`${standaloneBase}/mobile`, `${standaloneBase}/desktop`]
  const activeLayout = standaloneLayouts.find((base) =>
    window.location.pathname === base || window.location.pathname.startsWith(`${base}/`),
  )

  if (activeLayout) {
    return `${activeLayout}${suffix}`
  }

  if (window.location.pathname === standaloneBase || window.location.pathname.startsWith(`${standaloneBase}/`)) {
    return `${standaloneBase}/mobile${suffix}`
  }

  const match = window.location.pathname.match(/^\/(?:([^/]+)\/)?(v1|v2)(?:\/|$)/)
  const routeFeature = match?.[1]
    ? features.find((feature) => solutionSlug(feature.solution) === match[1])
    : null
  const feature = routeFeature || features.find((item) => item.solution === 'ci') || features[0]
  const version = match?.[2] || 'v1'
  const base = feature?.versions.find((item) => item.id === version)?.path
    || solutionVersionPath(feature?.solution || 'ci', version)
  return `${base}${suffix}`
}
