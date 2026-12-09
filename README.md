# Show Menu

A picture menu for a toddler's iPad. He swipes through big photo tiles and taps one,
and the iPad opens that show in the Disney+ or Prime Video app.

The whole thing is one file, `index.html`. It needs no app store, no accounts, and no build step.

## How it works

- **Kid view:** pages of 6 big tiles. He can swipe or use the yellow arrows to move between pages.
- **Grown-up settings:** press and hold the small ⚙︎ in the top-right corner for **3 seconds**.
  A quick tap does nothing, so he is unlikely to get in by accident.
- **Adding a show:** in the Disney+ or Prime Video app, open the title, tap **Share → Copy**,
  then paste the link into the menu's settings with a name and a photo.
- **Where it's saved:** on the iPad itself, in the browser's storage for this page.
  Use **Save backup file** in settings now and then.

## Trying it on your Mac

From this folder, run:

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765 in your browser.

## Putting it on the iPad

The iPad needs to load the page from a web address. The free, simple way is GitHub Pages:

1. Push this repo to GitHub.
2. In the repo on github.com: **Settings → Pages → Branch: main → Save**.
3. On the iPad, open the Pages address in **Safari**, tap **Share → Add to Home Screen**.
4. Open it from the new home-screen icon. It opens full-screen, like an app.

Set up the shows from the home-screen icon, not from Safari:
they keep separate copies of the saved menu.

## Things to check on the iPad

- Tap each tile once after adding it (or use **Test** in settings) to confirm it
  opens the right title in the app, not the Disney+ or Prime website.
- If a link opens the website instead of the app, try copying the Share link again from
  inside the app, not from a web browser.
