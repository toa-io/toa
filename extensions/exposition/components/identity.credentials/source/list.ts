import type { Call } from '@toa.io/core/types'
import type { Operation } from '@toa.io/bridges.node'

export class Computation implements Operation {
  private basic: Basic = undefined as unknown as Basic
  private federation: Federation = undefined as unknown as Federation
  private passkeys: Passkeys = undefined as unknown as Passkeys

  public mount(context: Context): void {
    this.basic = context.remote.identity.basic
    this.federation = context.remote.identity.federation

    this.passkeys = context.remote.identity.passkeys
  }

  public async execute(input: Input): Promise<Output> {
    const request = { input }

    const [basic, federationObjects, passkeyObjects] = await Promise.all([
      this.basic.info(request),
      this.federation.list(request),
      this.passkeys.list(request)
    ])

    const federation = federationObjects.map(({ id, iss, CREATED }) => ({
      id,
      iss,
      CREATED
    }))

    const passkeys = passkeyObjects.map(({ id, kid, aid, synced, label, CREATED }) => ({
      id,
      kid,
      aid,
      synced,
      label,
      CREATED
    }))

    return { basic, federation, passkeys }
  }
}

interface Input {
  authority: string
  identity: string
}

interface BasicCredential {
  username: string
}

interface FederationCredential {
  id: string
  iss: string
  CREATED: number
}

interface PasskeyCredential {
  id: string
  kid: string
  aid: string
  synced: boolean
  label?: string
  CREATED: number
}

interface Output {
  basic: BasicCredential | null
  federation: FederationCredential[]
  passkeys: PasskeyCredential[]
}

interface Context {
  remote: {
    identity: {
      basic: Basic
      federation: Federation
      passkeys: Passkeys
    }
  }
}

interface Basic {
  info: Call<BasicCredential | null, Input>
}

interface Federation {
  list: Call<FederationCredential[], Input>
}

interface Passkeys {
  list: Call<PasskeyCredential[], Input>
}
