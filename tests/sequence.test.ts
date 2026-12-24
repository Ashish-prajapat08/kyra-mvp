import test from 'node:test'
import assert from 'node:assert/strict'
import { chapters, chapterAt, pose } from '../src/product/sequence.ts'

test('each chapter target selects its own copy', () => {
  chapters.forEach(({ at }, i) => assert.equal(chapterAt(at), i))
})
test('assembly is complete at both ends, fully open for inspection and reversible', () => {
  const parts = ['lenses', 'hinges', 'housing', 'audio'] as const
  const times = Array.from({ length: 101 }, (_, i) => i / 100)
  const forward = times.map(pose)
  const reverse = [...times].reverse().map(pose).reverse()
  assert.deepEqual(forward, reverse)
  for (const key of parts) {
    assert.equal(forward[0][key], 0)
    assert.equal(forward[74][key], 1)
    assert.equal(forward[100][key], 0)
    assert(forward.every((frame) => frame[key] >= 0 && frame[key] <= 1))
  }
  assert.equal(forward[56].macro, 1)
})
