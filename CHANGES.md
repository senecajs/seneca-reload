# Changes

## 0.6.0 2026-11-22

First entry of this change log. Earlier versions are on npm and in the git
history.

* Seneca 4: the peer dependency is `seneca` `^4.0.0` (was
  `>=3||>=4.0.0-rc2`). Seneca 3 users stay on `@seneca/reload@0.5`.
* Node.js 24 or later (`engines.node` `>=24`).
* The peer dependency `seneca-promisify` is removed. Seneca 4 has
  promises built in, and the tests no longer load the plugin (D4).
* The file watcher is closed by a `this.destroy` handler when Seneca
  closes, instead of a legacy `role:seneca,cmd:close` hook, which Seneca 4
  reports with the warning `SENECA_DEP_LEGACY_CLOSE_HOOK` (D4).
* The `types` field names `dist/reload.d.ts`, which the package ships. In
  0.5.0 it named `dist/gateway.d.ts`, which does not exist.
* The tests now cover reloading: a child process changes an action file
  and a file that it requires, in a temporary directory, and waits for the
  new result. They also check that the watcher is closed when Seneca
  closes, and the inactive mode (`active: false`).
* Tests run on the Node.js test runner (`node:test`) with
  `node:assert/strict` instead of jest 29. The tests stay in TypeScript:
  `npm test` compiles them with `src/` into `dist-test/` (`tsc -p test`,
  ignored by git) and runs them. The 5 tests are the same. `toEqual` is
  `equal` or `deepEqual`, `toMatchObject` is `partialDeepStrictEqual`,
  `not.toMatch` is `doesNotMatch`, the jest spy on
  `FSWatcher.prototype.close` is `mock.method` from `node:test`, and the
  jest timeout is a `timeout` option. The tests load the plugin `p0` as
  `../../test/p0`, relative to the compiled test file in `dist-test/test`.
  `npm test` prints a coverage report of `src/`, as jest did, with no
  threshold. jest, `@types/jest`, esbuild, esbuild-jest, `jest.config.js`
  and the `test-watch` script are removed. `@types/node` `^24.0.0` is a
  declared development dependency, since `npm run build` needs it and jest
  no longer brings it in. The repository has an `.nvmrc` that selects
  Node.js 24.
