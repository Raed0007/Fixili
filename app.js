// Small view layer shared by all roles. User-entered values are escaped at the HTML boundary.
const $ = (s, p = document) => p.querySelector(s),
  $$ = (s, p = document) => [...p.querySelectorAll(s)];
const main = $("main"),
  modal = $("#modal"),
  storeKey = "fixili-v1";
let db = expandCatalog(JSON.parse(localStorage.getItem(storeKey)) || seed()),
  me = db.users.find((u) => u.id === db.session && !u.banned);
let lang = localStorage.getItem("fixili-lang") || "en",
  page = "home",
  filters = {},
  timer,
  afterLogin = null,
  swipeIndex = 0;
const t = (k) => strings[k][lang === "fr" ? 1 : 0],
  esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
const icon = (n, size = 19) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="i-${n}">${paths[n]}</svg>`;
const services = {
  plumber: "wrench",
  electrician: "zap",
  cleaner: "spray-can",
  painter: "paint-roller",
  mechanic: "car-front",
  handyman: "hammer",
  babysitter: "baby",
};
const user = (id) => db.users.find((u) => u.id === id),
  offer = (id) => db.offers.find((o) => o.id === id),
  name = (u) => esc(u.first + " " + u.last),
  client = () => !me || me.role === "client";
const btn = (key, action, ic = "", cls = "") =>
  `<button type="button" class="${cls}" data-do="${action}">${ic ? icon(ic) : ""}${t(key)}</button>`;
const ib = (key, action, ic, cls = "") =>
  `<button type="button" class="round ${cls}" aria-label="${t(key)}" data-do="${action}">${icon(ic, 21)}</button>`;
const submit = (key, ic = "") =>
  `<button class="primary wide">${ic ? icon(ic) : ""}${t(key)}</button>`;
const options = (list, value, translate = true) =>
  list
    .map(
      (k) =>
        `<option value="${esc(k)}" ${k === value ? "selected" : ""}>${translate ? t(k) : esc(k)}</option>`,
    )
    .join("");
const field = (key, type = "text", value = "", attrs = "") =>
  `<label>${t(key)}<input name="${key}" type="${type}" value="${esc(value)}" required ${attrs}></label>`;
const area = (k) =>
  `<label>${t(k)}<textarea required maxlength="700" name="${k}"></textarea></label>`;
const category = (v, customValue = "") =>
  `<div class="speciality"><label for="specialty">${t("service")}</label>
   <div class="picker"><input id="specialty" name="specialty" role="combobox" autocomplete="off" aria-autocomplete="list" aria-expanded="false" aria-controls="specialties" maxlength="60" required placeholder="${t("typeOrPick")}" value="${esc(v === "custom" ? customValue : v ? t(v) : "")}">
   <button type="button" aria-label="${t("showList")}" tabindex="-1">${icon("chevron-down", 16)}</button></div>
   <div id="specialties" role="listbox" hidden></div></div>`;

// A typed value is valid even if the suggestions contain no match.
function setupSpeciality() {
  const input = $("#specialty", modal);
  if (!input) return;
  const list = $("#specialties", modal),
    arrow = $(".picker button", modal);
  const names = [
    ...new Set([
      ...Object.keys(services).map(t),
      ...visibleOffers()
        .filter((o) => o.service === "custom")
        .map((o) => o.serviceText),
    ]),
  ];
  let active = -1;
  function close() {
    active = -1;
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }
  function show(query = "") {
    close();
    const matches = names.filter((n) =>
      n.toLowerCase().includes(query.trim().toLowerCase()),
    );
    if (!matches.length) return;
    list.innerHTML = matches
      .map(
        (n, i) =>
          `<div role="option" id="choice-${i}" aria-selected="false">${esc(n)}</div>`,
      )
      .join("");
    list.hidden = false;
    list.scrollTop = 0;
    input.setAttribute("aria-expanded", "true");
  }
  function choose(item) {
    input.value = item.textContent;
    close();
  }
  input.oninput = () => show(input.value);
  input.onclick = () => show();
  input.onblur = close;
  arrow.onmousedown = list.onmousedown = (e) => e.preventDefault();
  arrow.onclick = () => {
    input.focus();
    if (list.hidden) show();
    else close();
  };
  list.onclick = (e) => {
    if (e.target.matches("[role=option]")) choose(e.target);
  };
  input.onkeydown = (e) => {
    if (e.key === "Escape" && !list.hidden) {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      choose(list.children[active]);
      return;
    }
    if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    if (list.hidden) show();
    const length = list.children.length;
    if (active >= 0)
      list.children[active].setAttribute("aria-selected", "false");
    active =
      e.key === "ArrowDown"
        ? (active + 1) % length
        : active <= 0
          ? length - 1
          : active - 1;
    const item = list.children[active];
    item.setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", item.id);
    item.scrollIntoView({ block: "nearest" });
  };
}
const serviceName = (o) =>
  o.service === "custom" ? esc(o.serviceText || t("custom")) : t(o.service);
const serviceMark = (o, size = 19) =>
  o.service === "custom"
    ? `<span class="new-badge">${t("newBadge")}</span>`
    : icon(services[o.service], size);
function notify(key) {
  clearTimeout(timer);
  $("#toast").textContent = t(key);
  $("#toast").classList.add("show");
  timer = setTimeout(() => $("#toast").classList.remove("show"), 2800);
}
function save() {
  localStorage.setItem(storeKey, JSON.stringify(db));
}
function popup(title, html, wide = "") {
  modal.className = wide;
  modal.innerHTML = `<div class="between"><h2>${title}</h2>${ib("close", "close", "x")}</div>${html}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  setupSpeciality();
}
function form(title, id, html) {
  popup(
    title,
    `<form id="${id}" novalidate>${html}<div class="error" role="alert"></div></form>`,
  );
}
function empty(key = "empty", extra = "") {
  return `<section class="empty">${icon("inbox", 42)}<h3>${t(key)}</h3>${extra}</section>`;
}
function language() {
  return `<div class="language"><button data-do="lang:fr" class="${lang === "fr" ? "on" : ""}">FR</button><span>|</span><button data-do="lang:en" class="${lang === "en" ? "on" : ""}">EN</button></div>`;
}
function header() {
  let links = client()
    ? [
        ["home", "house"],
        ["requests", "clipboard-list"],
        ["saved", "heart"],
      ]
    : me.role === "technician"
      ? [
          ["offers", "briefcase-business"],
          ["inbox", "inbox"],
          ["reviews", "star"],
        ]
      : [["reports", "shield-check"]];
  $("header").innerHTML =
    `<div class="wrap bar"><button class="logo" data-do="go:home" aria-label="Fixili"><img src="public/logo.webp" alt="Fixili"></button>
<nav>${links.map(([k, i], n) => btn(k, "go:" + (n ? k : "home"), i, page === (n ? k : "home") ? "current" : "")).join("")}</nav>
<div class="actions">${language()}${me ? `<button class="profile" data-do="menu"><b>${esc(me.first[0] + me.last[0])}</b><span>${esc(me.first)}</span>${icon("chevron-down", 16)}</button>` : btn("login", "login", "", "plain") + btn("signup", "signup", "", "primary")}</div>
<div id="menu" hidden>${me ? `<strong>${name(me)}</strong><small>${t(me.role)}</small>` + (me.role !== "admin" ? btn("report", "report", "flag") : btn("reset", "reset", "rotate-ccw")) + btn("logout", "logout", "log-out") : ""}</div></div>`;
}
function go(p = "home") {
  modal.close();
  page = p;
  render();
  scrollTo(0, 0);
}
function render() {
  document.documentElement.lang = lang;
  header();
  document.body.classList.toggle("immersive", page === "swipe");
  main.className = page === "swipe" ? "" : "wrap";
  if (page === "swipe") return swipe();
  if (page === "requests" || page === "inbox") return requests();
  if (page === "saved") return feed(true);
  if (client()) return feed();
  if (me.role === "admin") return admin();
  technician();
}
function auth(role = "login") {
  let login = role === "login";
  form(
    t(login ? "login" : "signup"),
    role,
    (login
      ? ""
      : `<div class="tabs">${["client", "technician"].map((r) => btn(r, "signup:" + r, "", role === r ? "selected" : "")).join("")}</div><div class="pair">${field("last") + field("first")}</div>${role === "technician" ? category() : ""}`) +
      field(
        "phone",
        "tel",
        "",
        'placeholder="+216 XX XXX XXX" autocomplete="tel"',
      ) +
      (login ? "" : field("address")) +
      field(
        "pwd",
        "password",
        "",
        'minlength="4" placeholder="' + t("min") + '"',
      ) +
      submit(login ? "login" : "signup") +
      (login
        ? `<div class="divider">${t("demo")}</div><div class="demo">${["client", "technician", "admin"].map((r, i) => btn(r, "demo:" + ["c1", "t1", "a"][i], ["user", "wrench", "shield-check"][i])).join("")}</div>` +
          btn("signup", "signup", "", "link")
        : btn("login", "login", "", "link")),
  );
}
function enter(u) {
  if (u.banned) return fail("blocked");
  me = u;
  db.session = u.id;
  save();
  if (!afterLogin || !client()) filters = {};
  go();
  let next = afterLogin;
  afterLogin = null;
  if (next && client()) act(...next);
}
function stats(id) {
  let list = db.reviews.filter((r) => r.tech === id);
  return {
    list,
    count: list.length,
    avg: list.length ? list.reduce((n, r) => n + r.value, 0) / list.length : 0,
  };
}
function rating(id) {
  let { avg, count } = stats(id);
  return `<button class="rating" data-do="reviews:${id}">${icon("star", 16)} ${count ? avg.toFixed(1) : "–"} <span>(${count})</span></button>`;
}
function readSearch() {
  const form = $("#search");
  if (form) Object.assign(filters, Object.fromEntries(new FormData(form)));
}
const visibleOffers = () =>
  db.offers.filter((o) => !o.removed && !user(o.tech).banned);
const serviceKey = (o) =>
  o.service === "custom" ? "custom:" + o.serviceText.toLowerCase() : o.service;
function customOptions() {
  const labels = new Map(
    visibleOffers()
      .filter((o) => o.service === "custom")
      .map((o) => [serviceKey(o), serviceName(o)]),
  );
  return [...labels]
    .map(
      ([key, label]) =>
        `<option value="${esc(key)}" ${key === filters.service ? "selected" : ""}>${label}</option>`,
    )
    .join("");
}
function results() {
  let q = (filters.q || "").trim().toLowerCase();
  return visibleOffers().filter(
    (o) =>
      (!filters.service || serviceKey(o) === filters.service) &&
      (!filters.city || o.areas.includes(filters.city)) &&
      Number(stats(o.tech).avg.toFixed(1)) >= (filters.rating || 0) &&
      [
        ...strings[o.service],
        o.serviceText || "",
        ...o.areas,
        user(o.tech).first + " " + user(o.tech).last,
        ...o.jobs.flatMap((j) => (j.key ? strings[j.key] : [j.title])),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
  );
}
function cities() {
  return `<select aria-label="${t("area")}" name="city"><option value="">${t("city")}</option>${options([...new Set(visibleOffers().flatMap((o) => o.areas))].sort(), filters.city, false)}</select>`;
}
function feed(saved = false) {
  let list = saved
      ? visibleOffers().filter((o) => me.saved.includes(o.id))
      : results(),
    filtered = Object.values(filters).some(Boolean);
  main.innerHTML =
    (saved
      ? ""
      : `<section class="hero"><div class="art"></div><div class="intro"><h1>${t("headline")} <em>${t("highlight")}</em></h1>
<p>${t("tagline")}</p>
<form id="search">${icon("search", 22)}<input name="q" value="${esc(filters.q)}" placeholder="${t("query")}" aria-label="${t("query")}"><div>${icon("map-pin")}${cities()}${icon("chevron-down", 15)}</div><button class="primary">${t("search")}</button></form>
${me ? "" : `<div class="join">${btn("asClient", "signup:client", "user")}<span></span>${btn("asTech", "signup:technician", "briefcase-business")}</div>`}</div></section>
<div class="chips">${["all", ...Object.keys(services)].map((k) => btn(k, "service:" + k, services[k] || "grid-2x2", (filters.service || "all") === k ? "selected" : "")).join("")}</div>`) +
    `<div class="between heading"><h2>${t(saved ? "saved" : filtered ? "matches" : "featured")} <small>${list.length}</small></h2><div class="actions">${saved ? "" : (filtered ? ib("clear", "clear", "rotate-ccw") : "") + btn("filter", "filter", "sliders-horizontal", "outline") + btn("swipe", "swipe", "layers", "swipeBtn")}</div></div>
${list.length ? grid(list) : empty(saved ? "emptySaved" : "none", saved ? btn("home", "go:home", "house", "outline") : btn("clear", "clear", "", "outline"))}`;
}
function filterDialog() {
  form(
    t("filter"),
    "filters",
    `<label>${t("service")}<select name="service"><option value="">${t("all")}</option>${options(Object.keys(services), filters.service) + customOptions()}</select></label><label>${t("area")}${cities()}</label><label>${t("rating")}<select name="rating"><option value="">${t("any")}</option>${[3, 4, 4.5, 4.8, 5].map((n) => `<option value="${n}" ${n == filters.rating ? "selected" : ""}>★ ${n}+</option>`).join("")}</select></label>${submit("apply") + btn("clear", "clear", "", "link")}`,
  );
}
const grid = (list) =>
  `<section class="grid">${list.map(card).join("")}</section>`;
const experience = (o) =>
  o.years + " " + t(o.years === 1 ? "year" : "experience");
const hours = (o) =>
  o.schedule ? t(o.schedule) + " · " + o.hours : esc(o.hours);
const price = (o) => {
  const prices = o.jobs.map((j) => j.price).filter((n) => Number.isFinite(n));
  return prices.length
    ? t("from") + " " + Math.min(...prices) + " TND"
    : t("askPrice");
};
// The optional single-file build embeds a lookup table for offline images.
const photoURL = (path) => window.fixiliPhotos?.[path] || path;
function card(o) {
  return `<article class="card"><div class="photo" data-id="${o.id}" data-index="0"><img loading="lazy" decoding="async" src="${photoURL(o.photos[0])}" alt="${serviceName(o)}">
${client() ? ib("saved", "save:" + o.id, "heart", me?.saved.includes(o.id) ? "liked" : "") : ""}
${o.photos.length > 1 ? ib("prev", "slide:-1", "chevron-left") + ib("next", "slide:1", "chevron-right") : ""}
<div class="dots">${o.photos.map((_, i) => `<i class="${i ? "" : "lit"}"></i>`).join("")}</div></div>
<div class="info"><div class="between"><b class="category">${serviceMark(o, 16)}${serviceName(o)}</b>${rating(o.tech)}</div>
<h3>${name(user(o.tech))}</h3><div class="facts">
<div>${icon("briefcase-business", 16)}${experience(o)}</div><div>${icon("map-pin", 16)}${esc(o.areas.join(", "))}</div><div>${icon("clock", 16)}${hours(o)}</div>
</div><details open><summary>${t("prices")}${icon("chevron-down", 15)}</summary>
${o.jobs.length ? o.jobs.map((j) => `<div class="between"><span>${j.key ? t(j.key) : j.title ? esc(j.title) : serviceName(o)}</span><strong>${Number.isFinite(j.price) ? j.price + " TND" : t("askPrice")}</strong></div>`).join("") : `<p class="quote-note">${t("noPrices")}</p>`}
<div class="travel">${icon("truck", 16)} +${o.fee} TND ${t("beyond")} ${o.km} km</div></details>
${client() ? btn("contact", "contact:" + o.id, "message-circle", "primary wide") : me?.role === "technician" && me.id === o.tech ? btn("deleteOffer", "deleteOffer:" + o.id, "trash-2", "danger wide") : ""}</div></article>`;
}
function slide(b, n) {
  let root = b.closest(".photo"),
    photos = offer(root.dataset.id).photos,
    i = (+root.dataset.index + n + photos.length) % photos.length;
  root.dataset.index = i;
  $("img", root).src = photoURL(photos[i]);
  $$("i", root).forEach((el, j) => el.classList.toggle("lit", j === i));
}

// Swipe uses the current filtered feed. Commit on release, including keyboard input.
function swipe() {
  const list = results(),
    o = list[swipeIndex];
  main.innerHTML = `<div class="between top">${btn("back", "go:home", "arrow-left", "outline")}${language()}</div>
<section class="deck"><h2>${icon("layers", 26)} ${t("swipe")}</h2>
${
  o
    ? `<div class="track" style="gap:${list.length > 20 ? 1 : 6}px">${list.map((_, i) => `<i class="${i <= swipeIndex ? "lit" : ""}"></i>`).join("")}</div>
<div class="stack"><article id="swipeCard"><img draggable="false" alt="${serviceName(o)}" src="${photoURL(o.photos[0])}">
<span class="stamp"></span><div class="overlay"><div class="between"><b>${serviceMark(o)}${serviceName(o)}</b>${rating(o.tech)}</div>
<h1>${name(user(o.tech))}</h1><p>${icon("map-pin", 17)}${esc(o.areas.join(", "))}</p><p>${experience(o)} · ${price(o)}</p></div></article></div>
<div class="choices">${ib("skip", "skip", "x") + ib("contact", "like", "heart")}</div><small>${t("drag")}</small>`
    : empty("done", btn("again", "swipe", "rotate-ccw", "primary"))
}</section>`;
  let c = $("#swipeCard"),
    start = null,
    dx = 0;
  if (!c) return;
  c.onpointerdown = (e) => {
    if (e.target.closest("button") || c.dataset.busy) return;
    c.setPointerCapture(e.pointerId);
    start = e.clientX;
    dx = 0;
    c.style.transition = "none";
  };
  c.onpointermove = (e) => {
    if (start === null) return;
    dx = e.clientX - start;
    c.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
    let stamp = $(".stamp");
    stamp.textContent = t(dx > 0 ? "contact" : "skip");
    stamp.style.color = dx > 0 ? "#38ffd6" : "#ff8698";
    stamp.style.opacity = Math.min(1, Math.abs(dx) / 80);
  };
  function reset() {
    start = null;
    c.style.transition = "";
    c.style.transform = "";
    $(".stamp").style.opacity = 0;
  }
  c.onpointercancel = reset;
  c.onpointerup = () => {
    if (start === null) return;
    reset();
    if (Math.abs(dx) > 65) choose(dx > 0);
  };
}
function choose(right) {
  let c = $("#swipeCard");
  if (!c || c.dataset.busy) return;
  let o = results()[swipeIndex];
  c.dataset.busy = 1;
  c.style.transform = `translateX(${right ? 120 : -120}vw) rotate(${right ? 25 : -25}deg)`;
  setTimeout(() => {
    if (!c.isConnected) return;
    if (right) {
      swipe();
      act("contact", o.id);
    } else {
      swipeIndex++;
      swipe();
    }
  }, 260);
}
document.addEventListener("keydown", (e) => {
  if (modal.open || page !== "swipe") return;
  if (e.key === "Escape") go();
  if (["ArrowLeft", "ArrowRight"].includes(e.key))
    choose(e.key === "ArrowRight");
});
function contact(o) {
  let d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  form(
    t("contact") + " · " + name(user(o.tech)),
    "contact",
    `<input type="hidden" name="offer" value="${o.id}">${area("problem") + field("address", "text", me.address) + btn("pin", "pin", "locate-fixed", "link")}<div class="pair">${field("date", "date", "", 'min="' + d.toISOString().slice(0, 10) + '"') + field("time", "time", "10:00")}</div>${submit("send", "send")}`,
  );
}
function requests() {
  let rows = db.requests.filter((r) =>
    client() ? r.client === me.id : offer(r.offer).tech === me.id,
  );
  main.innerHTML = `<section class="panel"><h1>${t(client() ? "requests" : "inbox")}</h1>${
    rows
      .map((r) => {
        let o = offer(r.offer),
          u = user(client() ? o.tech : r.client);
        return `<article class="box"><div class="between"><h3>${name(u)} · ${serviceName(o)}</h3><b class="status ${r.status}">${t(r.status)}</b></div><p>${esc(r.problem)}</p>
<div class="facts"><div>${icon("map-pin")}${esc(r.address)}</div><div>${icon("calendar-days")}${r.date} · ${r.time}</div>${r.status === "accepted" ? `<div>${icon("phone")}+216 ${u.phone}</div>` : ""}</div>
<div class="actions">${!client() && r.status === "pending" ? btn("accept", "accepted:" + r.id, "check", "primary") + btn("decline", "declined:" + r.id, "x", "outline") : client() && r.status === "accepted" ? (db.reviews.some((v) => v.request === r.id) ? t("rated") : btn("rate", "rate:" + r.id, "star", "primary")) : ""}</div></article>`;
      })
      .join("") || empty()
  }</section>`;
}
function rate(id) {
  form(
    t("rate"),
    "rate",
    `<input type="hidden" name="request" value="${id}"><div class="stars">${[1, 2, 3, 4, 5].map((n) => `<label><input required type="radio" name="value" value="${n}" aria-label="${n}/5">${icon("star", 34)}</label>`).join("")}</div><label>${t("feedback")}<textarea name="feedback" maxlength="500"></textarea></label>${submit("submit")}`,
  );
}
function reviews(id) {
  let { list } = stats(id);
  return (
    list
      .map(
        (r) =>
          `<article class="box"><div class="between"><b>${name(user(r.client))}</b><span class="gold">${"★".repeat(r.value)}${"☆".repeat(5 - r.value)}</span></div>${r.key || r.feedback ? `<p>${r.key ? t(r.key) : esc(r.feedback)}</p>` : ""}</article>`,
      )
      .join("") || empty()
  );
}
function technician() {
  let rows = visibleOffers().filter((o) => o.tech === me.id);
  main.innerHTML = `<section class="panel"><div class="between"><h1>${name(me)}</h1>${rating(me.id)}</div>
${page === "reviews" ? `<h2>${t("reviews")}</h2>${reviews(me.id)}` : `<button data-do="offer" class="composer box"><b>${icon("plus", 25)}</b><div>${t(rows.length ? "moreOffer" : "offer")}<small>${t("what")}</small></div>${icon("camera", 25)}</button><h2>${t("offers")} (${rows.length})</h2>${rows.length ? grid(rows) : empty()}`}</section>`;
}
let photos = [];
function job() {
  return `<div class="job"><label>${t("job")} <small>${t("optional")}</small><input name="job"></label><label>${t("price")} <small>${t("optional")}</small><input name="price" type="number" min="0" step="0.01"></label>${ib("remove", "remove", "x")}</div>`;
}
function compose() {
  photos = [];
  form(
    t("offer"),
    "offer",
    `<div class="pair">${category(me.service, me.serviceText) + field("years", "number", "", 'min="0" max="80"')}</div>${field("areas", "text", me.address, 'placeholder="Tunis, Ariana"') + field("avail", "text", "", 'placeholder="' + t("week") + ' 08:00–18:00"')}<div class="between"><strong>${t("prices")}</strong><small>${t("optional")}</small></div><div id="jobs"></div>${btn("add", "job", "plus", "link")}<div class="pair">${field("km", "number", 20, 'min="0"') + field("fee", "number", 10, 'min="0" step="0.01"')}</div>
<strong>${t("photos")}</strong><div id="preview"></div><label class="upload">${icon("camera")}${t("upload")}<input type="file" multiple accept="image/jpeg,image/png,image/webp"></label>${submit("publish", "plus")}`,
  );
  $("input[type=file]").onchange = upload;
}
function preview() {
  $("#preview").innerHTML = photos
    .map(
      (src, i) =>
        `<div><img src="${src}" alt="${i + 1}">${ib("remove", "photo:" + i, "x")}</div>`,
    )
    .join("");
}
async function upload(e) {
  let input = e.target,
    files = [...input.files],
    button = $("#offer .primary");
  button.disabled = true;
  input.disabled = true;
  try {
    if (files.length + photos.length > 4) return fail("badPhoto");
    let urls = await Promise.all(
      files.map(async (f) => {
        if (
          !["image/jpeg", "image/png", "image/webp"].includes(f.type) ||
          f.size > 8388608
        )
          throw Error();
        let img = await createImageBitmap(f),
          canvas = document.createElement("canvas"),
          scale = Math.min(1, 800 / Math.max(img.width, img.height));
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas
          .getContext("2d")
          .drawImage(img, 0, 0, canvas.width, canvas.height);
        img.close();
        return canvas.toDataURL("image/jpeg", 0.76);
      }),
    );
    if (!input.isConnected) return;
    photos.push(...urls);
    preview();
    $(".error", modal).textContent = "";
  } catch {
    if (input.isConnected) fail("badPhoto");
  } finally {
    button.disabled = false;
    input.disabled = false;
    input.value = "";
  }
}
function report() {
  form(
    t("report"),
    "report",
    `<label>${t("name")}<select name="target" required><option value="">—</option>${db.users
      .filter((u) => u !== me && u.role !== "admin" && !u.banned)
      .map((u) => `<option value="${u.id}">${name(u)} · ${t(u.role)}</option>`)
      .join(
        "",
      )}</select></label>${area("reason") + submit("sendReport", "flag")}`,
  );
}
function admin() {
  main.innerHTML = `<section class="panel"><h1>${t("admin")} · ${t("reports")}</h1><div class="stats">${[
    ["users", db.users.length],
    ["active", results().length],
    ["inbox", db.requests.length],
  ]
    .map(([k, n]) => `<div class="box">${t(k)}<h2>${n}</h2></div>`)
    .join("")}</div>
${db.reports.map((r) => `<article class="box"><div class="between"><b>${name(user(r.author))} → ${name(user(r.target))}</b><b class="status">${t(r.status)}</b></div><p>${esc(r.reason)}</p>${r.status === "open" ? `<div class="actions">${btn("dismiss", "dismissed:" + r.id, "check", "outline") + btn("ban", "banned:" + r.id, "ban", "danger")}</div>` : ""}</article>`).join("") || empty()}</section>`;
}

// Central navigation and mutations
function act(a, v, b) {
  if (
    !me &&
    (a === "save" || a === "contact" || (a === "go" && v !== "home"))
  ) {
    afterLogin = [a, v];
    auth();
    return;
  }
  switch (a) {
    case "menu":
      $("#menu").hidden = !$("#menu").hidden;
      return;
    case "lang":
      lang = v;
      localStorage.setItem("fixili-lang", lang);
      break;
    case "go":
      if (v === "home" && page !== "swipe") filters = {};
      return go(v);
    case "login":
      afterLogin = null;
      return auth();
    case "demo":
      return enter(user(v));
    case "signup":
      return auth(v || "client");
    case "logout":
      me = null;
      db.session = null;
      save();
      filters = {};
      return go();
    case "close":
      return modal.close();
    case "clear":
      filters = {};
      modal.close();
      break;
    case "filter":
      readSearch();
      return filterDialog();
    case "service":
      readSearch();
      filters.service = v === "all" ? "" : v;
      break;
    case "slide":
      return slide(b, +v);
    case "save":
      me.saved = me.saved.includes(v)
        ? me.saved.filter((id) => id !== v)
        : [...me.saved, v];
      save();
      if (b && page === "home") {
        b.classList.toggle("liked");
        return;
      }
      break;
    case "swipe":
      readSearch();
      swipeIndex = 0;
      return go("swipe");
    case "skip":
      return choose(false);
    case "like":
      return choose(true);
    case "contact":
      return contact(offer(v));
    case "reviews":
      return popup(name(user(v)), reviews(v));
    case "pin":
      $("#contact input[name=address]").value =
        me.address + " (" + t("fake") + ")";
      return;
    case "accepted":
    case "declined":
      db.requests.find((r) => r.id === v).status = a;
      save();
      break;
    case "rate":
      return rate(v);
    case "offer":
      return compose();
    case "job":
      $("#jobs").insertAdjacentHTML("beforeend", job());
      return;
    case "remove":
      b.closest(".job").remove();
      return;
    case "deleteOffer": {
      const target = offer(v);
      if (!target || me?.role !== "technician" || target.tech !== me.id) return;
      const label =
        target.service === "custom" ? target.serviceText : t(target.service);
      if (
        !confirm(
          label +
            " · " +
            target.areas.join(", ") +
            "\n" +
            t("confirmDeleteOffer"),
        )
      )
        return;
      // Retain only the fields needed by requests already sent.
      if (db.requests.some((r) => r.offer === v)) {
        const { id, tech, service, serviceText } = target;
        db.offers[db.offers.indexOf(target)] = {
          id,
          tech,
          service,
          serviceText,
          removed: true,
        };
      } else db.offers = db.offers.filter((o) => o.id !== v);
      db.users.forEach((u) => {
        if (u.saved) u.saved = u.saved.filter((id) => id !== v);
      });
      save();
      notify("offerDeleted");
      break;
    }
    case "photo":
      photos.splice(+v, 1);
      return preview();
    case "report":
      return report();
    case "banned":
    case "dismissed": {
      let r = db.reports.find((r) => r.id === v);
      r.status = a;
      if (a === "banned") user(r.target).banned = true;
      save();
      break;
    }
    case "reset":
      if (confirm(t("confirm"))) {
        localStorage.removeItem(storeKey);
        location.reload();
      }
      return;
  }
  render();
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-do]");
  if (!e.target.closest(".profile")) $("#menu").hidden = true;
  if (b) {
    let [a, v] = b.dataset.do.split(":");
    act(a, v, b);
  }
});
function fail(key) {
  $(".error", modal).textContent = t(key);
}
function phoneNumber(s) {
  return s.replace(/[\s()-]/g, "").replace(/^\+216/, "");
}
document.addEventListener("submit", (e) => {
  e.preventDefault();
  let f = e.target,
    data = new FormData(f),
    d = Object.fromEntries([...data].map(([k, v]) => [k, v.trim()])),
    id = Date.now().toString();
  let bad = [...f.elements].find(
    (el) =>
      el.willValidate &&
      (!el.validity.valid || (el.required && !el.value.trim())),
  );
  if (bad) {
    bad.focus();
    return fail(bad.validity.valueMissing ? "required" : "error");
  }
  if (f.id === "technician" || f.id === "offer") {
    d.specialty = d.specialty.replace(/\s+/g, " ");
    d.service =
      Object.keys(services).find((k) =>
        strings[k].some(
          (label) => label.toLowerCase() === d.specialty.toLowerCase(),
        ),
      ) || "custom";
  }
  switch (f.id) {
    case "login":
    case "client":
    case "technician": {
      let phone = phoneNumber(d.phone);
      if (!/^[2459]\d{7}$/.test(phone)) return fail("badPhone");
      let u = db.users.find((x) => x.phone === phone);
      if (f.id === "login")
        return u && u.pwd === d.pwd ? enter(u) : fail("invalid");
      if (u) return fail("duplicate");
      if (d.pwd.length < 4) return fail("min");
      u = { ...d, phone, id, role: f.id, saved: [] };
      if (f.id === "technician" && d.service === "custom")
        u.serviceText = d.specialty;
      db.users.push(u);
      return enter(u);
    }
    case "search":
      filters = { ...filters, ...d };
      break;
    case "filters":
      filters = { ...filters, ...d };
      break;
    case "contact":
      db.requests.unshift({ ...d, id, client: me.id, status: "pending" });
      save();
      notify("sent");
      return go("requests");
    case "rate":
      db.reviews.unshift({
        ...d,
        value: +d.value,
        client: me.id,
        tech: offer(db.requests.find((r) => r.id === d.request).offer).tech,
      });
      notify("thanks");
      break;
    case "offer": {
      if (me?.role !== "technician") return;
      if (!photos.length) return fail("badPhoto");
      let areas = d.areas
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (!areas.length) return fail("required");
      const prices = data.getAll("price");
      let jobs = data
        .getAll("job")
        .map((title, i) => ({
          title: title.trim(),
          price: prices[i] === "" ? null : Number(prices[i]),
        }))
        .filter((j) => j.title || Number.isFinite(j.price));
      db.offers.unshift({
        id,
        tech: me.id,
        service: d.service,
        serviceText: d.service === "custom" ? d.specialty : "",
        years: +d.years,
        areas,
        hours: d.avail,
        fee: +d.fee,
        km: +d.km,
        photos,
        jobs,
      });
      try {
        save();
      } catch {
        db.offers.shift();
        return fail("storage");
      }
      notify("posted");
      break;
    }
    case "report":
      db.reports.unshift({ ...d, id, author: me.id, status: "open" });
      notify("reported");
      break;
  }
  save();
  modal.close();
  render();
});
render();
