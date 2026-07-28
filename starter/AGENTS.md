# Sudoku Flask Application - AI Agent Instructions

This is a single-player Sudoku game built with Flask (backend) and vanilla JavaScript (frontend). The application generates puzzles, validates moves client-side, and maintains a leaderboard.

## Quick Start

```bash
# Activate Python environment
.\.venv\Scripts\Activate

# Run development server
python app.py  # Server at http://localhost:5000

# Run tests
pytest tests/
```

**No build step.** Vanilla JS/CSS served as-is. Changes to `/static/` and `/templates/` take effect immediately.

## Project Structure

```
starter/
├── app.py              Flask server, routes, leaderboard I/O
├── sudoku_logic.py     Puzzle generation, validation, solution checking
├── requirements.txt    Single dep: Flask 2.0+
├── leaderboard.json    Top 10 times (written at runtime)
├── tests/              Unit tests for logic (pytest)
├── templates/
│   └── index.html      Single-page app template
└── static/
    ├── main.js         Vanilla JS: board rendering, hints, timer, theme
    └── styles.css      Responsive CSS + light/dark theme via variables
```

## Architecture Patterns

### Backend (Flask)
- **Stateless API**: Server generates puzzle per request, stores in memory (`CURRENT` dict)
- **No sessions**: Puzzle/solution lost on page reload (by design—single-player only)
- **Route handlers**:
  - `GET /new?difficulty=X` → Generate puzzle + solution
  - `POST /check` → Verify board vs. solution
  - `GET|POST /leaderboard` → Top 10 times (file I/O)

### Frontend (Vanilla JS)
- **Real-time validation**: Client-side conflict detection (no server round-trip)
- **Single global state**: `puzzle`, `solution`, `hintsUsed`, `gameActive`, `Timer` object
- **Timer module**: Manages intervals, elapsed time display
- **LocalStorage**: Theme selection, leaderboard caching
- **CSS variables**: Centralized color palette for light/dark themes

### Game Flow
1. User selects difficulty + enters name
2. Click **New Game** → `GET /new` fetches puzzle + solution
3. Timer starts, board renders with prefilled cells disabled
4. User enters digits (1–9 only, validated by input handler)
5. Real-time conflict highlighting (red cells)
6. User clicks **Hint** → Random empty cell revealed (green, disabled)
7. User clicks **Check Puzzle** → Server verifies against solution
8. Board auto-completes when valid + conflict-free → Leaderboard entry created

## Key Files & Responsibilities

| File | Key Functions | Notes |
|------|---|---|
| `app.py` | `generate_puzzle()`, `check_solution()`, leaderboard CRUD | In-memory `CURRENT` dict; JSON I/O with exception handling |
| `sudoku_logic.py` | `fill_board()`, `remove_clues()`, `is_valid()`, `is_unique_solution()` | Backtracking + determinism via `random.seed()` for testing |
| `main.js` | `createBoard()`, `renderPuzzle()`, `validateBoard()`, `findConflicts()`, `applyHint()`, `checkPuzzle()` | DOM-driven; no frameworks; attribute-based data (`data-row`, `data-col`) |
| `styles.css` | Light/dark theme, responsive breakpoints, cell states | CSS variables: `--primary`, `--bg`, `--text`, etc.; media queries at 960px, 640px, 420px |
| `index.html` | Single-page structure: top bar, board area, side controls, leaderboard | Minimal—JS handles all interactivity |

## Frontend Game Logic

### Board Rendering
```javascript
createBoard()       // Generate 9×9 input grid with event listeners
renderPuzzle(puz)   // Load puzzle, disable prefilled, mark with .prefilled class
```

### Validation
```javascript
validateBoard()     // Real-time: detect conflicts, update .invalid classes
findConflicts()     // Return Set of conflicting cell coordinates (row,col pairs)
checkPuzzle()       // Server verification + highlight errors + check completion
```

### Hints
```javascript
applyHint()         // Pick random empty cell from solution, disable, add .hinted class
```

### Timer
```javascript
Timer.start()       // Begin interval, update display every 1000ms
Timer.stop()        // Clear interval
Timer.reset()       // Zero timer display
Timer.getElapsed()  // Return milliseconds since start
```

## State Management

### Global Variables (main.js)
```javascript
puzzle, solution      // 2D arrays (9×9), 0 = empty
hintsUsed            // Count per game
gameActive           // Boolean; false when completed or new game not started
currentDifficulty    // String: "Easy", "Medium", "Hard"
Timer                // Object with start/stop/reset/getElapsed
```

### LocalStorage Keys
- `sudokuTheme` → "light" or "dark"
- `sudokuLeaderboard` → JSON string of top 10 entries

## Styling & Theming

### CSS Variables (`:root` and `.dark-theme`)
**Light mode** uses soft blues/whites; **dark mode** uses grays/blues. Variables:
- `--bg` (page background)
- `--surface` (card/input backgrounds)
- `--text`, `--text-muted` (text colors)
- `--primary` (buttons)
- `--invalid-bg`, `--incorrect-bg`, `--hinted-bg` (cell states)
- `--shadow` (drop shadows)

### Cell States
- `.prefilled` → Darkened background, bold text
- `.box-shaded` → Alternating 3×3 blocks get subtle tint
- `.invalid` → Light red (duplicate detected)
- `.incorrect` → Light red (from server check)
- `.hinted` → Light green, disabled input
- `.focused` → Blue highlight when cell active
- `.related` → Blue tint for cells in same row/col/box as focused cell

### Responsive Breakpoints
| Breakpoint | Behavior |
|---|---|
| 960px | Board + controls stack vertically; buttons reflow |
| 640px | Side controls become single-column; smaller cells |
| 420px | Minimal padding, 34px cells, smaller fonts |

## Common Development Patterns

### Adding a Route
```python
@app.route('/example', methods=['GET', 'POST'])
def example():
    # Access globals: CURRENT, leaderboard
    # Return JSON with safe exception handling
```

### Updating the Board Display
```javascript
const inputs = getBoardInputs();  // Fetch all input elements
inputs.forEach(inp => {
  const row = Number(inp.dataset.row);
  const col = Number(inp.dataset.col);
  // Modify inp directly; validateBoard() runs on input event
});
```

### Persisting Data
```javascript
localStorage.setItem(key, JSON.stringify(data));
const data = JSON.parse(localStorage.getItem(key) || '[]');
```

## Common Pitfalls & Workarounds

1. **Puzzle State Lost on Reload**: Expected behavior. `CURRENT` dict is ephemeral (single-player).
2. **Conflict Detection Slow on Large Boards**: O(n²) scan per keystroke. Acceptable at 9×9 scale.
3. **Timer Precision**: Uses `Date.now()` (milliseconds), formatted to MM:SS—no sub-second display.
4. **Leaderboard File I/O**: Wrapped in try/except; malformed JSON defaults to empty list.
5. **CSS Variables in Dark Mode**: All colors must be defined in both `:root` and `.dark-theme` to avoid missing values.
6. **Prefilled Cell Disable**: Only cells with `.prefilled` class are disabled; hints mark with `.hinted` + disable.

## Testing Strategy

- **Unit tests** in `tests/test_difficulty.py` validate puzzle generation logic.
- Use `random.seed(0)` for deterministic clue placement.
- Tests check clue ranges per difficulty and unique solution guarantee.
- No UI tests; no CI/CD pipeline.

## Security Notes

- Player names sanitized (trimmed, max 20 chars, default "Anonymous").
- No CSRF tokens (local use; suitable for trusted environments).
- No authentication layer.
- Times and scores validated on submission (no client-side spoofing check).
- JSON parsing defensive (exception handling, safe defaults).

## Performance Tips

1. **Puzzle Generation**: Backtracking is slow (1–2 seconds). Consider caching on heavily-used instances.
2. **Validation**: Real-time client-side validation prevents server spam; only sends full board on submit.
3. **Leaderboard I/O**: JSON read/write is synchronous; no performance issue at 10 entries.
4. **CSS Variables**: Minimal overhead; avoids deep nesting.

## When to Refactor

- **Multi-player support**: Add sessions, user accounts, socket events.
- **Difficulty tuning**: Adjust clue counts in `sudoku_logic.py` (lines with `Easy`, `Medium`, `Hard`).
- **UI framework**: React/Vue would simplify state management if feature set expands.
- **Database**: Replace `leaderboard.json` with SQLite/PostgreSQL for scalability.
- **Testing**: Add E2E tests (Playwright) if critical gameplay paths need coverage.

## Immediate Productivity Checklist

- [ ] Run `python app.py` and verify server starts on port 5000
- [ ] Open browser to http://localhost:5000, play a game
- [ ] Test light/dark toggle (localStorage persists)
- [ ] Check responsive design at 420px viewport
- [ ] Review `findConflicts()` algorithm in `main.js` to understand validation
- [ ] Inspect `fill_board()` in `sudoku_logic.py` to understand puzzle generation
- [ ] Verify leaderboard entries save to `leaderboard.json` and appear in table

---

**Last Updated**: 2026-07-29
**Python**: 3.x | **Flask**: 2.0+ | **Test Framework**: pytest
