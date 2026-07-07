# Old Reddit Unvisited Link Opener (old.reddit.com or old-style www.reddit.com)

Bulk-opens only the **unvisited** post links on an old.reddit.com or old-style www.reddit.com listing page
(front page, a subreddit, a multi, search results, etc). It checks your real
browser history via the `chrome.history` API, so it works whether or not
reddit's own visited-link styling is enabled.

## Install (Chrome or Brave)

1. Unzip this folder somewhere permanent (don't delete it after installing,
   Chrome loads the extension from these files).
2. Go to `chrome://extensions` (or `brave://extensions` in Brave).
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select this folder.
5. Pin the extension (puzzle-piece icon → pin) so it's easy to click.

## Use

1. Go to any listing page on `old.reddit.comn` or old-style `www.reddit.com` (e.g. `old.reddit.com/r/technology`).
2. Click the extension icon.
3. Optionally set:
   - **Max tabs** — cap how many tabs open at once (0 = open all unvisited).
   - **Delay (ms)** — pause between each tab opening, so Chrome doesn't choke
     if you open a lot at once. 200–300ms is a safe default.
4. Click **Scan & Open Unvisited**. It will:
   - Grab every post link on the page.
   - Check each one against your browser history.
   - Open the ones you haven't visited yet in new background tabs.

## Notes / limitations

- Only works on `old.reddit.com` or old-style `www.reddit.com` pages — new-style reddit isn't
  targeted by this build.
- "Visited" is determined by `chrome.history.getVisits`, i.e. it matches
  Chrome/Brave's own history, not Reddit's account-based read tracking.
- History lookups only work for URLs that are actually in your local browser
  history, so if you've cleared history recently, previously-read links may
  show up as unvisited again.
- Tabs open as background tabs (not focused) so your current tab stays put.

## Files

- `manifest.json` — MV3 extension manifest, scoped to `old.reddit.com` and `www.reddit.com`.
- `content.js` — runs on the page, collects post links from `div.thing` items.
- `background.js` — service worker; checks history and opens tabs.
- `popup.html` / `popup.js` — the toolbar popup UI and its logic.
