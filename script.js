//Slider button:
const indicator = document.getElementById('indicator');
const modeButtons = document.querySelectorAll('.mode');

function moveIndicator(element, color) {
    modeButtons.forEach(button => button.classList.remove('active'));
    element.classList.add('active');

    indicator.style.left = `${element.offsetLeft}px`;
    indicator.style.width = `${element.offsetWidth}px`;

    indicator.style.background = color;
    indicator.style.boxShadow = `0 0 15px ${color}`;
}

window.onload = () => {
    const initialButton = document.querySelector('.mode.active');
    if (initialButton) moveIndicator(initialButton, 'rgb(0, 210, 255)');
    document.querySelector('.header-game-pause-button').onclick = togglePause;

    initGame();
    updateUI(); 
};

//Grid Generation
const board = document.querySelector('.game-board');
let rows = 12;
let columns = 6;
let gridData = [];

function initGame() {
    board.innerHTML = ''; 
    isExploding = false;
    for (let i = 0; i < rows; i++) {
        gridData[i] = [];
        for (let j = 0; j < columns; j++) {
            gridData[i][j] = {
                count: 0,
                player: null,
                capacity: getCapacity(i, j)
            };

            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = i;
            cell.dataset.column = j;
            cell.onclick = () => handleCellClick(i, j);
            board.appendChild(cell);
        }
    }
}

function getCapacity(r, c) {
    let cap = 4;
    if ((r === 0 || r === rows - 1) && (c == 0 || c == columns - 1)) {
        cap = 2;
    }
    else if (r === 0 || r === rows - 1 || c === 0 || c === columns - 1) {
        cap = 3;
    }
    return cap;
}

//Game mechanics
let isExploding = false;
let explosionCombo = 0;
let p1ComboScore = 0;
let p2ComboScore = 0;
function handleCellClick(r, c) {
    if (isExploding||isPaused) return;
    const currentPlayer = totalMoves % 2;
    const cell = gridData[r][c];

    if (cell.player != null && cell.player != currentPlayer) {
        alert("Not your cell! Please try other cells!...");
        return;
    }

    if (timerInterval === null) {
        startTimer();
    }

    gameLoop(r, c, currentPlayer);
}

let totalMoves = 0;
let p1Score = 0;
let p2Score = 0;

function gameLoop(r, c, currentPlayer) {
    let availableAtoms = 1;

    
    if (totalMoves < 2) {
        availableAtoms = getCapacity(r, c) - 1;
    }

    gridData[r][c].count += availableAtoms;
    gridData[r][c].player = currentPlayer;

    drawPlacement(r, c);

    if (gridData[r][c].count >= gridData[r][c].capacity) {
        checkExplosion(r, c, currentPlayer);
    }
    calculateLiveScore();

    totalMoves++;
    updateUI();
}

function updateUI() {
    const p1 = document.querySelector('.Player-1');
    const p2 = document.querySelector('.Player-2');
    const p1Timer = document.getElementById('p1-timer');
    const p2Timer = document.getElementById('p2-timer');

    if (totalMoves % 2 === 0) {
        p1.classList.add('turn-active');
        p2.classList.remove('turn-active');
        p1Timer.classList.add('active');
        p2Timer.classList.remove('active');
    } else {
        p2.classList.add('turn-active');
        p1.classList.remove('turn-active');
        p2Timer.classList.add('active');
        p1Timer.classList.remove('active');
    }
}

function checkWinner() {
    if (totalMoves < 2) return;
    let p1count = 0;
    let p2count = 0;

    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < columns; j++) {
            if (gridData[i][j].player === 0) p1count++;
            if (gridData[i][j].player === 1) p2count++;
        }
    }
    calculateLiveScore();
    if (p1count === 0) {
        alert('Player 2 wins');
        resetGame();
    }
    else if (p2count === 0) {
        alert('Player 1 wins');
        resetGame();
    }
    else {
        isExploding = false;
        explosionCombo = 0;
    }
}

function checkExplosion(r, c, explodingPlayer) {
    isExploding = true;
    let cell = gridData[r][c]

    if (cell.count < cell.capacity) return;
    explosionCombo++;

    if (explodingPlayer === 0) {
        p1ComboScore += (explosionCombo * 10);
    } else {
        p2ComboScore += (explosionCombo * 10);
    }

    
    gridData[r][c].count = 0;
    gridData[r][c].player = null;
    drawPlacement(r, c);

    const neighbours = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];

    neighbours.forEach(([nr, nc]) => {
        if (nr >= 0 && nr < rows && nc >= 0 && nc < columns) {
            let nCell = gridData[nr][nc];
            nCell.player = explodingPlayer;
            nCell.count++;
            
            
            drawPlacement(nr, nc);

            if (nCell.count >= nCell.capacity) {
                setTimeout(() => checkExplosion(nr, nc, explodingPlayer), 200);
            }
        }
    });
    calculateLiveScore();
    setTimeout(checkWinner, 500);
}

function drawPlacement(r, c) {
    const element = document.querySelector(`[data-row="${r}"][data-column="${c}"]`);
    const data = gridData[r][c];
    if (!element) return;
    element.innerHTML = '';

    for (let i = 0; i < data.count; i++) {
        const atom = document.createElement('div');
        let playerClass = '';
        if (data.player === 0) playerClass = 'p1-atom';
        else if (data.player === 1) playerClass = 'p2-atom';

        atom.className = `atom ${playerClass}`;
        element.appendChild(atom);
    }
}

//Timer for the game
let p1Time = 600;
let p2Time = 600;
let timerInterval = null;

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        const turn = totalMoves % 2;
        if (turn === 0) {
            p1Time--;
            updateTimerDisplay('p1-timer', p1Time);
            if (p1Time <= 0) endGameByTimeout(1);
        }
        else {
            p2Time--;
            updateTimerDisplay('p2-timer', p2Time);
            if (p2Time <= 0) endGameByTimeout(0);
        }
    }, 1000);
}

function updateTimerDisplay(elementID, time) {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    const el = document.getElementById(elementID);
    if (el) el.innerText = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

function endGameByTimeout(winner) {
    clearInterval(timerInterval);
    alert(`Time up! Player ${winner + 1} wins!`);
    resetGame();
}

function resetGame() {
    clearInterval(timerInterval);
    timerInterval = null;
    totalMoves = 0;
    p1Time = 600;
    p2Time = 600;
    p1ComboScore = 0;
    p2ComboScore = 0;
    p1Score = 0;
    p2Score = 0;
    initGame();
    calculateLiveScore();
    updateTimerDisplay('p1-timer', p1Time);
    updateTimerDisplay('p2-timer', p2Time);
    updateUI();

}

function calculateLiveScore() {
    let p1Cells = 0;
    let p2Cells = 0;
    let p1Atoms = 0;
    let p2Atoms = 0;

    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < columns; j++) {
            if (gridData[i][j].player === 0) {
                p1Cells++;
                p1Atoms += gridData[i][j].count;
            }
            if (gridData[i][j].player === 1) {
                p2Cells++;
                p2Atoms += gridData[i][j].count;
            }
        }
    }

    p1Score = (p1Atoms * 20) + p1ComboScore;
    p2Score = (p2Atoms * 20) + p2ComboScore;

    

    document.getElementById('p1-score').innerText = String(p1Score);
    document.getElementById('p2-score').innerText = String(p2Score);
    document.getElementById('p1-cells').innerText = `${p1Cells}/72`;
    document.getElementById('p2-cells').innerText = `${p2Cells}/72`;
    document.getElementById('p1-atoms').innerText = String(p1Atoms);
    document.getElementById('p2-atoms').innerText = String(p2Atoms);

}

//Pause button
let isPaused = false;
function togglePause() {
    const pauseBtn = document.querySelector('.header-game-pause-button');
    const overlay = document.getElementById('pause-overlay');
    if (!isPaused) {
        isPaused = true;
        clearInterval(timerInterval);
        timerInterval = null;

        pauseBtn.innerHTML = '&#9654;';
        board.classList.add('paused-blur');
        overlay.style.display = 'flex';
    } else {
        isPaused = false;
        pauseBtn.innerHTML = '&#9208;';
        board.classList.remove('paused-blur');
        overlay.style.display = 'none';

        if (totalMoves > 0) startTimer();
    }
}