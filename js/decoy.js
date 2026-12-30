export function initDecoy({ getPin, onUnlock, switchView }) {
  const keypadEl = document.getElementById('calc-keypad');
  const outputEl = document.getElementById('calc-output');
  const historyEl = document.getElementById('calc-history');

  const btnSwitchNotes = document.getElementById('btn-switch-notes');
  const btnSwitchCalc = document.getElementById('btn-switch-calc');
  const btnSaveNote = document.getElementById('btn-save-note');
  const noteTitleInput = document.getElementById('note-title');
  const noteBodyInput = document.getElementById('note-body');
  const notesListEl = document.getElementById('saved-notes-list');

  let currentInput = '';
  let previousInput = '';
  let operator = null;

  // Toggle between Calculator and Notes decoys
  btnSwitchNotes.addEventListener('click', () => switchView('view-decoy-notes'));
  btnSwitchCalc.addEventListener('click', () => switchView('view-decoy-calc'));

  // Build Calculator Keypad
  const buttons = [
    { label: 'C', type: 'clear' },
    { label: '⌫', type: 'clear' },
    { label: '%', type: 'operator' },
    { label: '÷', type: 'operator' },
    { label: '7', type: 'num' },
    { label: '8', type: 'num' },
    { label: '9', type: 'num' },
    { label: '×', type: 'operator' },
    { label: '4', type: 'num' },
    { label: '5', type: 'num' },
    { label: '6', type: 'num' },
    { label: '-', type: 'operator' },
    { label: '1', type: 'num' },
    { label: '2', type: 'num' },
    { label: '3', type: 'num' },
    { label: '+', type: 'operator' },
    { label: '00', type: 'num' },
    { label: '0', type: 'num' },
    { label: '.', type: 'num' },
    { label: '=', type: 'equals' }
  ];

  keypadEl.innerHTML = '';
  buttons.forEach(btn => {
    const button = document.createElement('button');
    button.className = `calc-key ${btn.type}`;
    button.textContent = btn.label;
    button.addEventListener('click', () => handleCalcKey(btn.label, btn.type));
    keypadEl.appendChild(button);
  });

  function updateDisplay() {
    outputEl.textContent = currentInput || '0';
    historyEl.textContent = previousInput && operator ? `${previousInput} ${operator}` : '';
  }

  function calculate(a, b, op) {
    const num1 = parseFloat(a);
    const num2 = parseFloat(b);
    if (isNaN(num1) || isNaN(num2)) return '0';
    switch (op) {
      case '+': return String(+(num1 + num2).toFixed(6));
      case '-': return String(+(num1 - num2).toFixed(6));
      case '×': return String(+(num1 * num2).toFixed(6));
      case '÷': return num2 === 0 ? 'Error' : String(+(num1 / num2).toFixed(6));
      case '%': return String(+(num1 % num2).toFixed(6));
      default: return b;
    }
  }

  function handleCalcKey(label, type) {
    const secretPin = getPin();

    if (type === 'clear') {
      if (label === 'C') {
        currentInput = '';
        previousInput = '';
        operator = null;
      } else {
        currentInput = currentInput.slice(0, -1);
      }
      updateDisplay();
      return;
    }

    if (type === 'num') {
      if (label === '.' && currentInput.includes('.')) return;
      if (currentInput.length >= 12) return;
      currentInput += label;
      updateDisplay();
      return;
    }

    if (type === 'operator') {
      if (!currentInput && !previousInput) return;
      if (previousInput && currentInput && operator) {
        previousInput = calculate(previousInput, currentInput, operator);
      } else if (currentInput) {
        previousInput = currentInput;
      }
      operator = label;
      currentInput = '';
      updateDisplay();
      return;
    }

    if (type === 'equals') {
      // SECRET UNLOCK CHECK: Typing PIN + '=' opens the hidden Stealth Vault
      if (!operator && currentInput === secretPin) {
        currentInput = '';
        previousInput = '';
        updateDisplay();
        onUnlock();
        return;
      }

      if (previousInput && currentInput && operator) {
        currentInput = calculate(previousInput, currentInput, operator);
        previousInput = '';
        operator = null;
        updateDisplay();
      }
    }
  }

  // Notes Decoy Logic (Includes Secret Code Trigger)
  function renderDecoyNotes() {
    const notes = JSON.parse(localStorage.getItem('calcnote_decoy_notes') || '[]');
    notesListEl.innerHTML = notes.map(n => `
      <li class="saved-note-item">
        <h4>${escapeHtml(n.title)}</h4>
        <p>${escapeHtml(n.body)}</p>
      </li>
    `).join('');
  }

  btnSaveNote.addEventListener('click', () => {
    const title = noteTitleInput.value.trim();
    const body = noteBodyInput.value.trim();
    const secretPin = getPin();

    // SECRET UNLOCK CHECK: Entering secret PIN as Note Title unlocks Stealth Vault
    if (title === secretPin) {
      noteTitleInput.value = '';
      noteBodyInput.value = '';
      onUnlock();
      return;
    }

    if (!title && !body) return;
    const notes = JSON.parse(localStorage.getItem('calcnote_decoy_notes') || '[]');
    notes.unshift({ title: title || 'Quick Note', body });
    localStorage.setItem('calcnote_decoy_notes', JSON.stringify(notes.slice(0, 10)));
    noteTitleInput.value = '';
    noteBodyInput.value = '';
    renderDecoyNotes();
  });

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  renderDecoyNotes();
}
