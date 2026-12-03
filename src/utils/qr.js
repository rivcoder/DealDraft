// ─── OFFLINE QR CODE SVG GENERATOR (ISO/IEC 18004 Byte Mode, ECC-M) ───────────
// Zero external dependencies, zero network calls. Supports Versions 1–6 (up to 106 bytes).

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const res = new Uint8Array(data.length + ecLen);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

// Versions 1-6, ECC Level M: [totalDataBytes, ecBytesPerBlock, numBlocksGroup1, dataBytesGroup1, numBlocksGroup2, dataBytesGroup2, alignPos[]]
const VERSION_SPECS = {
  1: { totalData: 16,  ecPerBlock: 10, blocks: [[1, 16]], align: [] },
  2: { totalData: 28,  ecPerBlock: 16, blocks: [[1, 28]], align: [6, 18] },
  3: { totalData: 44,  ecPerBlock: 26, blocks: [[1, 44]], align: [6, 22] },
  4: { totalData: 64,  ecPerBlock: 18, blocks: [[2, 32]], align: [6, 26] },
  5: { totalData: 86,  ecPerBlock: 24, blocks: [[2, 43]], align: [6, 30] },
  6: { totalData: 108, ecPerBlock: 16, blocks: [[4, 27]], align: [6, 34] },
};

function chooseVersion(byteLen) {
  for (let v = 1; v <= 6; v++) {
    // Byte mode header: 4 bits mode + 8 bits length = 12 bits; plus 4-bit terminator -> 2 bytes overhead
    if (byteLen + 2 <= VERSION_SPECS[v].totalData) return v;
  }
  return null;
}

function encodeDataBits(bytes, version) {
  const spec = VERSION_SPECS[version];
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = spec.totalData * 8;
  const term = Math.min(4, maxBits - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
    codewords.push(val);
  }
  const padBytes = [0xec, 0x11];
  let p = 0;
  while (codewords.length < spec.totalData) {
    codewords.push(padBytes[p % 2]);
    p++;
  }

  // Split into blocks & compute ECC
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (const [count, size] of spec.blocks) {
    for (let i = 0; i < count; i++) {
      const blk = codewords.slice(offset, offset + size);
      offset += size;
      dataBlocks.push(blk);
      ecBlocks.push(Array.from(rsEncode(blk, spec.ecPerBlock)));
    }
  }

  const finalBytes = [];
  const maxDataLen = Math.max(...dataBlocks.map(b => b.length));
  for (let i = 0; i < maxDataLen; i++) {
    for (const b of dataBlocks) if (i < b.length) finalBytes.push(b[i]);
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (const b of ecBlocks) if (i < b.length) finalBytes.push(b[i]);
  }
  return finalBytes;
}

function buildMatrix(version, dataBytes) {
  const size = 17 + version * 4;
  const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
  const reserved = Array.from({ length: size }, () => new Uint8Array(size));

  const setModule = (r, c, val, isFunc = true) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    grid[r][c] = val ? 1 : 0;
    if (isFunc) reserved[r][c] = 1;
  };

  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onEdge = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setModule(r, c, inBox && (onEdge || inCore));
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setModule(6, i, i % 2 === 0);
    setModule(i, 6, i % 2 === 0);
  }

  // Alignment patterns
  const align = VERSION_SPECS[version].align;
  for (const r of align) {
    for (const c of align) {
      if (reserved[r][c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const isDark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setModule(r + dr, c + dc, isDark);
        }
      }
    }
  }

  // Dark module & reserve format info areas
  setModule(size - 8, 8, 1);
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      reserved[8][i] = 1;
      reserved[i][8] = 1;
    }
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][size - 1 - i] = 1;
    reserved[size - 1 - i][8] = 1;
  }

  // Place data bits (zigzag)
  const bitStream = [];
  for (const b of dataBytes) {
    for (let i = 7; i >= 0; i--) bitStream.push((b >> i) & 1);
  }
  let bitIdx = 0;
  let up = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let i = 0; i < size; i++) {
      const r = up ? size - 1 - i : i;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!reserved[r][c]) {
          const bit = bitIdx < bitStream.length ? bitStream[bitIdx++] : 0;
          grid[r][c] = bit;
        }
      }
    }
    up = !up;
  }

  // Format bits for ECC M (00) + mask
  const FORMAT_POLY = 0x537;
  const FORMAT_MASK = 0x5412;
  const computeFormat = (maskId) => {
    const data = (0b00 << 3) | maskId;
    let rem = data << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= FORMAT_POLY << (i - 10);
    }
    return ((data << 10) | rem) ^ FORMAT_MASK;
  };

  const maskFn = (maskId, r, c) => {
    switch (maskId) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    }
  };

  let bestGrid = null;
  let bestScore = Infinity;

  for (let maskId = 0; maskId < 8; maskId++) {
    const cand = grid.map((row, r) => row.map((v, c) => (reserved[r][c] ? v : v ^ (maskFn(maskId, r, c) ? 1 : 0))));
    const fmtBits = computeFormat(maskId);
    for (let i = 0; i < 15; i++) {
      const bit = (fmtBits >> i) & 1;
      // Horizontal + vertical around top-left
      if (i < 6) cand[8][i] = bit;
      else if (i < 8) cand[8][i + 1] = bit;
      else cand[8][size - 15 + i] = bit;

      if (i < 8) cand[size - 1 - i][8] = bit;
      else if (i === 8) cand[7][8] = bit;
      else cand[14 - i][8] = bit;
    }

    // Score penalty (runs + 2x2 blocks)
    let score = 0;
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (cand[r][c] === cand[r][c - 1]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (cand[r][c] === cand[r - 1][c]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = cand[r][c];
        if (v === cand[r][c + 1] && v === cand[r + 1][c] && v === cand[r + 1][c + 1]) score += 3;
      }
    }
    if (score < bestScore) {
      bestScore = score;
      bestGrid = cand;
    }
  }

  return bestGrid;
}

export function generateQrSvg(text, px = 112) {
  if (!text) return "";
  const bytes = new TextEncoder().encode(text);
  const version = chooseVersion(bytes.length);
  if (!version) return "";
  const encoded = encodeDataBits(bytes, version);
  const matrix = buildMatrix(version, encoded);
  const size = matrix.length;
  const quiet = 2;
  const full = size + quiet * 2;
  let paths = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r][c] === 1) {
        paths += `M${c + quiet},${r + quiet}h1v1h-1z`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${full} ${full}" shape-rendering="crispEdges"><rect width="${full}" height="${full}" fill="#ffffff"/><path d="${paths}" fill="#111113"/></svg>`;
}

export function extractUpiId(paymentDetails) {
  if (!paymentDetails || typeof paymentDetails !== "string") return null;
  const matches = paymentDetails.match(/[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}/g) || [];
  for (const candidate of matches) {
    // UPI handles (e.g. name@okaxis, user@ybl) do not use standard email TLDs
    if (!/\.(com|in|org|net|co|io)$/i.test(candidate)) return candidate;
  }
  return null;
}

export function buildUpiUri({ upiId, name, amount, note }) {
  if (!upiId) return null;
  const params = new URLSearchParams();
  params.set("pa", upiId);
  if (name) params.set("pn", name.slice(0, 40));
  if (amount && amount > 0) params.set("am", String(Math.round(amount)));
  params.set("cu", "INR");
  if (note) params.set("tn", note.slice(0, 40));
  return `upi://pay?${params.toString()}`;
}
