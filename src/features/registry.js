import Version1App from './chw/v1/App'
import Version2App from './chw/v2/App'

export const features = [
  {
    id: 'chw',
    title: 'Community Health Worker',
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
