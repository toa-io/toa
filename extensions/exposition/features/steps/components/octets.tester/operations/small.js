import { dirname } from 'node:path/posix'
import { Readable } from 'node:stream'

/**
 * Stores a smaller picture beside the entry, as the variant `.small` a storage that makes
 * variants would serve: `lenna.48x48.jpeg` of the storages' samples, which a component run from
 * a copy of its own cannot read from where they are.
 */
export async function effect(input, context) {
  const stream = Readable.from([Buffer.from(SMALL, 'base64')])
  // the path is the entry's, and the variant is stored beside it
  const entry = await context.storages.octets.put(dirname(input.path), stream, {
    id: input.entry.id + '.small'
  })

  return entry instanceof Error ? entry : null
}

const SMALL =
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQ8QEBUSFSkXFylXOjE6V1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1f/wAARCAAwADADAREAAhEBAxEB/8QAGQABAAMBAQAAAAAAAAAAAAAABgMEBwUA/8QAMRAAAgEDAgMGBQMFAAAAAAAAAQIDBAURACEGEjETIkFRYXEUgZGh8BWx0SMkYnLh/8QAGQEBAQEBAQEAAAAAAAAAAAAAAwIEAQAF/8QAIBEAAwEAAgICAwAAAAAAAAAAAAECESExAxJBYRMicf/aAAwDAQACEQMRAD8A88KQV8uM4zkZGw1mnlH3GyybilFGZHIGOmWxn56uZdBURHjKlihWVlcjHNyoNx1/jS/hYLaE1pqJrnSJUSxSUyNuEkwGx6+WifDxEPEdGetpLdBz1EojHgoBLN7AbnXiEnT4AvGnFL/pNVSpzwtWARxxMe92Wd2YeGcY9cny1fjWvRPTOCPiC5wQVdTVAHsmfEajq23XUeKW1hp31nkFVFe9fOTUHlTrsdguPw/TWuUlwBT0XcJ8NyhYa+445Q3MkZ8Ntifpoq8nDSONdGgUeaiTJ7qjoBtrPpxxnYL4lmnsvF0/ZnJnpXmiZt8Mqnbfw26aWV7TjEXSaM8Vam63KMTStLUVEg53Y5P4B+2l4lHC/MZZ6KoYlf7ccqqCSoGdwPTrpVKlEOtZY4StiXK5tU1GEoaYc8rN0ODsPz00PkrFiKGdwW43WthFNJ8Pa8rlFjDNgeJztnHTy0E58iqHK+y/ZfjaSlrKdZe2mgiYxF84JzgHH3xqe2VaWJgateun4qpBWzvO7d3nceLDBA/xydPOY8IpNLkj4QoxUXqWc7pAMD3P/Afrr3keIlFCgpKmGrnjSmaadQzKmcL4qS3p1O+kolHRknWjFJYKKQOiSCaqkUY55OoX2Xf5+2ifKdMuF+yHFtqTHEFHjrOabnSW3NOlbUyvE5iMLqXGMDy++NdRHkxpIz663APxQkqH+nTSxgn1DgnWiFk/0O614JuHLeLfS1TEAGSofH+obA/b76K3rJ+DlVtetpskiJGfi6llAcjOQAd8+Q229B4a03LdfQUtYEaaYwzh9ywOc/LGuNahJeDu13GKvgKB+V+mM4IOsrlo1qk+S5d6qazWWWUyszNsiiRsEnpkZxj+NdideB3SzcM8gjeWCoZiSxwSfU5OtL7AXRqkfIIgoIz1Iz46yZyebCMSi5Wzkcgu8iAkDI7x7pHkASTr6FdALhhOGMyTxLg8z8oxo28QyWsdWCMxUQU9EZl98EjWW3yapXAxtnZPE0M0aSo+zLIOYH5HUa10D5Z0McacJQ2inS52tClNPKsc0I3EbNsGHoTtj208X7dgw+cLVTTxtlt1Y75Bxo0y2z//2Q=='
