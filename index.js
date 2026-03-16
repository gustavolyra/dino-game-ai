import Player from "./src/modules/Player.js";
import Ground from "./src/modules/Ground.js";
import CactiController from "./src/controllers/CactiController.js";
import { createModel, chooseAction, trainBatch } from "./src/ai/model.js";
import ReplayBuffer from "./src/ai/replayBuffer.js";

const replayBuffer = new ReplayBuffer(5000);
const BATCH_SIZE = 32;

const CANVAS = document.getElementById("game");
const CTX = CANVAS.getContext("2d");
const MODEL = createModel();

const GAME_WIDTH = 800;
const GAME_HEIGHT = 400;

const PLAYER_WIDTH = 60;
const PLAYER_HEIGHT = 60;

const GROUND_WIDTH = 2400;
const GROUND_HEIGHT = 24;

const GAMMA = 0.95;

const CACTI_CONFIG = [
  { width: 48, height: 100, image: "images/cactus_1.png" },
  { width: 98, height: 100, image: "images/cactus_2.png" },
  { width: 68, height: 70, image: "images/cactus_3.png" },
];

let _player = null;
let _ground = null;
let _cactiController = null;
let _score = 0;
let _highScore = localStorage.getItem("highScore") || 0;
let _gameOver = false;
let _isTraining = false;

function createSprites() {
  _player = new Player(
    CTX,
    PLAYER_WIDTH,
    PLAYER_HEIGHT,
    GAME_HEIGHT / 2,
    GAME_HEIGHT,
  );

  _ground = new Ground(CTX, GROUND_WIDTH, GROUND_HEIGHT);

  const cactiImages = CACTI_CONFIG.map((cactus) => {
    const image = new Image();
    image.src = cactus.image;
    return {
      image: image,
      width: cactus.width,
      height: cactus.height,
    };
  });

  _cactiController = new CactiController(CTX, cactiImages);
}

function setScreen() {
  CANVAS.width = GAME_WIDTH;
  CANVAS.height = GAME_HEIGHT;
  createSprites();
}

setScreen();

function clearScreen() {
  CTX.fillStyle = "#1e293b";
  CTX.fillRect(0, 0, CANVAS.width, CANVAS.height);
}

function showGameOver() {
  const fontSize = 70;
  CTX.font = `${fontSize}px Verdana`;
  CTX.fillStyle = "#e2e8f0";
  CTX.textAlign = "center";
  CTX.textBaseline = "middle";
  CTX.fillText("GAME OVER", CANVAS.width / 2, CANVAS.height / 2);
}

function drawScore() {
  CTX.font = "30px Arial";
  CTX.fillStyle = "#e2e8f0";
  CTX.textAlign = "right";
  const currentScore = Math.floor(_score / 10);

  CTX.fillText(`Score: ${currentScore}`, CANVAS.width - 20, 40);
  CTX.fillText(`High: ${Math.floor(_highScore / 10)}`, CANVAS.width - 20, 80);
}

function resetGame() {
  _score = 0;
  _gameOver = false;

  _player.y = _player.yStandingPosition;
  _player.velocityY = 0;
  _player.jumpInProgress = false;

  _cactiController.reset();

  requestAnimationFrame(gameLoop);
}

function getState() {
  const nextCactus = _cactiController.cacti[0];

  if (!nextCactus) {
    return [1, 0, _player.y / GAME_HEIGHT, _player.jumpInProgress ? 1 : 0];
  }

  let distanceToNextCactus = nextCactus
    ? nextCactus.x - (_player.x + _player.width)
    : GAME_WIDTH;

  distanceToNextCactus = Math.max(
    0,
    Math.min(distanceToNextCactus, GAME_WIDTH),
  );
  const cactusHeight = nextCactus.height;
  const playerY = _player.y;
  const isJumping = _player.jumpInProgress ? 1 : 0;

  return [
    distanceToNextCactus / GAME_WIDTH,
    cactusHeight / GAME_HEIGHT,
    playerY / GAME_HEIGHT,
    isJumping,
  ];
}
let _frameCount = 0;
const DANGEROUS_DISTANCE = 150;

function gameLoop() {
  clearScreen();

  const state = getState();
  const action = chooseAction(MODEL, state, 0);

  _player.jumpPressed = action === 1;

  // Update game objects
  _player.update();
  _ground.update();
  _cactiController.update();

  _score++;

  let reward = -0.01; // Base reward for surviving each frame
  let done = false;

  const nextCactus = _cactiController.cacti[0];

  if (!nextCactus) {
    reward = action === 1 ? -1 : 0.1;
  } else {
    const distance = nextCactus.x - (_player.x + _player.width);
    if (distance > DANGEROUS_DISTANCE) {
      reward = action === 1 ? -1 : 0.1;
    } else if (distance > 0) {
      reward = action === 1 ? +1 : -2;
    }
  }

  if (done) reward = -10;

  console.log(
    "Reward: ",
    reward,
    "| Action: ",
    action,
    "| Distance to Cactus: ",
    nextCactus ? nextCactus.x - (_player.x + _player.width) : "N/A",
    "| getState: ",
    state,
  );
  if (_cactiController.collideWith(_player)) {
    reward -= 10;
    done = true;
    _gameOver = true;
  }
  const nextState = getState();

  replayBuffer.add({
    state,
    action,
    reward,
    nextState,
    done,
  });

  if (replayBuffer.size() > BATCH_SIZE && !_isTraining) {
    _isTraining = true;

    const batch = replayBuffer.sample(BATCH_SIZE);
    trainBatch(MODEL, batch, GAMMA).then(() => {
      _isTraining = false;
    });
  }

  //Draw game objects
  _player.draw();
  _ground.draw();
  _cactiController.draw();

  drawScore();

  if (_gameOver) {
    if (_score > _highScore) {
      _highScore = _score;
      localStorage.setItem("highScore", _highScore);
    }

    showGameOver();
    resetGame();
    return;
  }

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
