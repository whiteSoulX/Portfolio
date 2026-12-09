// Shrinks a photo until it fits inside a share link (~14 KB), so the
// link still works in WhatsApp and Messenger.
const TARGET = 14000;

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => reject(new Error('That file could not be read as an image.'));
    img.src = url;
  });
}

function toBlob(canvas, q) {
  return new Promise((r) => canvas.toBlob(r, 'image/jpeg', q));
}

export async function compressPhoto(file) {
  if (!file || !file.type.startsWith('image/')) throw new Error('Choose a JPG, PNG or HEIC photo.');
  const { img, url } = await loadImage(file);
  let side = 380;
  let blob;
  for (let attempt = 0; attempt < 6; attempt++) {
    const r = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * r));
    const hgt = Math.max(1, Math.round(img.naturalHeight * r));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = hgt;
    const cx = c.getContext('2d');
    cx.imageSmoothingQuality = 'high';
    cx.drawImage(img, 0, 0, w, hgt);
    for (const q of [0.62, 0.5, 0.4, 0.32]) {
      blob = await toBlob(c, q);
      if (blob && blob.size <= TARGET) break;
    }
    if (blob && blob.size <= TARGET) break;
    side = Math.round(side * 0.82);
  }
  URL.revokeObjectURL(url);
  const bytes = new Uint8Array(await blob.arrayBuffer());
  return { bytes, mime: 'image/jpeg', url: URL.createObjectURL(blob), size: bytes.length };
}
