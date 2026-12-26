## VEC Infinity USB Footpedal

This surface adds the three pedals as a single row in Companion:

| Left | Middle | Right |
| --- | --- | --- |
| `0-0` | `1-0` | `2-0` |

Assign actions to those three Companion buttons. Press, release, hold, and simultaneous pedal combinations are supported. The pedal has no display or lights.

The module recognizes USB HID `05F3:00FF` on Windows and Linux. On Linux, Companion needs permission to open the matching `/dev/hidraw*` node. See the repository README for the udev rule and setup steps.

Only ECS IN-USB-1 hardware has been tested.
