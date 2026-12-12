/* Fills affiliate links from assets/config.js and shows the contact address.
   Nothing here tracks a reader. */
(function () {
  'use strict';

  var cfg = window.SITE_CONFIG || {};
  var tag = (cfg.amazonTag || '').trim();
  var host = cfg.amazonHost || 'www.amazon.com.au';
  var items = cfg.items || {};

  var links = document.querySelectorAll('[data-aff]');
  for (var i = 0; i < links.length; i++) {
    var link = links[i];
    var item = items[link.getAttribute('data-aff')];
    if (!item) { continue; }
    var url = 'https://' + host + '/s?k=' + encodeURIComponent(item.q);
    if (tag) { url += '&tag=' + encodeURIComponent(tag); }
    link.href = url;
    link.target = '_blank';
    link.rel = 'sponsored nofollow noopener';
  }

  var mail = (cfg.contactEmail || '').trim();
  if (mail) {
    var slots = document.querySelectorAll('[data-contact-email]');
    for (var j = 0; j < slots.length; j++) {
      var a = document.createElement('a');
      a.href = 'mailto:' + mail;
      a.textContent = mail;
      slots[j].textContent = '';
      slots[j].appendChild(a);
    }
  }
})();
