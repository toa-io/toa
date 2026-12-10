// Written by `toa types`. Every run rewrites it.
// What a manifest does not state belongs in a file of your own.


export type ListInput = {
  authority: string
  identity: string
}

export type ListOutput = {
  basic: {
    username: string
  } | null
  federation: Array<{
    id: string
    iss: string
    CREATED: number
  }>
  passkeys: Array<{
    id: string
    kid: string
    aid: string
    synced: boolean
    label?: string
    CREATED: number
  }>
}

export interface Component {
  list: (request: { input: ListInput, task?: boolean }) => Promise<ListOutput>
}
