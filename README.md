# Show Menu

A calm picture menu for a toddler's iPad. He swipes through big photo tiles and taps one,
and the iPad opens that show in the Disney+ or Prime Video app. A last page has three
simple games.

It's two files, `index.html` (the menu) and `games.js` (the games). There's no app store,
no accounts and no build step.

## How it works

- **Kid view:** pages of 6 big tiles. Swipe, or tap the round arrows, to change page.
  The menu reopens on whichever page he was last on.
- **Games page** (always the last page):
  - **Bubbles:** slow floating bubbles. Tap one to pop it, tap anywhere else to blow a new one.
  - **Letters:** trace a big letter with a finger. When most of it is covered the letter fills
    with colour, the iPad says the letter, and the next one appears. Works through A–Z.
  - **Paint:** finger painting in soft colours that slowly fades, so the screen never fills up.
  - The **house button** (top-left) goes back to the menu.
  - Sounds are soft notes from one musical scale, so random tapping always sounds pleasant.
  - iPads have no vibration motor, so there is no buzz feedback. The games use gentle sounds
    and visuals instead.
- **Grown-up settings:** press and hold the small ⚙︎ in the top-right corner for **3 seconds**,
  then tap the three numbers it asks for (written as words, which a toddler can't read).
- **Adding a show:** in the Disney+ or Prime Video app, open the title, tap **Share → Copy**,
  then paste into the menu's settings with a name and a photo. It's fine to paste the whole
  share message; the menu finds the link inside it.
- **Settings** can turn the games or the sounds off.
- **Where it's saved:** on the iPad itself. Use **Save backup file** in settings now and then.

## Trying it on your Mac

From this folder, run:

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765 in your browser.

## Putting it on the iPad

The menu is published with GitHub Pages at **https://kelsbuilds.github.io/watch-menu/**
(served from the `first-version` branch; change it in the repo's Settings → Pages).
Pushing new commits to that branch updates the live menu within a minute or two.

1. On the iPad, open that address in **Safari**, tap **Share → Add to Home Screen**.
2. Open it from the new home-screen icon. It opens full-screen, like an app.

Set up the shows from the home-screen icon, not from Safari:
they keep separate copies of the saved menu.

## Making it easy to get back after a show

The menu can't pull him back out of Disney+ or Prime Video by itself, so set the iPad up
to make the trip back simple:

1. **Put the Shows icon in the Dock**, ideally on its own. Then "swipe up from the bottom,
   tap the Shows picture" is the one move he needs to learn.
2. **Turn off autoplay** so a show stops at the end instead of rolling into the next one:
   - Disney+: Profile → Edit Profiles → his profile → **Autoplay** off.
   - Prime Video: Settings → **Auto Play** off.
3. **Use kids profiles** in both apps (Disney+ Junior Mode, Prime Video kids profile), with a
   PIN on the grown-up profiles.
4. **Limit Safari:** if a link ever opens a website instead of the app, he'd be in a browser.
   Settings → Screen Time → Content & Privacy Restrictions → Store, Web, Search & Siri →
   Web Content → **Only Approved Websites**, and add the menu's address to the list.

## Things to check on the iPad

- Tap each tile once after adding it (or use **Test** in settings) to confirm it
  opens the right title in the app, not the Disney+ or Prime website.
- If a link opens the website instead of the app, copy the Share link again from
  inside the app, not from a web browser.
- Try each game once with sound on, to check the volume suits you.
