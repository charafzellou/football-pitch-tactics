import { execFileSync } from 'node:child_process'
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Runs the real Makefile in a scratch copy, with `bun` and `curl` replaced by no-ops.
const makefile = fileURLToPath(new URL('../../Makefile', import.meta.url))

let root: string

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'make-'))
  copyFileSync(makefile, join(root, 'Makefile'))
  mkdirSync(join(root, 'bin'))
  mkdirSync(join(root, 'frontend'))
  for (const name of ['bun', 'curl']) {
    writeFileSync(join(root, 'bin', name), '#!/bin/sh\nexit 0\n')
    chmodSync(join(root, 'bin', name), 0o755)
  }
  for (const name of ['bun.lock', 'db.sqlite']) writeFileSync(join(root, 'frontend', name), 'keep')
})

afterEach(() => rmSync(root, { recursive: true, force: true }))

describe.each(['setup', 'frontend-run'])('make %s', (target) => {
  it('keeps the database and lockfile, without needing a .env file', () => {
    execFileSync('make', [target], {
      cwd: root,
      env: { ...process.env, PATH: `${join(root, 'bin')}${delimiter}${process.env.PATH}` },
      stdio: 'pipe',
    })
    expect(existsSync(join(root, 'frontend', 'db.sqlite'))).toBe(true)
    expect(existsSync(join(root, 'frontend', 'bun.lock'))).toBe(true)
  })
})
