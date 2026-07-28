Sudoku Game with Flask

A modern, interactive Sudoku web application built using Python and Flask. The application generates Sudoku puzzles with multiple difficulty levels, validates user moves, provides hints, tracks solving time, supports Dark/Light mode, and maintains a leaderboard of the fastest players.

SetUp

1.Move into the starter project directory.
2.Create and activate a Python virtual environment.
3.Install all required packages using pip install -r requirements.txt.
4.Launch the Flask application by running python app.py.
5.Open a web browser and visit http://127.0.0.1:5000 to access the Sudoku application.

Features

Generate Sudoku puzzles with Easy, Medium, and Hard difficulty levels.
Ensure every generated puzzle has exactly one unique solution.
Interactive Sudoku board with real-time input validation.
Hint button to reveal one correct cell and lock it.
Check button to highlight incorrect entries and conflicting cells.
Automatic puzzle completion detection with a congratulatory message.
Timer to track puzzle completion time.
Top 10 Fastest Times leaderboard using browser local storage.
Dark/Light Mode toggle with persistent theme preference.
Responsive user interface for desktop and mobile devices.

How to Play

1.Select a difficulty level.
2.Click New Game.
3.Fill the empty cells following Sudoku rules.
4.Use Hint if you need assistance.
5.Click Check to validate your current entries.
6.Complete the puzzle correctly.
7.View your completion time in the leaderboard.
