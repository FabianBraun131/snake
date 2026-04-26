const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("high-score");
const statusEl = document.getElementById("status");
const restartBtn = document.getElementById("restart");

const gridSize = 24;
const tiles = canvas.width / gridSize;
const baseSpeed = 120;
const speedStep = 3;
const minSpeed = 65;

let snake;
let direction;
let queuedDirection;
let food;
let score;
let highScore;
let gameOver;
let paused;
let tickTimeout;

function loadHighScore() {
  return Number(localStorage.getItem("snake-high-score") || 0);
}

function saveHighScore(value) {
  localStorage.setItem("snake-high-score", String(value));
}

function randomFoodPosition() {
  while (true) {
    const candidate = {
      x: Math.floor(Math.random() * tiles),
      y: Math.floor(Math.random() * tiles)
    };

    const onSnake = snake.some((segment) => segment.x === candidate.x && segment.y === candidate.y);
    if (!onSnake) {
      return candidate;
    }
  }
}

function updateHud() {
  scoreEl.textContent = String(score);
  highScoreEl.textContent = String(highScore);
}

function setStatus(message) {
  statusEl.textContent = message;
}

function resetGame() {
  clearTimeout(tickTimeout);
  snake = [
    { x: 8, y: 12 },
    { x: 7, y: 12 },
    { x: 6, y: 12 }
  ];
  direction = { x: 1, y: 0 };
  queuedDirection = { ...direction };
  score = 0;
  gameOver = false;
  paused = false;
  food = randomFoodPosition();
  setStatus("");
  updateHud();
  draw();
  loop();
}

function drawCell(x, y, color) {
  const pad = 1;
  ctx.fillStyle = color;
  ctx.fillRect(x * gridSize + pad, y * gridSize + pad, gridSize - pad * 2, gridSize - pad * 2);
}

function draw() {
  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i <= tiles; i += 1) {
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.beginPath();
    ctx.moveTo(i * gridSize, 0);
    ctx.lineTo(i * gridSize, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * gridSize);
    ctx.lineTo(canvas.width, i * gridSize);
    ctx.stroke();
  }

  drawCell(food.x, food.y, "#ef4444");
  snake.forEach((segment, index) => {
    drawCell(segment.x, segment.y, index === 0 ? "#34d399" : "#10b981");
  });
}

function getSpeed() {
  return Math.max(minSpeed, baseSpeed - score * speedStep);
}

function step() {
  direction = queuedDirection;
  const head = snake[0];
  const next = { x: head.x + direction.x, y: head.y + direction.y };

  const hitWall = next.x < 0 || next.y < 0 || next.x >= tiles || next.y >= tiles;
  const hitSelf = snake.some((segment) => segment.x === next.x && segment.y === next.y);

  if (hitWall || hitSelf) {
    gameOver = true;
    setStatus("Game over. Press Restart to play again.");
    draw();
    return;
  }

  snake.unshift(next);
  const ateFood = next.x === food.x && next.y === food.y;

  if (ateFood) {
    score += 1;
    if (score > highScore) {
      highScore = score;
      saveHighScore(highScore);
    }
    food = randomFoodPosition();
    updateHud();
  } else {
    snake.pop();
  }

  draw();
}

function loop() {
  if (gameOver || paused) {
    return;
  }
  step();
  if (!gameOver && !paused) {
    tickTimeout = setTimeout(loop, getSpeed());
  }
}

function queueDirection(newDirection) {
  if (newDirection.x === -direction.x && newDirection.y === -direction.y) {
    return;
  }
  queuedDirection = newDirection;
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "arrowup" || key === "w") queueDirection({ x: 0, y: -1 });
  if (key === "arrowdown" || key === "s") queueDirection({ x: 0, y: 1 });
  if (key === "arrowleft" || key === "a") queueDirection({ x: -1, y: 0 });
  if (key === "arrowright" || key === "d") queueDirection({ x: 1, y: 0 });

  if (event.code === "Space") {
    event.preventDefault();
    if (gameOver) return;
    paused = !paused;
    setStatus(paused ? "Paused" : "");
    if (!paused) {
      clearTimeout(tickTimeout);
      loop();
    }
  }
});

restartBtn.addEventListener("click", resetGame);

highScore = loadHighScore();
updateHud();
resetGame();
