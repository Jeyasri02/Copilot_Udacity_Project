# Copilot Instructions for Sudoku App

## Project Context
This repository contains a Sudoku web app. Use Copilot to help implement, refactor, test, and document the app while following the submission requirements below.

## Preferred Stack
- Use React (functional components + hooks) unless the project already uses another clear stack.
- Keep the code modular, readable, and reusable.
- Prefer small components such as `Board`, `Cell`, `Controls`, `Timer`, `ScoreList`, `ThemeToggle`, and `Modal`.

## Coding Standards
- Write clean, maintainable code with clear naming.
- Split game logic from UI where possible.
- Add comments for non-obvious logic, especially solver/validation and persistence code.
- Handle errors gracefully and show user-friendly feedback.
- Avoid placeholder code or incomplete features.
- Follow consistent formatting and use existing project conventions.

## Feature Requirements
- Build a Sudoku board that generates puzzles with exactly one unique solvable solution.
- Support Easy, Medium, and Hard difficulty by changing the number of prefilled cells.
- Lock prefilled cells so they cannot be edited.
- Validate moves and highlight conflicts visually.
- Implement a Hint button that fills one valid empty cell and locks it.
- Implement a Check button that highlights incorrect entries.
- Show a congratulatory message when the puzzle is completed.
- Add a timer that runs while the game is active.
- Add a dark mode toggle.
- Save the Top 10 scores in local storage using player name, time, difficulty, and hints.
- Ensure the 3x3 Sudoku squares alternate colors without layout shifts.
- Use responsive CSS so the game is usable on mobile and desktop and remains readable in light and dark modes.

## Accessibility and UI
- Use semantic HTML and accessible controls.
- Ensure buttons and text are visible in both light and dark modes.
- Keep layout stable and avoid jumps when the board updates.
- Use CSS modules, plain CSS, or a framework consistently.
- Keep font sizes and spacing responsive.

## Testing and Validation
- Add or update tests for core logic such as puzzle generation, validation, solving, difficulty scaling, and local storage behavior.
- Verify that generated puzzles truly have one unique solution.
- Test edge cases and invalid input handling.
- When possible, include unit tests and simple manual validation notes.

## Responsible Copilot Use
- Provide context-rich prompts and review every suggestion before accepting it.
- If a suggestion is incorrect, incomplete, or introduces risk, reject or revise it.
- Add a brief comment or note when you evaluate or reject a Copilot suggestion.
- Prefer solutions that are correct, simple, and aligned with the project requirements.
- If uncertain, ask clarifying questions instead of guessing.

## Screenshots and Evidence
Create screenshots in the `Screenshots/` folder to show Copilot usage for each milestone:
- `copilot_testing_framework_prompt.png`
- `copilot_unique_solution_prompt.png`
- `copilot_top10_score_prompt.png`
- `copilot_grid_styling_prompt.png`
- `copilot_reject_suggestion.png`

Use descriptive file names and keep the screenshots focused on the prompt and response.

## Submission Checklist
- Ensure the app builds and runs successfully.
- Keep the code organized and modular.
- Make sure the final implementation meets the listed requirements.
- Do not leave unfinished code or obvious bugs.