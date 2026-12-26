// Original, repeatable surface studies. No photographs are shipped with the model.
import * as T from "three";

const cache = new Map();
function painted(key, w, h, paint) {
  if (typeof document === "undefined") return null;
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  let seed = 1874;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  paint(canvas.getContext("2d"), random);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  cache.set(key, map);
  return map;
}

function brick(ctx, rand) {
  ctx.fillStyle = "#bc907c";
  ctx.fillRect(0, 0, 512, 512);
  const colors = ["#954737", "#ad5945", "#9f4b3b", "#a15543", "#a3513f", "#823f36"];
  for (let j = 0; j < 48; j++) {
    const w = j % 6 === 5 ? 16 : 32;
    for (let x = (-w * (j % 2)) / 2; x < 512; x += w) {
      const y = (j * 512) / 48;
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.fillRect(x, y, w - 1.3, 9.5);
      ctx.fillStyle = "#32131175";
      ctx.fillRect(x, y, w - 1, 1);
      ctx.fillStyle = "#ffc49448";
      ctx.fillRect(x, y + 8.4, w - 1, 1);
    }
  }
}

// The broad bands and sawteeth follow the restored roof, from eave to ridge.
const charcoal = "#36404c",
  green = "#9da9a3",
  red = "#a25042",
  pale = "#d6b99a";
const courses = {
  nave: [
    [0, charcoal],
    [0.11, green],
    [0.47, red],
    [0.52, green],
    [0.56, charcoal],
    [0.61, green],
    [0.65, charcoal],
    [0.7, green],
    [0.89, charcoal],
    [0.91, green],
    [0.93, red],
    [0.96, charcoal],
  ],
  crown: [
    [0, charcoal],
    [0.13, green],
    [0.16, red],
    [0.2, green],
    [0.54, charcoal],
    [0.6, red],
    [0.8, green],
    [0.84, charcoal],
    [0.96, pale],
  ],
  theatre: [
    [0, charcoal],
    [0.18, green],
    [0.55, charcoal],
    [0.62, red],
    [0.8, charcoal],
    [0.94, green],
  ],
  spire: [
    [0, charcoal],
    [0.09, green],
    [0.17, red],
    [0.28, green],
    [0.4, red],
    [0.51, green],
    [0.63, charcoal],
    [0.68, pale],
    [0.74, red],
    [0.79, green],
    [0.86, charcoal],
  ],
};
function slate(key) {
  return (ctx, rand) => {
    const n = key === "spire" ? 40 : 64;
    for (let i = 0; i < n; i++) {
      const y = (i + 0.5) / n;
      for (let j = -1; j < 16; j++) {
        const x = j + (i % 2) / 2,
          a = x * 16,
          b = ((n - i - 1) * 1024) / n;
        const peak = Math.abs(((x + 16) % 8) - 4) / 4;
        let color = courses[key].findLast(([start]) => y >= start)[1];
        if (key === "nave" && y >= 0.74 && y < 0.89)
          color = y > 0.755 + peak * 0.13 ? charcoal : y > 0.805 ? red : green;
        if (key === "theatre" && y >= 0.66 && y < 0.8 && y > 0.66 + peak * 0.14) color = charcoal;
        if (key === "crown" && Math.abs(y - (0.705 + peak * 0.085)) < 0.02) color = green;
        ctx.fillStyle = color;
        ctx.fillRect(a, b, 16, 1024 / n);
        ctx.fillStyle = rand() > 0.5 ? "#ffffff12" : "#0f0c1a15";
        ctx.fillRect(a, b, 16, 1024 / n);
        ctx.fillStyle = "#1c192861";
        ctx.fillRect(a, b, 1, 1024 / n);
        ctx.fillRect(a, b, 16, 1.6);
      }
    }
  };
}

// Jewel-toned leaded panes behind the masonry. The ornament is illustrative.
function glazing(ctx, rand) {
  ctx.fillStyle = "#171e2c";
  ctx.fillRect(0, 0, 256, 512);
  const colors = ["#435670", "#354d67", "#73382f", "#56747a", "#986e43", "#273855", "#50455a"];
  for (let j = 0; j < 32; j++)
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.fillRect(i * 16, j * 16, 14, 14);
    }
  for (let y = 64; y < 512; y += 128) {
    ctx.lineWidth = 4;
    for (const radius of [43, 34, 12]) {
      ctx.beginPath();
      ctx.arc(128, y, radius, 0, 2 * Math.PI);
      ctx.strokeStyle = "#9d865e";
      ctx.stroke();
    }
    ctx.fillStyle = "#101925";
    ctx.fillRect(0, y + 61, 256, 6);
  }
}

export function hallMaterial(key) {
  let map;
  if (key === "brick") map = painted(key, 512, 512, brick);
  if (key === "glass") map = painted(key, 256, 512, glazing);
  if (courses[key]) map = painted(key, 256, 1024, slate(key));
  if (key === "inscription")
    map = painted(key, 1024, 256, (ctx) => {
      ctx.save();
      ctx.scale(1, 192 / 160);
      ctx.fillStyle = "#653a2b";
      ctx.fillRect(0, 0, 1024, 160);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = "#cb9d71";
        ctx.fillRect(0, i * 53, 1024, 49);
      }
      ctx.fillStyle = "#613f32";
      ctx.font = "34px Georgia, serif";
      ctx.textAlign = "center";
      [
        "M E M O R I A E   E O R V M",
        "Q V I   H I S   I N   S E D I B V S   I N S T I T V T I",
        "M O R T E M   P R O   P A T R I A   O P P E T I V E R V N T",
      ].forEach((line, i) => ctx.fillText(line, 512, 40 + i * 52, 998));
      ctx.restore();
      ctx.fillStyle = "#bcae9f";
      ctx.fillRect(0, 192, 1024, 64);
      ctx.fillStyle = "#4e4035";
      ctx.font = "42px Georgia, serif";
      ctx.fillText("L O K E R    C O M M O N S", 245, 239);
    });
  const material = new T.MeshLambertMaterial({ map: map ?? null, vertexColors: true, side: T.DoubleSide });
  material.userData.sharedMap = true;
  return material;
}
