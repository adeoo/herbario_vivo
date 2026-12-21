// Find flow: photo -> location -> which plant? -> (clue) -> reveal.
import { icon } from '../ui/icons.js';
import { t, L, getLang } from '../i18n.js';
import { verdict } from '../core/verdict.js';
import { PLANTS, plantById, EVOLUTION } from '../data/plants.js';
import { zoneFor } from '../data/zones.js';
import { buildCollection } from '../core/collection.js';
import { identify } from '../services/identify.js';
import { S, me, refresh, saveCache, partnerName } from '../state.js';
import { header } from '../main.js';
import { bigCard } from '../ui/card.js';
import { plantImg } from '../art/index.js';
import { esc, toast, errText, confetti } from '../ui/dom.js';

export function render(main) {
  const f = { thumb: null, idImg: null, lat: null, lng: null, acc: null, gps: 'idle', plant: null, note: '', confidence: null, idName: null };
  let gpsPromise = null;

  const getGps = () => {
    if (gpsPromise) return gpsPromise;
    f.gps = 'busy';
    gpsPromise = new Promise(res => {
      if (!navigator.geolocation) { f.gps = 'off'; return res(); }
      navigator.geolocation.getCurrentPosition(
        p => { f.lat = p.coords.latitude; f.lng = p.coords.longitude; f.acc = p.coords.accuracy; f.gps = 'ok'; res(); },
        () => { f.gps = 'off'; res(); },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );
    });
    return gpsPromise;
  };

  const stepPhoto = () => {
    main.innerHTML = `${header(t('find_title'))}<div class="find-step">
      <label class="camera-box" for="cam" style="cursor:pointer">${f.thumb ? `<img src="${f.thumb}" alt="">` : `<span class="corners"></span><span class="big big-ic">${icon('camera')}</span>`}</label>
      <input id="cam" type="file" accept="image/*" capture="environment" hidden>
      <p class="center b" style="margin:10px 0">${t('find_take_p')}</p>
      <label class="btn y" for="cam" id="takebtn">${icon('camera')} ${t('find_take')}</label>
      <p class="muted center">${t('map_gps_note')}</p></div>`;
    main.querySelector('#cam').onchange = async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      getGps();
      try { f.thumb = await makeThumb(file); f.idImg = await makeThumb(file, 1280, 0.88); } catch { f.thumb = null; }
      // Every find needs a real photo. Online, Pl@ntNet says which plant it is.
      if (!f.thumb) return toast(t('find_photo_bad'));
      S.api.identify ? stepIdentify() : stepPick();
    };
    main.querySelector('#takebtn').onclick = () => getGps();
  };

  const stepIdentify = async () => {
    main.innerHTML = `${header(t('find_title'))}<div class="loading-screen" style="min-height:50svh">
      <img src="${f.thumb}" alt="" class="id-photo scanning"><div class="spinner"></div><p class="b">${t('find_looking')}</p><p class="muted">${t('find_looking_p')}</p></div>`;
    let v;
    try { v = verdict(await S.api.identify(f.idImg, getLang())); }
    catch (e) {
      main.innerHTML = `${header(t('find_title'))}<div class="find-step"><div class="box pink center"><p class="b">${esc(errText(e))}</p>
        <button class="btn y" id="retry" style="margin-top:12px">${t('retry')}</button></div><button class="btn" id="again" style="margin-top:12px">${t('find_try')}</button></div>`;
      main.querySelector('#retry').onclick = stepIdentify;
      main.querySelector('#again').onclick = () => render(main);
      return;
    }
    if (v.kind === 'card') { f.plant = v.id; f.confidence = v.score; f.idName = v.name; return stepNote(); }
    const nm = v.common ? `${v.common} (<i>${esc(v.name)}</i>)` : `<i>${esc(v.name || '')}</i>`;
    const plain = v.common || v.name;
    const [title, text, art] = {
      alien: [t('find_alien_t'), esc(t('find_alien_p', plain)), 'prohibit'],
      native: [t('find_native_t'), esc(t('find_native_p', plain, v.inSP)), 'plant'],
      unsure: [t('find_unsure_t'), t('find_unsure_p') + (v.name ? `<br><span class="muted">${esc(t('find_maybe', plain, Math.round(v.score * 100)))}</span>` : ''), 'question'],
      notplant: [t('find_notplant_t'), t('find_notplant_p'), 'leaf'],
      check_failed: [t('find_checkfail_t'), t('find_checkfail_p'), 'cloud-slash']
    }[v.kind];
    main.innerHTML = `${header(t('find_title'))}<div class="reveal verdict ${v.kind}">
      <div class="id-wrap"><img src="${f.thumb}" alt="" class="id-photo"><span class="id-badge">${icon(art)}</span></div>
      <h2>${title}</h2>${v.kind === 'native' || v.kind === 'alien' ? `<p class="b">${nm}</p>` : ''}
      <p style="margin:8px 0 4px">${text}</p>
      ${v.kind === 'unsure' || v.kind === 'notplant' ? `<p class="muted">${icon('lightbulb')} ${t('find_tip')}</p>` : ''}
      <div class="stack" style="margin-top:16px">${v.kind === 'check_failed' ? `<button class="btn y" id="retry">${t('retry')}</button>` : ''}<button class="btn ${v.kind === 'check_failed' ? '' : 'y'}" id="more">${t('find_try')}</button></div></div>`;
    main.querySelector('#more').onclick = () => render(main);
    main.querySelector('#retry')?.addEventListener('click', stepIdentify);
  };

  const stepPick = async () => {
    const cands = await identify(f.thumb);
    const gpsLine = () => f.gps === 'ok' ? `${icon('map-pin')} ${esc(zoneLabel(zoneFor(f.lat, f.lng)))}` : f.gps === 'busy' ? `${icon('map-pin')} ${t('find_gps')}` : `${icon('map-pin')} ${t('find_gps_off')}`;
    main.innerHTML = `${header(t('find_which'))}<div class="find-step">
      <div class="row">${f.thumb ? `<img src="${f.thumb}" alt="" style="width:72px;height:72px;object-fit:cover;border:3px solid var(--ink);border-radius:14px">` : ''}<p class="muted grow">${t('find_which_p')}<br><b id="gpsl">${gpsLine()}</b></p></div>
      <div class="grid2 pickgrid" style="margin-top:12px">${cands.map(c => { const p = plantById[c.id]; return `<button class="tile ${f.plant === c.id ? 'sel' : ''}" data-pick="${c.id}"><div class="art">${plantImg(c.id)}</div><b>${esc(L(p.name))}</b><div class="hint">${esc(L(p.hint))}</div></button>`; }).join('')}</div>
      <button class="btn ghost" data-pick="other" style="margin-top:12px">${t('find_other')}</button>
    </div>`;
    main.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => { f.plant = b.dataset.pick; f.plant === 'other' ? save() : stepNote(); }));
    if (f.gps === 'busy') gpsPromise.then(() => { const el = main.querySelector('#gpsl'); if (el) el.innerHTML = gpsLine(); });
  };

  const stepNote = () => {
    const c = S.col[f.plant];
    const leavesClue = S.pairState.pair && (c.state === 'none' || (c.state === 'semente' && c.waitingFor === 'partner'));
    if (!leavesClue) return save();
    main.innerHTML = `${header(L(plantById[f.plant].name))}<div class="find-step">
      <div style="width:160px;height:160px;margin:0 auto">${plantImg(f.plant, 'broto')}</div>
      <div class="box pink"><h3>${icon('envelope-simple')} ${t('find_note')}</h3><label class="field"><textarea id="note" maxlength="140" placeholder="${esc(t('find_note_ph'))}"></textarea></label></div>
      <button class="btn y" id="go" style="margin-top:14px">${t('find_reveal')}</button></div>`;
    main.querySelector('#go').onclick = () => { f.note = main.querySelector('#note').value.trim(); save(); };
  };

  const save = async () => {
    if (!f.thumb) return stepPhoto();
    main.innerHTML = `${header(t('find_title'))}<div class="loading-screen" style="min-height:50svh"><div class="spinner"></div><p class="b">${f.gps === 'busy' ? t('find_gps') : t('find_saving')}</p></div>`;
    await Promise.race([gpsPromise || Promise.resolve(), new Promise(r => setTimeout(r, 12000))]);
    const before = S.col[f.plant] ? { ...S.col[f.plant] } : null;
    try {
      await S.api.recordFind({ plant_id: f.plant, lat: f.lat, lng: f.lng, zone: zoneFor(f.lat, f.lng), confidence: f.confidence, note: f.note, thumb: f.thumb });
      await refresh(['finds', 'pair']);
      saveCache();
    } catch (e) {
      main.innerHTML = `${header(t('find_title'))}<div class="box pink center"><p class="b">${esc(errText(e))}</p><button class="btn y" id="retry" style="margin-top:12px">${t('retry')}</button></div>`;
      main.querySelector('#retry').onclick = save;
      return;
    }
    reveal(before);
  };

  const reveal = before => {
    if (f.plant === 'other') {
      main.innerHTML = `${header(t('find_title'))}<div class="reveal"><div class="big-ic">${icon('leaf')}</div><h2>${t('find_compost')}</h2><p class="muted">${t('find_other_p')}</p>${buttons()}</div>`;
      return bindButtons();
    }
    const after = S.col[f.plant];
    let title, sub = '', party = true;
    if (after.state === 'semente') { title = t('find_seed_t'); sub = partnerName() ? t('find_seed_p', partnerName()) : t('find_seed_solo'); party = false; }
    else if (before.state !== 'card') {
      title = after.dupla ? t('find_dupla_t') : after.eco ? t('find_eco_t') : t('find_card_t');
      sub = after.dupla ? t('find_dupla_p') : t('find_eco_p');
    } else if (after.stage !== before.stage) { title = t('find_evolved', t('st_' + after.stage)); }
    else if (after.count === before.count) { title = t('find_again_t'); sub = t('find_same_tree'); party = false; }
    else {
      title = !before.dupla && after.dupla ? t('find_dupla_t') : t('find_again_t');
      const goal = after.stage === 'broto' ? EVOLUTION.florida.finds : EVOLUTION.ancestral.finds;
      sub = after.stage === 'ancestral' ? t('card_full') : t('find_again_p', after.count, goal);
    }
    main.innerHTML = `${header(t('find_title'))}<div class="reveal"><h2>${title}</h2><p class="b" style="margin:6px 0 14px">${esc(sub)}</p>${bigCard(f.plant)}${f.idName ? `<p class="muted" style="margin-top:18px">${icon('magnifying-glass')} ${esc(t('find_found_as', f.idName, Math.round(f.confidence * 100)))}</p>` : ''}${buttons()}</div>`;
    if (party) confetti();
    bindButtons();
  };

  const buttons = () => `<div class="stack" style="margin-top:16px"><a class="btn y" href="#/album/${f.plant === 'other' ? '' : f.plant}">${t('find_to_album')}</a><button class="btn" id="more">${icon('camera')} ${t('find_more')}</button></div>`;
  const bindButtons = () => { main.querySelector('#more').onclick = () => render(main); };

  stepPhoto();
}

const zoneLabel = id => (id === 'fora' ? t('map_outside') : (id || '').replace(/-/g, ' ').replace(/\b\w/g, m => m.toUpperCase()));

// Shrink the photo to a small JPEG (about 20-40 KB) to save data and storage.
export function makeThumb(file, max = 360, quality = 0.72) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = e => { URL.revokeObjectURL(url); rej(e); };
    img.src = url;
  });
}
