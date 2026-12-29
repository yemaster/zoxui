// CI runs the same self-contained checks as /tests/browser.html. A separate
// profile keeps the fixtures independent of the runner's saved preferences.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'

const liquid = process.argv.includes('--liquid')
const mode = liquid ? 'theme=dark&liquid' : 'theme=light'
const server = await createServer({ server: { watch: null, port: 0, host: '127.0.0.1' } })
await server.listen()

function annotate(level, title, message) {
  const text = String(message).replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A')
  console.log('::' + level + ' title=' + title + '::' + text)
}

async function check(page) {
  const profile = await mkdtemp(join(tmpdir(), 'zox-check-'))
  const url = new URL('tests/' + page + '.html?isolated&' + mode, server.resolvedUrls.local[0])
  const chrome = spawn(process.env.CHROME_BIN || 'google-chrome', [
    '--headless', '--no-first-run', '--disable-background-networking', '--window-size=1420,1080',
    '--user-data-dir=' + profile, url.href,
  ], { stdio: 'ignore' })
  const exit = once(chrome, 'exit')
  const { promise, resolve } = Promise.withResolvers()
  server.ws.on('zox:checks', resolve)
  const timer = setTimeout(() => resolve({ text: page + ' timed out' }), 180000)
  try {
    const { result, text } = await Promise.race([promise, exit.then(() => ({ text: page + ' exited early' }))])
    annotate(result === 'passed' ? 'notice' : 'error', page, text)
    if (result !== 'passed') process.exitCode = 1
  } finally {
    clearTimeout(timer)
    server.ws.off('zox:checks', resolve)
    chrome.kill()
    await exit
    await rm(profile, { recursive: true, force: true, maxRetries: 4 })
  }
}

try {
  await check('render-audit')
  await check('browser')
} catch (error) {
  annotate('error', 'Browser runner', error.stack)
  process.exitCode = 1
} finally {
  await server.close()
}
