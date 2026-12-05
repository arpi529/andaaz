import { IMAGE_SIZE, JPEG_QUALITY } from '../constants';

export function readImage(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('image'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('image'));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

export function resizeImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error('image'));
    image.onload = () => resolve(renderResizedImage(image));
    image.src = dataUrl;
  });
}

function renderResizedImage(image) {
  const scale = Math.min(1, IMAGE_SIZE / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY).split(',')[1];
}
