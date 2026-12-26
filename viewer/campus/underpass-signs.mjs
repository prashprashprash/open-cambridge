// Cambridge DPW, 2012 restoration sheets R-C-09, R-C-10 and R-C-13.
// OHS-5 through OHS-8 are 66 inches wide, with 18 by 12 inch arrows.
// Lateral offsets are feet north of the center line, in the deck frame.
import * as T from "three";

const signs = [
  [11.3, "HARVARD SQUARE", "MASS. AVE EAST"],
  [23.3, "PORTER SQUARE", "MASS. AVE WEST"],
  [-11.3, "CAMBRIDGE STREET"],
  [-23.3, "BROADWAY"],
];
const brown = 0x69391f;
let atlas;

function lettering() {
  if (typeof document === "undefined") return null;
  if (atlas) return atlas;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#69391f";
  ctx.fillRect(0, 0, 512, 1024);
  ctx.fillStyle = ctx.strokeStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "bold 8px Arial, sans-serif";
  ctx.lineWidth = 0.7;
  signs.forEach(([, first, second], i) => {
    const h = second ? 40 : 30;
    ctx.save();
    ctx.translate(0, 256 * i);
    ctx.scale(512 / 66, 256 / h);
    ctx.strokeRect(0.8, 0.8, 64.4, h - 1.6);
    ctx.fillText(first, 33, 10, 60);
    if (second) ctx.fillText(second, 33, 20, 60);
    ctx.translate(33, h - 4);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (const [x, y] of [
      [-9, -8],
      [-2, -8],
      [-2, -12],
      [2, -12],
      [2, -8],
      [9, -8],
    ])
      ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
  atlas = new T.CanvasTexture(canvas);
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.anisotropy = 4;
  return atlas;
}

export function drawPortalSigns(group, deckPoint, span, ceiling) {
  const positions = [],
    uv = [],
    indices = [];
  signs.forEach(([v, , second], i) => {
    // Reverse both the face and reading direction at the opposite portal.
    // The outermost concrete coping projects 0.43 ft from the portal.
    const side = Math.sign(v),
      u = (side > 0 ? span : 0) + side * 0.51;
    const h = second ? 3.3 : 2.5;
    for (const [x, y] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      const [east, north] = deckPoint(u, v + side * (x - 0.5) * 5.5);
      positions.push(east, ceiling + (3.3 - h) / 2 + y * h, -north);
      uv.push(x, 1 - (i + 1 - y) / 4);
    }
    const a = i * 4;
    indices.push(a, a + 1, a + 2, a, a + 2, a + 3);
  });
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const map = lettering();
  const material = new T.MeshBasicMaterial({ color: map ? 0xffffff : brown, map });
  material.userData.sharedMap = true;
  const mesh = new T.Mesh(geometry, material);
  mesh.name = "Cambridge Street portal signs";
  group.add(mesh);
}
