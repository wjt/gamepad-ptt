// Gamepad Push-to-Talk for Google Meet
(() => {
  'use strict';

  let gamepads = {};
  let buttonStates = {};
  let animationFrameId = null;
  let configuredButtons = [7]; // Default to button 7 for backwards compatibility

  // Create and dispatch keyboard events
  function createKeyboardEvent(type) {
    const key = ' ';
    const keyCode = 32;

    const event = new KeyboardEvent(type, {
      key: key,
      code: 'Space',
      keyCode: keyCode,
      which: keyCode,
      bubbles: true,
      cancelable: true
    });
    return event;
  }

  // Inject Space key events into the page
  function injectSpaceKey(isPressed) {
    if (isPressed) {
      // Dispatch keydown event
      const keydownEvent = createKeyboardEvent('keydown');
      document.dispatchEvent(keydownEvent);

      // Also try dispatching to the active element if it exists
      if (document.activeElement) {
        document.activeElement.dispatchEvent(keydownEvent);
      }

      console.log('Gamepad button 7 pressed - Space keydown injected');
    } else {
      // Dispatch keyup event
      const keyupEvent = createKeyboardEvent('keyup');
      document.dispatchEvent(keyupEvent);

      // Also try dispatching to the active element if it exists
      if (document.activeElement) {
        document.activeElement.dispatchEvent(keyupEvent);
      }

      console.log('Gamepad button 7 released - Space keyup injected');
    }
  }

  // Poll gamepad state
  function pollGamepads() {
    const currentGamepads = navigator.getGamepads();

    for (let i = 0; i < currentGamepads.length; i++) {
      const gamepad = currentGamepads[i];

      if (gamepad && gamepad.connected) {
        const gamepadId = gamepad.id;

        // Initialize button states for this gamepad if needed
        if (!buttonStates[gamepadId]) {
          buttonStates[gamepadId] = {};
        }

        // Check each configured button
        let anyButtonPressed = false;
        for (const buttonIndex of configuredButtons) {
          if (gamepad.buttons && gamepad.buttons.length > buttonIndex) {
            const button = gamepad.buttons[buttonIndex];
            const isPressed = button.pressed;

            // Check if this specific button state changed
            const previousState = buttonStates[gamepadId][buttonIndex];

            if (previousState !== isPressed) {
              buttonStates[gamepadId][buttonIndex] = isPressed;
              
              if (isPressed) {
                anyButtonPressed = true;
                console.log(`Gamepad button ${buttonIndex} pressed - Space keydown injected`);
              } else {
                console.log(`Gamepad button ${buttonIndex} released - Space keyup injected`);
              }
            }

            if (isPressed) {
              anyButtonPressed = true;
            }
          }
        }

        // Determine overall push-to-talk state
        const gamepadPreviousState = buttonStates[gamepadId]._anyPressed || false;
        const currentState = anyButtonPressed;

        if (gamepadPreviousState !== currentState) {
          buttonStates[gamepadId]._anyPressed = currentState;
          injectSpaceKey(currentState);
        }

        gamepads[gamepadId] = gamepad;
      }
    }

    // Continue polling
    animationFrameId = requestAnimationFrame(pollGamepads);
  }

  // Handle gamepad connection
  function onGamepadConnected(event) {
    const gamepad = event.gamepad;
    gamepads[gamepad.id] = gamepad;
    buttonStates[gamepad.id] = { _anyPressed: false };
    console.log(`Gamepad connected: ${gamepad.id}`);

    // Start polling if not already started
    if (!animationFrameId) {
      pollGamepads();
    }
  }

  // Handle gamepad disconnection
  function onGamepadDisconnected(event) {
    const gamepad = event.gamepad;
    delete gamepads[gamepad.id];
    delete buttonStates[gamepad.id];
    console.log(`Gamepad disconnected: ${gamepad.id}`);

    // Stop polling if no gamepads connected
    if (Object.keys(gamepads).length === 0 && animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  // Load settings from background script
  async function loadSettings() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getSettings' });
      configuredButtons = response.gamepadButtons || [7];
      console.log('Loaded configured buttons:', configuredButtons);
    } catch (error) {
      console.error('Error loading settings, using default button 7:', error);
      configuredButtons = [7];
    }
  }

  // Initialize when DOM is ready
  async function initialize() {
    console.log('Gamepad Push-to-Talk extension loaded for Google Meet');

    // Load settings first
    await loadSettings();

    // Add event listeners for gamepad connection/disconnection
    window.addEventListener('gamepadconnected', onGamepadConnected);
    window.addEventListener('gamepaddisconnected', onGamepadDisconnected);

    // Check for already connected gamepads
    const existingGamepads = navigator.getGamepads();
    for (let i = 0; i < existingGamepads.length; i++) {
      const gamepad = existingGamepads[i];
      if (gamepad && gamepad.connected) {
        gamepads[gamepad.id] = gamepad;
        buttonStates[gamepad.id] = { _anyPressed: false };
        console.log(`Found connected gamepad: ${gamepad.id}`);
      }
    }

    // Start polling if gamepads are already connected
    if (Object.keys(gamepads).length > 0) {
      pollGamepads();
    }
  }

  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }
    window.removeEventListener('gamepadconnected', onGamepadConnected);
    window.removeEventListener('gamepaddisconnected', onGamepadDisconnected);
  });
})();
