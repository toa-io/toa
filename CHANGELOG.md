# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [1.0.0-alpha.369](https://github.com/toa-io/toa/compare/v1.0.0-alpha.368...v1.0.0-alpha.369) (2027-01-02)

### Bug Fixes

* **deps:** take comq 0.30.0, which keeps publishing after a refused message ([3a74f96](https://github.com/toa-io/toa/commit/3a74f96ac8ffcb661893e2975fba54438e03f652))


# [1.0.0-alpha.368](https://github.com/toa-io/toa/compare/v1.0.0-alpha.367...v1.0.0-alpha.368) (2026-12-18)

### Bug Fixes

* a follower waiting for the lock stops with its component ([080b90e](https://github.com/toa-io/toa/commit/080b90ec1a49a87ae0ab8813d6495dfca4cd1631))


# [1.0.0-alpha.367](https://github.com/toa-io/toa/compare/v1.0.0-alpha.366...v1.0.0-alpha.367) (2026-12-18)

### Bug Fixes

* a log whose checkpoint is gone starts over ([5de2015](https://github.com/toa-io/toa/commit/5de2015d0740fdb756e694dfb18316fd9a3f14ba))

### Features

* a stream reads its changes from a log ([6e92f55](https://github.com/toa-io/toa/commit/6e92f55c55f80ff752fd1e527acb394e0a3c93c9))


# [1.0.0-alpha.366](https://github.com/toa-io/toa/compare/v1.0.0-alpha.365...v1.0.0-alpha.366) (2026-12-18)

### Bug Fixes

* declare every package a package loads ([ce043e3](https://github.com/toa-io/toa/commit/ce043e365f30744c6e062a9ccad40dc918e35a63))


# [1.0.0-alpha.365](https://github.com/toa-io/toa/compare/v1.0.0-alpha.364...v1.0.0-alpha.365) (2026-12-18)

### Bug Fixes

* **exposition:** refuse a rejected credential at an anonymous MCP endpoint ([cad35de](https://github.com/toa-io/toa/commit/cad35dedcce9c34f8f2ec6c54ed483ffb9afcb4d))
* **storages:** anchor a Cloudinary transformation at both ends ([13dc306](https://github.com/toa-io/toa/commit/13dc3067d1a3ffde10f0d2e648a7e5c084eed6fb))


# [1.0.0-alpha.364](https://github.com/toa-io/toa/compare/v1.0.0-alpha.363...v1.0.0-alpha.364) (2026-12-16)

### Bug Fixes

* **exposition:** read the entry a call names without the slash every call carries ([6a29bae](https://github.com/toa-io/toa/commit/6a29bae9bf74fdbb067b9b7219c58a56c7342491))

### Features

* **exposition:** answer octets a tool reads as the content block of their type ([3790f0e](https://github.com/toa-io/toa/commit/3790f0e447321b29b8fc4143848e8abe3aebb7fc))


# [1.0.0-alpha.363](https://github.com/toa-io/toa/compare/v1.0.0-alpha.362...v1.0.0-alpha.363) (2026-12-15)

### Features

* **identity.federation:** create answers what the provider says of the person ([0bd83f1](https://github.com/toa-io/toa/commit/0bd83f1210cd38117f45048faf949e02b55bcb0e))


# [1.0.0-alpha.362](https://github.com/toa-io/toa/compare/v1.0.0-alpha.361...v1.0.0-alpha.362) (2026-12-15)

### Features

* **exposition:** declare the claims an identity was resolved from ([e5a7267](https://github.com/toa-io/toa/commit/e5a7267a3c4da2e2dfa92a48b48f6486817eb0bb))
* **exposition:** map the claims of an exchanged code ([fe90446](https://github.com/toa-io/toa/commit/fe90446c098ff85bfa98f33826a5e7cd72a7a1c9))


# [1.0.0-alpha.361](https://github.com/toa-io/toa/compare/v1.0.0-alpha.360...v1.0.0-alpha.361) (2026-12-15)

### Features

* **exposition:** tell a linked provider's verified email ([c2078ce](https://github.com/toa-io/toa/commit/c2078ceecd5917ca294280e378ac0ec51aeccce2))


# [1.0.0-alpha.360](https://github.com/toa-io/toa/compare/v1.0.0-alpha.359...v1.0.0-alpha.360) (2026-12-14)

### Bug Fixes

* **cadence:** call an interval whose boundary passes while its timer wakes early ([3931c8d](https://github.com/toa-io/toa/commit/3931c8d1723ea0be7f550d1ff9cc0362178fa731))
* **cadence:** keep a schedule across a change of summer time ([341d1a5](https://github.com/toa-io/toa/commit/341d1a55e887547423ee4155eebeca37e454910b))


# [1.0.0-alpha.359](https://github.com/toa-io/toa/compare/v1.0.0-alpha.358...v1.0.0-alpha.359) (2026-12-14)

### Bug Fixes

* **exposition:** accept extra metadata in the registration schema ([7999423](https://github.com/toa-io/toa/commit/7999423665e2b35b2ffb1923a1ef448f93afada7))
* **exposition:** ignore unknown OAuth client metadata ([420b53d](https://github.com/toa-io/toa/commit/420b53d20a82f8577aa87dd0cde62e499e595db8))
* **exposition:** preserve typed registration input ([3adf3cf](https://github.com/toa-io/toa/commit/3adf3cf234c04c9599ac321f29c27b64487235d2))


# [1.0.0-alpha.358](https://github.com/toa-io/toa/compare/v1.0.0-alpha.357...v1.0.0-alpha.358) (2026-12-14)

### Bug Fixes

* **chronicles:** describe a log larger than the memory of a query ([09637b3](https://github.com/toa-io/toa/commit/09637b3d607b357dfc9ff14e601b583b43753e1d))
* **deps:** update node-gyp to 13.2.0, which supports tar 8 ([c57892d](https://github.com/toa-io/toa/commit/c57892da60d49ee173d8c97327e09e3651ca3c1c))
* **deps:** update tar to 8.1.7 ([5888fc7](https://github.com/toa-io/toa/commit/5888fc711657e1c30529653f4f539e7fee874b55))


# [1.0.0-alpha.357](https://github.com/toa-io/toa/compare/v1.0.0-alpha.356...v1.0.0-alpha.357) (2026-12-13)

### Bug Fixes

* **exposition:** answer 201 where a provider's token created the identity ([dfec738](https://github.com/toa-io/toa/commit/dfec738097f6abd462c7d3fd1dc8653706a2421b))

### Features

* **exposition:** announce a provider linked to an identity ([b17c756](https://github.com/toa-io/toa/commit/b17c7560c987b18847cebdd12bc499f726c54288))


# [1.0.0-alpha.356](https://github.com/toa-io/toa/compare/v1.0.0-alpha.355...v1.0.0-alpha.356) (2026-12-12)

### Bug Fixes

* **storages.mongodb:** close connections a process no longer uses ([91fcedc](https://github.com/toa-io/toa/commit/91fcedce9ebe6857590fd44f78260c90219975d5))


# [1.0.0-alpha.355](https://github.com/toa-io/toa/compare/v1.0.0-alpha.354...v1.0.0-alpha.355) (2026-12-11)

### Features

* **exposition:** list passkeys with their wrapped keys ([34e4c5e](https://github.com/toa-io/toa/commit/34e4c5e3a7a8ae880acdb77074ed4eca98fbb73c))


# [1.0.0-alpha.354](https://github.com/toa-io/toa/compare/v1.0.0-alpha.353...v1.0.0-alpha.354) (2026-12-10)

### Bug Fixes

* **exposition:** serve a route ending in ** without a trailing slash ([fb2b54a](https://github.com/toa-io/toa/commit/fb2b54a85e06576920e4675d4f2429214b00b876))
* **exposition:** spend a passkey challenge once, so a retried sign-in verifies ([40561be](https://github.com/toa-io/toa/commit/40561beb0bd3e0b9f52a42e51f12f71d6f62cd7e))
* **runtime:** migrate Toa and its images to Node.js 26 ([1fc1c85](https://github.com/toa-io/toa/commit/1fc1c85657219254ec4c209fef4267c306737f5a))

### Features

* **exposition:** list passkeys with their credential ids ([2f3ecb4](https://github.com/toa-io/toa/commit/2f3ecb425b0a98eeff67f39a70638230f6c6306f))


# [1.0.0-alpha.353](https://github.com/toa-io/toa/compare/v1.0.0-alpha.352...v1.0.0-alpha.353) (2026-12-10)

### Bug Fixes

* **runtime:** update Node.js to 24.24.0 ([6d95da0](https://github.com/toa-io/toa/commit/6d95da0c56067c419d4357b03b48f392cec53f34))


# [1.0.0-alpha.352](https://github.com/toa-io/toa/compare/v1.0.0-alpha.351...v1.0.0-alpha.352) (2026-12-09)

### Features

* **exposition:** store a key wrapped for each passkey, and refuse the output of PRF ([f88fe46](https://github.com/toa-io/toa/commit/f88fe4649a3eee89011272bedcaff2b15dbc78c5))


# [1.0.0-alpha.351](https://github.com/toa-io/toa/compare/v1.0.0-alpha.350...v1.0.0-alpha.351) (2026-12-07)

### Features

* **exposition:** a token narrowed to scopes acts by them alone ([e83042c](https://github.com/toa-io/toa/commit/e83042c0a351bc29b83899d1dcf385d762aab431))


# [1.0.0-alpha.350](https://github.com/toa-io/toa/compare/v1.0.0-alpha.349...v1.0.0-alpha.350) (2026-12-07)

### Bug Fixes

* **deps:** upgrade dependencies with open security advisories ([e4476ef](https://github.com/toa-io/toa/commit/e4476ef2871417051b230f2edc30fc76ed962790))
* **exposition:** list only the grants in force, and take back every token of one ([7311932](https://github.com/toa-io/toa/commit/73119329e696e61767d01396600432148afe1298))

### Features

* **telemetry:** exclude metrics by name in telemetry.metrics.exclude ([4b885bf](https://github.com/toa-io/toa/commit/4b885bf58a76bdd0d2b698daad18582f3fd01679))


# [1.0.0-alpha.349](https://github.com/toa-io/toa/compare/v1.0.0-alpha.348...v1.0.0-alpha.349) (2026-12-02)

### Bug Fixes

* **chronicles:** tell Google's crawlers as bots by their networks and agents ([db86879](https://github.com/toa-io/toa/commit/db8687983b671649daba6da2ca88dac513dc6cd0))


# [1.0.0-alpha.348](https://github.com/toa-io/toa/compare/v1.0.0-alpha.347...v1.0.0-alpha.348) (2026-11-19)

### Bug Fixes

* **atomicity:** give up a lock still waited for as the component disconnects ([9a682df](https://github.com/toa-io/toa/commit/9a682df79e238a0110cea026a35e705b0bfb0140))
* **deps:** take minimatch 11.0.5, glob 14.0.4 and ip-address 10.7.6 ([211349d](https://github.com/toa-io/toa/commit/211349d9eac3f36a5af0f87bebf040981a58c2dc))


# [1.0.0-alpha.347](https://github.com/toa-io/toa/compare/v1.0.0-alpha.346...v1.0.0-alpha.347) (2026-11-09)

### Features

* **exposition:** identity.federation.issue carries a nonce in the token ([88fa5c7](https://github.com/toa-io/toa/commit/88fa5c711cb5864062c77d38b618fcff537e2bc7))


# [1.0.0-alpha.346](https://github.com/toa-io/toa/compare/v1.0.0-alpha.345...v1.0.0-alpha.346) (2026-11-05)

### Bug Fixes

* **exposition:** publish a signing key read as the signer reads it ([e9ebf7b](https://github.com/toa-io/toa/commit/e9ebf7ba9ccf743cd1a81c2b03b0851095aa04ca))


# [1.0.0-alpha.345](https://github.com/toa-io/toa/compare/v1.0.0-alpha.344...v1.0.0-alpha.345) (2026-11-04)

### Features

* **definitions:** annotate a context as an OpenID issuer ([6e504e2](https://github.com/toa-io/toa/commit/6e504e24231e63bf0273154220aa729127191d02))
* **exposition:** an OpenID issuer is discovered at openid-configuration ([b2b5ba2](https://github.com/toa-io/toa/commit/b2b5ba2d96ca65415a9a5f1c92a60dd1b7f827b1))
* **exposition:** identity.federation issues tokens signed by its keys ([cc84d4d](https://github.com/toa-io/toa/commit/cc84d4db65596c63a6a79c2a597da8a5c3e65ddf))


# [1.0.0-alpha.344](https://github.com/toa-io/toa/compare/v1.0.0-alpha.343...v1.0.0-alpha.344) (2026-11-04)

### Bug Fixes

* **chronicles:** exclude temporary backing tables from views ([dbdb4b2](https://github.com/toa-io/toa/commit/dbdb4b20ad2482356f4b3aa870d6a440661940e7))
* **stage:** stop what is still connecting when the stage stops ([dbdd30d](https://github.com/toa-io/toa/commit/dbdd30ddbbee6434df82c7c5fee01170d94c2611))


# [1.0.0-alpha.343](https://github.com/toa-io/toa/compare/v1.0.0-alpha.342...v1.0.0-alpha.343) (2026-10-29)

### Features

* **exposition:** a pushed event is bounded, and never read as a token or a routed event ([9033553](https://github.com/toa-io/toa/commit/9033553804957e7ab10e81b3601b38ba4f55459b))
* **exposition:** realtime:push sends a request body to the readers of a key ([444ef71](https://github.com/toa-io/toa/commit/444ef713a5c2acb0fa0ad13e4b7f24d143269b53))


# [1.0.0-alpha.342](https://github.com/toa-io/toa/compare/v1.0.0-alpha.341...v1.0.0-alpha.342) (2026-10-28)

### Bug Fixes

* **exposition:** auth:transfer gives the credential to an operation given the body as it arrived ([6078cb1](https://github.com/toa-io/toa/commit/6078cb17db29391c1613fcaa46ff621a1a304dde))


# [1.0.0-alpha.341](https://github.com/toa-io/toa/compare/v1.0.0-alpha.340...v1.0.0-alpha.341) (2026-10-28)

### Features

* **exposition:** auth:transfer, and a credential a method transfers is not authenticated ([b7270bb](https://github.com/toa-io/toa/commit/b7270bb6b6dafc9d960f9cb47a3b7847a0787046))


# [1.0.0-alpha.340](https://github.com/toa-io/toa/compare/v1.0.0-alpha.339...v1.0.0-alpha.340) (2026-10-28)

### Bug Fixes

* **storages:** a body shorter than a signature is checked as any other ([7b6b147](https://github.com/toa-io/toa/commit/7b6b14721a995b6c6816980848d4fd7352d02ef8))
* **storages:** a process makes the storages its components declare ([0e2d865](https://github.com/toa-io/toa/commit/0e2d8653edd3cd8211c0b22d27aea8ae3e3e21c4))

### Features

* **storages:** an address to read a file from ([3837458](https://github.com/toa-io/toa/commit/3837458318c29fb7ed176ef34b218d6a7bae255a))


# [1.0.0-alpha.339](https://github.com/toa-io/toa/compare/v1.0.0-alpha.338...v1.0.0-alpha.339) (2026-10-28)

### Bug Fixes

* **exposition:** answer a reply that is not an object as the result of one ([74d7dd5](https://github.com/toa-io/toa/commit/74d7dd57176b4205884c082e9d695c090a0c7844))


# [1.0.0-alpha.338](https://github.com/toa-io/toa/compare/v1.0.0-alpha.337...v1.0.0-alpha.338) (2026-10-28)

### Bug Fixes

* **exposition:** answer structured content and an output schema only for an object ([5671d30](https://github.com/toa-io/toa/commit/5671d30376f006d509c19dad4ff7cc9f883600e1))


# [1.0.0-alpha.337](https://github.com/toa-io/toa/compare/v1.0.0-alpha.336...v1.0.0-alpha.337) (2026-10-28)

### Features

* **chronicles:** a context that names no store writes the log and does not read it ([9aa3a6a](https://github.com/toa-io/toa/commit/9aa3a6a8b00c713a6c711939af7431c3cd7456d5))


# [1.0.0-alpha.336](https://github.com/toa-io/toa/compare/v1.0.0-alpha.335...v1.0.0-alpha.336) (2026-10-26)

### Bug Fixes

* **cli:** mono runs the services the context alone turns on ([8eba6e3](https://github.com/toa-io/toa/commit/8eba6e31befe467408a3f1d18f29dadb666c3f7a))


# [1.0.0-alpha.335](https://github.com/toa-io/toa/compare/v1.0.0-alpha.334...v1.0.0-alpha.335) (2026-10-26)

**Note:** Version bump only for package @toa.io/toa





# [1.0.0-alpha.334](https://github.com/toa-io/toa/compare/v1.0.0-alpha.333...v1.0.0-alpha.334) (2026-10-26)

### Bug Fixes

* **boot:** a service reads every component an extension ships from the digest ([f43641b](https://github.com/toa-io/toa/commit/f43641b1d5e641c89ab49b489fdb944b106300b3))


# [1.0.0-alpha.333](https://github.com/toa-io/toa/compare/v1.0.0-alpha.332...v1.0.0-alpha.333) (2026-10-26)

* feat(exposition)!: read the client's country as the address is read ([684468e](https://github.com/toa-io/toa/commit/684468e8cf166d9d94705379e8d0f4ab16e69d0d))

### Bug Fixes

* **chronicles:** a visitor or a session of null is none ([e3a96f4](https://github.com/toa-io/toa/commit/e3a96f4217a8c1ab1de421af277cba45d8bd2338))
* **chronicles:** cut a query's answer with the limit setting, not by breaking off ([29c64ce](https://github.com/toa-io/toa/commit/29c64ceb4f39a614e74215b6c3bcf722bb8038e8))
* **chronicles:** send takes whose a fact is, as its type says ([9c9bf2a](https://github.com/toa-io/toa/commit/9c9bf2accbb3ad3c37da2bfac906a16f93070258))
* **cli:** a configuration that is not an object of named properties is a type ([0441db9](https://github.com/toa-io/toa/commit/0441db9ccfc90f50350b376b03a411259ad240be))
* **cli:** fill the store of chronicles with --dev ([5ce321a](https://github.com/toa-io/toa/commit/5ce321afc9e2fa27e93b4ee9c6e3fa81c5ce8fac))
* **cli:** write a .env value dotenv reads back whole ([c175c08](https://github.com/toa-io/toa/commit/c175c08f99739722d26172f526405b5055e03951))
* **exposition:** a header a request does not have is not the body's to say ([e529665](https://github.com/toa-io/toa/commit/e5296653899868a369de31c48ce9ad36f9a85b24))
* **norm:** what an extension deployed for its annotation ships is the context's ([06432b7](https://github.com/toa-io/toa/commit/06432b7840cca907884c653ff580e27bcbc13786))
* **storages.mongodb:** run a set again where it met a commit in flight ([2e293fe](https://github.com/toa-io/toa/commit/2e293fe1b72c3eac65f659f0061e312945829b6e))

### Features

* **bindings.amqp:** retain a queue on an outbound channel ([082d9ce](https://github.com/toa-io/toa/commit/082d9cebb531b8d08c2c5465abdb3f782325b8c7))
* **chronicles:** a ClickHouse log of a context, read over MCP ([c94f693](https://github.com/toa-io/toa/commit/c94f693ad59d3156450a8041c101380ba1f42274))
* **chronicles:** a guide to reading the log, from the extension and its provider ([7d237e8](https://github.com/toa-io/toa/commit/7d237e8246212aa8a27eeef7f8830861c9840663))
* **chronicles:** events and a state, declared; queries and ingestion ([06af30e](https://github.com/toa-io/toa/commit/06af30eeea2ace1fdb7be690adda25e9da7a0a97))
* **chronicles:** the address and the country of what a browser sends ([0a3e5b1](https://github.com/toa-io/toa/commit/0a3e5b1f4903eaffb6488f2a2260a504585f8108))
* **chronicles:** the origin and the agent of an encounter, and what the agent is ([54849ce](https://github.com/toa-io/toa/commit/54849ce1148a76710ea9c050f44213a86c90dfe6))
* **chronicles:** what a browser sends is under agent, by a name with no dot ([1dfac41](https://github.com/toa-io/toa/commit/1dfac41dc57e16db8beded5763165674b694c7d7))
* **chronicles:** what the service may take ([763bee0](https://github.com/toa-io/toa/commit/763bee02104ba911d122ba730074ae23198275cc))
* **chronicles:** whose a row is ([0e3e247](https://github.com/toa-io/toa/commit/0e3e247e19e2b959ec0a15b1f870313637ac73b0))
* **core:** a message says when the change it tells of was made ([ea4183c](https://github.com/toa-io/toa/commit/ea4183c508590067664c986680e2144e57c502df))

### Reverts

* **bindings.amqp:** retain a queue on an outbound channel ([214c919](https://github.com/toa-io/toa/commit/214c919fcc36a8f854cf8fcad50368f455a9e75a))

### BREAKING CHANGES

* `censor: { header, values }` is `country: <header>` and `censor: [values]`,
  see migrations/332.md.


# [1.0.0-alpha.332](https://github.com/toa-io/toa/compare/v1.0.0-alpha.331...v1.0.0-alpha.332) (2026-10-23)

### Bug Fixes

* **cli:** set the buffer accounting flag only on a V8 that has it ([34c904e](https://github.com/toa-io/toa/commit/34c904e05008b39e5c650832acc2a18cfee8d361))
* **storages.mongodb:** commit a set where the URL sets timeoutMS ([0b51f02](https://github.com/toa-io/toa/commit/0b51f0281de218dbcb677b75d6dd58685c4e2958))

### Features

* **exposition:** refresh a token when the client asks ([82a08e0](https://github.com/toa-io/toa/commit/82a08e058b9b2b46dbcb5ae85a8f650b748d2c04))


# [1.0.0-alpha.331](https://github.com/toa-io/toa/compare/v1.0.0-alpha.330...v1.0.0-alpha.331) (2026-10-16)

### Bug Fixes

* **deps:** take comq 0.28.0, which resolves a name once per process ([2a79140](https://github.com/toa-io/toa/commit/2a791405c5452f78ecfe84d9fea66c1adb4d3827))
* **openspan:** flush exporters at exit through one listener ([35f486f](https://github.com/toa-io/toa/commit/35f486f723dc75d546d3d2b86c89f6d1d54c56dd))
* **operations:** a deploy waited for is rolled back where it fails ([41ce1c5](https://github.com/toa-io/toa/commit/41ce1c5f462c5dcd78e138dba7c7cc4300e8e9fb))

### Features

* **cadence:** let an operation hand a schedule over ([f920542](https://github.com/toa-io/toa/commit/f9205422133f490a0e624cbf37bfda3b9010c20c))
* **exposition:** answer CORS with wildcards ([e796f99](https://github.com/toa-io/toa/commit/e796f9980c96d6b9c049065723168d0ebec679fc))

### BREAKING CHANGES

* **exposition:** a request sent with credentials mode `include` is refused
  by the browser, and no reply carries `access-control-allow-credentials`.


# [1.0.0-alpha.330](https://github.com/toa-io/toa/compare/v1.0.0-alpha.329...v1.0.0-alpha.330) (2026-10-15)

### Bug Fixes

* **deps:** take comq 0.28.0, which resolves a name once per process ([7420b8d](https://github.com/toa-io/toa/commit/7420b8df57a3b524b6f88875134440a808809639))
* **openspan:** flush exporters at exit through one listener ([7d021e1](https://github.com/toa-io/toa/commit/7d021e1ad9d2ac013aee1947b71c5ea26d2e0275))

### Features

* **exposition:** answer CORS with wildcards ([2738ae4](https://github.com/toa-io/toa/commit/2738ae46e95bf93ffa24b0845ccd16350af344b7))

### BREAKING CHANGES

* **exposition:** a request sent with credentials mode `include` is refused
  by the browser, and no reply carries `access-control-allow-credentials`.


# [1.0.0-alpha.329](https://github.com/toa-io/toa/compare/v1.0.0-alpha.328...v1.0.0-alpha.329) (2026-10-11)

* feat!: write a range of addresses as comq reads it ([b753690](https://github.com/toa-io/toa/commit/b75369061dee7e077b55190955d8cb358917a275))

### Bug Fixes

* **deps:** take comq 0.27.0, which takes the URLs of a connection as they are ([dad5558](https://github.com/toa-io/toa/commit/dad555800a8fb41b43ec25dee71339cf89c91876))
* include both ends of a range of addresses ([3be1f8a](https://github.com/toa-io/toa/commit/3be1f8a7a5c7e8e09d5fd3918c117876c56e7ec6))

### Features

* write every number of a range as wide as its end ([2f927a4](https://github.com/toa-io/toa/commit/2f927a4ce19af3243eabfffc914faba75495e2df))

### BREAKING CHANGES

* `{0-2}` is no longer a range. See migrations/328.md.


# [1.0.0-alpha.328](https://github.com/toa-io/toa/compare/v1.0.0-alpha.327...v1.0.0-alpha.328) (2026-10-10)

* feat!: take the calls of a component from one queue ([09bfc10](https://github.com/toa-io/toa/commit/09bfc108b19d8bc2e52f155123bfdf8e0143e49b))

### Bug Fixes

* **deps:** take comq 0.26.0, which sends a Request with properties ([0fe3dc5](https://github.com/toa-io/toa/commit/0fe3dc58c2ea553049ee7eedef793ba9a867c24f))

### Features

* send a call again that a process does not serve ([881315e](https://github.com/toa-io/toa/commit/881315e65c43d04f9ad9eefc7acb78cd419d65bf))

### BREAKING CHANGES

* a process of this release and one of the release before do
  not reach each other. See migrations/327.md.


# [1.0.0-alpha.327](https://github.com/toa-io/toa/compare/v1.0.0-alpha.326...v1.0.0-alpha.327) (2026-10-10)

* feat(core)!: name a property inside an object in a query ([aa11074](https://github.com/toa-io/toa/commit/aa110745695a6954a623d95ea7d694c7301fd683))
* feat(core)!: hold what a safe operation calls to reading ([b8bbc8e](https://github.com/toa-io/toa/commit/b8bbc8e33b6d0eea461df448dde7ea85c9d7c382))
* feat(core)!: refuse a call to an operation declaring once made by a retried transition ([71db669](https://github.com/toa-io/toa/commit/71db6697d06f9854910ec6785733f4e896cbe756))

### Bug Fixes

* **cli:** look for the template beside the CLI instead of depending on it ([aa2565d](https://github.com/toa-io/toa/commit/aa2565d7b7d528266ece229b89194bd9a504156a))
* **cli:** type the entity of a request to an effect ([6fa08d4](https://github.com/toa-io/toa/commit/6fa08d4ba407711a1d5fe6ed5921e485741e98f1))
* **deps:** take handlebars past its advisories ([abaecf6](https://github.com/toa-io/toa/commit/abaecf6b6f100e036b17271e6d1b7c3ea8ee9012))
* **deps:** take nx and smol-toml past their advisories ([c9fa5f6](https://github.com/toa-io/toa/commit/c9fa5f61f1b28b46588eb05d0061c44b051189b6))
* **storages.mongodb:** pass a deleted record by when an effect gets or creates ([0cea640](https://github.com/toa-io/toa/commit/0cea6405021c8230e9b68a0f3086ff610332b34d))

### Features

* **cli:** create an application in the working directory ([6d44704](https://github.com/toa-io/toa/commit/6d44704ce27e12e796448d9db9b55390ef0a6196))
* name a component without a namespace by its name ([abcdd9c](https://github.com/toa-io/toa/commit/abcdd9c9a3d3c5c1c68b74544791848e59a7e158))
* **userland:** install what the declarations require with the packages ([52a99da](https://github.com/toa-io/toa/commit/52a99da800e37117250377ae87245634cfba4a85))
* **userland:** run what is created as two processes under PM2 ([fe37a05](https://github.com/toa-io/toa/commit/fe37a0583cdccb0f4fdcaf5ae9f73bb1cc10e843))

### BREAKING CHANGES

* a transition declared `concurrency: retry` that calls an
  operation declaring `once` raises an Unrepeatable exception (604) on that
  call. Declare it `concurrency: none`, make the call from a receiver of the
  event the change publishes, or call both from an effect.
* a value compared with an array of numbers, integers or
  booleans is read as one and refused where it is none, and a sort or a
  projection naming what every object carries is refused.
* an observation or a computation that calls a transition, an
  assignment, an effect or an unmanaged operation, or arms a delay, raises a
  Safety exception on that call. Declare it an effect.


# [1.0.0-alpha.326](https://github.com/toa-io/toa/compare/v1.0.0-alpha.325...v1.0.0-alpha.326) (2026-10-06)

* feat(exposition)!: answer a refusal with its code and its cause ([d1f6a95](https://github.com/toa-io/toa/commit/d1f6a9593712c8b7f1d7e1ab299dbe379a7753c0))
* feat(core)!: deliver an operation's error as its code and its cause ([18d303b](https://github.com/toa-io/toa/commit/18d303b9143930735e4b093345db1dbf37f90052))

### Bug Fixes

* **boot:** close a tenant before its component stops serving ([c327a12](https://github.com/toa-io/toa/commit/c327a1291032c3d2a66488d1d5b75770f0211a40))
* **cli:** keep the declared errors of an operation that declares no output ([f533f78](https://github.com/toa-io/toa/commit/f533f7874172e0b74695e0080caf0dc503842c04))
* **continuity:** give a kept refusal back with its message and its cause ([e0234ba](https://github.com/toa-io/toa/commit/e0234ba88808085966e896549c6691f1b380aff4))
* **continuity:** page what a run has kept in the order of id ([10223c3](https://github.com/toa-io/toa/commit/10223c3e041ded0250a62b19887091f873342a64))
* **deps:** find files with tinyglobby, which carries no braces ([ef951af](https://github.com/toa-io/toa/commit/ef951af26b5f93fec567033520c62ca01f397355))
* **exposition:** give a federated credential written before 1.0.0-alpha.257 its Identity ([ccb7e80](https://github.com/toa-io/toa/commit/ccb7e8041bc6ad489bcafb48b295f53edeb2a27a))

### Features

* **cadence:** call an operation at the moments of a schedule ([c4d7288](https://github.com/toa-io/toa/commit/c4d7288e4388b07930dfa38bf7cd1608edf22800))
* **cadence:** declare a schedule, a region and a list of entries ([81b8f56](https://github.com/toa-io/toa/commit/81b8f56a0345c613daafba8a28b03b14e5ac3c57))
* **core:** parse criteria with [@toa](https://github.com/toa).io/rsql ([c4dc9f4](https://github.com/toa-io/toa/commit/c4dc9f41ca2719ac66607c5b14e9ead678baa740))

### BREAKING CHANGES

* a 422 body is `{ code, cause }`, the errors of the identity and octets
  components carry no text, and an octets upload, a JSON-RPC call and an MCP tool call
  answer a refusal with its code.
* an error returned with a `code` field and no message is an exception,
  and a property of an error other than `cause` no longer reaches the caller.


# [1.0.0-alpha.325](https://github.com/toa-io/toa/compare/v1.0.0-alpha.324...v1.0.0-alpha.325) (2026-10-02)

### Bug Fixes

* **storages.mongodb:** kill the cursor of a stream's position whatever type its id comes as ([71c799e](https://github.com/toa-io/toa/commit/71c799ec3694a41cc32890d9e21bb42573b96395))

### Features

* **exposition:** route events to a literal realtime key ([d6c4feb](https://github.com/toa-io/toa/commit/d6c4feb448dfdad6235edbc36991c57f7adfa58f))


# [1.0.0-alpha.324](https://github.com/toa-io/toa/compare/v1.0.0-alpha.323...v1.0.0-alpha.324) (2026-10-02)

### Bug Fixes

* **ui:** take devalue 5.9.4, out of a high-severity advisory ([af58da5](https://github.com/toa-io/toa/commit/af58da58663da45684ebd597b0547ad0a9b33e98)), closes [high-severity](https://github.com/hi/issues/severity)

### Features

* **exposition:** show an MCP server by the icons of its web manifest ([4c841a2](https://github.com/toa-io/toa/commit/4c841a249813f20e43b8660c8fbf8a1c70d18168))


# [1.0.0-alpha.323](https://github.com/toa-io/toa/compare/v1.0.0-alpha.322...v1.0.0-alpha.323) (2026-10-01)

### Bug Fixes

* **cli:** a process that fails says why in its log, not only on stderr ([3f28282](https://github.com/toa-io/toa/commit/3f28282ef8d1f31bfcf09c0667af1c10cf8d0df4))
* **continuity:** the journal's types say the State a transition receives ([7fd66e5](https://github.com/toa-io/toa/commit/7fd66e58781f51059120288afdc7438c3e93775d))
* **continuity:** the journal's types say the State a transition receives ([ef65352](https://github.com/toa-io/toa/commit/ef65352a8bd7bc0ef400fcc8cde0e19a3bb92199))
* **openspan:** serialize an Error among the attributes of a log entry ([f205c33](https://github.com/toa-io/toa/commit/f205c33a797cd16e3915e4f54f81e39722d1e562))
* **prototype:** convert the timestamps an assignment wrote as numbers ([1b0f3d6](https://github.com/toa-io/toa/commit/1b0f3d62c05ee8f621247cefcd6b56b358019470))
* **storages.mongodb:** store the moments an assignment sets as dates ([240102d](https://github.com/toa-io/toa/commit/240102db5b218e0b0a3a7b097c77852e749e76ef))

### Features

* **openspan:** tell the console exporter, whichever copy of the package made it ([a505fc3](https://github.com/toa-io/toa/commit/a505fc31ba6da58034082864c206d9d09d7404d1))


# [1.0.0-alpha.322](https://github.com/toa-io/toa/compare/v1.0.0-alpha.321...v1.0.0-alpha.322) (2026-09-29)

### Bug Fixes

* **benchmarks:** name only the head in the report of a failed run ([505afb9](https://github.com/toa-io/toa/commit/505afb9a462fa1e5a4239df287893f3c1422c6b2))
* **bindings.amqp:** serve calls until nothing in the process is in flight before sealing ([ff803ef](https://github.com/toa-io/toa/commit/ff803ef6e64e8ccf4c60c3381ab7b14806cc957c))
* **convergence:** pass the call and the inbox through to the storage ([e98c2c1](https://github.com/toa-io/toa/commit/e98c2c11a632304ab9929fe558f34be9cb363b03)), closes [#1245](https://github.com/toa-io/toa/issues/1245)
* **exposition:** publish what is announced and decided only under TOA_DEV ([632c6b4](https://github.com/toa-io/toa/commit/632c6b404d5738f6404f2930274dc9f58ae49daf))

### Features

* **benchmarks:** compare a pull request and post the report to it ([3a1bb6a](https://github.com/toa-io/toa/commit/3a1bb6a9ac7b92ef63c4623a3c3f2a3dae6da89d))
* **cli:** write the State a transition receives into the types ([0c8d0f7](https://github.com/toa-io/toa/commit/0c8d0f7a802df1f01ed16f120f75b5d791e5c8b4))
* **continuity:** give back what a continued effect was answered on an earlier attempt ([507145b](https://github.com/toa-io/toa/commit/507145beb635dad3d948b74630e34858537bf8ef))
* **core:** answer a new id, the time and a random number from the context ([b28db00](https://github.com/toa-io/toa/commit/b28db004bf171ba1b1b7a6f1611a0fe09c7202ae))
* **core:** commit nothing of a state the algorithm sets DISCARD on ([df6697c](https://github.com/toa-io/toa/commit/df6697c8ce970c78d2b0474528a30700dbbfd7fc))
* **ui:** group continuity's journal with the components the runtime ships ([29d36ee](https://github.com/toa-io/toa/commit/29d36ee90ee8cbbc79231b3dee87993f81d53221))


# [1.0.0-alpha.321](https://github.com/toa-io/toa/compare/v1.0.0-alpha.320...v1.0.0-alpha.321) (2026-09-28)

* feat(cadence)!: rename the delay option detached to unchained ([37f45b5](https://github.com/toa-io/toa/commit/37f45b5ff3a37cca7d27b4701d8e8d3023cb562b))

### Bug Fixes

* **bindings.http:** refuse a request that is not a call rather than crash on it ([108a35f](https://github.com/toa-io/toa/commit/108a35f8ff76c682bbbffb81cbab67bdf61beccf))
* **storages.mongodb:** commit a set of entries all or nothing ([dafecf0](https://github.com/toa-io/toa/commit/dafecf096bac99c4aca5b697a0d7d9f6f6d82daf))

### Features

* **convergence:** carry what regional destinations export, and import it where it arrives ([179e1c0](https://github.com/toa-io/toa/commit/179e1c0cd62d8cc82366fbd2d66eb6a90e32b220))
* **core:** give a destination that carries changes to other regions what the regional ones write ([a7d2fd1](https://github.com/toa-io/toa/commit/a7d2fd1eecd50645d14f7cb5c588069c3073ba72))
* **core:** let an operation declared unchained begin a chain of its own ([6d94324](https://github.com/toa-io/toa/commit/6d94324cb43ff4b12e1bc267d81498445b40a02e))
* **exposition:** export and import what realtime writes to the streams ([ccceb81](https://github.com/toa-io/toa/commit/ccceb81d0e61d6f604078ba338fa59eddbb72f5e))

### BREAKING CHANGES

* context.delay reads `unchained`, and a call that passes
  `detached` continues the chain that armed it.


# [1.0.0-alpha.320](https://github.com/toa-io/toa/compare/v1.0.0-alpha.319...v1.0.0-alpha.320) (2026-09-28)

### Features

* **bridges.node:** make a new id with context.id ([b86943e](https://github.com/toa-io/toa/commit/b86943e023fb942285c9ce629ee26fa276292abb))
* **core:** read an unquoted null or undefined in criteria as no value ([929f692](https://github.com/toa-io/toa/commit/929f6927b291a281c5ded5735a90aff7a7c7015e))
* page a stream by CREATED, and stop it after its first page ([038dc52](https://github.com/toa-io/toa/commit/038dc52f2db1a4dd58c6ec58a00de8914b3d38a3))


# [1.0.0-alpha.319](https://github.com/toa-io/toa/compare/v1.0.0-alpha.318...v1.0.0-alpha.319) (2026-09-27)

### Bug Fixes

* **benchmarks:** read a multipart reply as the bytes it is ([4d83f3c](https://github.com/toa-io/toa/commit/4d83f3c821c32b91ae059aa9676a1be0a3044b2c))
* **core:** restrict each object a stream yields to what the request asks for ([7a40e5c](https://github.com/toa-io/toa/commit/7a40e5c3f049c60e6c2ab7eb38f86917f79a81ac))
* **exposition:** make an OTP username resolve to one identity ([2fc8ad8](https://github.com/toa-io/toa/commit/2fc8ad81193296ffffbddb25a25de90c994bed89))
* **exposition:** offer the MCP host on the discovery page ([dd50083](https://github.com/toa-io/toa/commit/dd500830b72ec8d06f2a65a08b6ae8b5178049aa))

### Features

* **exposition:** expose exposition and retry-after cross-origin ([8f0fd11](https://github.com/toa-io/toa/commit/8f0fd11ab6cb3198be648f1fffaeb2a336f6ab1b))
* **exposition:** let a page on another origin read a halted gateway's 503 ([d986af9](https://github.com/toa-io/toa/commit/d986af91fef4eafedd4529efcbc8378c741f0c6b))
* **exposition:** page a stream by limit and continue it from a token ([d012757](https://github.com/toa-io/toa/commit/d0127576489d838a261c4448989b0c799c499f26))
* **operations:** refuse a deploy where the cluster does not hold a secret ([beb7ccf](https://github.com/toa-io/toa/commit/beb7ccf35619494ab9ad6659963969bb4f9603c8))
* **storages.mongodb:** read a set and its changes from a token ([d0a8955](https://github.com/toa-io/toa/commit/d0a8955683b7566e704f7e9cde69f67272c7be1b))

### Performance Improvements

* carry the values of a stream to the gateway as the bytes it writes ([56ab3c5](https://github.com/toa-io/toa/commit/56ab3c5f50c65f55cde11733c8ac667a768b31ec))


# [1.0.0-alpha.318](https://github.com/toa-io/toa/compare/v1.0.0-alpha.317...v1.0.0-alpha.318) (2026-09-23)

### Features

* **cli:** write a secret `env --dev` cannot resolve as an empty value ([33a64b2](https://github.com/toa-io/toa/commit/33a64b22ba76b0499d86db6005798a906af6194e))
* **deployment:** copy a component's linked sources as files ([1a1a8c1](https://github.com/toa-io/toa/commit/1a1a8c10684348dba02b475ab809a4083f86a601))
* **norm:** hash what a component links into its version ([c01db29](https://github.com/toa-io/toa/commit/c01db29954efbda1a1787abaf20b727f2cbbe7e2))


# [1.0.0-alpha.317](https://github.com/toa-io/toa/compare/v1.0.0-alpha.316...v1.0.0-alpha.317) (2026-09-23)

### Bug Fixes

* **cli:** build the image of `compose --dock` of the context's components ([25e9365](https://github.com/toa-io/toa/commit/25e9365a0a3d9c65d2b80728b5b489315e3b7ac4))
* **cli:** exit `compose --dock` with the code of the composition ([2480812](https://github.com/toa-io/toa/commit/24808129a2e99bac835b2c8978216fdb7d4cef83))
* **cli:** reach this machine from a `compose --dock` container on Linux ([b2ab14b](https://github.com/toa-io/toa/commit/b2ab14b462b695a342dd97947f9403e290740c4b))
* **cli:** run the image `compose --dock` built, not the newest of its repository ([d80f0c7](https://github.com/toa-io/toa/commit/d80f0c79938aa5ca1c526b5ddf2324db7e4c1c21))


# [1.0.0-alpha.316](https://github.com/toa-io/toa/compare/v1.0.0-alpha.315...v1.0.0-alpha.316) (2026-09-23)

### Bug Fixes

* **bindings.amqp:** comq 0.24.1 ([720da0c](https://github.com/toa-io/toa/commit/720da0c3a4cddacd95bec8ace71008101d36a314)), closes [toa-io/comq#305](https://github.com/toa-io/comq/issues/305)


# [1.0.0-alpha.315](https://github.com/toa-io/toa/compare/v1.0.0-alpha.314...v1.0.0-alpha.315) (2026-09-23)

* feat(map)!: leave out of a contract what the runtime gives every component ([b81837a](https://github.com/toa-io/toa/commit/b81837a3bc4771d7ee1c10fe613c9a1d7501bf1a))
* feat(core)!: refuse a timeout or a signal on an ordinary call ([600b392](https://github.com/toa-io/toa/commit/600b392abfd8b24df1a151c26fb31a6f0c7ccd41))

### Bug Fixes

* **cli:** write no task on the type of a stateful operation ([e62faeb](https://github.com/toa-io/toa/commit/e62faeb5fe54fd169c445e48c1c09eff01dcbdd2))
* **exposition:** expose a branch whose newer tenant has expired ([2925589](https://github.com/toa-io/toa/commit/292558917382c865c9c9fd8d67ef49363d39b5b9))
* **features:** say that the external consumer fixture is a module ([3f76146](https://github.com/toa-io/toa/commit/3f761460fa54f004995f3c7fbceda56e83f1efdf))
* **features:** say that the stateful counter fixture is a module ([07624c3](https://github.com/toa-io/toa/commit/07624c333f84c73814d6d4dd12778a4357dd608e))
* **map:** name a map mounted from a checkout for what it is ([e274a21](https://github.com/toa-io/toa/commit/e274a218875963bc7df26ea112c580bdab83531a))
* **ui:** leave every system property out of a schema read as a shape ([f8c2e60](https://github.com/toa-io/toa/commit/f8c2e6091eb08213637043ffb1b29f7edf5c3323))

### Features

* **cadence:** make a pulse declared `scope: replica` fire in every replica ([405a319](https://github.com/toa-io/toa/commit/405a319c3dc89889e6dac28ce3894bf59ea7836b))
* **exposition:** serve MCP on a host of its own ([f861b91](https://github.com/toa-io/toa/commit/f861b91d9fac0c6f12d374c2a4a144a2e07880a9))

### BREAKING CHANGES

* a call to a stateless operation that names a `timeout` or a
  `signal` is refused, where it used to be abandoned at its deadline.
* the deployed component map is `/etc/toa/.map.json.gz`.


# [1.0.0-alpha.314](https://github.com/toa-io/toa/compare/v1.0.0-alpha.313...v1.0.0-alpha.314) (2026-09-19)

* feat(core)!: let an operation state how long its calls are remembered ([af177c2](https://github.com/toa-io/toa/commit/af177c2ab3d00d475840b5ef9e612f04e82b72bd))
* feat(core)!: rename trailers to the TRAILERS system property ([8d59ef9](https://github.com/toa-io/toa/commit/8d59ef90d04b7329578203fe10bd21fe41dfe2f5))

### Bug Fixes

* authenticate runtime UIs against identity resources ([e1bb414](https://github.com/toa-io/toa/commit/e1bb414fa0cf010afba3193df79ea1f52c5987c1))
* **configuration:** announce the created mark as an image ([4594e83](https://github.com/toa-io/toa/commit/4594e832cfa8748939e38d498b9f63818f00f2dc))
* **configuration:** generate revision as required on list and get ([b18f085](https://github.com/toa-io/toa/commit/b18f0852d3acfba2d99b6eeef4eb0405a4add098))
* **configuration:** shorten the reset hint to "Hold to reset" ([3ca94d8](https://github.com/toa-io/toa/commit/3ca94d84e15e03efad73c82f4c600f753b9e6a29))
* **stash:** report an unreachable Redis instead of leaving its errors unhandled ([b4ac0ee](https://github.com/toa-io/toa/commit/b4ac0ee7d7679b8e878821cfeeb2998495c6ad41))

### Features

* **configuration:** hold to reset a configuration from its screen ([baccc85](https://github.com/toa-io/toa/commit/baccc85614e25bb9b4643cda958b13f0f8f35e04))
* **configuration:** reset a configuration to its deployed defaults ([0ca8c24](https://github.com/toa-io/toa/commit/0ca8c24c521d8de624dad9f468196f9e537f4783))
* **configuration:** tell a created configuration from the defaults ([f83a532](https://github.com/toa-io/toa/commit/f83a5327855e90fa9ba6327c923bbec3d77b5d27))
* **core:** a destination renders the component's events ([2f93b28](https://github.com/toa-io/toa/commit/2f93b28bed61a0afe99cb8cfa646ed7815467497))
* **core:** a reference may name a declaration its package claims ([8040f60](https://github.com/toa-io/toa/commit/8040f60976549ab90497675bb54e664261f5b6bb))
* **realtime:** route events by dynamic routes ([37d136d](https://github.com/toa-io/toa/commit/37d136dd9883192c17118b797e4619a3b2b305f7))

### BREAKING CHANGES

* `inbox.retention` under 600 is refused. See
  migrations/313.md.
* `state._trailers` is `state.TRAILERS`; see migrations/313.md.


# [1.0.0-alpha.313](https://github.com/toa-io/toa/compare/v1.0.0-alpha.312...v1.0.0-alpha.313) (2026-09-18)

### Bug Fixes

* **exposition:** declare the identity packages at the versions Toa declares ([6ffbe25](https://github.com/toa-io/toa/commit/6ffbe25fbad456c874b88f9e2385d2afed64c92a))


# [1.0.0-alpha.312](https://github.com/toa-io/toa/compare/v1.0.0-alpha.311...v1.0.0-alpha.312) (2026-09-18)

### Bug Fixes

* **bindings.http:** tell a dial that found nothing from a call that failed for its own reason ([82c4e09](https://github.com/toa-io/toa/commit/82c4e09de184d44f1b15c3d9d9fe6be5ea75346a))
* **exposition:** refuse a body past the limit with the status alone ([0fd5c57](https://github.com/toa-io/toa/commit/0fd5c57d2cff15103981916c53708975c5dc95fb))
* **exposition:** resolve every accept against what a route produces, and say why a refusal refused ([0e5cab9](https://github.com/toa-io/toa/commit/0e5cab9b2ae832c2d8d8d23359de31ed8a02614e))

### Features

* **bindings.http:** carry a call that holds a stream ([c571793](https://github.com/toa-io/toa/commit/c571793b617e3d5ae1dce5b98b64d67d7d8224f6))
* **boot:** offer a streamed endpoint to the bindings that carry a stream ([0099b4e](https://github.com/toa-io/toa/commit/0099b4e12bff4ce5dba2d0098f0b8c6a18fff2c5))
* **boot:** tell a producer which of its endpoints take a stream ([6383adc](https://github.com/toa-io/toa/commit/6383adcebf38d889db80d8cbd19fe38f3ba4eb2e))
* **cli:** write the property that carries a stream into a component's types ([8eae8ce](https://github.com/toa-io/toa/commit/8eae8cea011c0be78b27ed1380a1a6f17c9479f8))
* **configuration:** give a deployed component the revision of its defaults ([6a54fc6](https://github.com/toa-io/toa/commit/6a54fc6f0f640f79316c383aa8448a7f28a79276))
* **configuration:** refuse deployed defaults of another revision, and say so ([1fa8d3e](https://github.com/toa-io/toa/commit/1fa8d3eba9ec30b5d53958e588399c3bf0d12d59))
* **core:** raise an exception where nothing answers for a component ([ec072e0](https://github.com/toa-io/toa/commit/ec072e019c0ca595e264d67a191f7e762dff025d))
* **core:** refuse a call that carries no stream where the operation takes one ([fb78e02](https://github.com/toa-io/toa/commit/fb78e02fa620b15f6aa7bac184dd8a6ede923150))
* **core:** require the property that carries a stream, and refuse a task that carries one ([fdc7e6b](https://github.com/toa-io/toa/commit/fdc7e6b345ee22b030a52f1fda0e91e6bf63a392))
* **exposition:** answer a component that cannot be reached with 503 ([dff650f](https://github.com/toa-io/toa/commit/dff650f03deda291466f8b08d266f3cac113f709))
* **exposition:** hand a request body to an operation as the stream it takes ([8c9061d](https://github.com/toa-io/toa/commit/8c9061dff624e9cab26bb0e1f6732304f1f36493))
* **exposition:** refuse a route that maps a stream onto an operation that takes none ([e679fba](https://github.com/toa-io/toa/commit/e679fbacff289791d5b909bcc0e6c9b806fd52be))
* **norm:** let an operation declare the input property that carries a stream ([85a8f1f](https://github.com/toa-io/toa/commit/85a8f1ff5b62f658e0527dcce7230d8388d28fe0))
* **operations:** point a component's service at the port a streamed call is served on ([dbad630](https://github.com/toa-io/toa/commit/dbad630f765d5c1d50b3eda65768352905149c0c))
* **operations:** refuse to render a chart for a context with no version ([d6cd083](https://github.com/toa-io/toa/commit/d6cd083bfe8d7da9f3d451c2c25d821eb41ce958))
* **runtime:** install the binding that carries a stream ([ea9150c](https://github.com/toa-io/toa/commit/ea9150c5efcee636a0fa55e9a0c3af9f01c20a62))


# [1.0.0-alpha.311](https://github.com/toa-io/toa/compare/v1.0.0-alpha.310...v1.0.0-alpha.311) (2026-09-17)

### Bug Fixes

* **exposition:** resolve cache-control apart for anonymous and authenticated requests ([cee1ae5](https://github.com/toa-io/toa/commit/cee1ae5c6b660a235f36aca0fe81841cc4a1b509))

### Features

* begin exchange and queue names with the scope under a suffix ([af3752d](https://github.com/toa-io/toa/commit/af3752d1fcb8a3b42d9071dfbdb3c4800590d3d5))
* name the database after the scope ([4d7203f](https://github.com/toa-io/toa/commit/4d7203fd18828895272a9dae76e351d92b49277f))
* read the scope of a process once, as it boots ([0d65de5](https://github.com/toa-io/toa/commit/0d65de58ffc655ff872b8e66f95c5609ada3370a))

### Performance Improvements

* **cli:** count what a process holds in buffers towards its heap limit ([cb5f025](https://github.com/toa-io/toa/commit/cb5f0253e23e8119c1f83e1d97b2a098fbecebf5))
* **exposition:** answer a request without the closures and promises of a chain ([e4ba55d](https://github.com/toa-io/toa/commit/e4ba55dbf827699229ca0142fb766d5cc5f1a20a))
* **exposition:** await an interceptor, a directive stage and a transform only where it is pending ([ffa3dee](https://github.com/toa-io/toa/commit/ffa3deec8c2d893bf7815b2d9f2f2993f77b4e28))
* **exposition:** make no headers and no promises a request without them does not need ([5d6cb93](https://github.com/toa-io/toa/commit/5d6cb93d822af396895407b291f9b4c68af11337))
* **exposition:** match a route and read a query without building what is not read ([299bbf2](https://github.com/toa-io/toa/commit/299bbf2be1293dad25ef73e6fb2344624b46c019))


# [1.0.0-alpha.310](https://github.com/toa-io/toa/compare/v1.0.0-alpha.309...v1.0.0-alpha.310) (2026-09-16)

### Bug Fixes

* **exposition:** end a multipart reply whose body fails with FIN ([672d60f](https://github.com/toa-io/toa/commit/672d60f5d48612a2b1e21a3a2409e4c5e31b1557))
* **realtime:** open a stream per consumer of a key ([daa5aa8](https://github.com/toa-io/toa/commit/daa5aa8a80ffd310b47144f2371994fb34ff40b2))

### Features

* answer discovery on one queue a process holds ([3c5bb14](https://github.com/toa-io/toa/commit/3c5bb14184d80f0eddf18b763d3d3987256a238b))
* give a component one task queue ([4abb6b2](https://github.com/toa-io/toa/commit/4abb6b2eee253a3b4dc31d001bb05521d83fdf9d))


# [1.0.0-alpha.309](https://github.com/toa-io/toa/compare/v1.0.0-alpha.308...v1.0.0-alpha.309) (2026-09-16)

### Bug Fixes

* **exposition:** destroy a reply stream the client left before it was written ([69351e5](https://github.com/toa-io/toa/commit/69351e553011c1e2e186dcf9dd8c3cb43cae9f16))


# [1.0.0-alpha.308](https://github.com/toa-io/toa/compare/v1.0.0-alpha.307...v1.0.0-alpha.308) (2026-09-15)

### Bug Fixes

* **bindings.amqp:** close a connection that lands after its disposal ([d6fcdb1](https://github.com/toa-io/toa/commit/d6fcdb1a38918145680a3fdde89ed3b40afcb2d7))
* **exposition:** locate what a route reaches when the route is called ([9d7075a](https://github.com/toa-io/toa/commit/9d7075a235b0f9a75607055fec64c3d964349a8a))


# [1.0.0-alpha.307](https://github.com/toa-io/toa/compare/v1.0.0-alpha.306...v1.0.0-alpha.307) (2026-09-15)

### Bug Fixes

* **introspection:** host the components the deployment provisioned ([b36d80b](https://github.com/toa-io/toa/commit/b36d80b154e40275c610b021cfb2c9628cac7cab))


# [1.0.0-alpha.306](https://github.com/toa-io/toa/compare/v1.0.0-alpha.305...v1.0.0-alpha.306) (2026-09-14)

* feat(introspection)!: remove payload samples ([934db2a](https://github.com/toa-io/toa/commit/934db2a2f617833cae37501c6ea8957f3d0a4c7d))
* refactor(introspection)!: a signal is written and not read ([7dd17e9](https://github.com/toa-io/toa/commit/7dd17e9afd9344200737846b678379ab920c1517))
* refactor(core)!: name the quiesce hooks pause and unpause ([6e4e5f5](https://github.com/toa-io/toa/commit/6e4e5f55d43f03ea95ca8bbdaae57b949564dfa2))
* feat(boot)!: a process can be halted and come back ([7196fa5](https://github.com/toa-io/toa/commit/7196fa51a9c882e84c3767a4fdd329fd2df319f5))

### Bug Fixes

* **boot:** declare what a workload does with a quiesce ([0e1521d](https://github.com/toa-io/toa/commit/0e1521d7abae3a3860a29978d267927d814c1d3a))
* **boot:** keep a halted process alive until it comes back ([3d3cc23](https://github.com/toa-io/toa/commit/3d3cc23835f836f9f98b1d9a448090a2b0d473c8))
* **cli:** write context.atom in generated types ([b74ec5c](https://github.com/toa-io/toa/commit/b74ec5c3a594024e1df45d58c9eb763f4744bca1))
* **core:** walk past a connector that has already stopped ([e1a81a9](https://github.com/toa-io/toa/commit/e1a81a9af544c0da9d9787d66cd5c93a9c7a35d3))
* **exposition:** expose a component whose contract changed but whose routes did not ([6b9130b](https://github.com/toa-io/toa/commit/6b9130b5d910b95b898347595104799190e290af))
* **introspection:** do not take an unanswered write for a stop that was called ([930d231](https://github.com/toa-io/toa/commit/930d231b82ffdd0cda42cb44a9a2e4a68f7408c4))
* **introspection:** hold the countdown badge to one width ([9ce301a](https://github.com/toa-io/toa/commit/9ce301a454174d7f41cbf04a44b76cbf28891fdb))
* **introspection:** open the halt form on numbers that can be pressed ([1db3df1](https://github.com/toa-io/toa/commit/1db3df137d7531c8b945e511c96bb1d67ffb1996))
* **introspection:** open the halt form on what is usual, within what is allowed ([e950c04](https://github.com/toa-io/toa/commit/e950c04733336af99ef1a533517a50f2d4c6014b))

### Features

* **bindings:** count what a process is handling ([2298a97](https://github.com/toa-io/toa/commit/2298a973ca80143910e988da64949a51eb1a9101))
* **boot:** let a process go quiet and be let go again ([0fc3e66](https://github.com/toa-io/toa/commit/0fc3e66f217ab45e85f70271ab0768232b3fa088))
* **boot:** quiet a tree before taking it down ([7a339ca](https://github.com/toa-io/toa/commit/7a339caea4499509b55daf91061fc9836c0f6e68))
* **bridges.node:** let a component stop what it started and start it again ([d10d5d1](https://github.com/toa-io/toa/commit/d10d5d16fcd181e717d9d2cef4c7814ae8f2a93f))
* **cadence:** stop the pulse and the dispatcher while the process is quiet ([60ce53d](https://github.com/toa-io/toa/commit/60ce53dbdccee583bffba8a0cacdcec96620d946))
* **core:** let a tree be told to stop and to start again ([cfff727](https://github.com/toa-io/toa/commit/cfff7270ebe46f3fc9ac53652b3d129474e442ed))
* **definitions:** refuse a component that is off the map where halts are on ([80b5a63](https://github.com/toa-io/toa/commit/80b5a63af971a6462cb14db89364f1904e22c887))
* **exposition:** answer 503 while the process is quiet ([4ab8c08](https://github.com/toa-io/toa/commit/4ab8c08bcdc7dbbb94f841f97e44e20cf6a3f766))
* **introspection:** a HALT control in the header ([df076a5](https://github.com/toa-io/toa/commit/df076a50a329c97c57c379046791325735eb3ed2))
* **introspection:** a signal stops every process of a deployment ([bfeda01](https://github.com/toa-io/toa/commit/bfeda01133e0388ad577203f3d00ea87861646f9))
* **introspection:** ask for duration and quiescence on the halt form ([675dd17](https://github.com/toa-io/toa/commit/675dd1749b9d15f67171098f6ddabb37afe6535c))
* **introspection:** hold, count down, and halt the deployment ([8dae775](https://github.com/toa-io/toa/commit/8dae77596b5923a3d74f6c9a40a6eb90047ea773))
* **introspection:** let a deployment say what a halt may ask for ([a40d3ed](https://github.com/toa-io/toa/commit/a40d3ed6a07772be5bb747882cf1f4753b384b24))
* **introspection:** stop a deployment only once it has been seen still ([268db9b](https://github.com/toa-io/toa/commit/268db9b5a9f95716d6fc50c384d3fa101e21ce57))

### BREAKING CHANGES

* `Host.halt` is `Host.stop`.
* `Host` gains `gate` and `halt`, and `Factory.service` may answer a gate. An
  extension that gates nothing keeps its connections through a halt.
* `introspection.samples` is read by nothing, in a context and in a manifest
  alike, and an edge carries no `sample`.
* `introspection.signals` exposes `POST` alone.


# [1.0.0-alpha.305](https://github.com/toa-io/toa/compare/v1.0.0-alpha.304...v1.0.0-alpha.305) (2026-09-13)

### Bug Fixes

* **agent:** read the clock around a substitution rather than before it ([a5e9ec9](https://github.com/toa-io/toa/commit/a5e9ec956b8827e9450ead2529c3150612a7705d))
* **openspan:** resend a batch that raced the endpoint closing its connection ([51fabab](https://github.com/toa-io/toa/commit/51fabab3ff654ecdfafe8cf32c5cbc5fa8d78949))

### Features

* **core:** refuse a call that writes, made under a request that only reads ([92951d0](https://github.com/toa-io/toa/commit/92951d0f7b95bd5b838097dd6a42db5586968d0b))
* **exposition:** say that a safe method only reads, and let a route say otherwise ([a72227a](https://github.com/toa-io/toa/commit/a72227a63ba3f49e234aa984d70c53d5d6ef792d))
* **telemetry:** export log records to an OTLP endpoint ([aa7741d](https://github.com/toa-io/toa/commit/aa7741d3d1f813ac5c65b5b91d0bcf094cbe0973))


# [1.0.0-alpha.304](https://github.com/toa-io/toa/compare/v1.0.0-alpha.303...v1.0.0-alpha.304) (2026-09-13)

### Bug Fixes

* **core:** recognise an encoded reply whichever copy of the package made it ([643f048](https://github.com/toa-io/toa/commit/643f048784f7dc04db57194a2c64ebc148234951))
* **generic:** escape the decimal point in the quantity expression ([a947232](https://github.com/toa-io/toa/commit/a9472327d37e7130bf69a700383bc5af129caf0f))

### Performance Improvements

* **core:** make an invocation's call counter where the first call is made ([894b1e5](https://github.com/toa-io/toa/commit/894b1e5c64e880e7ba7e53cf53d9a43ebde936ad))
* **exposition:** build the tools a tree publishes once per tree ([a010ad8](https://github.com/toa-io/toa/commit/a010ad890aaf32663b3ada05d07a68f477a83deb))
* **exposition:** describe a method once, for every caller ([8362512](https://github.com/toa-io/toa/commit/8362512b372392c2598a95f4b8ef5903ce24c31b))
* **exposition:** skip a directive's span where the trace is not sampled ([2ca585e](https://github.com/toa-io/toa/commit/2ca585ef0d3f58560712321102ab98382d054af0))
* **exposition:** write an answered status onto the request's own labels ([7ead1b8](https://github.com/toa-io/toa/commit/7ead1b8d02c868ef64f7bf53d25f144f2da114db))
* **openspan:** build a metric's labels only for a new point ([edd0683](https://github.com/toa-io/toa/commit/edd06834400981a257f84c5a1352b7fd32990a2d))


# [1.0.0-alpha.303](https://github.com/toa-io/toa/compare/v1.0.0-alpha.302...v1.0.0-alpha.303) (2026-09-12)

### Bug Fixes

* **benchmarks:** attach the profiler to the latest boot of a process ([0d1ee23](https://github.com/toa-io/toa/commit/0d1ee23dc5c9cc6e86d26ee5a103352b1a201183))
* **benchmarks:** end the load a process breaks when it exits ([f8f1388](https://github.com/toa-io/toa/commit/f8f13882fea0ed276b99938aa6a2499b8585c089))
* **benchmarks:** keep the cache from removing a tree in use ([04e3c01](https://github.com/toa-io/toa/commit/04e3c01fd6ee940a0af78a5f47585bafe678049e))
* **benchmarks:** make an A/A run come out unchanged ([cc7fac8](https://github.com/toa-io/toa/commit/cc7fac8cff761418e14ed2b61d4c863f5c0dfb15))
* **benchmarks:** name the port in the authority of a request ([a2955eb](https://github.com/toa-io/toa/commit/a2955eb4bd50a916579e7554af2914ff408fa124))
* **benchmarks:** name the scenario of a calibration that fails ([dfa1c42](https://github.com/toa-io/toa/commit/dfa1c42be751217627c5e6f8629a7f8b3c2efea2))
* **benchmarks:** stop counting a token re-issue as the cost of a request ([0dfbe3d](https://github.com/toa-io/toa/commit/0dfbe3dc1cc4032edefb0258ede260aa8482c596))
* **benchmarks:** swap the revisions' slots every block and wait for their outboxes ([e133b99](https://github.com/toa-io/toa/commit/e133b9918f90d09566314152427857495b20fb86))
* **compose:** raise mongod's open file limit to what its collections need ([e92ce48](https://github.com/toa-io/toa/commit/e92ce48a3e6e79d982f635452f1dd090b9a2fe27))
* **exposition:** state that flow:compose reads the reply it composes ([08e561d](https://github.com/toa-io/toa/commit/08e561da42080b3aa395c647bcabf3136d3e0486))
* **telemetry:** narrow an instrument where the suite reads one ([5809aaf](https://github.com/toa-io/toa/commit/5809aaf6890fb555d9f376c73e9200dd77bfc710))

### Features

* **benchmarks:** compare the request path of two revisions on one machine ([e664541](https://github.com/toa-io/toa/commit/e664541283dce53583b15dcf2291d23d0b4dbad2))
* **core:** carry an output encoded for a caller that reads bytes ([38fdb32](https://github.com/toa-io/toa/commit/38fdb3234dee1ad83f755379f39eeab5708a29d1))
* **core:** measure operations and calls ([0d98e48](https://github.com/toa-io/toa/commit/0d98e480f38058ac0466de8b150951abe0254f2a))
* **core:** read a projection for an observation and refuse it to every other type ([e38c926](https://github.com/toa-io/toa/commit/e38c926ce0a7149aa8b618845e48042ffd1e7eb6))
* **core:** restrict an operation's output to what its request asks for ([532b08e](https://github.com/toa-io/toa/commit/532b08e388d2fcee54c367d344aeb74524ecf6c4))
* **exposition:** ask an operation for what io:output admits ([6c07c75](https://github.com/toa-io/toa/commit/6c07c7595a71a55e0110e63b3d8e121d8e1ce4b0))
* **exposition:** measure requests by route rather than by URL ([3da0c2b](https://github.com/toa-io/toa/commit/3da0c2b9ed3563edee2b754d8c420a93a5f20a67))
* **exposition:** send the projection a route declares with its call ([edc2e93](https://github.com/toa-io/toa/commit/edc2e930761d32a599e2486991f961385e8f9219))
* **metrics:** count what no span reaches ([efabf89](https://github.com/toa-io/toa/commit/efabf89e78f98a604bb939f476a937fc9ee106b3))
* **metrics:** measure storage, stash, blob storages and fetch ([252298b](https://github.com/toa-io/toa/commit/252298bb9f34421694da4ee89742d62b47c39dfb))
* **observability:** post metrics to the local Prometheus ([e0c702e](https://github.com/toa-io/toa/commit/e0c702e989f062fb79146fcdab634d1c59f9ed75))
* **openspan:** add a metrics registry and its console exporter ([18cb39c](https://github.com/toa-io/toa/commit/18cb39ca7f5816d610b1e10d919c96d94d4a9d04))
* **openspan:** export metrics over OTLP/HTTP ([1fe23b8](https://github.com/toa-io/toa/commit/1fe23b8271121ad81e0d750dc97d4548ce5a871c))
* **operations:** a composition states how many replicas it runs ([4466f5a](https://github.com/toa-io/toa/commit/4466f5abcc22c6dceb2994a0143b6bf9d5201d9d))
* **telemetry:** configure metrics from the context annotation ([7eaaa94](https://github.com/toa-io/toa/commit/7eaaa9415e77a4a02802994d16d44754c4f41694))
* **telemetry:** let a component declare its own metrics ([05aa3c7](https://github.com/toa-io/toa/commit/05aa3c72cd6a160e1cef99df6176a7f627075bc0))

### Performance Improvements

* **bindings.amqp:** answer an output as bytes where its caller reads them ([96be109](https://github.com/toa-io/toa/commit/96be1096abaaf6d1d01d1a1b62354a656bbb9f20))
* **bindings.amqp:** depend on comq 0.20.1, which sends a message without delay ([4e34c3b](https://github.com/toa-io/toa/commit/4e34c3ba51d1a086b5c82eeaa78107ce628e4494))
* **core:** derive a call identity with node:crypto from a parsed namespace ([7591600](https://github.com/toa-io/toa/commit/75916009409e4ae446d70d4ecbcc5af3972ec941))
* **core:** read TOA_ENV when an operation is created ([c56d6b7](https://github.com/toa-io/toa/commit/c56d6b7e7d70b179c0d7473a22ee2f1e8c44b5fe))
* **exposition:** abort a request's controller only when its reply is unfinished ([10194f1](https://github.com/toa-io/toa/commit/10194f1abdaa32e8f7d425a18893685a5441189c))
* **exposition:** tag a reply a client may keep ([1bc0d97](https://github.com/toa-io/toa/commit/1bc0d9756e61c562aa4252f26f1ced903267c846))
* **exposition:** write a component's bytes and tag a reply by its body ([90b3bba](https://github.com/toa-io/toa/commit/90b3bbac5e2bc08085b27abfc4c2ebdcc349d516))
* **identity.tokens:** import jose once ([6772753](https://github.com/toa-io/toa/commit/67727530a47873a99f97d26769cb202b795b4414))
* **identity.tokens:** open a token with node:crypto ([1f72eaa](https://github.com/toa-io/toa/commit/1f72eaa9d977b8616467ea4939cef48c139a04ba))
* **storages.mongodb:** rename a record's _id to id in place ([4aeb2a1](https://github.com/toa-io/toa/commit/4aeb2a1d61f7f2b0ddab203b5887152e8917ef7f))


# [1.0.0-alpha.302](https://github.com/toa-io/toa/compare/v1.0.0-alpha.301...v1.0.0-alpha.302) (2026-09-11)

### Bug Fixes

* **exposition:** a stream the client closes is not logged as an error ([ba41535](https://github.com/toa-io/toa/commit/ba415358baa36d400e4748732d4ddb3d0c59f673))

### Features

* **boot:** a run command may wait until the component is served ([0f66bed](https://github.com/toa-io/toa/commit/0f66bedf7b54dc9c1397f7f32bbccbffde7288ca))


# [1.0.0-alpha.301](https://github.com/toa-io/toa/compare/v1.0.0-alpha.300...v1.0.0-alpha.301) (2026-09-11)

### Bug Fixes

* address review of the environment fallback chain ([900160b](https://github.com/toa-io/toa/commit/900160b60b6a017868aae84310730b91ea7d26f0))
* **norm:** an operation that takes no input states none ([3b69b4c](https://github.com/toa-io/toa/commit/3b69b4c92b3f06361a3552f036a927f4ff32e58b))
* **operations:** a composition of evicted components asks for no resources ([a6a3ec7](https://github.com/toa-io/toa/commit/a6a3ec76781812f5a9bdd46c6de0fe7769174d57))

### Features

* **exposition:** a request whose header holds a censored value is answered 451 ([04f275a](https://github.com/toa-io/toa/commit/04f275a641f37d2519d7ef209f4e0d0b2b5421bd))
* **norm:** an environment name may fall back along a colon-separated chain ([a267c1c](https://github.com/toa-io/toa/commit/a267c1caae816a75ada8352d5361b99817c72eb1))
* **operations:** an evicted component is given its environment and configuration ([6cf7890](https://github.com/toa-io/toa/commit/6cf7890a632a2185d2b7d9790890a04187e5a897))

### Reverts

* **ui:** the shadcn component indexes are as the generator writes them ([e02f03e](https://github.com/toa-io/toa/commit/e02f03e29d0565be83a936bfd21c24b49206e63f))


# [1.0.0-alpha.300](https://github.com/toa-io/toa/compare/v1.0.0-alpha.299...v1.0.0-alpha.300) (2026-09-11)

* feat(boot)!: a process is a thing, and an extension may keep something in one ([528d6cd](https://github.com/toa-io/toa/commit/528d6cdd307b45a6c30b6a184d7e06b3328cecf8))
* feat(core)!: an operation may ask to run once ([dca616c](https://github.com/toa-io/toa/commit/dca616cb380a7a389e277875d3bd5ca55a6e4d45))

### Bug Fixes

* **core:** a caller that stops waiting is answered at once, and its call is made nowhere ([c96880a](https://github.com/toa-io/toa/commit/c96880a39adc288153816ff54213bbb71fc96d48))
* **core:** a lookup and a failed publication say what became of them ([47b924b](https://github.com/toa-io/toa/commit/47b924b02f002ace14698365823df92f5379c537))
* **exposition:** a null reply is 404 again ([a01d403](https://github.com/toa-io/toa/commit/a01d4032bc29ffa70f310a1d006bb67e2d4d1c58))
* **exposition:** a route that maps only the instance keeps an input of none ([3cde80c](https://github.com/toa-io/toa/commit/3cde80c3f1c669a7959508ecfeb1cc7ef59c7ace))
* **extensions:** what a factory remembers does not outlive the tree it was made for ([dd36631](https://github.com/toa-io/toa/commit/dd3663160f500eadfb701bf840ef3741a2d075f0))

### Features

* **cli:** generate env for listed components and services ([b830613](https://github.com/toa-io/toa/commit/b830613ae2a0443bf8e72a353ffb6f2efaa72fb5))
* **cli:** run several extension services with `toa serve` ([e8eee8c](https://github.com/toa-io/toa/commit/e8eee8c8b7ed2c82bdf935f2f2065d7b1e72aab8))
* **cli:** toa serve refuses a listed service that is off in this environment ([f3aecef](https://github.com/toa-io/toa/commit/f3aecef7b9809a9e6088ed2eb0864f9821d8c465))
* **cli:** write types for components this context does not deploy ([964a3b9](https://github.com/toa-io/toa/commit/964a3b9d60fd6aa3a3b81a0bd024aa8aca95f179))
* **core:** a call carries what it is, and a chain of them carries it down ([ebd7769](https://github.com/toa-io/toa/commit/ebd776984a79adb9bf4a97b680128be1efab856f))
* **core:** a call may name the process it goes to, and wait for a set time ([7d8adb2](https://github.com/toa-io/toa/commit/7d8adb2772a95ff45ae5374efdedfb5a857fbbe9))
* **core:** a connector says whether it has been disposed of ([5db7c49](https://github.com/toa-io/toa/commit/5db7c497df3c10310f1efaa178b9201d4dcba7a0))
* **core:** an assignment may ask to run once as well ([10fbcbd](https://github.com/toa-io/toa/commit/10fbcbd86a5e82960e65f62c09d0a465ae8d0353))
* **exposition:** a client's idempotency key is what the call is ([3092028](https://github.com/toa-io/toa/commit/3092028df2803183c7e0ab08a7e89de25b36151b))
* **exposition:** a route may name the process a stateful operation is called on ([f66d085](https://github.com/toa-io/toa/commit/f66d085c8cf1a646685bc9a3ca2ee0f7e0211bfa))
* **exposition:** discovery lists status codes, and a null reply is Gone ([b928f28](https://github.com/toa-io/toa/commit/b928f28c6a72028cd76614ac937cd35c7d385c62))
* **norm:** a context says what it does not deploy ([135e6fd](https://github.com/toa-io/toa/commit/135e6fdfbc4270762028e9e5a0516766960ce59c))
* **operations:** a rollout spreads the pods of its revision across nodes ([63be649](https://github.com/toa-io/toa/commit/63be649a73978a415f0c1e7ffb3837ffa7802da7))

### BREAKING CHANGES

* `Storage.store`, `.upsert` and `.ensure` take one more
  argument, and `Storage` has two more members. A connector that ignores them
  works exactly as it did; a component that asks it for `once` is refused at
  boot. See migrations/299.md.
* a composition booted directly has no readiness probe. Readiness is
  the process's, and a composition is not a process. `stage.workload` boots one where a
  suite needs it.


# [1.0.0-alpha.299](https://github.com/toa-io/toa/compare/v1.0.0-alpha.298...v1.0.0-alpha.299) (2026-09-10)

* feat(core)!: an endpoint a component does not provide is refused with a code ([6cabf9c](https://github.com/toa-io/toa/commit/6cabf9ccef9353f19a727888c667f5059c1ad2b5))

### Bug Fixes

* **bindings.amqp:** work with nobody waiting for it survives failing ([e70dd59](https://github.com/toa-io/toa/commit/e70dd59fc277623928ca132e2b911c5c4f441ffc))
* **cadence:** a delayed call is settled by its outcome, not by the attempt ([ac1c54b](https://github.com/toa-io/toa/commit/ac1c54b878e2705d81ce8365cf2f13e1d5ce0e83))
* **cli:** a process on its way out keeps its telemetry ([eb33bd4](https://github.com/toa-io/toa/commit/eb33bd4fd6a1beabf2a2535cdd0901037a4587f7))
* **convergence:** the merge outcome is a trace ([e1c4190](https://github.com/toa-io/toa/commit/e1c4190317a589bfdb254648a0e907684c248589))
* **convergence:** the refusal names what it can see ([7db9767](https://github.com/toa-io/toa/commit/7db9767dcf0c415a9a5b2b9d85abd7e564bd96c8))
* **core:** the chain's test imports what the endpoint code already did ([ca474c8](https://github.com/toa-io/toa/commit/ca474c845a4376b40aaba534979859114c1b89d9))
* **core:** what the pump publishes is a debug line ([a1f98e9](https://github.com/toa-io/toa/commit/a1f98e90dc1dd4f43124d4f221f62cfd4d9b202a))
* **exposition:** a stop leaves no stream running ([2816c1b](https://github.com/toa-io/toa/commit/2816c1b107b8774cf64f5c35f0008b32eaa92a69))
* report configuration and discover lifecycle at trace ([e713bf9](https://github.com/toa-io/toa/commit/e713bf99a0f6306c655f733b4209923841f88392))
* **stash:** await the store ([34ecdb6](https://github.com/toa-io/toa/commit/34ecdb6b03eca639869569adc121402fa197e734))

### Features

* **bindings.amqp:** a binding carries a channel, addressed by label ([17cf178](https://github.com/toa-io/toa/commit/17cf1782d1c47d033c02f99947b766eb9d45df75))
* **bindings.amqp:** a message that can never be processed is kept at once ([5dd9e4b](https://github.com/toa-io/toa/commit/5dd9e4b1d9403a324eac5b64146d5f1170f70e95))
* **cadence:** a delayed call is made by the chain that asked for it ([0a38ac6](https://github.com/toa-io/toa/commit/0a38ac672516783644e27085e9372bcff6116d1a))
* **cadence:** a deployment makes the calls of the region it is ([60736e5](https://github.com/toa-io/toa/commit/60736e5a56a7f96648c8a3d1ddc1f4c6c8197b5e))
* **cli:** a region's broker topology is exported ([697ca6c](https://github.com/toa-io/toa/commit/697ca6ca08091a79a23c59ffe5ef5d9d462dbb8a))
* **convergence:** deployments of one context converge ([8a70343](https://github.com/toa-io/toa/commit/8a70343cf6953aab58d4a25bac215508ff8d9a37))
* **convergence:** the environment is which region a deployment is ([87f468a](https://github.com/toa-io/toa/commit/87f468af4da386c4c27057e817610768db841ac7))
* **convergence:** what an extension ships converges too ([b3be33d](https://github.com/toa-io/toa/commit/b3be33d2a1db45cfd844288467441aea2f4a722d))
* **core:** a call carries the chain it came by, and a circle is refused ([fccc887](https://github.com/toa-io/toa/commit/fccc8875b4af0d8cec914291c95db1c99e4a6a3f))
* **core:** a chain crosses an event, and the circle it closes is refused ([abd6ee2](https://github.com/toa-io/toa/commit/abd6ee22718c23dfdbc0974b3beec4afe0934533))
* **core:** a component reads the region it runs in ([fadc335](https://github.com/toa-io/toa/commit/fadc335bca9e71e6f2f592fa3ee13783cd71642b))
* **core:** a record carries the region that wrote it ([13ed187](https://github.com/toa-io/toa/commit/13ed187604f06dec66feec2e26ccf9dae30bb048))
* **core:** an outbox row is published to destinations ([cfb77b4](https://github.com/toa-io/toa/commit/cfb77b4826ff0f9560769a0996981e143d6525af))
* **core:** an outbox that owns no lane says so ([1ad693c](https://github.com/toa-io/toa/commit/1ad693cf5e2a6e2451e23e8c6d07831957ca150b))
* **core:** every system property is required ([52c468a](https://github.com/toa-io/toa/commit/52c468aacb03d0347a0e044f6bd76677bdd6af36))

### BREAKING CHANGES

* invoking an endpoint a component does not provide rejects with
  `EndpointException` (code 402) rather than an `AssertionError`.


# [1.0.0-alpha.298](https://github.com/toa-io/toa/compare/v1.0.0-alpha.297...v1.0.0-alpha.298) (2026-09-08)

### Bug Fixes

* **ui:** system fonts, and the discovery signature follows the list ([81abb0f](https://github.com/toa-io/toa/commit/81abb0f347383793ce9cfc34ff25e0f98c223a11))

### Features

* **operations:** tag a deploy with the environment so registries can prune ([7247c35](https://github.com/toa-io/toa/commit/7247c35f33fb34dcfb3ffa04b196c14bfb3d5620))


# [1.0.0-alpha.297](https://github.com/toa-io/toa/compare/v1.0.0-alpha.296...v1.0.0-alpha.297) (2026-09-08)

* feat(exposition)!: the gateway names itself in `exposition`, not `server` ([e707c63](https://github.com/toa-io/toa/commit/e707c6326b00db3dd648a3f3bb9bc7b21c0e6b4c))

### BREAKING CHANGES

* the `server` response header is no longer set. What it carried
  is in `exposition`, as `<version> <context>/<environment>`.


# [1.0.0-alpha.296](https://github.com/toa-io/toa/compare/v1.0.0-alpha.295...v1.0.0-alpha.296) (2026-09-08)

### Bug Fixes

* **exposition:** the gateway's image carries every storage provider ([ab19d25](https://github.com/toa-io/toa/commit/ab19d2567764d5a3148b067f186819d7e646908f))

### Features

* **exposition:** bind OAuth access tokens to the resource they were issued for ([a1728e1](https://github.com/toa-io/toa/commit/a1728e134287c9dd6a710370c1b9abc6d1139a54))
* **exposition:** the discovery page says what answered it ([78f6b2f](https://github.com/toa-io/toa/commit/78f6b2f31f1a85ef803b53a17f3dfc637a215e3a))


# [1.0.0-alpha.295](https://github.com/toa-io/toa/compare/v1.0.0-alpha.294...v1.0.0-alpha.295) (2026-09-07)

**Note:** Version bump only for package @toa.io/toa





# [1.0.0-alpha.294](https://github.com/toa-io/toa/compare/v1.0.0-alpha.293...v1.0.0-alpha.294) (2026-09-07)

### Bug Fixes

* **cli:** `toa npm` reads back through the range npm wrote ([8af4c53](https://github.com/toa-io/toa/commit/8af4c536fb0bf7f122a98d864d903f580ad832ba))

### Features

* **configuration:** refuse a plain string where the schema declares a secret ([f100057](https://github.com/toa-io/toa/commit/f1000576370c4fb02bac30313097825c159f3a45))


# [1.0.0-alpha.293](https://github.com/toa-io/toa/compare/v1.0.0-alpha.292...v1.0.0-alpha.293) (2026-09-07)

### Bug Fixes

* **exposition:** identity.tokens declares the jose it now imports ([dafd811](https://github.com/toa-io/toa/commit/dafd81123a65111332f38e8e11d75c3af8e0450f))
* **runtime:** the cadence extension is installed with the runtime ([a13c585](https://github.com/toa-io/toa/commit/a13c58530ece55fa618ae4bd2186eabf41625978))

### Features

* **cli:** `toa npm` installs what a Context's components declare ([97196f0](https://github.com/toa-io/toa/commit/97196f00feb1b422c6f7ac3a4ddcb47a5ba60d71))
* **exposition:** a queryable method states what picks the records ([a3a047e](https://github.com/toa-io/toa/commit/a3a047ead018aac494b4da6c9df722ed94c9acd8))
* **exposition:** discovery carries guides for authentication and multipart responses ([cd82e1d](https://github.com/toa-io/toa/commit/cd82e1d9049b62298f823788185570e35ab0a536))


# [1.0.0-alpha.292](https://github.com/toa-io/toa/compare/v1.0.0-alpha.291...v1.0.0-alpha.292) (2026-09-07)

### Features

* **cli:** the deployment library is a peer, and the binary is the CLI's ([a923f81](https://github.com/toa-io/toa/commit/a923f8173a55ed1c091213a7c7db1863ca1d0ba6))
* **definitions:** an operation is read from its source ([56ee048](https://github.com/toa-io/toa/commit/56ee0485e7f00fa52bd9de9a4b0c780127b3ee87))
* **definitions:** the version of Toa is the definitions package's ([3d0272e](https://github.com/toa-io/toa/commit/3d0272ea0ab862f4b6c2e58a2f003f92d0f8a87f))
* **definitions:** what a package declares is read from one package ([7052341](https://github.com/toa-io/toa/commit/70523411b5d9e2b204c999aa02365173f3bb518d))
* **norm:** a package's definition is read by one resolver ([bffd41c](https://github.com/toa-io/toa/commit/bffd41c8d18c42786b0bf321623088b9dabc4724))


# [1.0.0-alpha.291](https://github.com/toa-io/toa/compare/v1.0.0-alpha.290...v1.0.0-alpha.291) (2026-09-07)

**Note:** Version bump only for package @toa.io/toa





# [1.0.0-alpha.290](https://github.com/toa-io/toa/compare/v1.0.0-alpha.289...v1.0.0-alpha.290) (2026-09-07)

* fix(operations)!: an image starts as root again ([9eb0db7](https://github.com/toa-io/toa/commit/9eb0db75e3d02098fe75710280e8e15e63b73d57))
* The runtime's environment is not a component's (#1070), closes [#1070](https://github.com/toa-io/toa/issues/1070)

### Bug Fixes

* **bindings.amqp:** a lost connection is restored again, with comq 0.16.1 ([9002d21](https://github.com/toa-io/toa/commit/9002d2195306decad9ad02c15f195d89df570f57))
* **core:** a connection that crosses a teardown is taken down with it ([1e44f0d](https://github.com/toa-io/toa/commit/1e44f0dddbf90ed7ad5c2086ce6fe30aa7317c90))

### BREAKING CHANGES

* a component that read `process.env.TOA_*` reads `context` instead;
  `echo(input)` no longer substitutes from the environment; a bash operation sees no
  `TOA_*`; images no longer set `USER node` — see migrations/289.md.
* an image built by alpha.289 runs its composition as `node` and
  leaves the deployed environment readable under /proc; rebuild on 290. Nothing in
  a context or a manifest changes.


# [1.0.0-alpha.289](https://github.com/toa-io/toa/compare/v1.0.0-alpha.288...v1.0.0-alpha.289) (2026-09-07)

* A deploy moves only what changed, and a component sees none of the runtime's environment (#1073) ([f38e3db](https://github.com/toa-io/toa/commit/f38e3db533f24db866c57bfa1ef294eff1eaf499)), closes [#1073](https://github.com/toa-io/toa/issues/1073) [#1064](https://github.com/toa-io/toa/issues/1064) [#1066](https://github.com/toa-io/toa/issues/1066) [#1067](https://github.com/toa-io/toa/issues/1067) [#1068](https://github.com/toa-io/toa/issues/1068) [#1069](https://github.com/toa-io/toa/issues/1069) [#1071](https://github.com/toa-io/toa/issues/1071) [#1070](https://github.com/toa-io/toa/issues/1070) [#1072](https://github.com/toa-io/toa/issues/1072)

### BREAKING CHANGES

* a component that read `process.env.TOA_*` reads `context` instead;
  `echo(input)` no longer substitutes from the environment; a bash operation sees no
  `TOA_*`; images no longer set `USER node` — see migrations/289.md.


# [1.0.0-alpha.288](https://github.com/toa-io/toa/compare/v1.0.0-alpha.287...v1.0.0-alpha.288) (2026-09-06)

**Note:** Version bump only for package @toa.io/toa





# [1.0.0-alpha.287](https://github.com/toa-io/toa/compare/v1.0.0-alpha.286...v1.0.0-alpha.287) (2026-09-06)

### Bug Fixes

* **boot:** a discovery belongs to the connection that made it ([48e1c8f](https://github.com/toa-io/toa/commit/48e1c8f668b1853134ae9fb2349c485e6da66c28))
* **cadence:** the scan reads what is owed, and nothing that is done ([581610e](https://github.com/toa-io/toa/commit/581610e87ac54c42491c882d5749ff3307700d35))

### Features

* **mongodb:** a migration says what it is doing ([a917a81](https://github.com/toa-io/toa/commit/a917a81fdc94eb23fd73182c0edf891e6b2df843))
