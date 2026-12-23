'use strict';
const form = document.querySelector('form');
const setup = document.querySelector('#setup');
if (location.protocol === 'file:') {
  setup.hidden = false;
  setup.open = true;
}
form.addEventListener('submit', e => {
  e.preventDefault();
  let platform = form.querySelector('select').value;
  let handle = form.querySelector('input').value.trim();
  if (/^(?:https?:\/\/)?(?:www\.|m\.)?(instagram|tiktok)\.com\//i.test(handle)) {
    const parts = handle.match(/^(?:https?:\/\/)?(?:www\.|m\.)?(instagram|tiktok)\.com\/@?([\w.]+)(?:\/reels)?\/?(?:[?#].*)?$/i);
    if (parts) {
      platform = parts[1].toLowerCase();
      handle = parts[2];
    }
  }
  handle = handle.replace(/^@/,'');
  if (!/^[\w.]{1,30}$/.test(handle) || !/\w/.test(handle) || handle.includes('..') ||
      platform === 'instagram' && /^(reels?|accounts|p|explore|stories|direct)$/i.test(handle)) {
    document.querySelector('#error').textContent = 'Enter a username or the link to a creator’s profile.';
    return;
  }
  const url = platform === 'instagram' ? 'https://www.instagram.com/' + handle + '/reels/' : 'https://www.tiktok.com/@' + handle;
  document.querySelector('#error').textContent = '';
  window.open(url + '#reelrank', '_blank', 'noopener,noreferrer');
});
