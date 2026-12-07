/** Raised by a bump alone: the other transitions carry no increment. */
export const condition = (event) => event.trailers?.inc !== undefined

export const payload = (event) => {
  return {
    id: event.state.id,
    inc: event.trailers.inc
  }
}
