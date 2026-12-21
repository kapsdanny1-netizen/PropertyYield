import type * as Leaflet from "leaflet";

/**
 * Creates a custom Leaflet GridLayer that paints a crisp, architectural city-grid
 * map (streets, avenues, blocks, parks and a subtle river) onto HTML5 canvases.
 * Coordinates are computed in global tile-pixel space so blocks align seamlessly
 * across adjacent tiles — and everything renders 100% offline.
 */
export function createBlueprintGridLayer(L: typeof Leaflet, isLight: boolean) {
  const bg = isLight ? "#E8EFF7" : "#0B1528";
  const blockFill = isLight ? "#F7FAFD" : "rgba(255,255,255,0.028)";
  const blockStroke = isLight ? "rgba(15,23,42,0.05)" : "rgba(255,255,255,0.025)";
  const minorRoad = isLight ? "#FFFFFF" : "#16243E";
  const majorRoad = isLight ? "#FFFFFF" : "#1E3153";
  const roadEdge = isLight ? "rgba(148,163,184,0.22)" : "rgba(148,163,184,0.07)";
  const parkFill = isLight ? "#CDE5D4" : "rgba(52,211,153,0.10)";
  const waterColor = isLight ? "#B9D6F2" : "rgba(56,189,248,0.13)";
  const labelColor = isLight ? "rgba(71,85,105,0.5)" : "rgba(148,163,184,0.22)";

  const hash = (x: number, y: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };

  return L.GridLayer.extend({
    createTile(coords: { x: number; y: number; z: number }) {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);

      const gx0 = coords.x * size;
      const gy0 = coords.y * size;

      // Minor street grid every 40px in global space
      const minorStep = 40;
      ctx.strokeStyle = minorRoad;
      ctx.lineWidth = 4;

      const startGX = Math.floor(gx0 / minorStep) * minorStep;
      for (let gx = startGX; gx <= gx0 + size; gx += minorStep) {
        ctx.beginPath();
        ctx.moveTo(gx - gx0, 0);
        ctx.lineTo(gx - gx0, size);
        ctx.stroke();
      }
      const startGY = Math.floor(gy0 / minorStep) * minorStep;
      for (let gy = startGY; gy <= gy0 + size; gy += minorStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy - gy0);
        ctx.lineTo(size, gy - gy0);
        ctx.stroke();
      }

      // City blocks (fill inside 40x40 cells)
      const cellStartX = Math.floor(gx0 / minorStep) - 1;
      const cellEndX = Math.ceil((gx0 + size) / minorStep);
      const cellStartY = Math.floor(gy0 / minorStep) - 1;
      const cellEndY = Math.ceil((gy0 + size) / minorStep);

      for (let cx = cellStartX; cx <= cellEndX; cx++) {
        for (let cy = cellStartY; cy <= cellEndY; cy++) {
          const r = hash(cx, cy);
          const bx = cx * minorStep - gx0 + 4;
          const by = cy * minorStep - gy0 + 4;
          const bw = minorStep - 8;
          const bh = minorStep - 8;

          if (r < 0.14) {
            ctx.fillStyle = parkFill;
            ctx.fillRect(bx, by, bw, bh);
          } else {
            ctx.fillStyle = blockFill;
            ctx.fillRect(bx, by, bw, bh);
            ctx.strokeStyle = blockStroke;
            ctx.lineWidth = 1;
            ctx.strokeRect(bx, by, bw, bh);
          }
        }
      }

      // Major avenues every 200px (multiples of minorStep for alignment)
      const majorStep = 200;
      ctx.strokeStyle = roadEdge;
      ctx.lineWidth = 15;
      const mStartX = Math.floor(gx0 / majorStep) * majorStep;
      for (let gx = mStartX; gx <= gx0 + size; gx += majorStep) {
        ctx.beginPath();
        ctx.moveTo(gx - gx0, 0);
        ctx.lineTo(gx - gx0, size);
        ctx.stroke();
      }
      const mStartY = Math.floor(gy0 / majorStep) * majorStep;
      for (let gy = mStartY; gy <= gy0 + size; gy += majorStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy - gy0);
        ctx.lineTo(size, gy - gy0);
        ctx.stroke();
      }

      ctx.strokeStyle = majorRoad;
      ctx.lineWidth = 11;
      for (let gx = mStartX; gx <= gx0 + size; gx += majorStep) {
        ctx.beginPath();
        ctx.moveTo(gx - gx0, 0);
        ctx.lineTo(gx - gx0, size);
        ctx.stroke();
      }
      for (let gy = mStartY; gy <= gy0 + size; gy += majorStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy - gy0);
        ctx.lineTo(size, gy - gy0);
        ctx.stroke();
      }

      // Subtle river flowing across global space
      ctx.strokeStyle = waterColor;
      ctx.lineWidth = 22;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let lx = -16; lx <= size + 16; lx += 8) {
        const wx = gx0 + lx;
        const wy = wx * 0.55 + Math.sin(wx / 420) * 190 + 1200;
        if (lx === -16) ctx.moveTo(lx, wy - gy0);
        else ctx.lineTo(lx, wy - gy0);
      }
      ctx.stroke();

      // Subtle district labels when zoomed in
      if (coords.z >= 13) {
        ctx.font = "600 9px Inter, sans-serif";
        ctx.fillStyle = labelColor;
        const labelX = ((Math.abs(Math.floor(gx0 / 200)) * 7) % 140) + 20;
        ctx.fillText(`BLOCK ${Math.abs(coords.x)}-${Math.abs(coords.y)}`, labelX, 24);
      }

      return canvas;
    },
  });
}
