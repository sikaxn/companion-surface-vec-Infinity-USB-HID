# VEC Infinity USB HID Companion surface

This is a [Bitfocus Companion](https://companion.free/) surface module for the three-pedal **VEC Infinity USB Footpedal** (`05F3:00FF`). It uses the [Companion surface API](https://companion.free/for-developers/surface-development/surface-basics/overview/) and the structure of the [Ulanzi Stream Controller module](https://github.com/bitfocus/companion-surface-ulanzi-stream-controller) as its baseline.

**Hardware tested:** ECS IN-USB-1 only. Other pedals that expose `05F3:00FF` have not been verified.

The pedal appears as one row of three Companion controls:

| Physical pedal | HID bit | Companion control |
| --- | --- | --- |
| Left | `0x01` | `0-0` |
| Middle | `0x02` | `1-0` |
| Right | `0x04` | `2-0` |

Each control reports both press and release, including when pedals are pressed together. The hardware has no display, lights, or brightness setting, so assigning a button image in Companion will not change the pedal itself.

## Build and use

Use Companion 4.3 or newer and Node 22.21 or newer in the Node 22 series for building. Companion uses its own Node 22 runtime to run the module.

```sh
npm ci
npm test
npm run package
```

For local development, `npm run build` creates `dist/`. Put this project in a subfolder of your Companion developer modules directory, then enable developer modules in **Settings → Advanced → Developer** and select the parent directory. Enable **VEC Infinity USB Footpedal** under **Modules → Surfaces**. The connected pedal should appear under **Surfaces**; assign Companion buttons to the three positions.

`npm run package` creates a Companion module archive for installation. The project manifest currently uses `REPLACE_ME` for the repository and issue tracker URLs; replace those before publishing the module.

## Windows and Linux

The module uses the same `node-hid` input path on both platforms. It discovers VID `05F3`, PID `00FF`, HID interface 0, usage page `0x0C`, usage `0x03` and opens the path Companion found. No OS-specific input mapping or keyboard remapping is used.

- **Windows:** no extra driver is needed for the standard HID device. Close any software that has the pedal open if Companion cannot open it.
- **Linux:** the Companion process needs read access to the device's `/dev/hidraw*` node. Recent Companion installations may offer to sync udev rules from the manifest's USB IDs. Otherwise, install the included rule with `sudo bash ./tools/install-udev.sh`, then unplug and replug the pedal. The rule grants access to the `input` group and an active desktop user's `uaccess` ACL. If Companion runs as a service, add its user to the `input` group or adjust the rule for that service account.

The pedal has no serial number. With one connected pedal, its Companion surface ID remains `vec-infinity` across USB port changes. Companion adds a suffix when several identical devices are connected; which physical pedal gets a suffix may change after reconnection.

## HID protocol

The connected device's HID descriptor declares three one-bit buttons followed by padding and a constant byte. Its two-byte input reports use the first byte as a bitmask (`0x00` through `0x07`); the second byte is `0x00`. No output reports are sent. The code compares consecutive masks, so a pedal that stays down does not repeatedly fire, and releasing one pedal does not release the others.

## Development

`npm test` builds the TypeScript module and tests the report decoder and edge transitions. GitHub Actions runs the same checks on both Windows and Ubuntu with Node 22.
