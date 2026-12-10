const cells = document.querySelectorAll(".cell");

const statusText = document.getElementById("status");

const restartBtn = document.getElementById("restart");

const scoreX = document.getElementById("scoreX");
const scoreO = document.getElementById("scoreO");

let currentPlayer = "X";

let gameActive = true;

let board = ["", "", "", "", "", "", "", "", ""];

let scores = {
    X: 0,
    O: 0
};

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

function handleCellClick(event) {

    const clickedCell = event.target;

    const index = Number(clickedCell.dataset.index);

    if (board[index] !== "" || !gameActive) {
        return;
    }

    board[index] = currentPlayer;

    clickedCell.textContent = currentPlayer;

    clickedCell.classList.add(currentPlayer.toLowerCase());

    checkWinner();
}

function checkWinner() {

    let roundWon = false;

    for (let condition of winningConditions) {

        const [a, b, c] = condition;

        if (
            board[a] !== "" &&
            board[a] === board[b] &&
            board[a] === board[c]
        ) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {

        statusText.textContent =
            "Player " + currentPlayer + " Wins! 🎉";

        scores[currentPlayer]++;

        scoreX.textContent = scores.X;

        scoreO.textContent = scores.O;

        gameActive = false;

        return;
    }

    if (!board.includes("")) {

        statusText.textContent = "It's a Draw! 🤝";

        gameActive = false;

        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";

    statusText.textContent =
        "Player " + currentPlayer + "'s Turn";
}

function restartGame() {

    currentPlayer = "X";

    gameActive = true;

    board = ["", "", "", "", "", "", "", "", ""];

    statusText.textContent = "Player X's Turn";

    cells.forEach(cell => {

        cell.textContent = "";

        cell.classList.remove("x", "o");

    });
}

cells.forEach(cell => {

    cell.addEventListener("click", handleCellClick);

});

restartBtn.addEventListener("click", restartGame);