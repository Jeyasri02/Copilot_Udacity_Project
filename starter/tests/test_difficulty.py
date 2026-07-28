import random

import sudoku_logic


def test_get_clues_for_difficulty_returns_expected_range():
    assert 40 <= sudoku_logic.get_clues_for_difficulty('Easy') <= 45
    assert 30 <= sudoku_logic.get_clues_for_difficulty('Medium') <= 35
    assert 20 <= sudoku_logic.get_clues_for_difficulty('Hard') <= 25


def test_generate_puzzle_has_unique_solution():
    random.seed(0)
    clues = 35
    puzzle, solution = sudoku_logic.generate_puzzle(clues=clues)
    assert sum(1 for row in puzzle for value in row if value != 0) == clues
    assert sudoku_logic.count_solutions([row[:] for row in puzzle], limit=2) == 1
    assert len(solution) == sudoku_logic.SIZE
