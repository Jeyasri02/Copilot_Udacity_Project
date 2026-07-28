import copy
import random

SIZE = 9
EMPTY = 0
DIFFICULTY_SETTINGS = {
    'Easy': (40, 45),
    'Medium': (30, 35),
    'Hard': (20, 25),
}


def deep_copy(board):
    return copy.deepcopy(board)


def create_empty_board():
    return [[EMPTY for _ in range(SIZE)] for _ in range(SIZE)]


def is_safe(board, row, col, num):
    # Check row and column
    for x in range(SIZE):
        if board[row][x] == num or board[x][col] == num:
            return False
    # Check 3x3 box
    start_row = row - row % 3
    start_col = col - col % 3
    for i in range(3):
        for j in range(3):
            if board[start_row + i][start_col + j] == num:
                return False
    return True


def fill_board(board):
    for row in range(SIZE):
        for col in range(SIZE):
            if board[row][col] == EMPTY:
                possible = list(range(1, SIZE + 1))
                random.shuffle(possible)
                for candidate in possible:
                    if is_safe(board, row, col, candidate):
                        board[row][col] = candidate
                        if fill_board(board):
                            return True
                        board[row][col] = EMPTY
                return False
    return True


def _find_empty_cell(board):
    for row in range(SIZE):
        for col in range(SIZE):
            if board[row][col] == EMPTY:
                return row, col
    return None, None


def count_solutions(board, limit=2):
    row, col = _find_empty_cell(board)
    if row is None:
        return 1

    count = 0
    for num in range(1, SIZE + 1):
        if is_safe(board, row, col, num):
            board[row][col] = num
            count += count_solutions(board, limit)
            board[row][col] = EMPTY
            if count >= limit:
                return count
    return count


def remove_cells(board, clues):
    target_removals = SIZE * SIZE - clues
    positions = list(range(SIZE * SIZE))
    random.shuffle(positions)
    removed = 0

    for pos in positions:
        if removed >= target_removals:
            break
        row, col = divmod(pos, SIZE)
        if board[row][col] == EMPTY:
            continue

        saved = board[row][col]
        board[row][col] = EMPTY
        if count_solutions(board, limit=2) == 1:
            removed += 1
        else:
            board[row][col] = saved

    return removed == target_removals


def get_clues_for_difficulty(difficulty='Medium'):
    normalized = (difficulty or 'Medium').strip().title()
    low, high = DIFFICULTY_SETTINGS.get(normalized, DIFFICULTY_SETTINGS['Medium'])
    return random.randint(low, high)


def generate_puzzle(clues=None, difficulty='Medium'):
    if clues is None:
        clues = get_clues_for_difficulty(difficulty)

    while True:
        board = create_empty_board()
        fill_board(board)
        solution = deep_copy(board)
        puzzle = deep_copy(board)

        if remove_cells(puzzle, clues):
            return puzzle, solution
