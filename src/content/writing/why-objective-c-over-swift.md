---
title: Why I decided to learn Objective-C instead of Swift in 2026
description: How C brought back the fun of programming, and why Objective-C won over Swift.
pubDate: 2026-12-06
og: braces
---

For six years I have written a lot of code, always in high-level languages: JavaScript, TypeScript, PHP. I never really thought about looking elsewhere. I was settled in what I did, and my dad always told me low-level languages were probably not for me, given my level in maths. So I let the idea go.

## From C++ to C

About two months ago I wanted to try C++. I jumped in a bit too fast and it didn't click. So I tried C, and I loved it.

My level isn't great. But C gave me back a feeling I had lost in programming since AI became part of almost every developer's day. Rewriting everything myself, without a single ready-made function, a bit like they do at 42. Understanding what the machine actually does behind a language: the memory you allocate, the memory you free. And staying stuck for hours on bugs that make no sense, until they do.

## Brackets everywhere

While looking for languages built on C, I came across Objective-C. Its syntax looked completely wild at first, with brackets everywhere: `[[NSMutableArray alloc] init]`.

You can do roughly everything Swift does with it. And since any valid C code is also valid Objective-C, you mix both in the same `.m` file without any bridge.

## What Swift didn't give me

I had tried Swift before. Odd for someone who writes JavaScript, but I found it too easy. I liked a few things, like ranges, but it never went further. And I struggled with async code.

Objective-C is the opposite. It challenges me, and that's exactly what makes me want to keep going. I binge-watched the [AppleProgramming](https://www.youtube.com/@AppleProgramming) videos on AppKit and Foundation and learned far more than I ever did with Swift. And since I mix C and Objective-C, I keep my C sharp while I learn something new.

## The runtime

What intrigues me most is the runtime. In Objective-C, a method call is a message, resolved while the program runs. That means you can replace a method while the app is running. It's what tweaks built with [Theos](https://github.com/theos/theos) do, and I keep running into them in IPA projects on GitHub. I haven't touched it yet, but the idea alone makes me want to.

## What I'm building with it

Right now I'm working on two projects.

anycast is a kind of Spotlight, inspired by [Raycast](https://www.raycast.com/) and [tinycast](https://tinycast.dev/), but without a JavaScript runtime. I'm learning Cocoa alongside it so I can build richer interfaces.

paper is a clipboard history that doesn't depend on any other app. It pushes me through a good part of AppKit and Foundation.

## What about Swift?

I'm not saying I'll never write Swift. I just see a lot more wild features in Objective-C.
