
import { describe, test, mock } from 'node:test'
import assert from 'node:assert/strict'

import ChildProcess from 'node:child_process'
import Fs from 'node:fs'
import Os from 'node:os'
import Path from 'node:path'

import { FSWatcher } from 'chokidar'
import Seneca from 'seneca'

import Reload from '../src/reload'

// npm test runs this file compiled, from dist-test/test. The plugin p0 and
// the child script stay in test/. Seneca resolves a relative plugin path
// from the module that loaded Seneca: this file.
const TEST_DIR = Path.join(__dirname, '..', '..', 'test')
const P0 = '../../test/p0'

describe('reload', () => {

  test('happy', async () => {
    const seneca = Seneca({ legacy: false }).test().use(Reload)
    await seneca.ready()
    await seneca.close()
  })


  test('first-load', async () => {
    const s0 = await Seneca({ legacy: false })
      .test()
      .use(Reload, { active: 'off' !== process.argv[2] })
      .use(P0)
      .ready()

    assert.partialDeepStrictEqual(await s0.post('role:p0,color:red'), { color: 'red' })
    assert.partialDeepStrictEqual(await s0.post('role:p0,color:green'), { color: 'green' })

    await s0.close()
  })


  test('inactive', async () => {
    const s0 = await Seneca({ legacy: false })
      .test()
      .use(Reload, { active: false })
      .use(P0)
      .ready()

    assert.partialDeepStrictEqual(await s0.post('role:p0,color:red'),
      { color: 'red', x: 1111, z: -1 })
    assert.partialDeepStrictEqual(await s0.post('role:p0,color:green'),
      { color: 'green', g: 1, x: 22 })

    await s0.close()
  })


  for (const active of [false, true]) {
    test('TypeScript default export, active: ' + active, async () => {
      const s0 = await Seneca({ legacy: false })
        .test()
        .use(Reload, { active })
        .ready()

      try {
        const reload = s0.export('reload/make')(require)
        const action = reload('./default-action', 'Hello ')
        assert.equal(action.name, active ? 'reload_greet' : 'greet')
        assert.deepEqual(await action({ name: 'Sam' }), { greeting: 'Hello Sam' })
      }
      finally {
        await s0.close()
      }
    })
  }


  test('close-stops-watching', async () => {
    const close = mock.method(FSWatcher.prototype, 'close')
    try {
      const s0 = await Seneca({ legacy: false })
        .test()
        .use(Reload)
        .use(P0)
        .ready()

      assert.equal(close.mock.callCount(), 0)
      await s0.close()
      assert.equal(close.mock.callCount(), 1)
    }
    finally {
      close.mock.restore()
    }
  })


  // The plugin clears cached modules, so this test runs
  // test/reload-child.js in a separate Node process, against files in a
  // temporary directory, and the module cache of the test runner is left
  // alone. The child changes the files, polls until the action returns the
  // new result (no fixed sleeps), closes Seneca, and must then exit by
  // itself, which it can only do once the file watcher is closed.
  test('reload-on-change', { timeout: 90000 }, async () => {
    const dir = Fs.mkdtempSync(Path.join(Os.tmpdir(), 'seneca-reload-'))
    try {
      const res = await run_child(dir, 60000)

      if (0 !== res.code) {
        console.log(res)
      }
      assert.equal(res.signal, null)
      assert.equal(res.code, 0)

      const steps = res.stdout
        .split('\n')
        .filter((line: string) => line.startsWith('STEP '))
        .map((line: string) => JSON.parse(line.substring(5)))

      assert.deepEqual(steps, [
        { step: 'load', out: { v: 1, dep: 1, arg: 'A' } },
        { step: 'action-change', out: { v: 2, dep: 1, arg: 'A' } },
        { step: 'dependency-change', out: { v: 2, dep: 2, arg: 'A' } },
        { step: 'default-export', out: { v: 3, dep: 2, arg: 'A' } },
        { step: 'closed' },
      ])

      // The plugin uses this.destroy, not the legacy close hook.
      assert.doesNotMatch(res.stderr, /SENECA_DEP|DeprecationWarning/)
    }
    finally {
      Fs.rmSync(dir, { recursive: true, force: true })
    }
  })
})


function run_child(dir: string, deadline: number): Promise<any> {
  return new Promise((resolve, reject) => {
    const child = ChildProcess.spawn(
      process.execPath,
      ['--trace-deprecation', Path.join(TEST_DIR, 'reload-child.js'), dir],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    )

    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk) => stdout += chunk)
    child.stderr.on('data', (chunk) => stderr += chunk)

    // Only reached if the child hangs, for example because the watcher
    // is still open after close.
    const timer = setTimeout(() => child.kill('SIGKILL'), deadline)

    child.on('error', (err) => {
      clearTimeout(timer)
      reject(err)
    })

    child.on('close', (code, signal) => {
      clearTimeout(timer)
      resolve({ code, signal, stdout, stderr })
    })
  })
}
