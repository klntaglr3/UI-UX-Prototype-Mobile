// Source of truth for the solution filter. Mirrors the enov8tive site menu.
export const solutions = [
  // Community Intelligence
  { id: 'ci', name: 'CI', group: 'Community Intelligence', desc: 'Community Intelligence' },
  // Mobile Apps
  { id: 'md', name: 'MD', group: 'Mobile Apps' },
  { id: 'health', name: 'HEALTH', group: 'Mobile Apps' },
  { id: 'care', name: 'CARE', group: 'Mobile Apps' },
  { id: 'px', name: 'PX', group: 'Mobile Apps' },
  { id: 'chatme', name: 'ChatMe', group: 'Mobile Apps' },
  // Healthcare Facilities
  { id: 'clinic', name: 'CLINIC', group: 'Facilities · Primary Care' },
  { id: 'phc', name: 'PHC', group: 'Facilities · Primary Care' },
  { id: 'opt', name: 'OPt', group: 'Healthcare Facilities · Secondary Care' },
  { id: 'flex', name: 'FLEX', group: 'Healthcare Facilities · Secondary Care' },
  { id: 'acute', name: 'ACUTE', group: 'Facilities · Tertiary Care' },
  // Ancillary Services
  { id: 'lab', name: 'LAB', group: 'Ancillary Services' },
  { id: 'rx', name: 'RX', group: 'Ancillary Services' },
  { id: 'dialysis', name: 'DIALYSIS', group: 'Ancillary Services' },
  // Integrated Administration Support
  { id: 'ba', name: 'BA', group: 'Administration Support' },
  { id: 'sentry', name: 'SENTRY', group: 'Administration Support' },
  { id: 'payroll', name: 'PAYROLL', group: 'Administration Support' },
  { id: 'hr', name: 'HR', group: 'Administration Support' },
]

export const solutionById = Object.fromEntries(solutions.map((s) => [s.id, s]))
export const solutionLabel = (id) => (solutionById[id] ? `enov8tive${solutionById[id].name}` : '')

export const solutionGroups = solutions.reduce((acc, s) => {
  const group = acc.find((g) => g.label === s.group)
  if (group) group.items.push(s)
  else acc.push({ label: s.group, items: [s] })
  return acc
}, [])