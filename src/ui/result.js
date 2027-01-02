// What a find gave you, in words. Used after a real photo and after a pretend walk.
import { icon } from './icons.js';
import { t, L } from '../i18n.js';
import { plantById } from '../data/plants.js';
import { otherById, OWN_NAME } from '../data/others.js';
import { STAGE_ICON } from '../data/seasons.js';
import { FAMILY } from '../data/forest.js';
import { bigCard, duplaCard, levelName } from './card.js';
import { esc } from './dom.js';

export const line = (ic, text) => `<p class="gotline">${icon(ic)}<span>${esc(text)}</span></p>`;
export const otherName = (key, fallback) => (otherById[key] ? L(otherById[key].name) : OWN_NAME[key] ? L(OWN_NAME[key]) : fallback || key);

// r = one result of claimFinds (src/forest/engine.js). photo = picture of the find, for plants without a card.
export function resultHtml(r, photo) {
  if (r.group) {
    const o = otherById[r.other], name = otherName(r.other, r.name), pic = photo ? `<div class="id-wrap verdict ${r.group}"><img src="${photo}" alt="" class="id-photo"></div>` : '';
    if (r.group === 'alien') return `<h2>${t('di_alien_t')}</h2>${pic}<p>${esc(t('di_alien_p', name, o ? L(o.from) : t('di_far')))}</p>${r.points ? line('airplane-tilt', t('di_points', r.points)) : `<p class="muted">${t('di_points_no')}</p>`}`;
    if (r.group === 'native') return `<h2>${t('di_sleep_t')}</h2>${pic}<p>${esc(t('di_sleep_p', name))}</p>${r.p ? line('gift', t('di_sleep_got', r.honey, plantById[r.p].short)) : `<p class="muted">${t('di_sleep_no')}</p>`}`;
    return `<h2>${t('di_mystery_t')}</h2>${pic}<p>${t('di_mystery_p')}</p>${r.points ? line('airplane-tilt', t('di_points', r.points)) : `<p class="muted">${t('di_mystery_no')}</p>`}`;
  }
  const p = plantById[r.plant].short, why = { new: 'di_new', both: 'di_both', together: 'di_together', back: 'di_back' }[r.why];
  return `<h2>${r.n ? esc(t('di_seeds_t', r.n, p)) : t('di_none_t')}</h2><p class="b" style="margin:6px 0 14px">${t(why || 'di_none_p')}</p>${r.dupla ? duplaCard(r.plant) : bigCard(r.plant)}<div class="gotlist">
    ${r.dupla ? line('heart', t('du_new')) : ''}
    ${r.level ? line('cards', r.level === 1 ? t('di_card') : t('di_level', levelName(r.level))) : ''}
    ${r.anc ? line('tree-evergreen', t(FAMILY[r.plant] === 'air' ? 'di_anc_air' : 'di_anc')) : ''}
    ${r.stamp ? line(STAGE_ICON[r.stamp], t('di_stamp', t('st_' + r.stamp))) : ''}
    ${r.ring ? line('circles-three', t('di_ring')) : ''}</div>`;
}
