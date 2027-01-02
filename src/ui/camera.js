// The camera, in two ways.
// 1. Inside the game (Android and others): the find screen shows what the camera sees, and one button takes the photo.
//    The game stays in front, so the phone can't close it to save memory, and no "which app?" question comes up.
// 2. The phone's own camera app: on iPhones (they would ask for permission again and again, and their camera app opens
//    straight away), and wherever the first way is not possible or the player said no.

// --- 1. inside the game ---
let blocked = false, stream = null, turn = 0;
const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const liveCamera = () => !iPhone && !blocked && !!navigator.mediaDevices?.getUserMedia;

// Shows the camera in this <video>. true = on, false = not possible here, null = the player has already moved on.
export async function startLive(video) {
  stopLive();
  const mine = turn;
  let s = null;
  try {
    s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } } });
    if (mine !== turn) { s.getTracks().forEach(x => x.stop()); return null; }
    stream = s; video.srcObject = s;
    await video.play();
    return mine === turn ? true : null;
  } catch {
    if (mine !== turn) { s?.getTracks().forEach(x => x.stop()); return null; }
    stopLive(); blocked = true;
    return false;
  }
}
export function stopLive() { turn++; stream?.getTracks().forEach(x => x.stop()); stream = null; }

// The photo is exactly what the square shows: the middle of the picture.
export function snap(video) {
  const side = Math.min(video.videoWidth, video.videoHeight), c = document.createElement('canvas');
  c.width = c.height = Math.min(side, 1440);
  c.getContext('2d').drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(res, 'image/jpeg', 0.95));
}

// --- 2. the phone's own camera app ---
// One hidden photo field for the whole game: it stays alive while screens change behind the camera,
// so the camera button can open it straight away, from any screen.
let screen = null, opened = false, photo = null;

const input = document.createElement('input');
Object.assign(input, { type: 'file', accept: 'image/*', id: 'cam', hidden: true });
input.setAttribute('capture', 'environment');
input.addEventListener('click', () => { photo = null; if (screen) screen.onOpen(); else opened = true; });
input.addEventListener('change', () => { const file = input.files?.[0]; if (!file) return; input.value = ''; if (screen) screen.onPhoto(file); else photo = file; });
document.body.appendChild(input);

// The camera button was tapped. The phone's own camera must be opened right here, inside the tap; the one inside the
// game is started by the find screen.
export const openCamera = () => { if (!liveCamera()) input.click(); };

// The find screen listens here. If the camera was opened just before the screen was drawn, it hears about it now.
export function useCamera(s) {
  screen = s;
  if (opened) { opened = false; s.onOpen(); }
  if (photo) { const file = photo; photo = null; s.onPhoto(file); }
  return () => { if (screen === s) screen = null; };
}
