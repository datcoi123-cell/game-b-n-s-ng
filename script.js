const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const startBtn = document.getElementById('start-btn');
const gameOverScreen = document.getElementById('game-over');
const finalScoreEl = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [];
let food = { x: 15, y: 15 };
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameLoopId;
let gameSpeed = 120;
let isPlaying = false;
let colorPhase = 0;

highScoreEl.textContent = highScore;

function initGame() {
    snake = [
        { x: 10, y: 10 }
    ];
    dx = 1;
    dy = 0;
    score = 0;
    gameSpeed = 120;
    scoreEl.textContent = score;
    placeFood();
    gameOverScreen.classList.add('hidden');
    isPlaying = true;
    startBtn.style.display = 'none';
    
    if (gameLoopId) clearTimeout(gameLoopId);
    changingDirection = false;
    gameLoop();
}

function gameLoop() {
    if (!isPlaying) return;

    if (hasGameEnded()) {
        endGame();
        return;
    }

    changingDirection = false;
    clearCanvas();
    drawFood();
    moveSnake();
    drawSnake();

    gameLoopId = setTimeout(gameLoop, gameSpeed);
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function drawFood() {
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff00ff';
    ctx.fillStyle = '#ff00ff';
    
    ctx.beginPath();
    let centerX = food.x * gridSize + gridSize/2;
    let centerY = food.y * gridSize + gridSize/2;
    let radius = gridSize/2 - 3;
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0; 
}

function drawSnake() {
    colorPhase += 0.1;
    
    snake.forEach((part, index) => {
        let isHead = index === 0;
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = isHead ? '#00f3ff' : '#00ff66';
        
        if (!isHead) {
            let hue = (120 + index * 5 + colorPhase * 20) % 360;
            ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
            ctx.shadowColor = `hsl(${hue}, 100%, 50%)`;
        } else {
            ctx.fillStyle = '#00f3ff';
        }

        ctx.fillRect(part.x * gridSize + 1, part.y * gridSize + 1, gridSize - 2, gridSize - 2);
    });
    ctx.shadowBlur = 0;
}

function moveSnake() {
    if (dx === 0 && dy === 0) return;

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreEl.textContent = score;
        if (gameSpeed > 60) gameSpeed -= 3; 
        placeFood();
    } else {
        snake.pop();
    }
}

function hasGameEnded() {
    if (snake.length < 2) return false;
    
    const head = snake[0];
    
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        return true;
    }
    
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) return true;
    }
    
    return false;
}

function placeFood() {
    let newFood;
    let isOccupied = true;
    
    while(isOccupied) {
        newFood = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        
        isOccupied = snake.some(part => part.x === newFood.x && part.y === newFood.y);
    }
    food = newFood;
}

function endGame() {
    isPlaying = false;
    finalScoreEl.textContent = score;
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreEl.textContent = highScore;
    }
    
    gameOverScreen.classList.remove('hidden');
    startBtn.style.display = 'block';
    startBtn.textContent = "CHƠI LẠI";
}

let changingDirection = false;

document.addEventListener('keydown', (e) => {
    if (changingDirection) return;
    
    // Support arrow keys & WASD
    const goingUp = dy === -1;
    const goingDown = dy === 1;
    const goingRight = dx === 1;
    const goingLeft = dx === -1;

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (!goingDown) { dx = 0; dy = -1; changingDirection = true; }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (!goingUp) { dx = 0; dy = 1; changingDirection = true; }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (!goingRight) { dx = -1; dy = 0; changingDirection = true; }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (!goingLeft) { dx = 1; dy = 0; changingDirection = true; }
            break;
    }
});

startBtn.addEventListener('click', initGame);
restartBtn.addEventListener('click', initGame);

// Initial empty canvas state
clearCanvas();
ctx.fillStyle = '#13151f';
ctx.fillRect(0, 0, canvas.width, canvas.height);
