(function (root) {
'use strict';
var mounting = 0;
function figureKind(el) {
var g = el && el.querySelector && el.querySelector('[data-il-kind]');
var k = (g && g.getAttribute('data-il-kind')) ||
(el && el.getAttribute && (el.getAttribute('data-il-kind') || el.getAttribute('data-cm-kind'))) ||
(typeof friendActive101 === 'function' && friendActive101()) ||
'lamp';
return k;
}
function tagFern(el) {
var g = el.querySelector && el.querySelector('[data-il-kind="fern"]');
if (!g || g.querySelector('[data-cm="frond"], g.il-p')) return;
var kids = g.children, i, n, best = null, bestN = 0;
for (i = 0; i < kids.length; i++) {
n = kids[i];
if (!n || n.tagName !== 'g') continue;
if (n.classList && (n.classList.contains('il-wo') || n.classList.contains('il-wc') ||
n.classList.contains('il-echo') || n.classList.contains('il-h'))) continue;
if (n.querySelector && n.querySelector('defs')) continue;
if (n.children.length > bestN) { best = n; bestN = n.children.length; }
}
if (best && bestN >= 8) best.setAttribute('data-cm', 'frond');
}
function prefersReduced() {
try { if (typeof CompanionMotion === 'object' && typeof CompanionMotion.reduced === 'function') return !!CompanionMotion.reduced(); } catch (e) {}
try { if (document.body && document.body.classList.contains('cm-reduced')) return true; } catch (e) {}
try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
return false;
}
function cmMount() {
if (typeof CompanionMotion === 'undefined') return 0;
var nodes = document.querySelectorAll('.lamp73-figure');
var i, el, n = 0, live = [], red = prefersReduced() ? '1' : '0';
for (i = 0; i < nodes.length; i++) {
el = nodes[i];
live.push(el);
try {
if (el.getAttribute && el.getAttribute('data-cm-on') === '1' && el.getAttribute('data-cm-reduced') === red) {
n++;
continue;
}
if (el.getAttribute && el.getAttribute('data-cm-on') === '1' && typeof CompanionMotion.detach === 'function') {
try { CompanionMotion.detach(el); } catch (e2) {}
}
tagFern(el);
CompanionMotion.attach(el, { kind: figureKind(el), syncBreath: true, reduced: red === '1' });
if (el.setAttribute) el.setAttribute('data-cm-reduced', red);
n++;
} catch (e) {}
}
try {
if (typeof CompanionMotion.prune === 'function') CompanionMotion.prune(live);
} catch (e) {}
return n;
}
var cmRaf = 0;
function scheduleCmMount() {
if (cmRaf) return 0;
if (typeof requestAnimationFrame !== 'function') return cmMount();
cmRaf = requestAnimationFrame(function () {
cmRaf = 0;
try { cmMount(); } catch (e) {}
});
return 0;
}
function wrap(name) {
var prev = root[name], k;
if (typeof prev !== 'function' || prev._cm) return false;
var wrapped = function () {
mounting++;
try {
var r = prev.apply(this, arguments);
if (mounting === 1) {
try { scheduleCmMount(); } catch (e) {}
}
return r;
} finally {
mounting--;
}
};
for (k in prev) if (Object.prototype.hasOwnProperty.call(prev, k)) wrapped[k] = prev[k];
wrapped._cm = 1;
root[name] = wrapped;
return true;
}
wrap('lampMountAll73');
wrap('lampMount73');
function boot() {
wrap('lampMountAll73');
wrap('lampMount73');
try { cmMount(); } catch (e) {}
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', boot);
} else {
boot();
}
root.addEventListener('load', boot);
root.cmMount198 = cmMount;
root.cmMountNow198 = cmMount;
root.cmMountSoon198 = scheduleCmMount;
})(typeof self !== 'undefined' ? self : this);
