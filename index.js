import Player from "./Player.js";
import Ground from "./Ground.js";
import CactiController from "./CactiController.js";

const restartBtn = document.getElementById("restartBtn");

restartBtn.addEventListener("click", () => {
  restartBtn.style.display = "none";
  resetGame();
});

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 800;
const GAME_HEIGHT = 400;

const PLAYER_WIDTH = 60;
const PLAYER_HEIGHT = 60;

const GROUND_WIDTH = 2400;
const GROUND_HEIGHT = 24;

const CACTI_CONFIG = [
  { width: 48, height: 100, image: "images/cactus_1.png" },
  { width: 98, height: 100, image: "images/cactus_2.png" },
  { width: 68, height: 70, image: "images/cactus_3.png" },
];

let player = null;
let ground = null;
let cactiController = null;
let score = 0;
let highScore = localStorage.getItem("highScore") || 0;
let gameOver = false;

function createSprites() {
  player = new Player(
    ctx,
    PLAYER_WIDTH,
    PLAYER_HEIGHT,
    GAME_HEIGHT / 2,
    GAME_HEIGHT,
  );

  ground = new Ground(ctx, GROUND_WIDTH, GROUND_HEIGHT);

  const cactiImages = CACTI_CONFIG.map((cactus) => {
    const image = new Image();
    image.src = cactus.image;
    return {
      image: image,
      width: cactus.width,
      height: cactus.height,
    };
  });

  cactiController = new CactiController(ctx, cactiImages);
}

function setScreen() {
  canvas.width = GAME_WIDTH;
  canvas.height = GAME_HEIGHT;
  createSprites();
}

setScreen();

function clearScreen() {
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function showGameOver() {
  const fontSize = 70;
  ctx.font = `${fontSize}px Verdana`;
  ctx.fillStyle = "#e2e8f0";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
}

function drawScore() {
  ctx.font = "30px Arial";
  ctx.fillStyle = "#e2e8f0";
  ctx.textAlign = "right";
  const currentScore = Math.floor(score / 10);

  ctx.fillText(`Score: ${currentScore}`, canvas.width - 20, 40);
  ctx.fillText(`High: ${Math.floor(highScore / 10)}`, canvas.width - 20, 80);
}

function resetGame() {
  score = 0;
  gameOver = false;

  player.y = player.yStandingPosition;
  player.velocityY = 0;
  player.jumpInProgress = false;

  cactiController.reset();

  requestAnimationFrame(gameLoop);
}

function gameLoop() {
  console.log("Game loop running");

  clearScreen();

  // Update game objects
  player.update();
  ground.update();
  cactiController.update();

  score++;
  if (cactiController.collideWith(player)) {
    gameOver = true;
  }

  //Draw game objects
  player.draw();
  ground.draw();
  cactiController.draw();

  drawScore();

  if (gameOver) {
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore);
    }

    showGameOver();
    restartBtn.style.display = "block";
    return;
  }

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
