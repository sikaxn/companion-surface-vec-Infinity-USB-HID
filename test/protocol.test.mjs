import assert from 'node:assert/strict'
import test from 'node:test'
import { decodePedalMask, getPedalTransitions } from '../dist/protocol.js'

test('decodes the three button bits from the observed two-byte reports', () => {
  for (const mask of [0, 1, 2, 4, 3, 5, 6, 7]) {
    assert.equal(decodePedalMask(Buffer.from([mask, 0])), mask)
  }
  assert.equal(decodePedalMask(Buffer.from([0xff, 0])), 7)
  assert.equal(decodePedalMask(Buffer.from([1])), null)
})

test('emits independent press and release edges for combinations', () => {
  assert.deepEqual(getPedalTransitions(0, 1), [{ controlId: '0-0', pressed: true }])
  assert.deepEqual(getPedalTransitions(1, 3), [{ controlId: '1-0', pressed: true }])
  assert.deepEqual(getPedalTransitions(3, 7), [{ controlId: '2-0', pressed: true }])
  assert.deepEqual(getPedalTransitions(7, 5), [{ controlId: '1-0', pressed: false }])
  assert.deepEqual(getPedalTransitions(5, 0), [
    { controlId: '0-0', pressed: false },
    { controlId: '2-0', pressed: false },
  ])
  assert.deepEqual(getPedalTransitions(4, 4), [])
})
