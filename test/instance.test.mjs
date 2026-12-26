import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import test from 'node:test'
import plugin from '../dist/main.js'
import { VecInfinitySurface } from '../dist/instance.js'

test('discovers the pedal on both Windows and Linux HID interface conventions', () => {
  const device = {
    vendorId: 0x05f3,
    productId: 0x00ff,
    usagePage: 0x0c,
    usage: 0x03,
    path: 'example-path',
    product: 'VEC USB Footpedal',
  }

  for (const iface of [0, -1]) {
    const found = plugin.checkSupportsHidDevice({ ...device, interface: iface })
    assert.equal(found.surfaceId, 'vec-infinity')
    assert.deepEqual(found.pluginInfo, { path: 'example-path' })
  }
  assert.equal(plugin.checkSupportsHidDevice({ ...device, interface: 1 }), null)
  assert.equal(plugin.checkSupportsHidDevice({ ...device, interface: 0, productId: 1 }), null)
})

test('maps live reports to separate Companion press and release events', async () => {
  const events = []
  const device = new EventEmitter()
  device.close = async () => events.push('closed')
  const context = {
    keyDownById: (id) => events.push(`down:${id}`),
    keyUpById: (id) => events.push(`up:${id}`),
    disconnect: () => events.push('disconnected'),
  }
  const surface = new VecInfinitySurface('vec-infinity', device, context)

  for (const report of [[1, 0], [3, 0], [3, 0], [7, 0], [5, 0], [0, 0]]) {
    device.emit('data', Buffer.from(report))
  }
  assert.deepEqual(events, [
    'down:0-0',
    'down:1-0',
    'down:2-0',
    'up:1-0',
    'up:0-0',
    'up:2-0',
  ])

  device.emit('data', Buffer.from([4, 0]))
  await surface.close()
  device.emit('data', Buffer.from([7, 0]))
  assert.deepEqual(events.slice(-3), ['down:2-0', 'up:2-0', 'closed'])
})
