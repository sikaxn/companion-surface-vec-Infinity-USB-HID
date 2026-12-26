import {
  createModuleLogger,
  type CardGenerator,
  type SurfaceContext,
  type SurfaceDrawProps,
  type SurfaceInstance,
} from '@companion-surface/base'
import type { HIDAsync } from 'node-hid'
import { decodePedalMask, getPedalTransitions } from './protocol.js'

export class VecInfinitySurface implements SurfaceInstance {
  readonly surfaceId: string
  readonly productName = 'VEC Infinity USB Footpedal'

  readonly #device: HIDAsync
  readonly #context: SurfaceContext
  readonly #logger = createModuleLogger('VEC Infinity')
  #mask = 0
  #closed = false

  constructor(surfaceId: string, device: HIDAsync, context: SurfaceContext) {
    this.surfaceId = surfaceId
    this.#device = device
    this.#context = context

    device.on('data', (report: Buffer) => {
      if (this.#closed) return
      const nextMask = decodePedalMask(report)
      if (nextMask === null) return
      this.#setMask(nextMask)
    })

    device.on('error', (error: Error) => {
      if (this.#closed) return
      this.#logger.error(`HID error: ${error.message}`)
      this.#context.disconnect(error)
    })
  }

  #setMask(nextMask: number): void {
    for (const transition of getPedalTransitions(this.#mask, nextMask)) {
      if (transition.pressed) this.#context.keyDownById(transition.controlId)
      else this.#context.keyUpById(transition.controlId)
    }
    this.#mask = nextMask
  }

  async init(): Promise<void> {}

  async ready(): Promise<void> {}

  async draw(_signal: AbortSignal, _drawProps: SurfaceDrawProps): Promise<void> {
    // The pedals have no screen, LEDs, or other output to render.
  }

  async blank(): Promise<void> {}

  async showStatus(_signal: AbortSignal, _cardGenerator: CardGenerator, _statusMessage: string): Promise<void> {}

  async setBrightness(_percent: number): Promise<void> {}

  async close(): Promise<void> {
    if (this.#closed) return
    this.#closed = true
    this.#setMask(0)
    try {
      await this.#device.close()
    } catch (error) {
      this.#logger.warn(`Error closing HID device: ${String(error)}`)
    }
  }
}
