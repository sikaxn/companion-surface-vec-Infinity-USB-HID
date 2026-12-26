import type { SurfaceSchemaLayoutDefinition } from '@companion-surface/base'
import { PEDAL_CONTROL_IDS } from './protocol.js'

/** A physical left-to-right row of three input-only pedals. */
export function createSurfaceSchema(): SurfaceSchemaLayoutDefinition {
  return {
    stylePresets: { default: {} },
    controls: Object.fromEntries(
      PEDAL_CONTROL_IDS.map((controlId, column) => [controlId, { row: 0, column }]),
    ),
  }
}
