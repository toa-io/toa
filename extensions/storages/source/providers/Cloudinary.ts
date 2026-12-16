import { basename, dirname, join } from 'node:path'
import { Readable } from 'node:stream'
import { v2 as cloudinary } from 'cloudinary'
import { console } from 'openspan'
import { Provider } from '../Provider.ts'
import { secrets } from '@toa.io/definitions/extensions.storages'
import { ERR_NOT_FOUND } from '../errors.ts'
import type { Maybe } from '@toa.io/core/types'
import type { Metadata, Stream } from '../Entry.ts'
import type { Secret, Secrets } from '../Secrets.ts'
import type { ReadableStream } from 'node:stream/web'
import type { ConfigOptions, TransformationOptions, UploadApiOptions } from 'cloudinary'

export type CloudinarySecrets = Secrets<'API_KEY' | 'API_SECRET'>

export class Cloudinary extends Provider<CloudinaryOptions> {
  public static override readonly SECRETS: readonly Secret[] = secrets.cloudinary

  private readonly type: StorageType
  private readonly eager: TransformationOptions[] = []
  private readonly transformations: Transformation[] = []
  private readonly config: ConfigOptions
  private readonly prefix: string

  public constructor(options: CloudinaryOptions, secrets?: CloudinarySecrets) {
    super(options, secrets)

    this.type = options.type

    if (options.eager !== undefined) this.eager = options.eager

    if (options.transformations !== undefined)
      this.transformations = options.transformations.map((transformation) => {
        const { extension, ...rest } = transformation

        let expression = extension

        if (!extension.startsWith('^')) expression = '^' + extension

        if (!extension.endsWith('$')) expression = expression + '$'

        return {
          extension: new RegExp(expression),
          ...rest
        }
      })

    this.config = {
      cloud_name: options.environment,
      api_key: secrets!.API_KEY,
      api_secret: secrets!.API_SECRET
    }

    this.prefix = options.prefix ?? '/'
  }

  public async get(path: string, options?: GetOptions): Promise<Maybe<Stream>> {
    const headers: Record<string, string> = {}

    if (options?.range !== undefined) headers.range = options.range

    if (options?.agent !== undefined) headers['user-agent'] = options.agent

    const response = await this.fetch(path, { method: 'GET', headers })

    if (response instanceof Error) return ERR_NOT_FOUND

    const metadata = this.metadata(response)

    return {
      stream: Readable.fromWeb(response.body as ReadableStream),
      ...metadata
    }
  }

  public async head(path: string): Promise<Maybe<Metadata>> {
    const response = await this.fetch(path, { method: 'HEAD' })

    if (response instanceof Error) return ERR_NOT_FOUND

    return this.metadata(response)
  }

  public async put(path: string, stream: Readable): Promise<void> {
    const id = basename(path)
    const folder = join(this.prefix, dirname(path))

    await new Promise((resolve, reject) => {
      const options: UploadApiOptions = {
        public_id: id,
        folder,
        eager: this.eager,
        resource_type: this.type
      }

      console.debug('Uploading to Cloudinary', { path, options })

      stream.pipe(
        this.cloudinary().uploader.upload_stream(options, (error, result) => {
          if (error !== undefined) reject(error)
          else resolve(result)
        })
      )

      stream.on('error', (e) => {
        console.error('Cloudinary stream error', { path, error: e })
        stream.destroy()

        reject(e)
      })
    })
  }

  public async commit(): Promise<void> {
    // metadata is read-only
  }

  public async delete(path: string): Promise<void> {
    const id = join(this.prefix, path)

    console.debug('Deleting from Cloudinary', { path: id })

    await this.cloudinary().uploader.destroy(id, {
      resource_type: this.type,
      invalidate: true
    })
  }

  public async move(from: string, to: string): Promise<void | Error> {
    const source = join(this.prefix, from)
    const target = join(this.prefix, to)

    try {
      await this.cloudinary().uploader.rename(source, target, {
        resource_type: this.type,
        overwrite: true
      })
    } catch (error: any) {
      if (error.http_code === 404) return ERR_NOT_FOUND
      else throw error
    }
  }

  private async fetch(
    path: string,
    options: RequestInit = { method: 'GET' }
  ): Promise<Maybe<Response>> {
    const url = this.address(path)

    if (url === null) return ERR_NOT_FOUND

    console.debug('Fetching from Cloudinary', {
      method: options.method,
      path,
      url
    })

    const response = await fetch(url, options).catch((e) => e)

    if (response instanceof Error || response.ok === false) {
      console.debug('Failed to fetch from Cloudinary', {
        url,
        status: response.status,
        message: response.message
      })

      return ERR_NOT_FOUND
    } else
      console.debug('Received response from Cloudinary', {
        url,
        status: response.status,
        headers: response.headers
      })

    return response
  }

  /**
   * Where Cloudinary delivers the file or a variant of it, by its extension as `get` reads one:
   * an address of what may not be there, which costs no request to make.
   */
  public override async url(path: string): Promise<Maybe<string>> {
    return this.address(path, true) ?? ERR_NOT_FOUND
  }

  private address(path: string, secure = false): string | null {
    const [base, transformation] = this.toTransformation(path)

    if (base === null) return null

    const id = join(this.prefix, base)

    return this.cloudinary().url(id, {
      resource_type: this.type,
      transformation,
      version: 2,
      secure,
      urlAnalytics: false
    })
  }

  private toTransformation(
    path: string
  ): [string | null, TransformationOptions[] | undefined] {
    if (this.transformations.length === 0) return [path, undefined]

    const [base, ...extensions] = path.split('.')
    const transformations: TransformationOptions[] = []

    let t = 0

    for (const extension of extensions) {
      let found = false

      for (t; t < this.transformations.length && !found; t++) {
        const {
          extension: regex,
          condition,
          transformation,
          optional
        } = this.transformations[t]

        const match = regex.exec(extension)

        // eslint-disable-next-line max-depth
        if (match === null)
          if (optional === true) continue
          else return [null, undefined]

        const options = Array.isArray(transformation) ? transformation : [transformation]
        const stages = options.map((stage) =>
          this.mapTransformation(stage, match.groups!)
        )

        found = true

        if (condition === undefined) transformations.push(...stages)
        else {
          transformations.push({ if: condition })
          transformations.push(...stages)
          transformations.push({ if: 'end' })
        }
      }

      if (!found) return [null, undefined]
    }

    for (t; t < this.transformations.length; t++)
      if (this.transformations[t].optional !== true) return [null, undefined]

    return [base, transformations]
  }

  private mapTransformation(
    options: Record<string, unknown>,
    groups: Record<string, string>
  ): TransformationOptions {
    return Object.fromEntries(
      Object.entries(options).map(([key, value]) => {
        if (typeof value !== 'string') return [key, value]

        if (value.startsWith('<') && value.endsWith('>'))
          value = groups[value.slice(1, -1)]

        if (key === 'zoom' && value !== undefined)
          value = Number.parseInt(value as string) / 100

        if (key === 'fetch_format' && value === 'jpeg') value = 'jpg'

        return [key, value]
      })
    )
  }

  private metadata(response: Response): Metadata {
    const size =
      response.headers.get('content-length') === null
        ? null
        : Number.parseInt(response.headers.get('content-length')!)

    const created = response.headers.get('date') ?? new Date().toISOString()
    const etag = response.headers.get('etag')
    const checksum = etag === null ? basename(response.url) : etag.slice(1, -1)
    const range = response.headers.get('content-range')

    return {
      type: response.headers.get('content-type')!,
      size,
      checksum,
      created,
      range: range ?? undefined,
      partial: response.status === 206,
      attributes: {
        url: response.url
      }
    }
  }

  private cloudinary(): typeof cloudinary {
    cloudinary.config(this.config)

    return cloudinary
  }
}

interface GetOptions {
  agent?: string
  range?: string
}

export interface CloudinaryOptions {
  environment: string
  type: StorageType
  prefix?: string
  eager?: TransformationOptions[]
  transformations?: TransformationDeclaration[]
}

type TransformationDeclaration = Omit<Transformation, 'extension'> & { extension: string }

interface Transformation {
  extension: RegExp
  condition?: string
  transformation: Record<string, unknown> | Array<Record<string, unknown>>
  optional?: boolean
}

type StorageType = 'image' | 'video'
