export default class ReplayBuffer {
  constructor(maxSize = 5000) {
    this.maxSize = maxSize;
    this.buffer = [];
  }

  add(experience) {
    if (this.buffer.length >= this.maxSize) {
      this.buffer.shift();
    }
    this.buffer.push(experience);
  }

  sample(batchSize) {
    const samples = [];
    const size = Math.min(batchSize, this.buffer.length);

    for (let i = 0; i < size; i++) {
      const index = Math.floor(Math.random() * this.buffer.length);
      samples.push(this.buffer[index]);
    }

    return samples;
  }

  size() {
    return this.buffer.length;
  }
}
