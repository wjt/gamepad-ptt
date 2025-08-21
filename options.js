// Options page JavaScript for Gamepad Push-to-Talk extension
(() => {
  'use strict';

  let currentButtons = [];
  let isBinding = false;
  let bindingTimeout = null;
  let gamepadPollId = null;
  let connectedGamepads = {};
  let buttonStates = {};

  // DOM elements
  const elements = {
    buttonList: null,
    noButtons: null,
    gamepadStatus: null,
    bindingControls: null,
    startBinding: null,
    cancelBinding: null,
    bindingStatus: null,
    gamepadList: null,
    statusMessage: null,
    resetSettings: null
  };

  // Initialize the options page
  function init() {
    // Get DOM elements
    Object.keys(elements).forEach(key => {
      elements[key] = document.getElementById(key);
    });

    // Set up event listeners
    elements.startBinding.addEventListener('click', startButtonBinding);
    elements.cancelBinding.addEventListener('click', cancelButtonBinding);
    elements.resetSettings.addEventListener('click', resetToDefaults);

    // Add gamepad event listeners
    window.addEventListener('gamepadconnected', handleGamepadConnected);
    window.addEventListener('gamepaddisconnected', handleGamepadDisconnected);

    // Load current settings and start gamepad monitoring
    loadSettings();
    startGamepadMonitoring();
    updateGamepadStatus();
  }

  // Load settings from storage
  async function loadSettings() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getSettings' });
      currentButtons = response.gamepadButtons || [7];
      updateButtonList();
      showStatus('Settings loaded successfully', 'success');
    } catch (error) {
      console.error('Error loading settings:', error);
      showStatus('Error loading settings', 'error');
      currentButtons = [7]; // fallback
      updateButtonList();
    }
  }

  // Save settings to storage
  async function saveSettings() {
    try {
      const response = await chrome.runtime.sendMessage({ 
        action: 'saveSettings', 
        gamepadButtons: currentButtons 
      });
      
      if (response.success) {
        showStatus('Settings saved successfully', 'success');
      } else {
        throw new Error(response.error || 'Unknown error');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      showStatus('Error saving settings', 'error');
    }
  }

  // Update the button list display
  function updateButtonList() {
    if (currentButtons.length === 0) {
      elements.buttonList.style.display = 'none';
      elements.noButtons.style.display = 'block';
      return;
    }

    elements.buttonList.style.display = 'block';
    elements.noButtons.style.display = 'none';

    elements.buttonList.innerHTML = currentButtons.map(buttonIndex => `
      <div class="button-item">
        <div class="button-info">
          <div class="button-number">Button ${buttonIndex}</div>
          <div class="button-description">Gamepad button index ${buttonIndex}</div>
        </div>
        <div class="button-actions">
          <button class="btn btn-danger btn-small" onclick="removeButton(${buttonIndex})">
            Remove
          </button>
        </div>
      </div>
    `).join('');
  }

  // Remove a button from the list
  window.removeButton = function(buttonIndex) {
    const index = currentButtons.indexOf(buttonIndex);
    if (index > -1) {
      currentButtons.splice(index, 1);
      updateButtonList();
      saveSettings();
    }
  };

  // Start gamepad monitoring
  function startGamepadMonitoring() {
    if (gamepadPollId) {
      cancelAnimationFrame(gamepadPollId);
    }

    function poll() {
      const gamepads = navigator.getGamepads();
      let hasConnectedGamepads = false;

      for (let i = 0; i < gamepads.length; i++) {
        const gamepad = gamepads[i];
        if (gamepad && gamepad.connected) {
          hasConnectedGamepads = true;
          connectedGamepads[gamepad.id] = gamepad;
          
          // Initialize button states if needed
          if (!buttonStates[gamepad.id]) {
            buttonStates[gamepad.id] = new Array(gamepad.buttons.length).fill(false);
          }

          // Check for button presses during binding
          if (isBinding) {
            checkForButtonPress(gamepad);
          }
        }
      }

      // Clean up disconnected gamepads
      Object.keys(connectedGamepads).forEach(id => {
        const stillConnected = Array.from(gamepads).some(gp => gp && gp.id === id);
        if (!stillConnected) {
          delete connectedGamepads[id];
          delete buttonStates[id];
        }
      });

      updateGamepadStatus();
      updateGamepadList();
      
      gamepadPollId = requestAnimationFrame(poll);
    }

    poll();
  }

  // Handle gamepad connection
  function handleGamepadConnected(event) {
    const gamepad = event.gamepad;
    connectedGamepads[gamepad.id] = gamepad;
    buttonStates[gamepad.id] = new Array(gamepad.buttons.length).fill(false);
    console.log(`Gamepad connected: ${gamepad.id}`);
    updateGamepadStatus();
    updateGamepadList();
  }

  // Handle gamepad disconnection
  function handleGamepadDisconnected(event) {
    const gamepad = event.gamepad;
    delete connectedGamepads[gamepad.id];
    delete buttonStates[gamepad.id];
    console.log(`Gamepad disconnected: ${gamepad.id}`);
    updateGamepadStatus();
    updateGamepadList();
  }

  // Update gamepad status display
  function updateGamepadStatus() {
    const hasGamepads = Object.keys(connectedGamepads).length > 0;
    
    if (hasGamepads) {
      elements.gamepadStatus.innerHTML = `<p>✅ ${Object.keys(connectedGamepads).length} gamepad(s) connected</p>`;
      elements.gamepadStatus.className = 'gamepad-status connected';
      elements.bindingControls.style.display = 'block';
    } else {
      elements.gamepadStatus.innerHTML = '<p>🔌 Connect a gamepad to begin button binding</p>';
      elements.gamepadStatus.className = 'gamepad-status disconnected';
      elements.bindingControls.style.display = 'none';
      
      if (isBinding) {
        cancelButtonBinding();
      }
    }
  }

  // Update gamepad list display
  function updateGamepadList() {
    const gamepadIds = Object.keys(connectedGamepads);
    
    if (gamepadIds.length === 0) {
      elements.gamepadList.innerHTML = '<p style="text-align: center; color: #718096; font-style: italic;">No gamepads connected</p>';
      return;
    }

    elements.gamepadList.innerHTML = gamepadIds.map(id => {
      const gamepad = connectedGamepads[id];
      return `
        <div class="gamepad-item">
          <div class="gamepad-name">${gamepad.id}</div>
          <div class="gamepad-details">Index: ${gamepad.index} | Connected: ${gamepad.connected ? 'Yes' : 'No'}</div>
          <div class="gamepad-buttons">${gamepad.buttons.length} buttons, ${gamepad.axes.length} axes</div>
        </div>
      `;
    }).join('');
  }

  // Start button binding process
  function startButtonBinding() {
    if (Object.keys(connectedGamepads).length === 0) {
      showStatus('No gamepads connected', 'error');
      return;
    }

    isBinding = true;
    elements.startBinding.style.display = 'none';
    elements.cancelBinding.style.display = 'inline-block';
    elements.bindingStatus.textContent = 'Press any button on your gamepad...';
    elements.bindingStatus.className = 'binding-status waiting';

    // Set a timeout for binding
    bindingTimeout = setTimeout(() => {
      if (isBinding) {
        cancelButtonBinding();
        showStatus('Button binding timed out', 'error');
      }
    }, 15000); // 15 second timeout
  }

  // Cancel button binding process
  function cancelButtonBinding() {
    isBinding = false;
    elements.startBinding.style.display = 'inline-block';
    elements.cancelBinding.style.display = 'none';
    elements.bindingStatus.textContent = '';
    elements.bindingStatus.className = 'binding-status';

    if (bindingTimeout) {
      clearTimeout(bindingTimeout);
      bindingTimeout = null;
    }
  }

  // Check for button presses during binding
  function checkForButtonPress(gamepad) {
    const gamepadId = gamepad.id;
    const previousStates = buttonStates[gamepadId] || [];
    
    for (let i = 0; i < gamepad.buttons.length; i++) {
      const button = gamepad.buttons[i];
      const wasPressed = previousStates[i] || false;
      const isPressed = button.pressed;

      // Detect new button press (rising edge)
      if (isPressed && !wasPressed) {
        onButtonPressed(i);
        break; // Only bind one button at a time
      }

      buttonStates[gamepadId][i] = isPressed;
    }
  }

  // Handle button press during binding
  function onButtonPressed(buttonIndex) {
    if (!isBinding) return;

    cancelButtonBinding();

    // Check if button is already bound
    if (currentButtons.includes(buttonIndex)) {
      elements.bindingStatus.textContent = `Button ${buttonIndex} is already bound!`;
      elements.bindingStatus.className = 'binding-status error';
      
      setTimeout(() => {
        elements.bindingStatus.textContent = '';
        elements.bindingStatus.className = 'binding-status';
      }, 3000);
      return;
    }

    // Add button to the list
    currentButtons.push(buttonIndex);
    currentButtons.sort((a, b) => a - b); // Keep sorted
    
    elements.bindingStatus.textContent = `Button ${buttonIndex} bound successfully!`;
    elements.bindingStatus.className = 'binding-status success';

    setTimeout(() => {
      elements.bindingStatus.textContent = '';
      elements.bindingStatus.className = 'binding-status';
    }, 3000);

    updateButtonList();
    saveSettings();
  }

  // Reset to default settings
  function resetToDefaults() {
    if (confirm('Are you sure you want to reset to default settings? This will remove all your custom button bindings.')) {
      currentButtons = [7]; // Default button 7
      updateButtonList();
      saveSettings();
      showStatus('Settings reset to defaults', 'success');
    }
  }

  // Show status message
  function showStatus(message, type = '') {
    elements.statusMessage.textContent = message;
    elements.statusMessage.className = `status-message ${type}`;
    
    // Clear status after 5 seconds
    setTimeout(() => {
      elements.statusMessage.textContent = '';
      elements.statusMessage.className = 'status-message';
    }, 5000);
  }

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    if (gamepadPollId) {
      cancelAnimationFrame(gamepadPollId);
    }
    if (bindingTimeout) {
      clearTimeout(bindingTimeout);
    }
    window.removeEventListener('gamepadconnected', handleGamepadConnected);
    window.removeEventListener('gamepaddisconnected', handleGamepadDisconnected);
  });

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();