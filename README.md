This Chromium extension implements push-to-talk for Google Meet using a gamepad.
Holding button 7 (which on my controller is the second right-hand shoulder
button) injects a keydown event for the spacebar; releasing it injects a keyup.

(Google Meet has built-in support for push-to-talk using the spacebar.)

If you are using the Chromium Flatpak (and possibly other Chromia) you have to
give it access to the udev socket for gamepads to work reliably:

    flatpak override --user --filesystem=/run/udev org.chromium.Chromium

Sorry, but I don't make the rules!
