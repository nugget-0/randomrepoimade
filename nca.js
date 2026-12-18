/* nugcodeacc — starting UI for every Nugget game.
   Add to a game:  <script src="https://cdn.jsdelivr.net/gh/nugget-0/randomrepoimade@main/nca.js"></script>
   Optional:  window.NCA_GAME = 'Game name';  before the script.
   In the game:  NCA.ready(me => { ... })   NCA.me   NCA.report('game_score', {...})   NCA.signOut()  */
(function () {
  if (window.NCA && window.NCA._loaded) return;
  var API = 'https://br-quiet-block-bipdntjo-nca.compute.c-5.ap-southeast-1.aws.neon.tech';
  var LOGIN = 'https://nugget-0.github.io/randomrepoimade/login.html';
  var KEY = 'nca_token';
  var waiting = [], me = null, overlay = null, popup = null;

  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  // Token handed back in the URL (redirect mode, e.g. Phantom Browser)
  var m = location.hash.match(/[#&]nca_token=([A-Za-z0-9_-]+)/);
  if (m) { store(KEY, m[1]); history.replaceState(null, '', location.href.replace(/[#&]nca_token=[A-Za-z0-9_-]+/, '').replace(/#$/, '')); }

  function api(path) {
    return fetch(API + path, { headers: { authorization: 'Bearer ' + (load(KEY) || '') } })
      .then(function (r) { return r.json().then(function (d) { d._status = r.status; return d; }); });
  }

  var css = '#nca-ov{position:fixed;inset:0;z-index:2147483647;background:radial-gradient(circle at 50% 30%,#2a2410,#0b0b0b 70%);color:#fff;font:16px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;box-sizing:border-box}' +
    '#nca-ov .b{max-width:360px;width:100%}#nca-ov h1{font-size:26px;margin:0 0 6px;color:#ffc61a}#nca-ov p{opacity:.8;margin:6px 0 18px}' +
    '#nca-ov button{font:600 17px system-ui,sans-serif;background:#ffc61a;color:#111;border:0;border-radius:12px;padding:14px 22px;width:100%;cursor:pointer}' +
    '#nca-ov .s{font-size:13px;opacity:.55;margin-top:14px}#nca-ov a{color:#ffc61a}';

  function show(title, text, btn, onBtn) {
    if (!overlay) {
      var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      overlay = document.createElement('div'); overlay.id = 'nca-ov';
      (document.body || document.documentElement).appendChild(overlay);
    }
    overlay.style.display = 'flex';
    overlay.innerHTML = '<div class="b"><h1></h1><p></p>' + (btn ? '<button></button>' : '') + '<div class="s">nugcodeacc · one account for every Nugget game</div></div>';
    overlay.querySelector('h1').textContent = title;
    overlay.querySelector('p').textContent = text;
    if (btn) { var b = overlay.querySelector('button'); b.textContent = btn; b.onclick = onBtn; }
  }
  function hide() { if (overlay) overlay.style.display = 'none'; }

  function openLogin() {
    var game = window.NCA_GAME || document.title || location.hostname;
    var url = LOGIN + '?origin=' + encodeURIComponent(location.origin) + '&game=' + encodeURIComponent(game);
    var webview = /; wv\)/.test(navigator.userAgent);
    if (!webview) popup = window.open(url + '&mode=popup', 'nca_login', 'width=460,height=720');
    if (webview || !popup) { location.href = url + '&mode=redirect&return=' + encodeURIComponent(location.href.split('#')[0]); return; }
    show('Signing in…', 'Finish signing in in the window that opened.', 'Open it again', openLogin);
  }

  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://nugget-0.github.io' || !e.data || e.data.nca !== 1) return;
    if (e.data.token) { store(KEY, e.data.token); try { popup && popup.close(); } catch (x) {} check(); }
  });

  function check() {
    if (!load(KEY)) return show('Sign in to play', 'One quick sign-in with your email and you’re in — on every Nugget game.', 'Sign in', openLogin);
    show('Loading…', 'Checking your account.', null);
    api('/me').then(function (d) {
      if (d._status === 401) { store(KEY, null); return check(); }
      if (!d.me) return show('Can’t reach nugcodeacc', 'Check your internet and try again.', 'Retry', check);
      me = d.me; window.NCA.me = me;
      if (me.status === 'banned') return show('Account banned', 'This account can’t play Nugget games.', 'Use another account', function () { NCA.signOut(); });
      if (me.status !== 'active' || !me.rules_ok) return show('Almost there', me.status === 'locked' ? 'Your account needs an invite or class code before you can play.' : 'You still need to read and accept the rules.', 'Continue', openLogin);
      hide();
      var w = waiting; waiting = [];
      w.forEach(function (f) { try { f(me); } catch (x) { console.error(x); } });
    }).catch(function () { show('Can’t reach nugcodeacc', 'Check your internet and try again.', 'Retry', check); });
  }

  window.NCA = {
    _loaded: true, me: null,
    ready: function (f) { if (me && me.status === 'active' && me.rules_ok) f(me); else waiting.push(f); },
    report: function (kind, data) {
      return fetch(API + '/event', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (load(KEY) || '') }, body: JSON.stringify({ kind: kind, data: data }) }).catch(function () {});
    },
    signOut: function () {
      fetch(API + '/logout', { method: 'POST', headers: { authorization: 'Bearer ' + (load(KEY) || '') } }).catch(function () {});
      store(KEY, null); me = null; window.NCA.me = null; check();
    },
    recheck: check
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
})();
