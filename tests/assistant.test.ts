import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { guide, simulate, unknown, topics } from '../src/data/knowledge.ts'
import { assistant, match } from '../server/assistant.ts'
test('guide selects verified sources', () => {
  for (const [i, q] of [
    'Audio vs display',
    'How does the assistant work?',
    'Does it need an iPhone?',
    'Can it read WhatsApp messages?',
    'Can it interpret?',
    'What can it do in India?',
    'How does privacy work?',
    'Does it send without asking?',
    'How do preorders work?',
    'When will Display Glasses ship?',
    'Who makes Kyra?',
  ].entries()) {
    assert.equal(guide(q).text, topics[i].text, q)
  }
  for (const q of ['Battery life?', 'How much does display weigh in grams?', 'How warm is it today?'])
    assert.deepEqual(guide(q), unknown)
})
test('simulator proposes actions, never executes them', () => {
  assert.match(simulate('What’s on my calendar?').text, /9:30/)
  assert.match(simulate('Summarize the meeting').text, /fabric/)
  assert.match(simulate('Order groceries').action!, /160/)
  assert.match(simulate('reply').action!, /downstairs/)
  assert.equal(simulate('Remind me at 9').action, 'Remind me at 9')
  assert.deepEqual(simulate('yes'), unknown)
})
test('server accepts only topic indexes from the provider', async () => {
  for (const content of ['0', '-1', '99', 'made up answer', '0.1']) {
    const answer = await match('sample', {
      request: async () => Response.json({ choices: [{ message: { content } }] }),
    })
    assert.equal(answer.text, content === '0' ? topics[0].text : unknown.text)
  }
})
test('optional endpoint validates consent, origin, length, throttling and provider errors', async (t) => {
  let calls = 0
  const server = createServer(
    assistant({
      key: 'fake',
      model: 'test',
      request: async () => {
        calls++
        return new Response(null, { status: 503 })
      },
    }),
  )
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  t.after(() => {
    server.close()
  })
  const addr = server.address()
  if (!addr || typeof addr === 'string') throw Error()
  const url = 'http://127.0.0.1:' + addr.port
  const send = (question: string, consent = true, origin = url) =>
    fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin },
      body: JSON.stringify({ question, consent }),
    }).then((r) => r.status)
  assert.equal(await send('hello', true, 'https://other.invalid'), 403)
  assert.equal(await send('hello', false), 400)
  assert.equal(await send(' '), 400)
  assert.equal(await send('a'.repeat(241)), 400)
  assert.equal(await send('a'.repeat(2049)), 413)
  assert.equal(calls, 0)
  for (let i = 0; i < 6; i++) assert.equal(await send('hello'), 502)
  assert.equal(await send('hello'), 429)
  assert.equal(calls, 6)
})
