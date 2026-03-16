# Dino AI – Reinforcement Learning in the Browser 🦖

This project is a browser-based implementation of the classic Chrome Dino game enhanced with a Reinforcement Learning (Deep Q-Learning) agent using TensorFlow.js.

The AI learns to jump over obstacles (cacti) by interacting with the environment and optimizing rewards over time.

---

## 🦖 Objective

Explore Reinforcement Learning concepts directly in the browser while maintaining a fully playable Dino game.

---

## 🎮 Features

- Canvas-based Dino game
- Progressive difficulty (increasing cactus speed)
- Randomized cactus spawn timing
- Score and High Score tracking (localStorage)
- Deep Q-Learning agent (DQN)
- Experience Replay Buffer
- Epsilon-greedy exploration strategy
- Fully client-side (runs in the browser)

---

## 🤖 AI Overview

### State Representation (4 inputs)

1. Distance to next cactus (normalized 0–1)
2. Cactus height (normalized 0–1)
3. Player Y position (normalized 0–1)
4. Jump state (0 or 1)

### Actions

- `0` → Do nothing
- `1` → Jump

### Reward Strategy

- Small reward for surviving
- Positive reward for correct jump timing
- Negative reward for unnecessary jumps
- Strong penalty for collision

The agent trains using mini-batch updates sampled from a replay buffer.

---

## 📦 Tech Stack

- JavaScript (ES Modules)
- HTML5 Canvas
- TensorFlow.js
- Vite (dev server)
- Node.js (development environment)

---

## 🛠 Installation

Make sure you have **Node.js (v22+)** installed.

1. Clone the repository:

   ```bash
   git clone https://github.com/gustavolyra/dino-game-ai.git
   ```

2. Install depenencys:

   ```bash
   npm install
   ```

3. Running the project:

   ```bash
   npm run dev
   ```

4. Navigate to `npm run dev` to play the game!

##⚠️ Notes

Training runs entirely in the browser.
Long training sessions may increase memory usage.
You can inspect TensorFlow memory usage with:

`tf.memory()`

## Credits

This project is based on the open-source Dino game by:

👉 https://github.com/ulpreksha/dino-game

The original project provides the core game implementation.
This version extends it with Reinforcement Learning and AI features.

## 📄 License

The base project is licensed under the MIT License.
This extended version follows the same open-source spirit.
