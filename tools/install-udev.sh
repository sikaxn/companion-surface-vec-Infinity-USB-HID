#!/usr/bin/env bash
set -euo pipefail

if [[ $EUID -ne 0 ]]; then
  echo "Run this script with sudo." >&2
  exit 1
fi

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
install -m 0644 "$script_dir/70-vec-infinity-footpedal.rules" /etc/udev/rules.d/70-vec-infinity-footpedal.rules
udevadm control --reload-rules
echo "Installed the VEC Infinity udev rule. Unplug and replug the pedal."
