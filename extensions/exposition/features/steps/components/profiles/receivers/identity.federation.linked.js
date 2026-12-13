export function request({ identity, iss, claims }) {
  return { query: { id: identity }, input: { iss, claims } }
}
