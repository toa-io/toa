import { match } from 'matchacho'
import { console } from 'openspan'
import * as http from './HTTP/index.ts'
import { Exception as HTTPException } from './HTTP/index.ts'
import type { Exception } from '@toa.io/core'

export function rethrow(exception: Exception | HTTPException): void {
  if (exception instanceof HTTPException) throw exception

  // see /runtime/core/src/exceptions.js
  throw match(
    exception.code,
    badRequest,
    () => new http.BadRequest(exception.message),
    CORE_EXCEPTIONS.StateNotFound,
    NOT_FOUND,
    CORE_EXCEPTIONS.StatePrecondition,
    PRECONDITION_FAILED,
    // a stream token names a point the storage no longer holds
    CORE_EXCEPTIONS.StateHistory,
    GONE,
    // a read of changes the storage was not keeping up with
    CORE_EXCEPTIONS.StateBehind,
    SERVICE_UNAVAILABLE,
    CORE_EXCEPTIONS.Duplicate,
    CONFLICT,
    CORE_EXCEPTIONS.StateConcurrency,
    CONFLICT,
    CORE_EXCEPTIONS.EntityGuard,
    CONFLICT,
    // nothing holds the name the route carried
    CORE_EXCEPTIONS.Addressee,
    NOT_FOUND,
    // the process holding it did not answer in time
    CORE_EXCEPTIONS.Abandoned,
    GATEWAY_TIMEOUT,
    // nothing answered at the address of the component a streamed call was made to
    CORE_EXCEPTIONS.Unreachable,
    SERVICE_UNAVAILABLE,
    () => {
      console.error('Request processing exception', exception)

      return exception
    }
  )
}

function badRequest(code: number): boolean {
  return (code >= 200 && code < 210) || code === 221
}

const NOT_FOUND = new http.NotFound()
const PRECONDITION_FAILED = new http.PreconditionFailed()
const GONE = new http.Gone()
const CONFLICT = new http.Conflict()
const GATEWAY_TIMEOUT = new http.GatewayTimeout()
const SERVICE_UNAVAILABLE = new http.ServiceUnavailable()

const CORE_EXCEPTIONS = {
  StateNotFound: 302,
  StatePrecondition: 303,
  StateHistory: 308,
  StateBehind: 309,
  StateConcurrency: 304,
  EntityGuard: 213,
  Duplicate: 306,
  Addressee: 403,
  Abandoned: 404,
  Unreachable: 407
}
