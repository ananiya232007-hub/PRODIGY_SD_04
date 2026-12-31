
const boardElement = document.getElementById("sudoku-board");
const numberPad = document.getElementById("number-pad");
const message = document.getElementById("message");

const solveBtn = document.getElementById("solve-btn");

let selectedCell = null;

const samplePuzzle = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
];

function showMessage(text, type = "") {
    message.textContent = text;
    message.className = "message " + type;
}

function createBoard() {
    boardElement.innerHTML = "";

    for (let i = 0; i < 81; i++) {
        const cell = document.createElement("input");

        cell.type = "text";
        cell.inputMode = "numeric";
        cell.maxLength = 1;
        cell.className = "cell";
        cell.dataset.index = i;

        cell.addEventListener("focus", () => {
            selectedCell = cell;
        });

        cell.addEventListener("input", () => {
            const value = cell.value.replace(/[^1-9]/g, "");
            cell.value = value.slice(-1);
            cell.classList.remove("solved");
        });

        cell.addEventListener("keydown", (event) => {
            if (event.key === "ArrowRight") {
                boardElement.children[Math.min(i + 1, 80)].focus();
            }

            if (event.key === "ArrowLeft") {
                boardElement.children[Math.max(i - 1, 0)].focus();
            }

            if (event.key === "ArrowDown") {
                boardElement.children[Math.min(i + 9, 80)].focus();
            }

            if (event.key === "ArrowUp") {
                boardElement.children[Math.max(i - 9, 0)].focus();
            }

            if (event.key === "Backspace" || event.key === "Delete") {
                cell.value = "";
            }
        });

        boardElement.appendChild(cell);
    }
}

function createNumberPad() {
    for (let number = 1; number <= 9; number++) {
        const button = document.createElement("button");

        button.textContent = number;
        button.className = "number-btn";

        button.addEventListener("click", () => {
            if (!selectedCell) {
                showMessage("Select a cell on the board first.", "error");
                return;
            }

            selectedCell.value = number;
            selectedCell.classList.remove("solved");
            selectedCell.focus();
        });

        numberPad.appendChild(button);
    }

    const eraseButton = document.createElement("button");
    eraseButton.textContent = "⌫";
    eraseButton.className = "number-btn";

    eraseButton.addEventListener("click", () => {
        if (selectedCell) {
            selectedCell.value = "";
            selectedCell.classList.remove("solved");
        }
    });

    numberPad.appendChild(eraseButton);
}

function getBoard() {
    const board = [];

    for (let row = 0; row < 9; row++) {
        const currentRow = [];

        for (let col = 0; col < 9; col++) {
            const index = row * 9 + col;
            const value = boardElement.children[index].value;

            currentRow.push(value === "" ? 0 : Number(value));
        }

        board.push(currentRow);
    }

    return board;
}

function displayBoard(board, markSolved = false) {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const index = row * 9 + col;
            const cell = boardElement.children[index];

            cell.value = board[row][col] === 0 ? "" : board[row][col];

            if (markSolved) {
                cell.classList.add("solved");
            }
        }
    }
}

function isValid(board, row, col, number) {
    for (let i = 0; i < 9; i++) {
        if (board[row][i] === number) return false;
        if (board[i][col] === number) return false;
    }

    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;

    for (let r = startRow; r < startRow + 3; r++) {
        for (let c = startCol; c < startCol + 3; c++) {
            if (board[r][c] === number) return false;
        }
    }

    return true;
}

function findEmptyCell(board) {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (board[row][col] === 0) {
                return [row, col];
            }
        }
    }

    return null;
}

function solveSudoku(board) {
    const emptyCell = findEmptyCell(board);

    if (!emptyCell) {
        return true;
    }

    const [row, col] = emptyCell;

    for (let number = 1; number <= 9; number++) {
        if (isValid(board, row, col, number)) {
            board[row][col] = number;

            if (solveSudoku(board)) {
                return true;
            }

            board[row][col] = 0;
        }
    }

    return false;
}

function isInitialBoardValid(board) {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const number = board[row][col];

            if (number !== 0) {
                board[row][col] = 0;

                const valid = isValid(board, row, col, number);

                board[row][col] = number;

                if (!valid) return false;
            }
        }
    }

    return true;
}

document.getElementById("sample-btn").addEventListener("click", () => {
    displayBoard(samplePuzzle);
    showMessage("Sample puzzle loaded. Click Solve Puzzle to find the answer.");
});

document.getElementById("clear-btn").addEventListener("click", () => {
    displayBoard(Array.from({ length: 9 }, () => Array(9).fill(0)));

    document.querySelectorAll(".cell").forEach(cell => {
        cell.classList.remove("given", "solved");
    });

    showMessage("Board cleared. Enter a new puzzle.");
});

document.getElementById("reset-btn").addEventListener("click", () => {
    displayBoard(samplePuzzle);

    document.querySelectorAll(".cell").forEach(cell => {
        cell.classList.remove("given", "solved");
    });

    showMessage("Sample puzzle restored.");
});

document.getElementById("validate-btn").addEventListener("click", () => {
    const board = getBoard();

    if (!isInitialBoardValid(board)) {
        showMessage("Duplicate number found in a row, column or 3×3 box.", "error");
        return;
    }

    showMessage("No duplicate numbers found. Your current puzzle is valid so far.", "success");
});

solveBtn.addEventListener("click", () => {
    const board = getBoard();

    if (!isInitialBoardValid(board)) {
        showMessage("Invalid puzzle! Check for duplicate numbers.", "error");
        return;
    }

    solveBtn.disabled = true;
    solveBtn.textContent = "Solving...";

    setTimeout(() => {
        const solution = board.map(row => [...row]);

        if (solveSudoku(solution)) {
            displayBoard(solution, true);
            showMessage("Puzzle solved successfully! Great work.", "success");
        } else {
            showMessage("No solution exists for this puzzle. Try another one.", "error");
        }

        solveBtn.disabled = false;
        solveBtn.innerHTML = "<span>✦</span> Solve Puzzle";
    }, 100);
});

// Initialize application
createBoard();
createNumberPad();
