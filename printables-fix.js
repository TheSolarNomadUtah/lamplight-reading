/* printables-fix.js — local preview wrap, loaded after v199.js.
   No service-worker bump, no Spanish string changes, no push.
   Root cause: index.html styles every .hubtile span at 2.6rem so emoji/icons
   on Explore tiles read as big pictures. The Printables hub puts each page
   title in a bare <span> inside .hubtile, so "Honeycomb to color" and the
   other titles inherit that icon size. Combined with
   grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)) in #v133css,
   a ~770 px window fits four 160 px columns and leaves the fifth card alone,
   and the tall wrapped titles make the cards different heights.

   This wrap injects scoped styles for #printables .print133-hub only, and
   appends them after #v133css (which lives on <html>, so a <head> sheet
   would lose the cascade). Card-title type, no hyphenation, equal-height
   cards, and a 2 / 3 / 5 column layout that never leaves 4+1. Existing
   original thumb SVGs stay. */
(function (root) {
  'use strict';
  if (root.LAMP_PRINTABLES_FIX) return;
  root.LAMP_PRINTABLES_FIX = true;

  var CSS = ''
    + '#printables .card .print133-hub{'
    +   'display:grid;'
    +   'gap:12px;'
    +   'margin:12px 0;'
    +   'align-items:stretch;'
    +   'grid-auto-rows:1fr;'
    +   'grid-template-columns:repeat(2,minmax(0,1fr));'
    + '}'
    + '#printables > .card{container-type:inline-size;container-name:print133card;}'
    /* Phone: 2-1-2 so five cards stay even and none stretch the full row. */
    + '#printables .card .print133-hub > .hubtile:nth-child(3){'
    +   'grid-column:1/-1;'
    +   'justify-self:center;'
    +   'width:calc((100% - 12px) / 2);'
    +   'max-width:100%;'
    + '}'
    + '@container print133card (min-width:420px){'
    +   '#printables .card .print133-hub{'
    +     'grid-template-columns:repeat(6,minmax(0,1fr));'
    +   '}'
    +   '#printables .card .print133-hub > .hubtile:nth-child(1){grid-column:1/3;width:auto;justify-self:stretch;}'
    +   '#printables .card .print133-hub > .hubtile:nth-child(2){grid-column:3/5;width:auto;justify-self:stretch;}'
    +   '#printables .card .print133-hub > .hubtile:nth-child(3){grid-column:5/7;width:auto;justify-self:stretch;}'
    +   '#printables .card .print133-hub > .hubtile:nth-child(4){grid-column:2/4;width:auto;justify-self:stretch;}'
    +   '#printables .card .print133-hub > .hubtile:nth-child(5){grid-column:4/6;width:auto;justify-self:stretch;}'
    + '}'
    /* 5 across once the card is wide enough (770 and 1280). */
    + '@container print133card (min-width:640px){'
    +   '#printables .card .print133-hub{'
    +     'grid-template-columns:repeat(5,minmax(0,1fr));'
    +   '}'
    +   '#printables .card .print133-hub > .hubtile:nth-child(1),'
    +   '#printables .card .print133-hub > .hubtile:nth-child(2),'
    +   '#printables .card .print133-hub > .hubtile:nth-child(3),'
    +   '#printables .card .print133-hub > .hubtile:nth-child(4),'
    +   '#printables .card .print133-hub > .hubtile:nth-child(5){'
    +     'grid-column:auto;width:auto;justify-self:stretch;'
    +   '}'
    + '}'
    + '#printables .card .print133-hub > .hubtile{'
    +   'min-width:0;'
    +   'min-height:0;'
    +   'height:100%;'
    +   'box-sizing:border-box;'
    +   'display:flex;'
    +   'flex-direction:column;'
    +   'align-items:center;'
    +   'justify-content:flex-start;'
    +   'gap:8px;'
    +   'padding:14px 10px 12px;'
    +   'text-align:center;'
    + '}'
    + '#printables .card .print133-hub > .hubtile > svg{'
    +   'flex:none;'
    +   'display:block;'
    +   'margin:0 auto;'
    +   'width:56px;'
    +   'height:56px;'
    + '}'
    + '#printables .card .print133-hub > .hubtile > span,'
    + '#printables .card .print133-hub > .hubtile > span.print133-title{'
    +   'font-size:1rem;'
    +   'line-height:1.25;'
    +   'font-weight:600;'
    +   'text-align:center;'
    +   'max-width:100%;'
    +   'min-width:0;'
    +   'hyphens:none;'
    +   '-webkit-hyphens:none;'
    +   '-ms-hyphens:none;'
    +   'overflow-wrap:normal;'
    +   'word-break:normal;'
    +   'white-space:normal;'
    + '}'
    + '@container print133card (min-width:640px){'
    +   '#printables .card .print133-hub > .hubtile > span,'
    +   '#printables .card .print133-hub > .hubtile > span.print133-title{font-size:.92rem;}'
    + '}';

  function placeSheet() {
    var s = document.getElementById('printablesFixCss');
    if (!s) {
      s = document.createElement('style');
      s.id = 'printablesFixCss';
      s.textContent = CSS;
    }
    var v = document.getElementById('v133css');
    var parent = (v && v.parentNode) || document.documentElement || document.head;
    if (v && v.nextSibling !== s) {
      parent.insertBefore(s, v.nextSibling);
    } else if (s.parentNode !== parent) {
      parent.appendChild(s);
    }
  }

  function tagTitles() {
    var hub = document.querySelector('#printables .print133-hub');
    if (!hub) return;
    hub.classList.add('print133-fix');
    hub.querySelectorAll('.hubtile > span').forEach(function (sp) {
      sp.classList.add('print133-title');
    });
  }

  function afterRender() {
    try { placeSheet(); tagTitles(); } catch (e) {}
  }

  function wrap(fn) {
    if (!fn || fn._printablesFix) return fn;
    function wrapped() {
      var r = fn.apply(this, arguments);
      afterRender();
      return r;
    }
    wrapped._printablesFix = 1;
    wrapped._base = fn._base || fn;
    return wrapped;
  }

  if (typeof document !== 'undefined') {
    if (document.head || document.documentElement) placeSheet();
    else document.addEventListener('DOMContentLoaded', placeSheet);
  }

  if (typeof RENDER === 'object' && typeof RENDER.printables === 'function') {
    RENDER.printables = wrap(RENDER.printables);
  }
  if (root.Printables133) {
    ['render','hub','open','set'].forEach(function (k) {
      if (typeof root.Printables133[k] === 'function') {
        root.Printables133[k] = wrap(root.Printables133[k]);
      }
    });
  }
  afterRender();
})(typeof window !== 'undefined' ? window : this);
