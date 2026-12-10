/**
 * Perceptual image fingerprint (average hash).
 *
 * Two photos of the same object taken from similar angles produce very close
 * hashes; a photo of something else does not. It is deliberately simple so the
 * matching stays explainable and works offline, with no vision API required.
 */

const SIZE = 8;

function toHex(bits: boolean[]): string {
  let out = "";
  for (let i = 0; i < bits.length; i += 4) {
    const nibble = (bits[i] ? 8 : 0) + (bits[i + 1] ? 4 : 0) + (bits[i + 2] ? 2 : 0) + (bits[i + 3] ? 1 : 0);
    out += nibble.toString(16);
  }
  return out;
}

/** Computes a 64-bit aHash from an image data URL. Safe to call in the browser only. */
export function computeImageHash(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error("Could not read that image."));
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = SIZE;
        canvas.height = SIZE;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) throw new Error("Canvas unavailable");
        context.imageSmoothingEnabled = true;
        context.drawImage(image, 0, 0, SIZE, SIZE);
        const { data } = context.getImageData(0, 0, SIZE, SIZE);
        const grey: number[] = [];
        for (let i = 0; i < data.length; i += 4) {
          grey.push(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
        }
        const average = grey.reduce((sum, value) => sum + value, 0) / grey.length;
        resolve(toHex(grey.map((value) => value >= average)));
      } catch (error) {
        reject(error instanceof Error ? error : new Error("Could not read that image."));
      }
    };
    image.src = dataUrl;
  });
}

function bitCount(value: number): number {
  let count = 0;
  let remaining = value;
  while (remaining) {
    remaining &= remaining - 1;
    count += 1;
  }
  return count;
}

/** 1 = identical fingerprints, 0 = completely different. */
export function hashSimilarity(a?: string, b?: string): number {
  if (!a || !b || a.length !== 16 || b.length !== 16) return 0;
  let distance = 0;
  for (let i = 0; i < 16; i += 1) {
    const left = parseInt(a[i], 16);
    const right = parseInt(b[i], 16);
    if (Number.isNaN(left) || Number.isNaN(right)) return 0;
    distance += bitCount(left ^ right);
  }
  return 1 - distance / 64;
}
