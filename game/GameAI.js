function trainNetwork() {
  // Shows the webcam image
  translate(width, 0);
  scale(-1.0, 1.0);
  image(video, 0, 0, width, height);
}

function updatePrediction() {
  regressor.predict((err, camInput) => {
    if (err) {
      console.log('Error: ' + err);
      // Without an answer from the network, keeps the last command (otherwise the ship becomes NaN and disappears)
      return;
    }
    currentPrediction = camInput;
  });
}
