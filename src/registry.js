import { lazy } from 'react'

const Version1App = lazy(() => import('./features/chw/mobile/v1/index.jsx'))
const Version2App = lazy(() => import('./features/chw/mobile/v2/index.jsx'))

const files = import.meta.glob('./shared/assets/solutions/e8*.svg', {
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
  { id: 'ci', name: 'CI', group: 'Community Intelligence', desc: 'Community Intelligence' },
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

export const solutionGroups = solutions.reduce((groups, solution) => {
  const group = groups.find((item) => item.label === solution.group)
  if (group) group.items.push(solution)
  else groups.push({ label: solution.group, items: [solution] })
  return groups
}, [])

export function versionPath(path) {
  const match = window.location.pathname.match(/^\/(v1|v2)(?:\/|$)/)
  const version = match ? match[1] : 'v1'
  return `/${version}${path.startsWith('/') ? path : `/${path}`}`
}

export const features = [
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
        description: 'Patient list, patient details, intake forms, and referral flow.',
        path: '/v1',
        component: Version1App,
      },
      {
        id: 'v2',
        label: 'Version 2',
        description: 'Refreshed patient list and detail screens.',
        path: '/v2',
        component: Version2App,
      },
    ],
  },
]
