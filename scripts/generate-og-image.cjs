const fs = require('fs');

// Generate a minimal valid PNG 1200x630 with the CoreLab branding colors
// This creates a simple but valid PNG with solid background and embedded text metadata

function createPNG(width, height) {
  // Helper: compute CRC32
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    crcTable[n] = c;
  }
  function crc32(buf) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) {
      crc = crcTable[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  // Build raw pixel data: each row = filter byte + RGB pixels
  const rowBytes = 1 + width * 3;
  const rawData = Buffer.alloc(rowBytes * height);

  // Background: #0F172A (dark slate)
  const bgR = 0x0F, bgG = 0x17, bgB = 0x2A;
  // Accent bar: #10B981 (emerald)
  const acR = 0x10, acG = 0xB9, acB = 0x81;

  for (let y = 0; y < height; y++) {
    const rowStart = y * rowBytes;
    rawData[rowStart] = 0; // filter: none

    for (let x = 0; x < width; x++) {
      const px = rowStart + 1 + x * 3;

      // Bottom bar region
      if (y >= height - 50) {
        rawData[px] = 0x0B;
        rawData[px + 1] = 0x13;
        rawData[px + 2] = 0x2B;
      }
      // Accent stripe on the left
      else if (x >= 70 && x <= 76 && y >= 160 && y <= 320) {
        rawData[px] = acR;
        rawData[px + 1] = acG;
        rawData[px + 2] = acB;
      }
      // Chip body region (right side decorative block)
      else if (x >= 830 && x <= 1100 && y >= 120 && y <= 500) {
        // Chip outline
        if (x >= 850 && x <= 1080 && y >= 140 && y <= 480) {
          // Die area
          if (x >= 880 && x <= 1050 && y >= 170 && y <= 450) {
            // Silicon core
            if (x >= 910 && x <= 1020 && y >= 200 && y <= 420) {
              rawData[px] = 0x06;
              rawData[px + 1] = 0x4E;
              rawData[px + 2] = 0x3B;
            } else {
              rawData[px] = 0x0B;
              rawData[px + 1] = 0x13;
              rawData[px + 2] = 0x2B;
            }
          } else {
            rawData[px] = 0x1E;
            rawData[px + 1] = 0x29;
            rawData[px + 2] = 0x3B;
          }
        }
        // Pins
        else if (y < 140 || y > 480 || x < 850 || x > 1080) {
          // Check if pin position
          const isPinH = (x >= 870 && x <= 882) || (x >= 910 && x <= 922) ||
                         (x >= 950 && x <= 962) || (x >= 990 && x <= 1002) ||
                         (x >= 1030 && x <= 1042) || (x >= 1060 && x <= 1072);
          const isPinV = (y >= 160 && y <= 172) || (y >= 200 && y <= 212) ||
                         (y >= 240 && y <= 252) || (y >= 350 && y <= 362) ||
                         (y >= 390 && y <= 402) || (y >= 430 && y <= 442);
          if ((y < 140 || y > 480) && isPinH) {
            rawData[px] = 0x64;
            rawData[px + 1] = 0x74;
            rawData[px + 2] = 0x8B;
          } else if ((x < 850 || x > 1080) && isPinV) {
            rawData[px] = 0x64;
            rawData[px + 1] = 0x74;
            rawData[px + 2] = 0x8B;
          } else {
            rawData[px] = bgR;
            rawData[px + 1] = bgG;
            rawData[px + 2] = bgB;
          }
        } else {
          rawData[px] = bgR;
          rawData[px + 1] = bgG;
          rawData[px + 2] = bgB;
        }
      }
      // Core indicator (green square in chip center)
      else if (x >= 955 && x <= 975 && y >= 295 && y <= 315) {
        rawData[px] = 0x34;
        rawData[px + 1] = 0xD3;
        rawData[px + 2] = 0x99;
      }
      // Default background
      else {
        rawData[px] = bgR;
        rawData[px + 1] = bgG;
        rawData[px + 2] = bgB;
      }
    }
  }

  // Compress raw data with zlib
  const zlib = require('zlib');
  const compressed = zlib.deflateSync(rawData, { level: 6 });

  // Build PNG chunks
  function makeChunk(type, data) {
    const typeBytes = Buffer.from(type, 'ascii');
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([typeBytes, data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  }

  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 2;  // color type: RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  // iTXt chunks for SEO (embedded textual metadata)
  function makeTextChunk(keyword, text) {
    const kwBuf = Buffer.from(keyword, 'ascii');
    const textBuf = Buffer.from(text, 'utf-8');
    const data = Buffer.concat([kwBuf, Buffer.from([0]), textBuf]);
    return makeChunk('tEXt', data);
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', compressed);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  const titleChunk = makeTextChunk('Title', 'CoreLab - Interactive CPU Simulator');
  const descChunk = makeTextChunk('Description', 'Interactive 8-bit CPU simulator and computer organisation platform');
  const authorChunk = makeTextChunk('Author', 'Shriyanshu Kumar Kapsime');

  return Buffer.concat([signature, ihdrChunk, titleChunk, descChunk, authorChunk, idatChunk, iendChunk]);
}

const png = createPNG(1200, 630);
fs.writeFileSync('public/og-image.png', png);
console.log('Generated og-image.png:', png.length, 'bytes');
