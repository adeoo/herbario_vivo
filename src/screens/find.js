// Find flow: photo -> location -> which plant? -> (clue) -> reveal.
import { icon } from '../ui/icons.js';
import { t, L, getLang } from '../i18n.js';
import { verdict } from '../core/verdict.js';
import { plantById } from '../data/plants.js';
import { otherKey } from '../data/others.js';
import { zoneFor } from '../data/zones.js';
import { identify } from '../services/identify.js';
import { S, refresh, saveCache, plantInfo } from '../state.js';
import { CONFIG } from '../config.js';
import { loadForest, resultOf, today } from '../forest/store.js';
import { otherList, otherFind, stagePick, bindStage } from '../forest/testmode.js';
import { header, route } from '../main.js';
import { resultHtml } from '../ui/result.js';
import { plantImg } from '../art/index.js';
import { esc, toast, errText, confetti } from '../ui/dom.js';
import { openCamera, useCamera, liveCamera, startLive, stopLive, snap } from '../ui/camera.js';

export function render(main) {
  const f = { thumb: null, idImg: null, lat: null, lng: null, acc: null, gps: 'idle', plant: null, note: '', confidence: null, idName: null, stage: null, group: null, name: null };
  let gpsPromise = null;

  // Asked when the camera opens, and again when the photo is there: on some phones the page sleeps behind
  // the camera and the first try runs out of time. The second try of each round accepts a rougher place.
  const ask = opts => new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, opts));
  const getGps = () => {
    if (f.gps === 'ok') return gpsPromise;
    f.gps = 'busy';
    const mine = gpsPromise = (async () => {
      let p = null;
      try { p = await ask({ enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }); }
      catch (e) { if (e?.code !== 1) p = await ask({ enableHighAccuracy: false, timeout: 4000, maximumAge: 60000 }).catch(() => null); }   // 1 = the player said no
      if (p && f.gps !== 'ok') { f.lat = p.coords.latitude; f.lng = p.coords.longitude; f.acc = p.coords.accuracy; f.gps = 'ok'; }
      else if (!p && mine === gpsPromise && f.gps !== 'ok') f.gps = 'off';
    })();
    return mine;
  };

  const stepPhoto = () => {
    if (liveCamera()) return stepLive();
    main.innerHTML = `${header(t('find_title'))}<div class="find-step">
      <label class="camera-box" for="cam" style="cursor:pointer">${f.thumb ? `<img src="${f.thumb}" alt="">` : `<span class="corners"></span><span class="big big-ic">${icon('camera')}</span>`}</label>
      <p class="center b" style="margin:10px 0">${t('find_take_p')}</p>
      <label class="btn y" for="cam" id="takebtn">${icon('camera')} ${t('find_take')}</label></div>`;
  };

  // what the camera sees, and one button
  const stepLive = async () => {
    main.innerHTML = `${header(t('find_title'))}<div class="find-step">
      <div class="camera-box"><span class="big big-ic">${icon('camera')}</span><video id="live" playsinline muted autoplay hidden></video></div>
      <p class="center b" style="margin:10px 0">${t('find_take_p')}</p>
      <button class="btn y" id="takebtn" disabled>${icon('camera')} ${t('find_take')}</button></div>`;
    const video = main.querySelector('#live'), btn = main.querySelector('#takebtn');
    const on = await startLive(video);
    if (on === null) return;
    if (!on) return stepPhoto();                        // not possible here: the phone's own camera
    video.hidden = false; btn.disabled = false;
    getGps();
    btn.onclick = async () => {
      btn.disabled = true;
      const photo = await snap(video).catch(() => null);
      if (!photo) { btn.disabled = false; return toast(t('find_photo_bad')); }
      onPhoto(photo);
    };
  };
  // the camera rests while the game is in the background
  const onSleep = () => {
    if (!main.querySelector('#live')) return;
    if (document.hidden) stopLive(); else stepPhoto();
  };
  document.addEventListener('visibilitychange', onSleep);

  const onPhoto = async file => {
    stopLive();
    getGps();
    try { [f.thumb, f.idImg] = await shrink(file, [360, 0.72], [1280, 0.88]); } catch { f.thumb = null; }
    // Every find needs a real photo. Online, Pl@ntNet says which plant it is.
    if (!f.thumb) return toast(t('find_photo_bad'));
    S.api.identify ? stepIdentify() : stepPick();
  };
  // another photo: a clean start, with the camera open
  const again = () => { route(); openCamera(); };

  const stepIdentify = async () => {
    main.innerHTML = `${header(t('find_title'))}<div class="loading-screen" style="min-height:50svh">
      <img src="${f.thumb}" alt="" class="id-photo scanning"><div class="spinner"></div><p class="b">${t('find_looking')}</p><p class="muted">${t('find_looking_p')}</p></div>`;
    let v;
    try { v = verdict(await S.api.identify(f.idImg, getLang())); }
    catch (e) {
      main.innerHTML = `${header(t('find_title'))}<div class="find-step"><div class="box pink center"><p class="b">${esc(errText(e))}</p>
        <button class="btn y" id="retry" style="margin-top:12px">${t('retry')}</button></div><button class="btn" id="again" style="margin-top:12px">${t('find_try')}</button></div>`;
      main.querySelector('#retry').onclick = stepIdentify;
      main.querySelector('#again').onclick = again;
      return;
    }
    if (v.kind === 'card') { f.plant = v.id; f.confidence = v.score; f.idName = v.name; f.stage = v.stage; return stepNote(); }
    // no card: a sleeping page (native), a traveller (foreign) or a mystery (nobody could tell). All of them give something small.
    if (v.kind === 'native' || v.kind === 'alien') { Object.assign(f, { plant: 'other', group: v.kind, name: otherKey(v.name, v.common) }); return save(); }
    const plain = v.common || v.name;
    const [title, text, art] = {
      unsure: [t('find_unsure_t'), t('find_unsure_p') + (v.name ? `<br><span class="muted">${esc(t('find_maybe', plain, Math.round(v.score * 100)))}</span>` : ''), 'question'],
      notplant: [t('find_notplant_t'), t('find_notplant_p'), 'leaf'],
      check_failed: [t('find_checkfail_t'), t('find_checkfail_p'), 'cloud-slash']
    }[v.kind];
    main.innerHTML = `${header(t('find_title'))}<div class="reveal verdict ${v.kind}">
      <div class="id-wrap"><img src="${f.thumb}" alt="" class="id-photo"><span class="id-badge">${icon(art)}</span></div>
      <h2>${title}</h2>
      <p style="margin:8px 0 4px">${text}</p>
      ${v.kind === 'unsure' || v.kind === 'notplant' ? `<p class="muted">${icon('lightbulb')} ${t('find_tip')}</p>` : ''}
      <div class="stack" style="margin-top:16px">${v.kind === 'check_failed' ? `<button class="btn y" id="retry">${t('retry')}</button>` : ''}<button class="btn ${v.kind === 'check_failed' ? '' : 'y'}" id="more">${t('find_try')}</button>${v.kind === 'unsure' ? `<button class="btn" id="keep">${t('di_mystery_t')}</button>` : ''}</div></div>`;
    main.querySelector('#more').onclick = again;
    main.querySelector('#retry')?.addEventListener('click', stepIdentify);
    main.querySelector('#keep')?.addEventListener('click', () => { Object.assign(f, { plant: 'other', group: 'mystery', name: '?' }); save(); });
  };

  const stepPick = async () => {
    const cands = await identify(f.thumb);
    const gpsLine = () => f.gps === 'ok' ? `${icon('map-pin')} ${esc(zoneLabel(zoneFor(f.lat, f.lng)))}` : f.gps === 'busy' ? `${icon('map-pin')} ${t('find_gps')}` : `${icon('map-pin')} ${t('find_gps_off')}`;
    main.innerHTML = `${header(t('find_which'))}<div class="find-step">
      <div class="row">${f.thumb ? `<img src="${f.thumb}" alt="" style="width:72px;height:72px;object-fit:cover;border:3px solid var(--ink);border-radius:14px">` : ''}<p class="muted grow">${t('find_which_p')}<br><b id="gpsl">${gpsLine()}</b></p></div>
      <div class="grid2 pickgrid" style="margin-top:12px">${cands.map(c => { const p = plantById[c.id]; return `<button class="tile ${f.plant === c.id ? 'sel' : ''}" data-pick="${c.id}"><div class="art">${plantImg(c.id)}</div><b>${esc(L(p.name))}</b><div class="hint">${esc(L(p.hint))}</div></button>`; }).join('')}</div>
      ${otherList('data-o')}
    </div>`;
    main.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => { f.plant = b.dataset.pick; f.stage = 'le'; stepNote(); }));
    main.querySelectorAll('[data-o]').forEach(b => (b.onclick = () => { Object.assign(f, { plant: 'other' }, otherFind(b.dataset.o)); save(); }));
    if (f.gps === 'busy') gpsPromise.then(() => { const el = main.querySelector('#gpsl'); if (el) el.innerHTML = gpsLine(); });
  };

  const stepNote = () => {
    // a note for the partner, the first time this plant is found
    const note = S.pairState.pair && !plantInfo(f.plant).kind, test = CONFIG.forestTest && !f.idName;
    if (!note && !test) return save();
    main.innerHTML = `${header(L(plantById[f.plant].name))}<div class="find-step">
      <div style="width:160px;height:160px;margin:0 auto">${plantImg(f.plant, 'broto')}</div>
      ${test ? `<div class="box center" style="margin-bottom:12px">${stagePick(f.plant)}</div>` : ''}${note ? `<div class="box pink"><h3>${icon('envelope-simple')} ${t('find_note')}</h3><label class="field"><textarea id="note" maxlength="140" placeholder="${esc(t('find_note_ph'))}"></textarea></label></div>` : ''}
      <button class="btn y" id="go" style="margin-top:14px">${t('find_reveal')}</button></div>`;
    if (test) bindStage(main, s => (f.stage = s));
    main.querySelector('#go').onclick = () => { f.note = main.querySelector('#note')?.value.trim() || ''; save(); };
  };

  const save = async () => {
    if (!f.thumb) return stepPhoto();
    main.innerHTML = `${header(t('find_title'))}<div class="loading-screen" style="min-height:50svh"><div class="spinner"></div><p class="b">${f.gps === 'busy' ? t('find_gps') : t('find_saving')}</p></div>`;
    await Promise.race([gpsPromise || Promise.resolve(), new Promise(r => setTimeout(r, 12000))]);
    let row;
    try {
      row = await S.api.recordFind({ plant_id: f.plant, lat: f.lat, lng: f.lng, acc: f.acc, stage: f.stage, group: f.group, name: f.name, day: today(), zone: zoneFor(f.lat, f.lng), confidence: f.confidence, note: f.note, thumb: f.thumb });
      await refresh(['finds', 'pair']);
      saveCache();
      await loadForest();
    } catch (e) {
      main.innerHTML = `${header(t('find_title'))}<div class="box pink center"><p class="b">${esc(errText(e))}</p><button class="btn y" id="retry" style="margin-top:12px">${t('retry')}</button></div>`;
      main.querySelector('#retry').onclick = save;
      return;
    }
    reveal(resultOf(row.id));
  };

  const reveal = got => {
    main.innerHTML = `${header(t('find_title'))}<div class="reveal">${resultHtml(got, f.thumb)}${f.idName ? `<p class="muted" style="margin-top:18px">${icon('magnifying-glass')} ${esc(t('find_found_as', f.idName, Math.round(f.confidence * 100)))}</p>` : ''}${buttons(got)}</div>`;
    if (got.n || got.points || got.honey) confetti();
    bindButtons();
  };

  const buttons = got => `<div class="stack" style="margin-top:16px"><a class="btn y" href="#/forest">${icon('plant')} ${t(got.points ? 'di_decorate' : 'di_plant')}</a><button class="btn" id="more">${icon('camera')} ${t('find_more')}</button></div>`;
  const bindButtons = () => { main.querySelector('#more').onclick = again; };

  const release = useCamera({ onOpen: getGps, onPhoto });
  stepPhoto();
  return () => { release(); stopLive(); document.removeEventListener('visibilitychange', onSleep); };
}

const zoneLabel = id => (id === 'fora' ? t('map_outside') : (id || '').replace(/-/g, ' ').replace(/\b\w/g, m => m.toUpperCase()));

// Shrink the photo to small JPEGs, one per [longest side, quality]. The full photo is opened only once: it is
// huge (a 50-megapixel one takes about 200 MB of the phone's memory).
function shrink(file, ...sizes) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const out = [];
      let from = img;
      for (const [max, quality] of [...sizes].sort((a, b) => b[0] - a[0])) {   // biggest first, each smaller one from the last
        const s = Math.min(1, max / Math.max(from.width, from.height));
        const c = document.createElement('canvas');
        c.width = Math.round(from.width * s); c.height = Math.round(from.height * s);
        c.getContext('2d').drawImage(from, 0, 0, c.width, c.height);
        out[sizes.findIndex(z => z[0] === max)] = c.toDataURL('image/jpeg', quality);
        if (from === img) { URL.revokeObjectURL(url); img.src = ''; }
        from = c;
      }
      res(out);
    };
    img.onerror = e => { URL.revokeObjectURL(url); rej(e); };
    img.src = url;
  });
}
