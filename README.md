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

