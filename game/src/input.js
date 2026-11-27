// Keyboard + mouse input. Arrows/WASD steer, Space flaps (hop a lane or
// dash), Shift sprints, P pauses, M mutes, R restarts, Enter confirms.
// The mouse steers too: hold to run toward the pointer, click buttons.

export function createInput(canvas) {
  const input = {
    up: false,
    down: false,
    left: false,
    right: false,
    sprint: false,
    pointerDown: false,
    pointerX: 0,
    pointerY: 0,
    pointerMoved: false,
    pressedKeys: new Set(),
    clicked: null,
    consumeClick() {
      const c = input.clicked;
      input.clicked = null;
      return c;
    },
  };

  const keyMap = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ShiftLeft: 'sprint', ShiftRight: 'sprint',
  };

  function onKeyDown(e) {
    const mapped = keyMap[e.code];
    if (mapped) {
      input[mapped] = true;
      e.preventDefault();
    }
    if (e.code === 'Space') {
      input.pressedKeys.add('flap');
      e.preventDefault();
    }
    if (e.code === 'Enter') input.pressedKeys.add('confirm');
    if (e.code === 'KeyP' || e.code === 'Escape') input.pressedKeys.add('pause');
    if (e.code === 'KeyM') input.pressedKeys.add('mute');
    if (e.code === 'KeyR') input.pressedKeys.add('restart');
    if (e.code === 'Digit1') input.pressedKeys.add('route1');
    if (e.code === 'Digit2') input.pressedKeys.add('route2');
    if (e.code === 'Digit3') input.pressedKeys.add('route3');
  }

  function onKeyUp(e) {
    const mapped = keyMap[e.code];
    if (mapped) input[mapped] = false;
  }

  function pointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  }

  function onPointerDown(e) {
    const p = pointerPos(e);
    input.pointerDown = true;
    input.pointerX = p.x;
    input.pointerY = p.y;
    input.clicked = p;
  }

  function onPointerMove(e) {
    const p = pointerPos(e);
    input.pointerX = p.x;
    input.pointerY = p.y;
    input.pointerMoved = true;
  }

  function onPointerUp() {
    input.pointerDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  input.consumePressed = function consumePressed(name) {
    if (input.pressedKeys.has(name)) {
      input.pressedKeys.delete(name);
      return true;
    }
    return false;
  };

  return input;
}
