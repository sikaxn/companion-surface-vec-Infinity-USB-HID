/** The VEC 05F3:00FF descriptor defines three button bits and one constant byte. */
export const PEDAL_MASK = 0b111

export const PEDAL_CONTROL_IDS = ['0-0', '1-0', '2-0'] as const

export interface PedalTransition {
  controlId: (typeof PEDAL_CONTROL_IDS)[number]
  pressed: boolean
}

/** node-hid delivers the two input bytes directly; this device has no report ID. */
export function decodePedalMask(report: Uint8Array): number | null {
  if (report.length < 2) return null
  return report[0]! & PEDAL_MASK
}

/** Compare complete states, so held pedals and simultaneous presses stay independent. */
export function getPedalTransitions(previousMask: number, nextMask: number): PedalTransition[] {
  const changed = (previousMask ^ nextMask) & PEDAL_MASK
  const transitions: PedalTransition[] = []

  for (let index = 0; index < PEDAL_CONTROL_IDS.length; index++) {
    const bit = 1 << index
    if (changed & bit) {
      transitions.push({
        controlId: PEDAL_CONTROL_IDS[index]!,
        pressed: (nextMask & bit) !== 0,
      })
    }
  }

  return transitions
}
