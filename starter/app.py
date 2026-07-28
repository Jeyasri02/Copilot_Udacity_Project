import json
import os

from flask import Flask, render_template, jsonify, request
import sudoku_logic

app = Flask(__name__)

LEADERBOARD_FILE = os.path.join(os.path.dirname(__file__), 'leaderboard.json')

# Keep a simple in-memory store for current puzzle and solution
CURRENT = {
    'puzzle': None,
    'solution': None
}


def load_leaderboard():
    """Load leaderboard entries from disk.

    Returns an empty list if the file is missing or malformed.
    """
    if not os.path.exists(LEADERBOARD_FILE):
        return []
    try:
        with open(LEADERBOARD_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return []


def save_leaderboard(entries):
    """Persist the leaderboard entries as JSON (pretty-printed).
    Overwrites the existing leaderboard file.
    """
    with open(LEADERBOARD_FILE, 'w', encoding='utf-8') as f:
        json.dump(entries, f, indent=2)


def add_leaderboard_entry(entry):
    """Insert a new leaderboard entry and keep only the top 10 fastest times.

    Entries are sorted by `time_ms` ascending.
    """
    entries = load_leaderboard()
    entries.append(entry)
    entries.sort(key=lambda e: e.get('time_ms', float('inf')))
    entries = entries[:10]
    save_leaderboard(entries)
    return entries

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/new')
def new_game():
    clues_arg = request.args.get('clues')
    difficulty = request.args.get('difficulty', 'Medium')
    try:
        clues = int(clues_arg) if clues_arg is not None else None
    except ValueError:
        clues = None
    puzzle, solution = sudoku_logic.generate_puzzle(clues=clues, difficulty=difficulty)
    CURRENT['puzzle'] = puzzle
    CURRENT['solution'] = solution
    return jsonify({'puzzle': puzzle, 'solution': solution})

@app.route('/check', methods=['POST'])
def check_solution():
    data = request.json
    board = data.get('board')
    solution = CURRENT.get('solution')
    if solution is None:
        return jsonify({'error': 'No game in progress'}), 400
    incorrect = []
    for i in range(sudoku_logic.SIZE):
        for j in range(sudoku_logic.SIZE):
            if board[i][j] != solution[i][j]:
                incorrect.append([i, j])
    return jsonify({'incorrect': incorrect})



@app.route('/leaderboard', methods=['GET'])
def get_leaderboard():
    entries = load_leaderboard()
    return jsonify({'leaderboard': entries})


@app.route('/leaderboard', methods=['POST'])
def post_leaderboard():
    data = request.json or {}
    name = (data.get('name') or 'Anonymous').strip() or 'Anonymous'
    difficulty = data.get('difficulty', 'Medium')
    hints_used = data.get('hints_used', 0)
    time_ms = data.get('time_ms')

    if time_ms is None or not isinstance(time_ms, (int, float)) or time_ms < 0:
        return jsonify({'error': 'Invalid time value'}), 400

    entry = {
        'name': name,
        'difficulty': difficulty,
        'hints_used': int(hints_used) if isinstance(hints_used, (int, float)) else 0,
        'time_ms': int(time_ms)
    }
    entries = add_leaderboard_entry(entry)
    return jsonify({'leaderboard': entries})

if __name__ == '__main__':
    app.run(debug=True)