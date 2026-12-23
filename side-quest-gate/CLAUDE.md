# Side Quest Gate

Anti-doomscroll website blocker for Ami. Plain Manifest V3 web extension, no build step, no dependencies.

## What it must do
- Block the websites the user lists. Show "Perform a side quest to continue".
- Side quests are projects, recurring items or errands. After picking one, the user selects focus timers
  (Pixeldoro, lofi.town, Focumon, plus any they add); they auto-open, and Start presses start on each.
- Done gives anti-doomscroll XP, and project XP, notes and progress for projects.
- Declining a quest requires typing one of the user's Bible verses.
- New quests get a fitting picture by themselves (built-in library, no web requests), and learn from the user's corrections.
- "I need this site for a task": state why and estimate minutes; countdown on the site, then "did you finish?"
  Yes gives the 5-minute break, No restarts a timer, Skip locks the site again.
- Pixeldoro is the installed app (user has it on phone, Mac, iPad), opened via an Apple Shortcut named "Open Pixeldoro".
- A quest can have YouTube videos saved ahead of time. While it runs only those play; all other YouTube is locked
  (verse and 5-minute break don't override; emergency break does).
- One emergency break per month. One 5-minute break earned after a finished quest.
- Look: kawaii, pink. Side quests are a deck of cute cards that can be shuffled.

## Files
core.js (defaults, storage, block rules), content.js (blocking, pressing start, teach mode),
app.js / app.html / app.css (all screens), deck.js (the quest card deck), art.js (card illustrations), bg.js (redirects to the gate).

## Defaults picked by Claude, not requested (user can change)
Verse unlocks one site for 10 min; emergency break 15 min; Done unlocks after 5 min; XP = 10 + minutes (max 120).

## Status
- Passed an automated run in headless Chromium on Linux with stand-in sites.
- Not yet tried: the user's Mac, the real timer sites, the pixeldoro.io address, Safari, iPad, Android.
- User's browser is Chrome on Mac, iPad and Android phone.

## Platform gap
Chrome on iPad and Android does not run extensions.
- iPad: ship this as a Safari web extension (needs Apple Developer Program + TestFlight), and limit the
  Chrome app in Screen Time. A native Screen Time app is the larger alternative.
- Android: try a browser with extension support (Vivaldi takes Chrome Web Store extensions, so this would
  need publishing there, possibly unlisted), or port to Firefox for Android, or write a native app.
- No sync between devices yet; only manual export/import.
