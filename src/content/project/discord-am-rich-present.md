---
title: discord-am-rich-present
github_url: https://github.com/D3ller/discord-am-rich-present
short_description: A small macOS program written in Objective-C that shows your Apple Music track on your Discord profile.
startedDate: 2026-12-21
---

discord-am-rich-present shows what you're listening to on Apple Music on your Discord profile, with the artist, the album, the cover and a progress bar. It runs in the background on macOS. It is written in Objective-C, with no dependencies.

![A Discord profile showing the song Velvet by Lowtake, played on Apple Music](../../assets/discord-am-rich-present.png)

## How it works

Every 15 seconds, the program asks the Music app for the current track with a short AppleScript. Then it sends the result as JSON to the Discord desktop app, through a local Unix socket. Discord does the rest.

The cover was the annoying part. Discord wants a URL, and AppleScript doesn't give me one. So I search for the song on the Deezer API and use the cover it returns. The links stay in an `NSCache`, so the same song isn't looked up twice. If Deezer doesn't have the exact same title and artist, there is no cover.

When you pause, the progress bar goes away and a ⏸ appears before the title.

## Install

You need the Discord desktop app and [Homebrew](https://brew.sh).

```bash
brew trust --tap d3ller/tap
brew install d3ller/tap/discord-am-richpresent
brew services start discord-am-richpresent
```

It then starts by itself when you log in. The README explains how to use your own Discord application, or build it from source. It is released under the GPL-3.0 license.
