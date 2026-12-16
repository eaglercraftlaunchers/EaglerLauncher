/* EaglerLauncher shared script: settings + smooth page transitions.
   Loaded in <head> so saved settings apply before the page paints. */
(function(){
var KEY = 'eaglerlauncher-settings';
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var DEFAULTS = {accent:'purple', motion: reduce ? 'off' : 'on', glow:'on', newTab:'off'};

function load(){
  try{
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    var out = {};
    for (var k in DEFAULTS) out[k] = (k in saved) ? saved[k] : DEFAULTS[k];
    return out;
  }catch(e){ return Object.assign({}, DEFAULTS); }
}
function apply(s){
  var root = document.documentElement;
  root.setAttribute('data-accent', s.accent);
  root.setAttribute('data-motion', s.motion);
  root.setAttribute('data-glow', s.glow);
}
function save(s){
  try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){}
  apply(s);
}

var settings = load();
apply(settings);

window.EaglerSettings = {
  get: function(){ return load(); },
  set: function(key, value){ var s = load(); s[key] = value; save(s); settings = s; },
  reset: function(){ try{ localStorage.removeItem(KEY); }catch(e){} settings = load(); apply(settings); },
  defaults: DEFAULTS
};

// The site's own pages. Links to anything else .html are game clients.
var PAGES = ['index.html','clients.html','mods.html','features.html','settings.html'];

function pageOf(url){
  var p = url.pathname.split('/').pop();
  return p === '' ? 'index.html' : p;
}
function motionOn(){ return settings.motion !== 'off'; }

document.addEventListener('DOMContentLoaded', function(){
  var here = pageOf(location);

  // Mark the current page in the navbar
  document.querySelectorAll('.links a').forEach(function(a){
    var u = new URL(a.getAttribute('href'), location.href);
    a.classList.toggle('active', u.hash === '' && pageOf(u) === here);
  });

  // Open clients in a new tab, if turned on in Settings
  document.querySelectorAll('a[href$=".html"]').forEach(function(a){
    var u = new URL(a.getAttribute('href'), location.href);
    if (PAGES.indexOf(pageOf(u)) === -1 && !a.hasAttribute('download')){
      if (settings.newTab === 'on'){ a.target = '_blank'; a.rel = 'noopener'; }
      a.dataset.client = '1';
    }
  });

  // Ease cards and sections in as they scroll into view
  if ('IntersectionObserver' in window && motionOn()){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting){
          var t = e.target; t.classList.add('el-shown'); io.unobserve(t);
          setTimeout(function(){ t.style.transitionDelay = ''; }, 900);
        }
      });
    }, {threshold:0.12, rootMargin:'0px 0px -40px 0px'});
    document.querySelectorAll('[data-reveal]').forEach(function(el, i){
      el.classList.add('el-reveal');
      el.style.transitionDelay = ((i % 4) * 0.06) + 's';
      io.observe(el);
    });
  }

  // Warm up the next page on hover so it opens instantly
  var warmed = {};
  function warm(href){
    if (warmed[href]) return; warmed[href] = 1;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = href;
    document.head.appendChild(l);
  }

  document.addEventListener('mouseover', function(e){
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.dataset.client) return;
    var u = new URL(a.href, location.href);
    if (u.origin === location.origin && PAGES.indexOf(pageOf(u)) !== -1) warm(u.href);
  });

  // Fade the page out before going to another page of the site
  document.addEventListener('click', function(e){
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || PAGES.indexOf(pageOf(u)) === -1) return;
    if (pageOf(u) === here && u.hash) return; // same-page anchor
    if (u.href === location.href) { e.preventDefault(); return; }
    if (!motionOn()) return;
    e.preventDefault();
    document.body.classList.add('el-leaving');
    setTimeout(function(){ location.href = u.href; }, 200);
  });
});

// Coming back with the Back button: show the page again
window.addEventListener('pageshow', function(e){
  if (e.persisted && document.body) document.body.classList.remove('el-leaving');
});
})();
