import type { Passkey } from './types/index.ts'

export async function transition(input: Input, entry: Passkey): Promise<void> {
  entry.wrapped = input.wrapped
}

interface Input {
  wrapped: string
}
