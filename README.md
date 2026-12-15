# On-Call Command Center (demo)

A single-file, mobile-friendly dashboard for a monthly doctors' on-call schedule.
Arabic (RTL) by default with an English toggle, light/dark themes, works on desktop and iPhone.

**All names, phone numbers and e-mails are fictional.**

## Views
Today · Month (grid/list) · Quarter · Timeline · Doctors · Workload · Alerts

## Editing
Tap the lock icon and enter the demo PIN (`1234`, changeable in Settings), then:
add / replace / remove / swap doctors on any shift (tap, or drag on desktop), mark leave,
edit contacts, add or remove doctors, change shift times and rule limits.
Rule checks (double-booking, no rest after nights, leave clashes, empty shifts, limits) warn but never block.
Undo/redo and a change log are included. Edits are saved in the browser on the device;
use Settings → Export / Import (JSON) or the calendar export (ICS) to share.

## Run
Open `index.html` — no build, no server, no dependencies.
