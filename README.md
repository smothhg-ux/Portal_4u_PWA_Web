# Portal 4u PWA

Live app: https://portal-4u.smothhg.workers.dev

The board includes a delayed-only filter. Settings let you disable interface animations and glass highlights. Preferences are saved on the device.

A mobile web version of the departure board, map, and trip planner powered by Transitous and MapLibre.

## Running

Go to portal-4u.smothhg.workers.dev

To install on an iPhone, host the contents of the folder on an HTTPS host, such as Cloudflare Pages.
In Safari, tap "Share" → "Add to Home Screen".

The service worker caches the app shell and the latest departure board for offline access.
The map, search, and planner require an internet connection. Train positions and speeds are calculated based on the schedule.

MapLibre GL JS is distributed under the BSD-3-Clause license. The license can be found in `vendor/LICENSE.txt`.
