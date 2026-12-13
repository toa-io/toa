export function transition({ claims }, entry) {
  entry.name = claims.name
  entry.picture = claims.picture
  entry.received = Object.keys(claims).sort()
  entry.links++
}
