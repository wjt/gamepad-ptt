# Gamepad Push-to-Talk for Google Meet

This Chromium extension implements push-to-talk for Google Meet using
configurable gamepad buttons. When you press any of your configured gamepad
buttons, it injects spacebar key events to trigger Google Meet's built-in
push-to-talk functionality.

## Features

- **Configurable Button Bindings**: Use the settings page to bind any gamepad button(s) as push-to-talk
- **Multiple Button Support**: Bind multiple buttons - any of them will work as push-to-talk
- **Real-time Gamepad Detection**: Automatically detects when gamepads are connected/disconnected
- **Easy Setup**: Visual button binding interface - just press the button you want to use

## Setup

1. Install the extension in Chrome/Chromium
2. Right-click the extension icon and select "Options" to open the settings page
3. Connect your gamepad
4. Click "Start Binding" and press any button on your gamepad to bind it
5. Your configured buttons will now work as push-to-talk in Google Meet

## Default Behavior

By default, the extension uses button 7 (typically the second right shoulder
button on most controllers) for backwards compatibility with the previous
version.

## Troubleshooting

If you are using the Chromium Flatpak (and possibly other Chromia) you have to
give it access to the udev socket for gamepads to work reliably:

    flatpak override --user --filesystem=/run/udev org.chromium.Chromium

Sorry, but I don't make the rules!

If your gamepad isn't being detected:

- Try pressing any button on the gamepad first
- Make sure the gamepad is properly connected
- Check the settings page to see if it appears in the "Connected Gamepads" section

## How It Works

The extension monitors your configured gamepad buttons and injects spacebar
keydown/keyup events when they're pressed/released. Google Meet has built-in
support for push-to-talk using the spacebar, so this seamlessly integrates with
Meet's existing functionality.

## A note on large language models

I have wanted a global push-to-talk button for Google Meet since July 2016, when
I started working remotely at a company that uses Google Meet, but never quite
figured out how to do it. (One idea I had was to use the mute button on the USB
headphones I used at the time, together with a dummy media session so that the
event would be sent through to Chromium regardless of window focus, but I never
managed to get that to work.)

Nine years later, I realised that gamepad access (at least on Linux) ignores
window focus, and that the web platform has a functioning Gamepad API. So I
could see how an extension could be written. But I'm not primarily a web
developer and can't justify spending the time to actually do it from scratch.
So one call-heavy afternoon I idly gave a three-sentence prompt to Claude Sonnet
4, and its output worked first time. A few weeks later I wrote another
1-sentence prompt in the agent sidebar in Zed and an entire settings page was
added, which also worked first time.

Most people would rightly consider me an AI sceptic, and I am (at best) deeply
uneasy about the ethics of training LLMs on vast swathes of code whose authors
probably didn't intend for this to be permitted; but I've spent longer writing
this section of the README than I spent writing the prompts that produced a tool
I've wanted for almost a decade. By contrast I have rarely found these tools
useful in my actual day-to-day work, so far. Make of that what you will.

[This article by Creative
Commons](https://creativecommons.org/2023/08/18/understanding-cc-licenses-and-generative-ai/)
lays out their opinion that:

> there are strong arguments that, in most cases, using copyrighted works to
> train generative AI models would be fair use in the United States, and such
> training can be protected by the text and data mining exception in the EU.

and that the output of LLMs is likely uncopyrightable. There is no creative work
in this repository beyond four prompt sentences so I've placed the CC0 text in
the [LICENSE](./LICENSE) file.
