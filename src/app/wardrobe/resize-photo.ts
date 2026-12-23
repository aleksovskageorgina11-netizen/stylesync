const MAX_SIDE = 1000;

/** Shrinks a photo in the browser and saves it as JPEG, so the wardrobe loads quickly. */
export async function resizePhoto(file: File): Promise<Blob> {
  // Fails for files the browser cannot read as an image, such as HEIC in Chrome.
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);

  const context = canvas.getContext('2d');
  if (context === null) throw new Error('This browser cannot resize photos');
  // JPEG has no transparency. Without this, transparent areas would turn black.
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The photo could not be saved'))),
      'image/jpeg',
      0.85,
    );
  });
}
