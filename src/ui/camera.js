// The phone's camera. One hidden photo field for the whole game: it stays alive while screens change behind the camera,
// so the camera button can open it straight away, from any screen.
let screen = null, opened = false, photo = null;

const input = document.createElement('input');
Object.assign(input, { type: 'file', accept: 'image/*', id: 'cam', hidden: true });
input.setAttribute('capture', 'environment');
input.addEventListener('click', () => { input.value = ''; photo = null; if (screen) screen.onOpen(); else opened = true; });
input.addEventListener('change', () => { const file = input.files?.[0]; if (!file) return; if (screen) screen.onPhoto(file); else photo = file; });
document.body.appendChild(input);

// Only works inside a tap: phones don't let a page open the camera by itself.
export const openCamera = () => input.click();

// The find screen listens here. If the camera was opened just before the screen was drawn, it hears about it now.
export function useCamera(s) {
  screen = s;
  if (opened) { opened = false; s.onOpen(); }
  if (photo) { const file = photo; photo = null; s.onPhoto(file); }
  return () => { if (screen === s) screen = null; };
}
