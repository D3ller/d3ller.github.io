---
title: licenzio
github_url: https://github.com/D3ller/licenzio
short_description: A command-line tool written in C that adds a license file to a project in one command.
startedDate: 2026-11-12
---

licenzio is a small CLI written in C. Running `licenzio mit` or `licenzio apache` writes the matching `LICENSE` file into the current directory, and `-o` sends it to another path.

It ships with twelve templates: MIT, Apache, GPL, LGPL, AGPL, BSD 2-Clause and 3-Clause, Mozilla, EUPL, Artistic, zlib and Creative Commons. `licenzio -l` lists them.

It is a C rewrite of a project by [@khalidbelk](https://github.com/khalidbelk), built with a plain Makefile. Note that it overwrites any existing `LICENSE` file.

## Learning C

licenzio is the project I use to learn C from scratch. Before it, I had never written a line of C.

I wanted something small enough to finish and useful enough that I would actually run it. A license generator fits. It reads the arguments, picks one of twelve templates and writes a file to disk, which covers a good part of the basics without pulling in a single dependency.

The code is probably not how someone who has written C for years would do it, and that's fine. Every new flag is an excuse to learn something, so I keep coming back to it.
