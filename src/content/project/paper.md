---
title: paper
github_url: https://github.com/D3ller/paper
short_description: A lightweight clipboard history for macOS, written in Objective-C, that lives in the menu bar.
startedDate: 2026-11-27
---

paper is a clipboard history for macOS. It runs in the menu bar with no Dock icon, watches what you copy, and keeps it so you can get it back later. It is written in Objective-C with AppKit, and it is still in progress.

## Why I built it

I wanted a clipboard manager that stays small and does one thing. It is also the project I use to learn Objective-C, the same way licenzio is the one for C. A clipboard history touches a lot of the platform without needing a server or a single dependency: timers, the pasteboard, the menu bar, user defaults, windows and a database.

## How it works

macOS does not tell you when something is copied. The only signal is `NSPasteboard.generalPasteboard.changeCount`, a number that goes up on every copy, so paper checks it ten times a second with an `NSTimer` and reads the new content when it changes.

- **Passwords are skipped.** Password managers mark what they put on the pasteboard with types like `org.nspasteboard.ConcealedType` or `TransientType`. If one is present, paper ignores the copy.
- **Each copy is a `PaperCopy`.** A small immutable model with a kind (link, image or text), the content, the app it came from and a timestamp. The designated initializer is explicit and the plain `init` is marked unavailable.
- **Links are detected on the whole copy.** A copy only counts as a link if the entire trimmed string matches an `https?://` pattern, not when a URL is buried in a sentence. The regex is compiled once, outside the timer.
- **Settings use `NSUserDefaults`.** Keeping images, keeping links and stripping the `https://` prefix are real preferences, with defaults registered at launch so a missing key never falls back to the wrong value.
- **The history is stored in SQLite.** The database lives in `~/Library/Application Support/`, in a folder named after the bundle identifier, so the debug build and the release build never share a history. The schema is versioned with `PRAGMA user_version` rather than a table of its own.

## How the code is organized

The `AppDelegate` got too big, so I split it up. The menu bar item has its own `PaperStatusBar` class, which owns the `NSStatusItem` and reports clicks to the app through a small delegate protocol instead of knowing anything about windows. `PaperApp` reads the name, version and database path from the `Info.plist`. `PaperSettings` wraps the user defaults. `PaperDatabase` owns the SQLite connection and closes it in `dealloc`.

Paper started as a single `main.m` compiled with `clang`. It is now a real app bundle, with an `Info.plist`, a version, a bundle identifier and an icon, built with Xcode.

## What I'm learning

Most of the decisions above came from getting something wrong first. Why `weak` on a delegate. Why `static NSString *const` and not a `#define`. Why `init` should return `nil` when the database cannot open. Why a settings class is better with class methods than with an instance. Writing them down as notes while building is what makes them stick.

## Status

The first three steps work: detecting a copy, keeping a bounded history without duplicates, and the menu bar icon with its menu. In progress and next:

- saving the history between launches
- clicking an item to copy it back
- a real panel with a table and search
- a global shortcut to open it
- pasting directly into the front app, which needs the Accessibility permission

It is released under the MIT license.
