// Keyboard and mouse input: thrust keys, scan key, brake, boost and pointer thrust.
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pointer: { x: 0, y: 0, down: false, clicked: false },
    launchPressed: false,
    restartPressed: false,
    pausePressed: false,
  };

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    if (key === "enter") input.launchPressed = true;
    if (key === "r") input.restartPressed = true;
    if (key === "p") input.pausePressed = true;
    input.keys.add(key);
  });
  window.addEventListener("keyup", (event) => input.keys.delete(event.key.toLowerCase()));

  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };
  canvas.addEventListener("pointermove", (event) => {
    const point = toView(event);
    input.pointer.x = point.x;
    input.pointer.y = point.y;
  });
  canvas.addEventListener("pointerdown", (event) => {
    const point = toView(event);
    input.pointer.x = point.x;
    input.pointer.y = point.y;
    input.pointer.down = true;
    input.pointer.clicked = true;
  });
  window.addEventListener("pointerup", () => { input.pointer.down = false; });

  return input;
}

export function thrustVector(input, shipScreen) {
  let x = 0;
  let y = 0;
  if (input.keys.has("w") || input.keys.has("arrowup")) y -= 1;
  if (input.keys.has("s") || input.keys.has("arrowdown")) y += 1;
  if (input.keys.has("a") || input.keys.has("arrowleft")) x -= 1;
  if (input.keys.has("d") || input.keys.has("arrowright")) x += 1;
  if (x === 0 && y === 0 && input.pointer.down) {
    const dx = input.pointer.x - shipScreen.x;
    const dy = input.pointer.y - shipScreen.y;
    const length = Math.hypot(dx, dy);
    if (length > 24) { x = dx / length; y = dy / length; }
  }
  const length = Math.hypot(x, y);
  if (length > 0) { x /= length; y /= length; }
  return { x, y, active: length > 0 };
}

export function scanHeld(input) {
  return input.keys.has("e");
}

export function brakeHeld(input) {
  return input.keys.has(" ");
}

export function boostHeld(input) {
  return input.keys.has("shift");
}
