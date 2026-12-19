(() => {
const $ = (s, r = document) => r.querySelector(s);
const P = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  menu: '<path d="M4 12h16M4 6h16M4 18h16"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  plus: '<path d="M5 12h14M12 5v14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', up: '<path d="m18 15-6-6-6 6"/>'
};
const ic = (n, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const money = p => p === null ? "Price coming soon" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const wordmark = `<span class="wordmark"><span>SARAT</span><small>GOLD TEA</small></span>`;
const supabase = window.supabase?.createClient("https://wyjizhrrggqgekulubra.supabase.co", "sb_publishable_W1Thztzue04x9EClfLf8qw_fy_T0dkJ");
const productVisual = (p, cls = "") => p.image
  ? `<img${cls ? ` class="${cls}"` : ""} src="${p.image}" alt="${p.name} ${p.weight} pack" loading="lazy" decoding="async">`
  : `<div class="image-needed" role="img" aria-label="Product photo needed for ${p.name} ${p.weight}"><span>Product photo needed</span><small>${p.weight}</small></div>`;
const find = s => PRODUCTS.find(p => p.slug === s);
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const store = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };

let cart = load("sarat-gold-cart", []).filter(l => find(l.slug));
let user = null;
let authMessage = "";
const page = document.body.dataset.page;
const params = new URLSearchParams(location.search);

const count = () => cart.reduce((n, l) => n + l.qty, 0);
const subtotal = () => { let t = 0; for (const l of cart) { const p = find(l.slug); if (p.price === null) return null; t += p.price * l.qty; } return t; };
const toast = msg => { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove("show"), 2600); };

/* ---------- cart + auth actions ---------- */
function addItem(slug, qty = 1) { const l = cart.find(x => x.slug === slug); l ? l.qty = Math.min(99, l.qty + qty) : cart.push({ slug, qty }); changed(); }
function setQty(slug, q) { const l = cart.find(x => x.slug === slug); if (!l) return; if (q < 1) cart = cart.filter(x => x !== l); else l.qty = Math.min(99, q); changed(); }
function logout() { if (supabase) supabase.auth.signOut(); user = null; changed(); }
async function signInWithGoogle() {
  if (!supabase) { authMessage = "Sign-in is unavailable. Please reload and try again."; renderLogin(); return; }
  const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/login.html` } });
  if (error) { authMessage = error.message; renderLogin(); }
}
function profileComplete() { const m = user?.user_metadata || {}; return Boolean(m.full_name && m.contact_number && m.pincode); }
function goLogin() { location.href = "login.html?next=shop.html"; }
const openCart = () => $("#drawer").classList.add("open");
const closeCart = () => $("#drawer").classList.remove("open");

function changed() { store("sarat-gold-cart", cart); render(); }

/* ---------- html builders ---------- */
const linesHTML = () => `<ul class="lines">${cart.map(l => { const p = find(l.slug); return `<li>
  <a href="product.html?slug=${p.slug}">${p.image ? `<img src="${p.image}" alt="${p.name} ${p.weight} pack">` : `<span class="cart-photo-placeholder" aria-label="Product photo needed">Photo needed</span>`}</a>
  <div class="in"><div class="t"><div><b>${p.name}</b><small>${p.weight}</small></div>
  <button class="rm" data-a="rm" data-s="${p.slug}" aria-label="Remove ${p.weight} pack">${ic("trash", 18)}</button></div>
  <div class="b"><div class="qty"><button data-a="dec" data-s="${p.slug}" aria-label="Decrease quantity">${ic("minus", 14)}</button><span>${l.qty}</span><button data-a="inc" data-s="${p.slug}" aria-label="Increase quantity">${ic("plus", 14)}</button></div>
  <strong>${p.price === null ? money(null) : money(p.price * l.qty)}</strong></div></div></li>`; }).join("")}</ul>`;

const cardHTML = p => `<article class="card" data-slug="${p.slug}"><a class="im" href="product.html?slug=${p.slug}">${productVisual(p)}</a>
  <div class="bd"><h3>${p.name}</h3><p class="w">${p.weight}</p><p class="s">${p.short}</p><p class="pr">${money(p.price)}</p>
  <div class="acts"><button class="btn btn-green" data-a="add" data-s="${p.slug}">${ic("bag", 16)}Add to Cart</button><a class="btn btn-out" href="product.html?slug=${p.slug}">View Details</a></div></div></article>`;

function chrome() {
  const links = [["index.html", "Home", "home"], ["shop.html", "Shop", "shop"], ["about.html", "About Us", "about"], ["contact.html", "Contact Us", "contact"]];
  const nav = links.map(l => `<a href="${l[0]}" class="${l[2] === page || (page === "product" && l[2] === "shop") ? "on" : ""}">${l[1]}</a>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `<header class="top"><div class="announcement">Bringing Quality and Happiness to Every Cup.</div><div class="wrap bar">
    <a class="logo" href="index.html" aria-label="Sarat Gold Tea home">${wordmark}</a>
    <nav class="nav" aria-label="Main">${nav}</nav>
    <div class="icons"><button data-a="search" aria-label="Search products">${ic("search")}</button>
    <button class="hide-s" data-a="acct" aria-label="Account" title="Account">${ic("user")}</button>
    <button data-a="cart" aria-label="Open cart">${ic("bag")}<span class="badge" id="badge"></span></button>
    <button class="menu-btn" data-a="menu" aria-label="Toggle menu" aria-expanded="false">${ic("menu", 22)}</button></div></div>
    <div id="searchbar"><div class="wrap"><form action="shop.html"><span style="padding-top:2px">${ic("search", 18)}</span><input name="q" placeholder="Search Sarat Gold Tea packs" aria-label="Search products"><button class="btn btn-green" style="padding:8px 18px">Search</button></form></div></div>
    <nav id="mobnav" aria-label="Mobile"><div class="wrap">${nav}<button data-a="acct" id="mobacct">Log in</button></div></nav></header>`);
  const wa = SITE.whatsappUrl ? `<a href="${SITE.whatsappUrl}" aria-label="WhatsApp" style="margin-right:14px">WhatsApp</a>` : "";
  const ig = SITE.instagramUrl ? `<a href="${SITE.instagramUrl}" aria-label="Instagram">Instagram</a>` : "";
  const footerContact = page === "home" ? SITE.company : `${SITE.company}, ${SITE.address}`;
  document.body.insertAdjacentHTML("beforeend", `<footer class="ft"><div class="wrap fg">
    <div><span class="lb">${wordmark}</span><p style="margin-top:16px;max-width:20em">Premium Indian tea for everyday cups of chai.</p><p style="margin-top:14px">${wa}${ig}</p></div>
    <div><h3>Quick links</h3><ul>${links.map(l => `<li><a href="${l[0]}">${l[1]}</a></li>`).join("")}<li><a href="cart.html">Cart</a></li></ul></div>
    <div><h3>Shop</h3><ul><li><a href="shop.html">All products</a></li>${PRODUCTS.map(p => `<li><a href="product.html?slug=${p.slug}">${p.weight}</a></li>`).join("")}</ul></div>
    <div><h3>Contact</h3><p>${footerContact}</p></div></div>
    <section class="policy-footer" aria-labelledby="policy-heading"><div class="wrap"><h2 id="policy-heading">Policies</h2><div class="policy-list">
      <details id="privacy"><summary>Privacy Policy</summary><p>Your personal information will be used only to respond to enquiries and provide customer support.</p></details>
      <details id="terms"><summary>Terms &amp; Conditions</summary><p>All orders are subject to product availability and confirmation by our company. Prices and product details may change.</p></details>
      <details id="refunds"><summary>Return &amp; Refund Policy</summary><p>If you receive a damaged, incorrect or defective product, contact us with your order details for assistance.</p></details>
      <details id="shipping"><summary>Shipping Policy</summary><p>Delivery availability, charges and estimated timelines will be communicated during order confirmation.</p></details>
    </div></div></section>
    <div class="fb"><div class="wrap"><p>© ${new Date().getFullYear()} ${SITE.company}. All rights reserved.</p><ul><li><a href="#privacy">Privacy Policy</a></li><li><a href="#terms">Terms and Conditions</a></li><li><a href="#refunds">Return and Refund Policy</a></li><li><a href="#shipping">Shipping Policy</a></li></ul></div></div></footer>
    <div id="drawer" aria-hidden="true"><div class="ov" data-a="closecart"></div><aside role="dialog" aria-label="Shopping cart"><div class="dh"><h2>Your cart</h2><button data-a="closecart" aria-label="Close cart">${ic("x", 22)}</button></div><div id="dbody" style="display:contents"></div></aside></div>
    <div id="modal" data-a="closemodal"><div class="mbox" role="dialog" aria-modal="true" aria-label="Log in"><button class="x" data-a="closemodal" aria-label="Close">${ic("x")}</button>${wordmark}<h2>Log in to continue</h2><p>Please log in to place your order.</p><a class="btn btn-green btn-block" href="login.html?next=shop.html">Continue with Google</a></div></div>
    <div id="login-notice" role="status"><span>Welcome to Sarat Gold Tea</span><a href="login.html?next=shop.html">Log in</a><button type="button" data-a="dismisslogin" aria-label="Dismiss login notification">×</button></div>`r`n    <div id="toast" role="status"></div>
    <button class="back-top" data-a="top" aria-label="Back to top">${ic("up", 18)}</button>
    <div class="site-loader" id="site-loader" aria-label="Loading Sarat Gold Tea"><span class="loader-mark">S</span><span class="loader-line"></span></div>`);
}
const authFormStyle = `style="display:grid;gap:14px;margin-top:22px;text-align:left"`;

/* ---------- page rendering ---------- */
let shop = { cat: "All", sort: "featured" }, pd = { img: 0, qty: 1 }, packagingIndex = 0, packagingTimer = null;
function showPack(index) {
  const slides = document.querySelectorAll(".pack-slide"), dots = document.querySelectorAll(".pack-dots button");
  if (!slides.length) return;
  packagingIndex = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => { slide.classList.toggle("is-active", i === packagingIndex); slide.setAttribute("aria-hidden", i !== packagingIndex); });
  dots.forEach((dot, i) => { if (i === packagingIndex) dot.setAttribute("aria-current", "true"); else dot.removeAttribute("aria-current"); });
}
function startPackRotation() {
  const carousel = $(".pack-carousel"), slides = [...document.querySelectorAll(".pack-slide")];
  if (!carousel || slides.length !== 4) return;
  const dots = [...carousel.querySelectorAll(".pack-dots button")];
  ["Show 1 kilogram pack", "Show 500 gram pack", "Show 250 gram pack", "Show all three packs"].forEach((label, i) => dots[i].setAttribute("aria-label", label));
  showPack(0);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const resume = () => { clearInterval(packagingTimer); packagingTimer = setInterval(() => showPack(packagingIndex + 1), 4000); };
  const pause = () => clearInterval(packagingTimer);
  carousel.addEventListener("mouseenter", pause); carousel.addEventListener("mouseleave", resume);
  carousel.addEventListener("focusin", pause); carousel.addEventListener("focusout", e => { if (!carousel.contains(e.relatedTarget)) resume(); });
  resume();
}

function render() {
  $("#badge").textContent = count() || "";
  $("#mobacct").textContent = user ? "Log out" : "Log in";
  const st = subtotal();
  $("#dbody").innerHTML = cart.length ? `<div class="db">${linesHTML()}</div><div class="df"><div class="tot"><span>Subtotal</span><span>${st === null ? "To be confirmed" : money(st)}</span></div><p>Shipping is calculated at checkout.</p><button class="btn btn-gold btn-block" data-a="checkout">Proceed to Checkout</button><a class="btn btn-out btn-block" href="cart.html">View full cart</a></div>`
    : `<div class="dempty">${ic("bag", 40)}<p>Your cart is empty. Add a pack to get started.</p><a class="btn btn-green" href="shop.html">Browse tea</a></div>`;
  if (page === "home" && $("#grid")) $("#grid").innerHTML = PRODUCTS.map(cardHTML).join("");
  if (page === "shop") renderShop();
  if (page === "product") renderProduct();
  if (page === "cart") renderCart();
  if (page === "login") renderLogin();
}

function renderShop() {
  const q = (params.get("q") || "").toLowerCase();
  let list = PRODUCTS.filter(p => (shop.cat === "All" || p.category === shop.cat) && `${p.name} ${p.weight} ${p.short}`.toLowerCase().includes(q));
  if (shop.sort !== "featured") { const v = n => n === null ? Infinity : shop.sort === "low" ? n : -n; list = [...list].sort((a, b) => v(a.price) - v(b.price)); }
  $("#grid").innerHTML = list.length ? list.map(cardHTML).join("") : `<div class="empty" style="grid-column:1/-1"><p>No packs match your search. Try a different word or clear the filters.</p><a class="btn btn-green" style="margin-top:20px" href="shop.html">Clear search</a></div>`;
  document.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.s === shop.cat));
}

function renderProduct() {
  const p = find(params.get("slug"));
  if (!p) { $("#pd").innerHTML = `<div class="emptybox"><p>We could not find that product.</p><a class="btn btn-green" href="shop.html">Back to shop</a></div>`; return; }
  document.title = `${p.name} ${p.weight} | Sarat Gold Tea`;
  $("#pd").dataset.slug = p.slug;
  $("#crumb").innerHTML = `<a href="shop.html">Shop</a> / <span style="color:var(--forest)">${p.weight}</span>`;
  $("#pd").innerHTML = `<div>${p.gallery.length ? `<img class="main" src="${p.gallery[pd.img]}" alt="${p.name} ${p.weight} pack"><div class="thumbs">${p.gallery.map((g, i) => `<button data-a="thumb" data-i="${i}" aria-pressed="${pd.img === i}" aria-label="Show image ${i + 1}"><img src="${g}" alt=""></button>`).join("")}</div>` : productVisual(p, "main")}</div>
  <div><h1>${p.name}</h1><p class="w">${p.weight}</p><p class="pr">${money(p.price)}</p><p class="d">${p.description}</p>
  <div class="row"><b style="color:var(--forest)">Quantity</b><div class="qty"><button data-a="pdec" aria-label="Decrease quantity">${ic("minus", 16)}</button><span>${pd.qty}</span><button data-a="pinc" aria-label="Increase quantity">${ic("plus", 16)}</button></div></div>
  <div class="two"><button class="btn btn-green" data-a="padd" data-s="${p.slug}">Add to Cart</button><button class="btn btn-gold" data-a="buy" data-s="${p.slug}" ${p.price === null ? "disabled" : ""}>Buy Now</button></div>${p.price === null ? '<p class="price-note">Price is not set yet. Add to cart is available; checkout needs confirmed pricing.</p>' : ""}</div>`;
}

function renderCart() {
  const st = subtotal();
  $("#cartbox").innerHTML = cart.length ? `<div class="wrap cartgrid"><div class="panel">${linesHTML()}</div><aside class="sum"><h2>Order summary</h2><dl><div><dt>Subtotal</dt><dd><b>${st === null ? "To be confirmed" : money(st)}</b></dd></div><div><dt>Estimated shipping</dt><dd style="opacity:.7">Calculated at checkout</dd></div></dl><button class="btn btn-gold btn-block" data-a="checkout">Proceed to Checkout</button>${user ? "" : '<p class="note">You will be asked to log in first.</p>'}</aside></div>`
    : `<div class="wrap"><div class="emptybox">${ic("bag", 44)}<p>Your cart is empty.</p><a class="btn btn-green" href="shop.html">Browse tea</a></div></div>`;
}

function renderLogin() {
  const m = user?.user_metadata || {};
  if (!supabase) { $("#loginbox").innerHTML = `<h1>Login unavailable</h1><p>Supabase could not be loaded. Check your internet connection and reload.</p>`; return; }
  if (!user) { $("#loginbox").innerHTML = `<h1>Welcome to Sarat Gold Tea</h1><p style="margin-top:8px">Choose a Google account to continue.</p><button class="g-btn" type="button" data-a="google-login"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>Continue with Google</button><p class="note" id="auth-status" role="status">${esc(authMessage)}</p>`; return; }
  if (!profileComplete()) { $("#loginbox").innerHTML = `<h1>Complete your profile</h1><p style="margin-top:8px">Verified as ${esc(user.email)}. Add your details to continue.</p><form id="profile-form" ${authFormStyle}><label>Full name<input class="field" name="full_name" autocomplete="name" required value="${esc(m.full_name)}"></label><label>Contact number<input class="field" type="tel" name="contact_number" autocomplete="tel" inputmode="tel" pattern="[0-9+() -]{10,15}" required value="${esc(m.contact_number)}"></label><label>City PIN code<input class="field" name="pincode" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required value="${esc(m.pincode)}"></label><button class="btn btn-green btn-block" type="submit">Save and continue</button></form><p class="note" id="auth-status" role="status">${esc(authMessage)}</p><button class="btn btn-out btn-block" data-a="logout">Log out</button>`; return; }
  const next = params.get("next") === "shop.html" ? "shop.html" : "shop.html";
  $("#loginbox").innerHTML = `<h1>You’re all set, ${esc(m.full_name)}.</h1><p style="margin-top:8px">Your email is verified and profile is saved.</p><a class="btn btn-green btn-block" style="margin-top:24px" href="${next}">Continue</a><button class="btn btn-out btn-block" style="margin-top:12px" data-a="logout">Log out</button>`;
}

document.addEventListener("submit", async e => {
  if (e.target.id === "profile-form") {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const status = $("#auth-status"); status.textContent = "Saving your details…";
    const profile = { id: user.id, full_name: d.full_name.trim(), contact_number: d.contact_number.trim(), pincode: d.pincode.trim(), updated_at: new Date().toISOString() };
    const { error: profileError } = await supabase.from("profiles").upsert(profile, { onConflict: "id" });
    if (profileError) { authMessage = `Could not save your profile to the database: ${profileError.message}. Please contact support.`; renderLogin(); return; }
    const { data, error } = await supabase.auth.updateUser({ data: { full_name: profile.full_name, contact_number: profile.contact_number, pincode: profile.pincode } });
    if (error) { authMessage = error.message; } else { user = data.user; authMessage = ""; }
    renderLogin();
  }
});

/* ---------- events ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-a]"); if (!b || (b.id === "modal" && e.target !== b)) return;
  const a = b.dataset.a, s = b.dataset.s, p = find(s);
  const go = {
    add: () => { addItem(s); openCart(); },
    cart: openCart, closecart: closeCart, closemodal: () => { $("#modal").classList.remove("open"); }, dismisslogin: () => { $("#login-notice").classList.remove("shown"); },
    logout, acct: () => user ? logout() : (location.href = "login.html?next=shop.html"),
    "google-login": signInWithGoogle,
    inc: () => setQty(s, cart.find(l => l.slug === s).qty + 1), dec: () => setQty(s, cart.find(l => l.slug === s).qty - 1), rm: () => setQty(s, 0),
    checkout: () => requireLogin(() => { closeCart(); toast("Checkout is not built yet. This frontend is ready for payment integration."); }),
    menu: () => { const o = $("#mobnav").classList.toggle("open"); b.setAttribute("aria-expanded", o); },
    top: () => window.scrollTo({ top: 0, behavior: "smooth" }),
    search: () => { $("#searchbar").classList.toggle("open"); $("#searchbar input").focus(); },
    thumb: () => { pd.img = +b.dataset.i; renderProduct(); },
    "pack-prev": () => showPack(packagingIndex - 1), "pack-next": () => showPack(packagingIndex + 1), "pack-dot": () => showPack(+b.dataset.i),
    pinc: () => { pd.qty = Math.min(99, pd.qty + 1); renderProduct(); }, pdec: () => { pd.qty = Math.max(1, pd.qty - 1); renderProduct(); },
    padd: () => { addItem(s, pd.qty); openCart(); },
    buy: () => requireLogin(() => { addItem(s, pd.qty); location.href = "cart.html"; }),
    cat: () => { shop.cat = s; renderShop(); }, filt: () => { const o = $("#filters").classList.toggle("open"); b.setAttribute("aria-expanded", o); }
  };
  go[a] && go[a]();
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeCart(); $("#modal").classList.remove("open"); } });

chrome();
if (page === "shop") {
  const qf = $("#q"); qf.value = params.get("q") || "";
  $("#sort").addEventListener("change", e => { shop.sort = e.target.value; renderShop(); });
}
if (page === "contact") $("#cform").addEventListener("submit", e => { e.preventDefault(); e.target.innerHTML = '<p style="padding:40px 0;text-align:center;font-size:1.1rem;color:var(--forest)">Thank you. This is a demo form, so no message was sent yet.</p>'; });
if (page === "home") $("#newsletter-form").addEventListener("submit", e => {
  e.preventDefault();
  $("#newsletter-status").textContent = "Your email is valid, but the newsletter service is not connected yet, so it was not submitted.";
});

async function start() {
  startPackRotation();
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    user = data.session?.user || null;
    supabase.auth.onAuthStateChange((_event, session) => { user = session?.user || null; if (page === "login") renderLogin(); });
  }
  if (page === "shop" && (!user || !profileComplete())) { goLogin(); return; }
  render();
  if (page !== "login" && !user) {
    try {
      if (!sessionStorage.getItem("sarat-login-prompt-seen")) {
        sessionStorage.setItem("sarat-login-prompt-seen", "1");
        setTimeout(() => $("#login-notice").classList.add("shown"), 700);
      }
    } catch {}
  }
}
start();
const revealTargets = document.querySelectorAll("main section:not(.hero), .card");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("is-visible"); revealObserver.unobserve(entry.target); }
  }), { threshold: 0.12 });
  revealTargets.forEach(el => { el.classList.add("reveal"); revealObserver.observe(el); });
} else revealTargets.forEach(el => el.classList.add("is-visible"));

const backTop = $(".back-top");
window.addEventListener("scroll", () => backTop.classList.toggle("shown", window.scrollY > 520), { passive: true });
window.addEventListener("load", () => setTimeout(() => $("#site-loader").classList.add("loaded"), 220), { once: true });
setTimeout(() => $("#site-loader").classList.add("loaded"), 1400);
})();

