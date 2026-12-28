const sb = supabase.createClient(CONFIG.url, CONFIG.key), $ = id => document.getElementById(id);
const say = t => $("msg").textContent = t;
const FIELDS = ["full_name", "courses", "interest", "industry"];
const home = !!$("list");
let user, rows = [];
const form = () => ({ ...Object.fromEntries(FIELDS.map(f => [f, $(f).value.trim()])), email_ok: $("email_ok").checked });
const complete = p => FIELDS.every(f => p[f]);
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });

function show() {
  const q = $("search").value.toLowerCase();
  const found = rows.filter(o => `${o.company} ${o.role} ${o.location} ${o.courses}`.toLowerCase().includes(q));
  $("list").replaceChildren(...found.map(o => {
    const card = el("article", ""), a = el("a", "Open original advert");
    card.append(el("h2", o.role || "Opening"), el("strong", o.company || "Company not stated"));
    for (const [label, key] of [["Location", "location"], ["Industry", "industry"], ["Courses", "courses"], ["Deadline", "deadline"],
        ["About", "summary"], ["Requirements", "requirements"], ["How to apply", "how_to_apply"]])
      card.append(el("p", `${label}: ${o[key] || "Not stated"}`));
    if (/^https?:/.test(o.url)) { a.href = o.url; a.rel = "noopener"; card.append(a); }
    return card;
  }));
  say(found.length ? "" : "No openings to show yet.");
}

async function load() {
  user = (await sb.auth.getSession()).data.session?.user;
  if (home && !user) return location.replace("index.html");
  if (!home) { $("in").hidden = !user; $("out").hidden = !!user; $("emailrow").hidden = $("signin").hidden = !!user; }
  if (!user) return;
  let { data: p, error } = await sb.from("profiles").select().maybeSingle();
  if (error) return say(error.message);
  const meta = user.user_metadata || {};
  if (!p && meta.consent && complete(meta)) {
    p = { user_id: user.id, email_ok: !!meta.email_ok, ...Object.fromEntries(FIELDS.map(f => [f, meta[f]])) };
    ({ error } = await sb.from("profiles").insert(p));
    if (error) return say(error.message);
  }
  if (!home) {
    if (p && complete(p) && location.hash !== "#edit") return location.replace("home.html");
    if (p) { FIELDS.forEach(f => $(f).value = p[f]); $("email_ok").checked = p.email_ok; $("consent").checked = true; }
    return;
  }
  if (!p || !complete(p)) return location.replace("index.html");
  $("hello").textContent = `Hello, ${p.full_name}`;
  const n = new Date(), today = new Date(n - n.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const res = await sb.from("openings").select().or(`deadline.is.null,deadline.gte.${today}`)
    .order("found_at", { ascending: false }).limit(100);
  if (res.error) return say(res.error.message);
  rows = res.data; show();
}

if (home) {
  $("search").oninput = show;
  $("notify").onclick = async () => {
    try {
      if (await Notification.requestPermission() !== "granted") return say("Notifications are blocked in your browser.");
      await navigator.serviceWorker.register("sw.js");
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: CONFIG.vapid });
      const { error } = await sb.from("push_subscriptions").upsert({ endpoint: sub.endpoint, user_id: user.id, subscription: sub.toJSON() });
      say(error ? error.message : "Notifications enabled.");
    } catch (e) { say("Could not enable notifications. Check that they are set up; on iPhone, add the site to your home screen first."); }
  };
} else {
  $("login").onclick = async () => {
    const data = form(), filled = FIELDS.some(f => data[f]);
    if (filled && (!complete(data) || !$("consent").checked)) return say("Fill in all the fields and tick the consent box.");
    const options = { emailRedirectTo: new URL("home.html", location.href).href };
    if (filled) options.data = { ...data, consent: true };
    const { error } = await sb.auth.signInWithOtp({ email: $("email").value, options });
    say(error ? error.message : "Check your email for the sign-in link.");
  };
  $("save").onclick = async () => {
    const data = form();
    if (!complete(data) || !$("consent").checked) return say("Fill in all the fields and tick the consent box.");
    const { error } = await sb.from("profiles").upsert({ user_id: user.id, ...data });
    if (error) return say(error.message);
    location.href = "home.html";
  };
  $("logout").onclick = async () => { await sb.auth.signOut(); location.replace("index.html"); };
  let armed = false;
  $("remove").onclick = async () => {
    if (!armed) { armed = true; return say("Press Delete my account again to confirm."); }
    const { error } = await sb.rpc("delete_my_account");
    if (error) return say(error.message);
    await sb.auth.signOut({ scope: "local" }); location.replace("index.html");
  };
}
load();
