// Client-side rendering and interaction for the Flask-backed Sudoku
const SIZE = 9;
const THEME_STORAGE_KEY = 'sudokuTheme';
const LEADERBOARD_STORAGE_KEY = 'sudokuLeaderboard';
let puzzle = [];
let solution = [];
let hintsUsed = 0;
let gameActive = false;
let leaderboardSaved = false;
let currentDifficulty = 'Medium';

const Timer = {
  intervalId: null,
  startTime: null,

  getElapsed() {
    return this.startTime ? Date.now() - this.startTime : 0;
  },

  format(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const seconds = String(totalSeconds % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
  },

  updateDisplay() {
    document.getElementById('timer').innerText = this.format(this.getElapsed());
  },

  start() {
    this.stop();
    this.startTime = Date.now();
    this.updateDisplay();
    this.intervalId = setInterval(() => this.updateDisplay(), 1000);
  },

  stop() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  },

  reset() {
    this.stop();
    this.startTime = null;
    document.getElementById('timer').innerText = '00:00';
  }
};

// Create the 9x9 board DOM structure and wire input validation.
function createBoard() {
  const boardDiv = document.getElementById('sudoku-board');
  boardDiv.innerHTML = '';
  for (let i = 0; i < SIZE; i++) {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'sudoku-row';
    for (let j = 0; j < SIZE; j++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 1;
      input.className = 'sudoku-cell';
      input.dataset.row = i;
      input.dataset.col = j;
      // Shade alternating 3x3 boxes for better visual separation.
      if (((Math.floor(i / 3) + Math.floor(j / 3)) % 2) === 0) {
        input.classList.add('box-shaded');
      }
      // Allow only digits 1-9 and run lightweight validation on change
      input.addEventListener('input', (e) => {
        const val = e.target.value.replace(/[^1-9]/g, '');
        e.target.value = val;
        validateBoard();
      });
      input.addEventListener('focus', () => {
        input.classList.add('focused');
        document.querySelectorAll('.sudoku-cell').forEach((cell) => {
          const rowIndex = Number(cell.dataset.row);
          const colIndex = Number(cell.dataset.col);
          const inSameRow = rowIndex === i;
          const inSameCol = colIndex === j;
          const inSameBox = Math.floor(rowIndex / 3) === Math.floor(i / 3)
            && Math.floor(colIndex / 3) === Math.floor(j / 3);
          if ((inSameRow || inSameCol || inSameBox) && cell !== input) {
            cell.classList.add('related');
          } else if (cell !== input) {
            cell.classList.remove('related');
          }
        });
      });
      input.addEventListener('blur', () => {
        input.classList.remove('focused');
        document.querySelectorAll('.sudoku-cell.related').forEach((cell) => cell.classList.remove('related'));
      });
      rowDiv.appendChild(input);
    }
    boardDiv.appendChild(rowDiv);
  }
}

function renderPuzzle(puz) {
  puzzle = puz;
  createBoard();
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      const idx = i * SIZE + j;
      const val = puzzle[i][j];
      const inp = inputs[idx];
      if (val !== 0) {
        inp.value = val;
        inp.disabled = true;
        inp.classList.add('prefilled');
      } else {
        inp.value = '';
        inp.disabled = false;
        inp.classList.remove('invalid');
        inp.classList.remove('incorrect');
        inp.classList.remove('hinted');
      }
    }
  }
  updateHintDisplay();
  updateHintButtonState();
  validateBoard();
}

function setTheme(theme) {
  const isDark = theme === 'dark';
  document.body.classList.toggle('dark-theme', isDark);
  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    toggle.textContent = isDark ? 'Light Mode' : 'Dark Mode';
    toggle.setAttribute('aria-pressed', String(isDark));
  }
  // Debug: indicate theme change in console
  try { console.debug('Theme set to', theme, 'dark?', isDark); } catch (e) {}
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === 'dark' || savedTheme === 'light') {
    setTheme(savedTheme);
    return;
  }

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(prefersDark ? 'dark' : 'light');
}

function toggleTheme() {
  const isDark = document.body.classList.contains('dark-theme');
  try { console.debug('toggleTheme clicked, currently dark?', isDark); } catch (e) {}
  setTheme(isDark ? 'light' : 'dark');
}

function getBoardInputs() {
  const boardDiv = document.getElementById('sudoku-board');
  return Array.from(boardDiv.getElementsByTagName('input'));
}

function getEmptyCells() {
  return getBoardInputs().filter((inp) => !inp.disabled && !inp.value);
}

function updateHintDisplay() {
  document.getElementById('hint-count').innerText = `Hints used: ${hintsUsed}`;
}

function updateHintButtonState() {
  const button = document.getElementById('hint-button');
  const hasEmpty = getEmptyCells().length > 0;
  button.disabled = !gameActive || !hasEmpty;
}

function renderLeaderboard(entries) {
  const body = document.querySelector('#leaderboard tbody');
  body.innerHTML = '';
  entries.slice(0, 10).forEach((entry, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${entry.name}</td>
      <td>${formatTime(entry.time_ms)}</td>
      <td>${entry.difficulty}</td>
      <td>${entry.hints_used}</td>
    `;
    body.appendChild(row);
  });
}

function loadLeaderboardEntries() {
  try {
    const saved = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error('Failed to parse leaderboard data', error);
    return [];
  }
}

function saveLeaderboardEntries(entries) {
  localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(entries));
}

function getPlayerName() {
  const nameInput = document.getElementById('player-name');
  return nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'Anonymous';
}

function addLeaderboardEntry(entry) {
  const entries = loadLeaderboardEntries();
  entries.push(entry);
  const sorted = entries.sort((a, b) => a.time_ms - b.time_ms).slice(0, 10);
  saveLeaderboardEntries(sorted);
  renderLeaderboard(sorted);
}

function loadLeaderboard() {
  renderLeaderboard(loadLeaderboardEntries());
}

function getBoardValues() {
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = Array.from(boardDiv.getElementsByTagName('input'));
  const values = Array.from({length: SIZE}, () => Array(SIZE).fill(0));
  inputs.forEach((inp) => {
    const row = Number(inp.dataset.row);
    const col = Number(inp.dataset.col);
    values[row][col] = inp.value ? parseInt(inp.value, 10) : 0;
  });
  return values;
}

function formatTime(ms) {
  return Timer.format(ms);
}

function disableEditableCells(disabled) {
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  for (const inp of inputs) {
    if (!inp.classList.contains('prefilled')) {
      inp.disabled = disabled;
    }
  }
}

function allDigits(cells) {
  return cells.every((value) => Number.isInteger(value) && value >= 1 && value <= SIZE);
}

function isGroupValid(group) {
  return allDigits(group) && new Set(group).size === SIZE;
}

function isBoardComplete(values) {
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (!values[row][col]) {
        return false;
      }
    }
  }
  return true;
}

function findConflicts(values) {
  const conflicts = new Set();
  const addConflict = (r, c) => conflicts.add(`${r},${c}`);

  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const value = values[row][col];
      if (!value) continue;

      for (let x = 0; x < SIZE; x++) {
        if (x !== col && values[row][x] === value) {
          addConflict(row, col);
          addConflict(row, x);
        }
      }

      for (let y = 0; y < SIZE; y++) {
        if (y !== row && values[y][col] === value) {
          addConflict(row, col);
          addConflict(y, col);
        }
      }

      const boxRow = Math.floor(row / 3) * 3;
      const boxCol = Math.floor(col / 3) * 3;
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          const rr = boxRow + dr;
          const cc = boxCol + dc;
          if ((rr !== row || cc !== col) && values[rr][cc] === value) {
            addConflict(row, col);
            addConflict(rr, cc);
          }
        }
      }
    }
  }

  return conflicts;
}

function checkFullBoard(values) {
  if (!isBoardComplete(values)) {
    return false;
  }

  for (let row = 0; row < SIZE; row++) {
    if (!isGroupValid(values[row])) {
      return false;
    }
  }

  for (let col = 0; col < SIZE; col++) {
    const column = [];
    for (let row = 0; row < SIZE; row++) {
      column.push(values[row][col]);
    }
    if (!isGroupValid(column)) {
      return false;
    }
  }

  for (let boxRow = 0; boxRow < SIZE; boxRow += 3) {
    for (let boxCol = 0; boxCol < SIZE; boxCol += 3) {
      const box = [];
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          box.push(values[boxRow + dr][boxCol + dc]);
        }
      }
      if (!isGroupValid(box)) {
        return false;
      }
    }
  }

  return true;
}

function completeGame() {
  Timer.stop();
  disableEditableCells(true);
  gameActive = false;
  updateHintButtonState();
  const msg = document.getElementById('message');
  msg.style.color = '#388e3c';
  msg.innerText = 'Congratulations! You solved the puzzle!';
  if (!leaderboardSaved) {
    addLeaderboardEntry({
      name: getPlayerName(),
      difficulty: currentDifficulty,
      hints_used: hintsUsed,
      time_ms: Timer.getElapsed()
    });
    leaderboardSaved = true;
  }
}
// Note: earlier versions of `applyHint` and `checkPuzzle` were duplicated
// in the file. The implementations below provide the single canonical
// behaviors: revealing a hint and checking entries against the solution.

function validateBoard() {
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = Array.from(boardDiv.getElementsByTagName('input'));
  const values = Array.from({length: SIZE}, () => Array(SIZE).fill(0));
  const conflicts = new Set();

  inputs.forEach((inp) => {
    const row = Number(inp.dataset.row);
    const col = Number(inp.dataset.col);
    const value = inp.value ? parseInt(inp.value, 10) : 0;
    values[row][col] = value;
  });

  const addConflict = (r, c) => conflicts.add(`${r},${c}`);

  const checkDuplicate = (r, c, value) => {
    if (!value) {
      return;
    }
    for (let x = 0; x < SIZE; x++) {
      if (x !== c && values[r][x] === value) {
        addConflict(r, c);
        addConflict(r, x);
      }
    }
    for (let y = 0; y < SIZE; y++) {
      if (y !== r && values[y][c] === value) {
        addConflict(r, c);
        addConflict(y, c);
      }
    }
    const boxRow = Math.floor(r / 3) * 3;
    const boxCol = Math.floor(c / 3) * 3;
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        const rr = boxRow + dr;
        const cc = boxCol + dc;
        if ((rr !== r || cc !== c) && values[rr][cc] === value) {
          addConflict(r, c);
          addConflict(rr, cc);
        }
      }
    }
  };

  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      checkDuplicate(row, col, values[row][col]);
    }
  }

  inputs.forEach((inp) => {
    const key = `${inp.dataset.row},${inp.dataset.col}`;
    if (conflicts.has(key)) {
      inp.classList.add('invalid');
    } else {
      inp.classList.remove('invalid');
    }
  });

  if (gameActive && checkFullBoard(values) && conflicts.size === 0) {
    completeGame();
  }
  updateHintButtonState();
}

function applyHint() {
  if (!gameActive || solution.length === 0) {
    return;
  }

  const emptyCells = getEmptyCells();
  if (emptyCells.length === 0) {
    updateHintButtonState();
    return;
  }

  const choice = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  const row = Number(choice.dataset.row);
  const col = Number(choice.dataset.col);
  choice.value = solution[row][col];
  choice.disabled = true;
  choice.classList.add('hinted');
  hintsUsed += 1;
  updateHintDisplay();
  validateBoard();
  updateHintButtonState();
}

function clearCheckHighlights() {
  getBoardInputs().forEach((inp) => {
    inp.classList.remove('incorrect');
    inp.classList.remove('invalid');
  });
}

function checkPuzzle() {
  const values = getBoardValues();
  clearCheckHighlights();
  const conflicts = findConflicts(values);
  const inputs = getBoardInputs();
  const wrongCells = new Set();

  if (solution && solution.length === SIZE) {
    for (let row = 0; row < SIZE; row++) {
      for (let col = 0; col < SIZE; col++) {
        const idx = row * SIZE + col;
        const inp = inputs[idx];
        if (!inp || inp.disabled) {
          continue;
        }
        const value = values[row][col];
        if (value === 0 || value !== solution[row][col]) {
          wrongCells.add(`${row},${col}`);
        }
      }
    }
  }

  conflicts.forEach((key) => {
    const [row, col] = key.split(',').map(Number);
    const idx = row * SIZE + col;
    if (inputs[idx]) {
      inputs[idx].classList.add('invalid');
      inputs[idx].classList.add('incorrect');
    }
  });

  wrongCells.forEach((key) => {
    const [row, col] = key.split(',').map(Number);
    const idx = row * SIZE + col;
    if (inputs[idx]) {
      inputs[idx].classList.add('incorrect');
    }
  });

  const msg = document.getElementById('message');
  if (conflicts.size === 0 && wrongCells.size === 0 && checkFullBoard(values)) {
    msg.style.color = '#388e3c';
    msg.innerText = 'Congratulations! You solved the puzzle!';
    completeGame();
  } else if (wrongCells.size > 0 || conflicts.size > 0) {
    msg.style.color = '#d32f2f';
    msg.innerText = 'Some entries are missing or incorrect. Fix the highlighted cells.';
  } else {
    msg.style.color = '#d32f2f';
    msg.innerText = 'The puzzle is not complete yet.';
  }
}

async function newGame() {
  const difficulty = document.getElementById('difficulty-select').value || 'Medium';
  currentDifficulty = difficulty;
  leaderboardSaved = false;
  const res = await fetch(`/new?difficulty=${encodeURIComponent(difficulty)}`);
  const data = await res.json();
  solution = data.solution || [];
  hintsUsed = 0;
  renderPuzzle(data.puzzle);
  document.getElementById('message').innerText = '';
  Timer.reset();
  Timer.start();
  gameActive = true;
  disableEditableCells(false);
  updateHintButtonState();
}

async function checkSolution() {
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  const board = [];
  for (let i = 0; i < SIZE; i++) {
    board[i] = [];
    for (let j = 0; j < SIZE; j++) {
      const idx = i * SIZE + j;
      const val = inputs[idx].value;
      board[i][j] = val ? parseInt(val, 10) : 0;
    }
  }
  const res = await fetch('/check', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({board})
  });
  const data = await res.json();
  const msg = document.getElementById('message');
  if (data.error) {
    msg.style.color = '#d32f2f';
    msg.innerText = data.error;
    return;
  }
  const incorrect = new Set(data.incorrect.map(x => x[0]*SIZE + x[1]));
  for (let idx = 0; idx < inputs.length; idx++) {
    const inp = inputs[idx];
    if (inp.disabled) continue;
    inp.className = 'sudoku-cell';
    if (incorrect.has(idx)) {
      inp.className = 'sudoku-cell incorrect';
    }
  }
  if (incorrect.size === 0) {
    msg.style.color = '#388e3c';
    msg.innerText = 'Congratulations! You solved it!';
  } else {
    msg.style.color = '#d32f2f';
    msg.innerText = 'Some cells are incorrect.';
  }
}

// Wire buttons
window.addEventListener('load', () => {
  loadTheme();
  // Helper to attach listeners only when the element exists
  const addListenerIfExists = (id, event, handler) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(event, handler);
  };

  addListenerIfExists('new-game', 'click', newGame);
  addListenerIfExists('hint-button', 'click', applyHint);
  addListenerIfExists('check-puzzle', 'click', checkPuzzle);
  addListenerIfExists('check-solution', 'click', checkSolution);
  addListenerIfExists('theme-toggle', 'click', toggleTheme);
  loadLeaderboard();
  // initialize
  newGame();
});