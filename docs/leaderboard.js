/* Sad Alien — global leaderboard for the website (no sign-in).
   Talks to Supabase through two endpoints only:
   - reads the public table  sad_alien_scores (name + time)
   - writes through the function sad_alien_submit (keeps each device's best time)
   Each device gets a random secret key stored in the browser; the board only ever shows its hash. */
(function () {
  var C = window.SA_CONFIG || {};
  if (!C.supabaseUrl || !C.supabaseAnonKey) return;
  var base = String(C.supabaseUrl).replace(/\/+$/, '') + '/rest/v1/';
  var H = { apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey, 'Content-Type': 'application/json' };
  function hex(a) { return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function secret() {
    var k = 'sadalien.lbkey', s = null;
    try { s = localStorage.getItem(k); } catch (e) {}
    if (!s || s.length < 32) {
      var a = new Uint8Array(24);
      if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
      else for (var i = 0; i < a.length; i++) a[i] = Math.random() * 256 | 0;
      s = hex(a);
      try { localStorage.setItem(k, s); } catch (e) {}
    }
    return s;
  }
  async function myId() {
    try { return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret())))); }
    catch (e) { return 'this-device'; }
  }
  function top(n) {
    return { get: async function () {
      var r = await fetch(base + 'sad_alien_scores?select=id,name,time_s&order=time_s.asc,updated_at.asc&limit=' + (n | 0), { headers: H });
      if (!r.ok) throw { code: 'http' };
      var rows = await r.json();
      return { docs: rows.map(function (x) { return { id: x.id, data: function () { return { n: x.name, t: x.time_s }; } }; }) };
    } };
  }
  var db = {
    collection: function () { return { orderBy: function () { return { limit: top }; } }; },
    doc: function () { return {
      get: async function () { return null; },
      set: async function (o) {
        var r = await fetch(base + 'rpc/sad_alien_submit', { method: 'POST', headers: H,
          body: JSON.stringify({ p_secret: secret(), p_name: String(o.n || 'Pip').slice(0, 14), p_time: Math.round(o.t), p_fresh: !!o.fresh }) });
        if (!r.ok) throw { code: 'http' };
        return true;
      }
    }; }
  };
  window.SA_BACKEND = { db: db, user: { id: myId, can: async function () { return true; } } };
})();
