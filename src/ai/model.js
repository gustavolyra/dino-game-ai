import * as tf from "@tensorflow/tfjs";

export function createModel() {
  const model = tf.sequential();

  //units: number of neurons in the layer
  //inputShape: shape of the input data (4 features in this case)
  //   distanceToNextCactus,
  //   cactusHeight,
  //   playerY,
  //   isJumping
  //activation: activation function to introduce non-linearity (relu is common for hidden layers)
  model.add(
    tf.layers.dense({
      units: 24,
      inputShape: [4],
      activation: "relu",
    }),
  );

  model.add(
    tf.layers.dense({
      units: 24,
      activation: "relu",
    }),
  );

  // Output layer has 2 neurons for the 2 possible actions: jump or do nothing
  model.add(
    tf.layers.dense({
      units: 2,
      activation: "linear",
    }),
  );

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: "meanSquaredError",
  });

  return model;
}

export function chooseAction(model, state, epsilon) {
  if (Math.random() < epsilon) {
    return Math.floor(Math.random() * 2);
  }

  return tf.tidy(() => {
    const stateTensor = tf.tensor2d([state]);
    const prediction = model.predict(stateTensor);
    const action = prediction.argMax(1).dataSync()[0];
    return action;
  });
}

export async function trainBatch(model, batch, gamma) {
  const states = [];
  const targets = [];

  for (const exp of batch) {
    const { state, action, reward, nextState, done } = exp;

    const result = tf.tidy(() => {
      const stateTensor = tf.tensor2d([state]);
      const nextTensor = tf.tensor2d([nextState]);

      const currentQ = model.predict(stateTensor).dataSync();
      const nextQ = model.predict(nextTensor).dataSync();

      const targetQ = [...currentQ];

      if (done) {
        targetQ[action] = reward;
      } else {
        targetQ[action] = reward + gamma * Math.max(...nextQ);
      }

      return { state, targetQ };
    });

    states.push(result.state);
    targets.push(result.targetQ);
  }

  await tf.tidy(async () => {
    const statesTensor = tf.tensor2d(states);
    const targetsTensor = tf.tensor2d(targets);

    await model.fit(statesTensor, targetsTensor, {
      epochs: 1,
      verbose: 0,
    });
  });
}
