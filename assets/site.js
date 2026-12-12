/* Builds the affiliate links from assets/config.js and shows the contact address.
   Nothing here tracks a reader. */
(function () {
  'use strict';

  var cfg = window.SITE_CONFIG || {};
  var tag = (cfg.amazonTag || '').trim();
  var host = cfg.amazonHost || 'www.amazon.com.au';
  var items = cfg.items || {};

  /* A product page when the item has an ASIN, a search page if it does not. */
  function linkFor(item) {
    var base, sep;
    if (item.asin) {
      base = 'https://' + host + '/dp/' + encodeURIComponent(item.asin);
      sep = '?';
    } else {
      base = 'https://' + host + '/s?k=' + encodeURIComponent(item.q || '');
      sep = '&';
    }
    return tag ? base + sep + 'tag=' + encodeURIComponent(tag) : base;
  }

  var links = document.querySelectorAll('[data-aff]');
  for (var i = 0; i < links.length; i++) {
    var link = links[i];
    var item = items[link.getAttribute('data-aff')];
    if (!item) { continue; }
    link.href = linkFor(item);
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
