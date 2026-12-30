const SIZE = 512;

/** Smooth random values on a small grid that wraps, so the tile has no seams. */
function noise(columns: number, rows: number) {
  const values = Float32Array.from({ length: columns * rows }, Math.random);
  const at = (x: number, y: number) => values[(y % rows) * columns + (x % columns)];
  const ease = (n: number) => n * n * (3 - 2 * n);
  return (px: number, py: number) => {
    const x = (px / SIZE) * columns;
    const y = (py / SIZE) * rows;
    const i = Math.floor(x);
    const j = Math.floor(y);
    const f = ease(x - i);
    const g = ease(y - j);
    return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g;
  };
}

/** Draws one repeating tile of paper grain and returns it as an image URL. */
export function drawGrain() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) return "";
  const image = context.createImageData(SIZE, SIZE);
  const coarse = noise(90, 120);
  const middle = noise(190, 150);
  const fine = noise(410, 320);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      // The coarse and fine layers run diagonally, so the grid never shows.
      const dx = (x + y) % SIZE;
      const dy = (y - x + SIZE) % SIZE;
      const fibre = coarse(dx, dy) * 0.24 + middle(x, y) * 0.3 + fine(dx, dy) * 0.46;
      const value = (fibre - 0.5) * 0.25 + (Math.random() - 0.5) * 0.13;
      const light = value > 0;
      const p = (y * SIZE + x) * 4;
      image.data[p] = image.data[p + 1] = image.data[p + 2] = light ? 255 : 0;
      image.data[p + 3] = Math.min(90, Math.abs(value) * (light ? 170 : 255));
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}
