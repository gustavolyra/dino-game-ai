import Cactus from "../modules/Cactus.js";

export default class CactiController {
  cacti = [];
  baseSpeed = 5;
  speedIncrement = 0.3;
  currentSpeed = 5;
  maxSpeed = 20;

  constructor(ctx, cactiImages) {
    this.ctx = ctx;
    this.canvas = ctx.canvas;
    this.cactiImages = cactiImages;

    setTimeout(() => {
      this.spawnCactus();
    }, 2000);
  }

  spawnCactus() {
    const randomIndex = Math.floor(Math.random() * this.cactiImages.length);
    const cactusImage = this.cactiImages[randomIndex];
    const x = this.canvas.width * 1.5;
    const y = this.canvas.height - cactusImage.height;
    const spwanTimeMin = 500;
    const spwanTimeMax = 1000;
    const spawnTime =
      Math.random() * (spwanTimeMax - spwanTimeMin) + spwanTimeMin;
    this.currentSpeed = Math.min(
      this.maxSpeed,
      this.currentSpeed + this.speedIncrement,
    );

    const cactus = new Cactus(
      this.ctx,
      x,
      y,
      cactusImage.width,
      cactusImage.height,
      cactusImage.image,
      this.currentSpeed,
    );
    this.cacti.push(cactus);

    setTimeout(() => {
      this.spawnCactus();
    }, spawnTime);
  }

  update() {
    this.cacti.forEach((cactus) => {
      cactus.update();
    });

    this.cacti = this.cacti.filter((cactus) => cactus.x > -this.currentSpeed);
  }

  draw() {
    this.cacti.forEach((cactus) => {
      cactus.draw();
    });
  }

  collideWith(sprite) {
    return this.cacti.some((cactus) => cactus.collideWith(sprite));
  }

  reset() {
    this.cacti = [];
  }
}
