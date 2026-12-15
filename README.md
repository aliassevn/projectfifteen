# 🎵 Music Bingo Host

Host a music bingo night with **your own Spotify playlist**, all from one screen:

- ▶ **Play** random songs from your playlist on any Spotify device (laptop, phone, smart speaker)
- 📝 **Every song played is logged** automatically, with number and time
- 🃏 **Generate numbered bingo cards** (3×3, 4×4 or 5×5) and print them or save them as PDF
- ✅ **Check a "Bingo!" instantly**: type the card number and see right away whether it is valid
- 👀 **See who is close**: a live overview of all cards shows which ones need just 1 or 2 more songs
- 📖 **Background info** on every song (album, year, genres, Wikipedia summary) to tell the room about
- 🌍 Available in **English, Nederlands, Deutsch and Español**

> This is an independent hobby project. It is not affiliated with, endorsed or sponsored by Spotify.
> Spotify is a trademark of Spotify AB.

---

## Download

Go to **[Releases](https://github.com/aliassevn/projectfifteen/releases/latest)** and download:

| System | File |
| --- | --- |
| macOS (Intel and Apple Silicon) | `Music-Bingo-Host-x.y.z-mac-universal.dmg` |
| Windows 10/11 (most PCs) | `Music-Bingo-Host-x.y.z-win-x64.exe` |
| Windows on ARM (e.g. Snapdragon laptops) | `Music-Bingo-Host-x.y.z-win-arm64.exe` |
| Windows, not sure which | `Music-Bingo-Host-x.y.z-win.exe` (larger, picks the right one itself) |

**macOS:** open the `.dmg` and drag *Music Bingo Host* to *Applications*.
The app is not signed with an Apple developer certificate, so the first time macOS will block it.
See [the FAQ](#macos-says-the-app-cannot-be-opened-or-is-damaged) for the one-time fix.

**Windows:** run the `.exe`. Windows SmartScreen may warn about an unknown publisher:
click **More info → Run anyway**.

Prefer not to install anything? See [Run without installing](#run-without-installing).

---

## What you need

- A **Spotify Premium** account (Spotify only allows playback control for Premium accounts)
- A free **Spotify developer app** (takes two minutes, see below)
- A playlist **you created yourself** (or collaborate on)
- Spotify open on the device that should play the music

## One-time setup

1. Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and log in.
2. Click **Create app**.
   - App name / description: anything, for example *My music bingo*.
   - **Redirect URI:** `http://127.0.0.1:8888/` (exactly like this, including the final slash).
   - Tick **Web API** and save.
3. Open the app's **Settings** and copy the **Client ID**.
4. Under **User Management**, add the name and e-mail address of the Spotify account you will host with.
5. Start *Music Bingo Host*, go to **Settings**, paste the Client ID and click **Log in with Spotify**.
6. Load your playlist: paste its link, or click **My playlists** and pick one.

Your Client ID, login and game data are stored only on your own computer.

## Hosting a game

1. **Cards tab** – choose the number of cards, size and what to show (title, artist or both),
   then click **Generate cards** and **Print / PDF**. Hand out the cards.
2. **Play tab** – pick your playback device and click **Next song**.
   - *Clip length*: how many seconds each song plays (0 = whole song).
   - *Start at*: skip the intro, e.g. start 30 seconds into the song.
   - *Automatically play next*: hands-free mode.
   - *Hide title*: blurs the title when your screen is visible to the players.
   - Keyboard: `N` or `→` = next song, `Space` = pause/resume.
3. **Bingo!** – go to the **Check tab**, type the card number and choose the winning pattern
   (one row, any line, two rows, or full card). Played squares turn green.
   Click the squares the player crossed off to spot mistakes (red border = not played yet).
   Below the checker, **All cards** shows every card in miniature with its live status
   (BINGO, 1 to go, 2 to go …), sorted closest-to-bingo first, so you can see who is about to win.
4. **New game** clears the played list but keeps your cards, so you can play several rounds with the same cards.

The played list can be exported as CSV, and everything survives a restart or a crash.

## Using your own (already printed) cards

Made your cards somewhere else? Put them in a card file and click **Cards → Import cards**.
The app links every title on the cards to a song in your playlist, so squares are marked automatically
when a song plays, and the live standings work as usual. Under **Songs on the cards** you can check
and correct each link, or mark a song as played by hand.

A card file is plain JSON (`Export cards` creates one from any set of cards):

```json
{
  "format": "music-bingo-cards",
  "version": 1,
  "name": "Christmas bingo",
  "size": 5,
  "cards": [
    { "n": 1, "cells": [
      { "title": "Last Christmas", "artist": "Wham!" },
      null,
      { "title": "Jingle Bell Rock", "artist": "Bobby Helms" }
    ] }
  ]
}
```

Cells go row by row, left to right; `null` is a free square. A cell may also carry `"spotifyId"` to link it to an exact Spotify track.

## Run without installing

You need [Python 3](https://www.python.org/downloads/) (preinstalled on macOS).

```sh
git clone https://github.com/aliassevn/projectfifteen.git
cd projectfifteen
./start.sh        # macOS / Linux
start.bat         # Windows
```

Then open <http://127.0.0.1:8888/> in your browser.

## Build it yourself

```sh
npm install
npm start          # run the desktop app
npm run dist:mac   # build the macOS .dmg   (on a Mac)
npm run dist:win   # build the Windows .exe (on Windows)
```

Pushing a tag like `v1.0.1` makes GitHub Actions build both installers and attach them to a release.

## Project layout

```
app/        the web app (HTML, CSS, JavaScript, translations in i18n.js)
electron/   desktop wrapper (serves app/ on 127.0.0.1:8888 and opens a window)
build/      app icon
```

Want to add a language? Copy the `en` block in [`app/i18n.js`](app/i18n.js), translate it,
add it to `LANGS`, and open a pull request.

---

## FAQ

### I get "No access (403)" when loading a playlist
Spotify only lets apps in development mode read playlists **you created yourself or collaborate on**.
Playlists by Spotify, radio stations or other users can't be loaded. Make a copy:
open the playlist in Spotify, select all songs (`Cmd+A` / `Ctrl+A`), right-click →
**Add to playlist → New playlist**, and load that copy.

If it still fails, check that your account is listed under **User Management** in your Spotify developer app.

### "Controlling playback requires Spotify Premium"
Spotify only allows remote playback control for Premium accounts. A free account can still use
the cards and the checker, but it can't start songs from the app.

### "No active device" / my device is not in the list
Open the Spotify app on the device that should play the music (desktop app, phone or a Spotify Connect speaker),
play any song for a second, then click **↻ Refresh** in the app.

### Login fails with "INVALID_CLIENT: Invalid redirect URI"
The Redirect URI in your Spotify developer app must be exactly `http://127.0.0.1:8888/`.
Spotify no longer accepts `localhost`, so use `127.0.0.1`.

### Why do I need my own Spotify developer app?
Spotify limits each developer app in development mode to a small number of users.
With your own Client ID you are never affected by other people using this app.
It's free and only takes a few minutes.

### macOS says the app cannot be opened or is damaged
The app isn't notarized by Apple. After dragging it to *Applications*:
- **Right-click** the app → **Open** → **Open**, or
- go to **System Settings → Privacy & Security** and click **Open Anyway**.

If macOS says the app is *damaged*, run this once in Terminal:
```sh
xattr -cr "/Applications/Music Bingo Host.app"
```

### Windows SmartScreen warns about an unknown publisher
The installer isn't code-signed. Click **More info → Run anyway**.

### "Port 8888 is already in use"
Another program is using port 8888, often the browser version (`start.sh` / `start.bat`) still running.
Close it and start the app again. Port 8888 is fixed because it is part of the Redirect URI.

### Can players see the songs on my screen?
Turn on **Hide title** on the Play tab. The current title, artwork, background info and newest entry in the played list are blurred.

### Can I use cards that were not made with this app?
Yes. Import them as a card file (see [Using your own cards](#using-your-own-already-printed-cards)) to get automatic checking and live standings. Or, without importing, use **Look up a song** on the Check tab to see whether and when a song was played.

### Can I play several rounds with the same cards?
Yes. Click **New game** to clear the played list; the cards are kept until you generate new ones.

### Does a song ever play twice?
No. **Next song** only picks songs that haven't been played in the current game.
**Replay** restarts the current song without logging it again.

### Where is my data stored?
Only on your computer, in the app's local storage. Nothing is sent anywhere except to Spotify
(to play music) and Wikipedia (to look up background info on the current song).

### Can I change the language?
Use the language menu in the top-right corner: English, Nederlands, Deutsch or Español.

## License

[MIT](LICENSE) – free to use, share and modify.
