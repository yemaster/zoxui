// CI runs the same self-contained checks as /tests/browser.html. A separate
// profile keeps the fixtures independent of the runner's saved preferences.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'

const dark = process.argv.includes('--liquid-dark')
const mode = dark ? 'theme=dark&liquid' : process.argv.includes('--liquid') ? 'theme=light&liquid' : 'theme=light'
const server = await createServer({ server: { watch: null, port: 0, host: '127.0.0.1' } })
await server.listen()

function annotate(level, title, message) {
  let text = String(message)
  if (text.length > 1000) {
    // Keep the first failure and final counts visible in the Actions summary.
    for (const line of text.split(/\r?\n/)) console.log('[' + title + '] ' + line)
    text = text.slice(0, 720) + '\n… full report in step log …\n' + text.slice(-220)
  }
  const escaped = text.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A')
  console.log('::' + level + ' title=' + title + '::' + escaped)
}

async function check(page) {
  const profile = await mkdtemp(join(tmpdir(), 'zox-check-'))
  const url = new URL('tests/' + page + '.html?isolated&' + mode, server.resolvedUrls.local[0])
  const chrome = spawn(process.env.CHROME_BIN || 'google-chrome', [
    '--headless', '--no-first-run', '--disable-background-networking', '--window-size=1420,1080',
    '--user-data-dir=' + profile, url.href,
  ], { stdio: ['ignore', 'ignore', 'pipe'] })
  let stderr = ''
  chrome.stderr.setEncoding('utf8').on('data', chunk => { stderr = (stderr + chunk).slice(-2048) })
  const exit = once(chrome, 'close').then(
    ([code, signal]) => ({ text: 'Chrome exited early (' + (signal || 'code ' + code) + ')' }),
    error => ({ text: error.message }),
  )
  const { promise, resolve } = Promise.withResolvers()
  server.ws.on('zox:checks', resolve)
  const timer = setTimeout(() => resolve({ text: page + ' timed out' }), 180000)
  try {
    const { result, text } = await Promise.race([promise, exit])
    const details = !result && stderr ? text + '\n' + stderr.trim() : text
    annotate(result === 'passed' ? 'notice' : 'error', page, details)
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
