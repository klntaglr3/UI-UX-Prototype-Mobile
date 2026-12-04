export function versionPath(path) {
  const match = window.location.pathname.match(/^\/(v1|v2)(?:\/|$)/)
  const version = match ? match[1] : 'v1'
  return `/${version}${path.startsWith('/') ? path : `/${path}`}`
}
