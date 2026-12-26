import {
  createModuleLogger,
  type DiscoveredSurfaceInfo,
  type HIDDevice,
  type OpenSurfaceResult,
  type SurfaceContext,
  type SurfacePlugin,
} from '@companion-surface/base'
import { HIDAsync } from 'node-hid'
import { VecInfinitySurface } from './instance.js'
import { createSurfaceSchema } from './surface-schema.js'

const VENDOR_ID = 0x05f3
const PRODUCT_ID = 0x00ff
// Only the ECS IN-USB-1 pedal has been tested with this VID/PID and report layout.
const logger = createModuleLogger('Plugin')

interface VecInfinityPluginInfo {
  path: string
}

const plugin: SurfacePlugin<VecInfinityPluginInfo> = {
  async init() {
    logger.info('VEC Infinity USB Footpedal plugin initialized')
  },

  async destroy() {},

  checkSupportsHidDevice(device: HIDDevice): DiscoveredSurfaceInfo<VecInfinityPluginInfo> | null {
    if (device.vendorId !== VENDOR_ID || device.productId !== PRODUCT_ID) return null
    if (device.interface !== 0 && device.interface !== -1) return null
    if (device.usagePage !== 0x0c || device.usage !== 0x03) return null

    // This model advertises no serial number. Companion adds a suffix if more
    // than one is connected; a single pedal keeps its assignments across ports.
    const serial = device.serialNumber?.trim()
    return {
      surfaceId: serial ? `vec-infinity:${serial}` : 'vec-infinity',
      description: device.product ?? 'VEC Infinity USB Footpedal',
      pluginInfo: { path: device.path },
    }
  },

  async openSurface(
    surfaceId: string,
    pluginInfo: VecInfinityPluginInfo,
    context: SurfaceContext,
  ): Promise<OpenSurfaceResult> {
    const device = await HIDAsync.open(pluginInfo.path)
    try {
      const surface = new VecInfinitySurface(surfaceId, device, context)
      logger.info(`Opened ${surfaceId} at ${pluginInfo.path}`)
      return {
        surface,
        registerProps: {
          brightness: false,
          surfaceLayout: createSurfaceSchema(),
          pincodeMap: null,
          configFields: null,
          location: null,
        },
      }
    } catch (error) {
      await device.close()
      throw error
    }
  },
}

export default plugin
