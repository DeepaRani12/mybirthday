import { useEffect, useRef, useState } from 'react';
import { birthday } from '../config/birthday.js';
import './photoRoast.css';

const settings = birthday.photoRoast;
const WIDTH = 1080;
const HEIGHT = 1350;
const PHOTO = { x: 105, y: 205, width: 870, height: 830 };

function drawCover(context, source, box) {
  const scale = Math.max(box.width / source.width, box.height / source.height);
  const sourceWidth = box.width / scale;
  const sourceHeight = box.height / scale;
  context.drawImage(
    source,
    (source.width - sourceWidth) / 2,
    (source.height - sourceHeight) / 2,
    sourceWidth,
    sourceHeight,
    box.x,
    box.y,
    box.width,
    box.height,
  );
}

function drawPoster(canvas, photo) {
  const context = canvas.getContext('2d');
  if (!context) return;
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  context.fillStyle = '#f6e8c9';
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.strokeStyle = '#503a27';
  context.lineWidth = 22;
  context.strokeRect(20, 20, WIDTH - 40, HEIGHT - 40);
  context.textAlign = 'center';
  context.fillStyle = '#503a27';
  context.font = 'bold 118px Georgia, serif';
  context.fillText('WANTED', WIDTH / 2, 155);

  context.fillStyle = '#fffaf2';
  context.fillRect(PHOTO.x - 12, PHOTO.y - 12, PHOTO.width + 24, PHOTO.height + 24);
  if (photo) {
    drawCover(context, photo, PHOTO);
  } else {
    context.fillStyle = '#ead8b5';
    context.fillRect(PHOTO.x, PHOTO.y, PHOTO.width, PHOTO.height);
    context.fillStyle = '#715b43';
    context.font = 'bold 48px system-ui, sans-serif';
    context.fillText('YOUR PHOTO GOES HERE', WIDTH / 2, PHOTO.y + PHOTO.height / 2);
  }

  context.fillStyle = '#503a27';
  context.font = 'bold 44px Georgia, serif';
  context.fillText('FOR STEALING THE LAST SLICE', WIDTH / 2, 1115);
  context.font = 'bold 34px Georgia, serif';
  context.fillText('REWARD: ONE CAKE SLICE', WIDTH / 2, 1185);
  context.font = '22px system-ui, sans-serif';
  context.fillText(`${birthday.name}'s Birthday Bash  •  ${settings.siteName}  •  ${settings.siteUrl}`, WIDTH / 2, 1290);
}

function validatePhoto(file) {
  if (!file) return 'Choose a photo to make your wanted poster.';
  if (/\.(heic|heif)$/i.test(file.name) || /image\/(heic|heif)/i.test(file.type)) {
    return 'This photo is HEIC. Please save it as JPG or PNG and try again.';
  }
  if (!file.type.startsWith('image/')) return 'That file is not an image. Please choose a photo.';
  if (file.size > settings.maxImageBytes) return 'That photo is over 10 MB. Choose a smaller image.';
  return '';
}

async function loadPhoto(file) {
  if ('createImageBitmap' in window) {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const ratio = Math.min(1, 1080 / Math.max(bitmap.width, bitmap.height));
    const image = document.createElement('canvas');
    image.width = Math.max(1, Math.round(bitmap.width * ratio));
    image.height = Math.max(1, Math.round(bitmap.height * ratio));
    image.getContext('2d').drawImage(bitmap, 0, 0, image.width, image.height);
    bitmap.close?.();
    return image;
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = reject;
      element.src = objectUrl;
    });
    return image;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function PhotoRoastBooth() {
  const canvasRef = useRef(null);
  const fileRef = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('Upload a photo and your wanted poster will be made here.');

  useEffect(() => drawPoster(canvasRef.current, photo), [photo]);

  async function handleFile(file) {
    const validationError = validatePhoto(file);
    if (validationError) {
      setError(validationError);
      setMessage('');
      return;
    }
    setError('');
    setMessage('Making your wanted poster…');
    try {
      const nextPhoto = await loadPhoto(file);
      setPhoto(nextPhoto);
      setMessage('Your wanted poster is ready.');
    } catch {
      setError('This photo could not be opened. Try a JPG or PNG image.');
      setMessage('');
    }
  }

  function downloadPoster() {
    canvasRef.current?.toBlob((blob) => {
      if (!blob) {
        setError('The poster could not be downloaded. Please try again.');
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'birthday-wanted-poster.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }

  return (
    <div className="photoRoastBooth">
      <header className="roastHeading">
        <span className="eyebrow">STEP INTO THE BOOTH</span>
        <h2>WANTED: <em>Birthday legend</em></h2>
        <p>Upload a photo. Get a wanted poster. Cake crimes will not go unreported.</p>
      </header>
      <p className="roastPrivacy">Your photo stays on your device. Nothing is uploaded.</p>
      <div className="posterActions">
        <button onClick={() => fileRef.current?.click()}>Upload a photo</button>
        {photo && <button className="secondary" onClick={downloadPoster}>Download poster</button>}
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          hidden
          onChange={(event) => {
            handleFile(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
      </div>
      {error && <p className="posterError" role="alert">{error}</p>}
      <p className="posterStatus" role="status" aria-live="polite">{message}</p>
      <div className="posterPreview">
        <canvas ref={canvasRef} role="img" aria-label="Wanted poster preview" />
      </div>
    </div>
  );
}
