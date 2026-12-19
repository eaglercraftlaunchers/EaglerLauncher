/* EaglerLauncher's main address is eaglerlauncher.eaglercraftlaunchers.workers.dev (Cloudflare). Vercel paused the Vercel copy
   until Jan 17 2027 for going over its free limits. This only does anything on a *.vercel.app address once it's back:
   - A new visitor (nothing saved on the Vercel address) is sent straight to the same page on the new site.
   - A returning player stays, because the browser keeps each address's worlds and settings apart and none of it
     would be on the new site. They get a banner with a link to the same page on the new site instead.
   "Saved anything" means any localStorage key or any IndexedDB database (worlds) on the Vercel address. */
(function () {
  var HOME = "eaglerlauncher.eaglercraftlaunchers.workers.dev";
  if (!/\.vercel\.app$/.test(location.hostname)) return;
  var target = "https://" + HOME + location.pathname + location.search + location.hash;
  var go = function () { location.replace(target); };

  var stored = 1;
  try { stored = localStorage.length; } catch (e) {}
  if (stored) return banner();

  /* nothing in localStorage: look for saved worlds before sending them away; hide the page meanwhile */
  var root = document.documentElement;
  root.style.visibility = "hidden";
  var show = function () { root.style.visibility = ""; banner(); };
  var timer = setTimeout(show, 1500);
  var p = null;
  try { p = indexedDB && indexedDB.databases ? indexedDB.databases() : null; } catch (e) {}
  if (!p) { clearTimeout(timer); return go(); }
  p.then(function (dbs) { clearTimeout(timer); dbs && dbs.length ? show() : go(); }, function () { clearTimeout(timer); go(); });

  function banner() {
    try { if (sessionStorage.getItem("el-move-hide")) return; } catch (e) {}
    var add = function () {
      if (document.getElementById("elMove")) return;
      var d = document.createElement("div");
      d.id = "elMove";
      d.setAttribute("role", "status");
      d.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:min(760px,calc(100% - 24px));box-sizing:border-box;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.4);z-index:9999;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 14px;" +
        "padding:10px 40px 10px 14px;background:#6d3df5;color:#fff;font:600 14px/1.4 system-ui,sans-serif;text-align:center";
      var a = "color:#fff;background:rgba(0,0,0,.25);padding:4px 10px;border-radius:6px;text-decoration:none;white-space:nowrap";
      d.innerHTML = "<span>EaglerLauncher has moved to <b>" + HOME + "</b>. Your worlds on this address don't move by themselves, so export them from the game's Singleplayer menu first, then import them on the new site.</span>" +
        '<a style="' + a + '" href="' + target.replace(/"/g, "&quot;") + '">Open the new site</a>' +
        '<button type="button" aria-label="Hide" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:0;color:#fff;font-size:20px;cursor:pointer">×</button>';
      d.querySelector("button").onclick = function () { d.remove(); try { sessionStorage.setItem("el-move-hide", "1"); } catch (e) {} };
      document.body.appendChild(d);
    };
    document.body ? add() : document.addEventListener("DOMContentLoaded", add);
  }
})();
