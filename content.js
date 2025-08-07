// Gamepad Push-to-Talk for Google Meet
(() => {
  'use strict';

  let gamepads = {};
  let button7States = {};
  let animationFrameId = null;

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
        
        // Check if we have enough buttons (button 7 = index 7)
        if (gamepad.buttons && gamepad.buttons.length > 7) {
          const button7 = gamepad.buttons[7];
          const isPressed = button7.pressed;
          
          // Check if button state changed
          const previousState = button7States[gamepadId];
          
          if (previousState !== isPressed) {
            button7States[gamepadId] = isPressed;
            injectSpaceKey(isPressed);
          }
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
    button7States[gamepad.id] = false;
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
    delete button7States[gamepad.id];
    console.log(`Gamepad disconnected: ${gamepad.id}`);
    
    // Stop polling if no gamepads connected
    if (Object.keys(gamepads).length === 0 && animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  // Initialize when DOM is ready
  function initialize() {
    console.log('Gamepad Push-to-Talk extension loaded for Google Meet');
    
    // Add event listeners for gamepad connection/disconnection
    window.addEventListener('gamepadconnected', onGamepadConnected);
    window.addEventListener('gamepaddisconnected', onGamepadDisconnected);
    
    // Check for already connected gamepads
    const existingGamepads = navigator.getGamepads();
    for (let i = 0; i < existingGamepads.length; i++) {
      const gamepad = existingGamepads[i];
      if (gamepad && gamepad.connected) {
        gamepads[gamepad.id] = gamepad;
        button7States[gamepad.id] = false;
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
