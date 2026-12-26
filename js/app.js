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
const priceHTML = p => p.price === null ? money(null) : `${money(p.price)}${p.mrp && p.mrp > p.price ? ` <del>${money(p.mrp)}</del><span class="discount-badge">${Math.round((p.mrp - p.price) / p.mrp * 100)}% OFF</span>` : ""}`;
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const wordmark = `<span class="wordmark"><span>SARAT</span><small>GOLD TEA</small></span>`;
const supabase = window.supabase?.createClient("https://wyjizhrrggqgekulubra.supabase.co", "sb_publishable_W1Thztzue04x9EClfLf8qw_fy_T0dkJ");
const productVisual = (p, cls = "") => p.image
  ? `<img${cls ? ` class="${cls}"` : ""} src="${p.image}" alt="${p.name} ${p.weight} pack" loading="lazy" decoding="async">`
  : `<div class="image-needed" role="img" aria-label="Product photo needed for ${p.name} ${p.weight}"><span>Product photo needed</span><small>${p.weight}</small></div>`;
const find = s => PRODUCTS.find(p => p.slug === s);
const BULK_FORMATS = [{ value: "24 × 1 kg pouches", label: "24 packs × 1 kg" }, { value: "96 × 250 g pouches", label: "96 packs × 250 g" }, { value: "48 × 500 g pouches", label: "48 packs × 500 g" }];
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const store = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };

let cart = load("sarat-gold-cart", []).filter(l => find(l.slug)).map(l => ({ ...l, format: l.format || (l.slug === "sarat-gold-tea-24kg-bulk" ? BULK_FORMATS[0].value : "") }));
let user = null;
let authMessage = "";
const page = document.body.dataset.page;
const params = new URLSearchParams(location.search);

const count = () => cart.reduce((n, l) => n + l.qty, 0);
const originalSubtotal = () => { let t = 0; for (const l of cart) { const p = find(l.slug); const regularPrice = p.mrp ?? p.price; if (regularPrice === null) return null; t += regularPrice * l.qty; } return t; };
const offerDiscount = () => cart.reduce((discount, l) => { const p = find(l.slug); return discount + (p.price === null ? 0 : Math.max(0, (p.mrp ?? p.price) - p.price) * l.qty); }, 0) + Math.floor((cart.find(x => x.slug === "sarat-gold-tea-1kg")?.qty || 0) / 2) * 37;
const subtotal = () => { const t = originalSubtotal(); return t === null ? null : t - offerDiscount(); };
const platformFee = () => cart.length ? 10 : 0;
const total = () => { const t = subtotal(); return t === null ? null : t + platformFee(); };
const toast = msg => { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove("show"), 2600); };

/* ---------- cart + auth actions ---------- */
function addItem(slug, qty = 1, format = "") { if (slug === "sarat-gold-tea-24kg-bulk") format = format || BULK_FORMATS[0].value; else format = ""; const l = cart.find(x => x.slug === slug && (x.format || "") === format); l ? l.qty = Math.min(99, l.qty + qty) : cart.push({ slug, qty, ...(format ? { format } : {}) }); changed(); }
function setQty(slug, q, format = "") { const l = cart.find(x => x.slug === slug && (x.format || "") === format); if (!l) return; if (q < 1) cart = cart.filter(x => x !== l); else l.qty = Math.min(99, q); changed(); }
function logout() { if (supabase) supabase.auth.signOut(); user = null; changed(); }
async function signInWithGoogle() {
  if (!supabase) { authMessage = "Sign-in is unavailable. Please reload and try again."; renderLogin(); return; }
  const requestedNext = params.get("next");
  const next = ["cart.html", "checkout.html", "shop.html", "index.html"].includes(requestedNext) ? requestedNext : "cart.html";
  const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/login.html?next=${encodeURIComponent(next)}` } });
  if (error) { authMessage = error.message; renderLogin(); }
}
function goLogin(next = "cart.html") { location.href = `login.html?next=${encodeURIComponent(next)}`; }
const openCart = () => $("#drawer").classList.add("open");
const closeCart = () => $("#drawer").classList.remove("open");

function changed() { store("sarat-gold-cart", cart); render(); }

/* ---------- html builders ---------- */
const linesHTML = () => `<ul class="lines">${cart.map(l => { const p = find(l.slug); return `<li>
  <a href="product.html?slug=${p.slug}">${p.image ? `<img src="${p.image}" alt="${p.name} ${p.weight} pack">` : `<span class="cart-photo-placeholder" aria-label="Product photo needed">Photo needed</span>`}</a>
  <div class="in"><div class="t"><div><b>${p.name}</b><small>${p.weight}</small>${l.format ? `<small class="cart-format">${esc(l.format)}</small>` : ""}</div>
  <button class="rm" data-a="rm" data-s="${p.slug}" data-fmt="${esc(l.format || "")}" aria-label="Remove ${p.weight} pack">${ic("trash", 18)}</button></div>
  <div class="b"><div class="qty"><button data-a="dec" data-s="${p.slug}" data-fmt="${esc(l.format || "")}" aria-label="Decrease quantity">${ic("minus", 14)}</button><span>${l.qty}</span><button data-a="inc" data-s="${p.slug}" data-fmt="${esc(l.format || "")}" aria-label="Increase quantity">${ic("plus", 14)}</button></div>
  <strong>${p.price === null ? money(null) : money(p.price * l.qty - (p.slug === "sarat-gold-tea-1kg" ? Math.floor(l.qty / 2) * 37 : 0))}</strong></div></div></li>`; }).join("")}</ul>`;

const cardHTML = p => `<article class="card" data-slug="${p.slug}"><a class="im" href="product.html?slug=${p.slug}">${productVisual(p)}</a>
  <div class="bd"><h3>${p.name}</h3><p class="w">${p.weight}</p><p class="s">${p.short}</p><p class="pr">${priceHTML(p)}</p>
  <div class="acts"><button class="btn btn-green" data-a="add" data-s="${p.slug}">${ic("bag", 16)}Add to Cart</button><a class="btn btn-out" href="product.html?slug=${p.slug}">View Details</a></div></div></article>`;

function chrome() {
  const links = [["index.html", "Home", "home"], ["shop.html", "Shop", "shop"], ["about.html", "About Us", "about"], ["contact.html", "Contact Us", "contact"]];
  const nav = links.map(l => `<a href="${l[0]}" class="${l[2] === page || (page === "product" && l[2] === "shop") ? "on" : ""}">${l[1]}</a>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `<header class="top"><div class="announcement" aria-label="Sarat Gold Tea updates" aria-live="off"><div class="announcement-track"><div class="announcement-group"><span>Bringing Quality and Happiness to Every Cup.</span><i aria-hidden="true"></i><span>Bold colour and rich aroma in every cup</span><i aria-hidden="true"></i><span>Good chai, good company, one more cup</span><i aria-hidden="true"></i></div><div class="announcement-group" aria-hidden="true"><span>Bringing Quality and Happiness to Every Cup.</span><i aria-hidden="true"></i><span>Bold colour and rich aroma in every cup</span><i aria-hidden="true"></i><span>Good chai, good company, one more cup</span><i aria-hidden="true"></i></div></div></div><div class="wrap bar">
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

    <div id="toast" role="status"></div>
    <button class="back-top" data-a="top" aria-label="Back to top">${ic("up", 18)}</button>
    <div class="site-loader" id="site-loader" aria-label="Loading Sarat Gold Tea"><div class="brew-scene" aria-hidden="true"><span class="steam steam-one"></span><span class="steam steam-two"></span><span class="steam steam-three"></span><span class="brew-cup"><i></i></span><span class="brew-saucer"></span></div><strong class="loader-title">SARAT GOLD TEA</strong><span class="loader-caption">Steeping a little goodness...</span><span class="loader-line"><i></i></span></div>`);
}
const authFormStyle = `style="display:grid;gap:14px;margin-top:22px;text-align:left"`;

/* ---------- page rendering ---------- */
let shop = { cat: "All", sort: "featured" }, pd = { img: 0, qty: 1, format: "" }, packagingIndex = 0, packagingTimer = null;
function showPack(index) {
  const slides = document.querySelectorAll(".pack-slide"), dots = document.querySelectorAll(".pack-dots button");
  if (!slides.length) return;
  packagingIndex = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => { slide.classList.toggle("is-active", i === packagingIndex); slide.setAttribute("aria-hidden", i !== packagingIndex); });
  dots.forEach((dot, i) => { if (i === packagingIndex) dot.setAttribute("aria-current", "true"); else dot.removeAttribute("aria-current"); });
}
function startOfferCountdown() {
  const clock = $("#offer-countdown");
  if (!clock) return;
  const key = "sarat-exclusive-offer-deadline";
  const cycle = 24 * 60 * 60 * 1000;
  let deadline = Number(load(key, 0));
  if (!Number.isFinite(deadline) || deadline <= Date.now()) {
    deadline = Date.now() + cycle;
    store(key, deadline);
  }
  const update = () => {
    let remaining = deadline - Date.now();
    if (remaining <= 0) {
      deadline = Date.now() + cycle;
      store(key, deadline);
      remaining = cycle;
    }
    const hours = Math.floor(remaining / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    clock.textContent = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };
  update();
  setInterval(update, 1000);
}function startPackRotation() {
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
  const due = total();
  $("#dbody").innerHTML = cart.length ? `<div class="db">${linesHTML()}</div><div class="df"><div class="tot"><span>Estimated total</span><span>${due === null ? "To be confirmed" : money(due)}</span></div><p>Free shipping · includes ${money(10)} platform fee at checkout.</p><button class="btn btn-gold btn-block" data-a="checkout">Proceed to Checkout</button><a class="btn btn-out btn-block" href="cart.html">View full cart</a></div>`
    : `<div class="dempty">${ic("bag", 40)}<p>Your cart is empty. Add a pack to get started.</p><a class="btn btn-green" href="shop.html">Browse tea</a></div>`;
  if (page === "home" && $("#grid")) $("#grid").innerHTML = PRODUCTS.map(cardHTML).join("");
  if (page === "shop") renderShop();
  if (page === "product") renderProduct();
  if (page === "cart") renderCart();
  if (page === "checkout") renderCheckout();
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
  if (p.slug === "sarat-gold-tea-24kg-bulk" && !pd.format) pd.format = BULK_FORMATS[0].value;
  document.title = `${p.name} ${p.weight} | Sarat Gold Tea`;
  $("#pd").dataset.slug = p.slug;
  $("#crumb").innerHTML = `<a href="shop.html">Shop</a> / <span style="color:var(--forest)">${p.weight}</span>`;
  $("#pd").innerHTML = `<div>${p.gallery.length ? `<img class="main" src="${p.gallery[pd.img]}" alt="${p.name} ${p.weight} pack"><div class="thumbs">${p.gallery.map((g, i) => `<button data-a="thumb" data-i="${i}" aria-pressed="${pd.img === i}" aria-label="Show image ${i + 1}"><img src="${g}" alt=""></button>`).join("")}</div>` : productVisual(p, "main")}</div>
  <div><h1>${p.name}</h1><p class="w">${p.weight}</p><p class="pr">${priceHTML(p)}</p><p class="d">${p.description}</p>${p.slug === "sarat-gold-tea-24kg-bulk" ? `<label class="bulk-format-picker" for="bulk-format">Choose your 24 kg pack format<select id="bulk-format">${BULK_FORMATS.map(format => `<option value="${esc(format.value)}" ${pd.format === format.value ? "selected" : ""}>${esc(format.label)}</option>`).join("")}</select><small>Each option contains 24 kg in total.</small></label>` : ""}
  <div class="row"><b style="color:var(--forest)">Quantity</b><div class="qty"><button data-a="pdec" aria-label="Decrease quantity">${ic("minus", 16)}</button><span>${pd.qty}</span><button data-a="pinc" aria-label="Increase quantity">${ic("plus", 16)}</button></div></div>
  <div class="two"><button class="btn btn-green" data-a="padd" data-s="${p.slug}">Add to Cart</button><button class="btn btn-gold" data-a="buy" data-s="${p.slug}" ${p.price === null ? "disabled" : ""}>Buy Now</button></div>${p.price === null ? '<p class="price-note">Price is not set yet. Add to cart is available; checkout needs confirmed pricing.</p>' : ""}</div>`;
}

function renderCart() {
  const st = subtotal();
  const raw = originalSubtotal();
  const discount = offerDiscount();
  const due = total();
  const amount = value => value === null ? "To be confirmed" : money(value);
  $("#cartbox").innerHTML = cart.length ? `<div class="wrap cartgrid"><div class="panel">${linesHTML()}</div><aside class="sum"><h2>Order summary</h2><dl><div><dt>Regular price</dt><dd>${amount(raw)}</dd></div>${discount ? `<div class="offer-saving"><dt>Discounts</dt><dd>−${money(discount)}</dd></div>` : ""}<div><dt>Items subtotal</dt><dd><b>${amount(st)}</b></dd></div><div><dt>Platform fee</dt><dd>${money(platformFee())}</dd></div><div><dt>Shipping</dt><dd>Free</dd></div><div class="cart-total"><dt>Total</dt><dd><b>${amount(due)}</b></dd></div></dl><button class="btn btn-gold btn-block" data-a="checkout">Proceed to Checkout</button>${user ? "" : '<p class="note">Sign in with Google to continue.</p>'}</aside></div>`
    : `<div class="wrap"><div class="emptybox">${ic("bag", 44)}<p>Your cart is empty.</p><a class="btn btn-green" href="shop.html">Browse tea</a></div></div>`;
}

let checkoutLocation = null;
let checkoutStatus = "";
let deliverySaved = false;
let savedDelivery = null;
async function renderCheckout() {
  const box = $("#checkoutbox");
  if (!box) return;
  if (!supabase) { box.innerHTML = '<h2>Checkout unavailable</h2><p>Could not connect to Supabase. Please reload and try again.</p>'; return; }
  if (!user) { box.innerHTML = '<h2>Sign in to continue</h2><p>Your delivery details are saved to your account.</p><button class="btn btn-green" data-a="checkout-login">Continue with Google</button>'; return; }
  if (!cart.length) { box.innerHTML = '<h2>Your cart is empty</h2><a class="btn btn-green" href="shop.html">Browse tea</a>'; return; }
  let profile = {};
  const { data } = await supabase.from("profiles").select("full_name,contact_number,pincode,address,address_method,location_lat,location_lng").eq("id", user.id).maybeSingle();
  profile = data || {};
  const meta = user.user_metadata || {};
  const addressMethod = profile.address_method || "manual";
  checkoutLocation = profile.location_lat != null && profile.location_lng != null ? { lat: profile.location_lat, lng: profile.location_lng } : null;
  const locationDescription = checkoutLocation ? `Location selected · ${Number(checkoutLocation.lat).toFixed(5)}, ${Number(checkoutLocation.lng).toFixed(5)}` : "Use your device location to attach a map link to your delivery details.";
  box.innerHTML = `<h2>Where should we deliver?</h2><p class="checkout-intro">Signed in as ${esc(user.email)}. Add your contact and delivery information below.</p>
    <form id="checkout-form" class="checkout-form">
      <label>Full name<input class="field" name="full_name" autocomplete="name" required maxlength="120" value="${esc(profile.full_name || meta.full_name || user.user_metadata?.name || "")}"></label>
      <label>Contact number<input class="field" name="contact_number" type="tel" inputmode="tel" autocomplete="tel" pattern="[0-9+()\\s-]{7,20}" required maxlength="20" value="${esc(profile.contact_number || meta.contact_number || "")}"></label>
      <label>PIN code<input class="field" name="pincode" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{6}" required maxlength="6" value="${esc(profile.pincode || meta.pincode || "")}"><small>Enter your 6 digit delivery PIN code.</small></label>
      <fieldset class="address-choice"><legend>Address</legend><label class="choice"><input type="radio" name="address_method" value="manual" ${addressMethod === "manual" ? "checked" : ""}> Write address manually</label><label class="choice"><input type="radio" name="address_method" value="location" ${addressMethod === "location" ? "checked" : ""}> Select current location from map</label></fieldset>
      <label id="manual-address-wrap">Delivery address<textarea class="field" name="address" rows="4" maxlength="600" autocomplete="street-address" placeholder="House or flat, street, area, city, state" ${addressMethod === "manual" ? "required" : ""}>${esc(profile.address_method === "manual" ? profile.address || "" : "")}</textarea></label>
      <div id="location-address-wrap" class="location-box" ${addressMethod === "location" ? "" : "hidden"}><p id="location-status">${esc(locationDescription)}</p><button class="btn btn-out" type="button" data-a="current-location">Use current location</button>${checkoutLocation ? `<a class="map-link" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${encodeURIComponent(checkoutLocation.lat + "," + checkoutLocation.lng)}">Open selected location in Google Maps</a>` : ""}<small>Allow location access in your browser. Your coordinates will be saved with this delivery profile.</small></div>
      <p class="checkout-status" id="checkout-status" role="status">${esc(checkoutStatus)}</p><button class="btn btn-gold btn-block" type="submit">Save delivery details</button>
    </form>`;
  if (deliverySaved) renderPaymentOptions();
  const due = total();
  $("#checkout-summary").innerHTML = `<h2>Order summary</h2>${linesHTML()}<dl><div><dt>Items subtotal</dt><dd>${due === null ? "To be confirmed" : money(subtotal())}</dd></div><div><dt>Platform fee</dt><dd>${money(platformFee())}</dd></div><div><dt>Shipping</dt><dd>Free</dd></div><div class="cart-total"><dt>Total</dt><dd><b>${due === null ? "To be confirmed" : money(due)}</b></dd></div></dl>`;
}

function setAddressMode(mode) {
  const manual = $("#manual-address-wrap"), locationBox = $("#location-address-wrap"), field = $("#manual-address-wrap textarea");
  if (!manual || !locationBox) return;
  manual.hidden = mode !== "manual"; locationBox.hidden = mode !== "location"; field.required = mode === "manual";
}

function useCurrentLocation(button) {
  const status = $("#location-status");
  if (!navigator.geolocation) { status.textContent = "Location is not available in this browser. Enter your address manually."; return; }
  button.disabled = true; status.textContent = "Getting your current location…";
  navigator.geolocation.getCurrentPosition(position => {
    checkoutLocation = { lat: position.coords.latitude, lng: position.coords.longitude };
    status.textContent = `Location selected · ${checkoutLocation.lat.toFixed(5)}, ${checkoutLocation.lng.toFixed(5)}`;
    const link = document.createElement("a"); link.className = "map-link"; link.target = "_blank"; link.rel = "noopener"; link.href = `https://www.google.com/maps?q=${encodeURIComponent(checkoutLocation.lat + "," + checkoutLocation.lng)}`; link.textContent = "Open selected location in Google Maps";
    $("#location-address-wrap .map-link")?.remove(); $("#location-address-wrap").insertBefore(link, $("#location-address-wrap small")); button.disabled = false;
  }, error => { status.textContent = error.code === 1 ? "Location permission was denied. Allow access or enter your address manually." : "Could not get your location. Try again or enter your address manually."; button.disabled = false; }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
}

async function submitCheckout(form) {
  const status = $("#checkout-status");
  const values = Object.fromEntries(new FormData(form));
  const locationMode = values.address_method === "location";
  if (locationMode && !checkoutLocation) { status.textContent = "Select your current location before saving."; return; }
  const profile = { id: user.id, full_name: String(values.full_name).trim(), contact_number: String(values.contact_number).trim(), pincode: String(values.pincode).trim(), address: locationMode ? `Current location (${checkoutLocation.lat}, ${checkoutLocation.lng})` : String(values.address).trim(), address_method: values.address_method, location_lat: locationMode ? checkoutLocation.lat : null, location_lng: locationMode ? checkoutLocation.lng : null, updated_at: new Date().toISOString() };
  status.textContent = "Saving your delivery details…";
  const { error } = await supabase.from("profiles").upsert(profile, { onConflict: "id" });
  if (error) { status.textContent = `Could not save your details: ${error.message}. Check that the updated profiles SQL has been run in Supabase.`; return; }
  await supabase.auth.updateUser({ data: { full_name: profile.full_name, contact_number: profile.contact_number, pincode: profile.pincode, address: profile.address, address_method: profile.address_method, location_lat: profile.location_lat, location_lng: profile.location_lng } });
  savedDelivery = profile;
  checkoutStatus = "Delivery details saved. Your order is ready for confirmation.";
  status.textContent = checkoutStatus;
  deliverySaved = true;
  renderPaymentOptions();
}

function renderPaymentOptions() {
  const box = $("#checkoutbox");
  if (!box) return;
  const due = total();
  const hasUpi = Boolean(SITE.upiId && String(SITE.upiId).includes("@"));
  const upiUri = hasUpi ? `upi://pay?${new URLSearchParams({ pa: SITE.upiId, pn: SITE.upiPayeeName || SITE.company, am: due.toFixed(2), cu: "INR", tn: "Sarat Gold Tea order" })}` : "";
  box.innerHTML = `<h2>Choose how to pay</h2><p class="checkout-intro">Delivery details saved. Select a payment option for your ${money(due)} order.</p>
    <div class="payment-options">
      <section class="payment-option"><div><h3>1. Pay directly with UPI</h3><p>Open your UPI app and pay the exact order amount.</p></div>${hasUpi ? `<a class="btn btn-green btn-block" href="${esc(upiUri)}">Open UPI app · ${money(due)}</a><small>Pay to ${esc(SITE.upiId)}</small>` : `<p class="payment-setup-note">UPI payment will be available after the business UPI ID is added in js/products.js.</p>`}</section>
      <section class="payment-option"><div><h3>2. Scan the UPI QR code</h3><p>Scan with any UPI app, then enter the exact order amount shown above.</p></div>${hasUpi ? `<img class="payment-qr" src="${esc(SITE.upiQrImage)}" alt="UPI QR code for ${esc(SITE.upiPayeeName || SITE.company)}" width="220" height="220"><small>Pay ${esc(money(due))} to ${esc(SITE.upiPayeeName || SITE.company)}</small>` : `<p class="payment-setup-note">QR payment will be available after the business UPI ID is added in js/products.js.</p>`}</section>
      ${hasUpi ? `<form id="upi-reference-form" class="payment-option"><div><h3>Submit your UPI payment reference</h3><p>After paying by UPI app or QR, enter the transaction reference or UTR from your app. We’ll verify it before confirming your order.</p></div><label>UPI transaction reference / UTR<input class="field" name="payment_reference" required minlength="6" maxlength="120" autocomplete="off" placeholder="Enter the reference shown in your UPI app"></label><button class="btn btn-gold btn-block" type="submit">Submit payment reference</button><p class="checkout-status" id="payment-submit-status" role="status"></p></form>` : ""}
      <section class="payment-option"><div><h3>3. Cash on delivery</h3><p>Pay in cash when your order arrives.</p></div><button class="btn btn-gold btn-block" type="button" data-a="confirm-cod">Place order with cash on delivery</button><p class="checkout-status" id="cod-status" role="status"></p></section>
    </div>`;
}

async function confirmCashOnDelivery(button) {
  const status = $("#cod-status");
  if (!status) return;
  if (!savedDelivery || !cart.length || total() === null) { status.textContent = "Please save your delivery details again before placing this order."; return; }
  status.textContent = "Placing your cash-on-delivery order…";
  button.disabled = true;
  const order = {
    customer_id: user.id,
    order_total: total(),
    payment_method: "cod",
    payment_reference: null,
    payment_status: "pending",
    order_status: "confirmed",
    items: cart.map(line => { const product = find(line.slug); return { slug: line.slug, name: product.name, weight: product.weight, quantity: line.qty, format: line.format || "", unit_price: product.price }; }),
    delivery_details: savedDelivery
  };
  const { data, error } = await supabase.from("orders").insert(order).select("id").single();
  if (error) {
    status.textContent = `Could not place the order: ${error.message}. Run the updated supabase-orders.sql in Supabase and try again.`;
    button.disabled = false;
    return;
  }
  cart = [];
  store("sarat-gold-cart", cart);
  $("#badge").textContent = "";
  $("#checkoutbox").innerHTML = `<h2>Order successful</h2><p class="checkout-intro">Your cash-on-delivery order has been placed. Please pay ${money(order.order_total)} when it arrives.</p><div class="payment-option"><p><b>Order ID:</b> ${esc(data.id)}</p><p><b>Order status:</b> Confirmed</p><p><b>Payment:</b> Cash on delivery</p><p><b>Amount due on delivery:</b> ${money(order.order_total)}</p></div>`;
}

async function submitUpiReference(form) {
  const status = $("#payment-submit-status");
  const reference = String(new FormData(form).get("payment_reference") || "").trim();
  if (!reference || reference.length < 6) { status.textContent = "Enter the transaction reference from your UPI app."; return; }
  if (!savedDelivery || !cart.length || total() === null) { status.textContent = "Please save your delivery details again before submitting payment."; return; }
  const button = form.querySelector('button[type="submit"]');
  status.textContent = "Submitting your reference…";
  button.disabled = true;
  const order = {
    customer_id: user.id,
    order_total: total(),
    payment_method: "upi",
    payment_reference: reference,
    payment_status: "pending",
    order_status: "pending_verification",
    items: cart.map(line => { const product = find(line.slug); return { slug: line.slug, name: product.name, weight: product.weight, quantity: line.qty, format: line.format || "", unit_price: product.price }; }),
    delivery_details: savedDelivery
  };
  const { data, error } = await supabase.from("orders").insert(order).select("id").single();
  if (error) {
    status.textContent = `Could not submit the reference: ${error.message}. Confirm that supabase-orders.sql has been run in Supabase.`;
    button.disabled = false;
    return;
  }
  $("#checkoutbox").innerHTML = `<h2>Order pending verification</h2><p class="checkout-intro">We received your UPI transaction reference. We’ll verify the payment before confirming the order.</p><div class="payment-option"><p><b>Order reference:</b> ${esc(data.id)}</p><p><b>Payment status:</b> Pending verification</p><p><b>UPI transaction reference:</b> ${esc(reference)}</p><p><b>Order total:</b> ${money(order.order_total)}</p></div>`;
}

function renderLogin() {
  if (!supabase) { $("#loginbox").innerHTML = `<h1>Login unavailable</h1><p>Sign-in is unavailable right now. Please reload and try again.</p>`; return; }
  const requestedNext = params.get("next");
  const next = ["cart.html", "checkout.html", "shop.html", "index.html"].includes(requestedNext) ? requestedNext : "cart.html";
  if (!user) {
    $("#loginbox").innerHTML = `<h1>Welcome to Sarat Gold Tea</h1><p style="margin-top:8px">Continue with your Google account to access your order.</p><button class="g-btn" type="button" data-a="google-login"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.9 6-15z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.7-5.1c-1.8 1.2-4.1 1.9-6.8 1.9-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.8 27.8a12 12 0 0 1 0-7.6V15H5.9a20 20 0 0 0 0 17.1z"/><path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.9-5.9A19.6 19.6 0 0 0 24 4 20 20 0 0 0 5.9 15l6.9 5.2c1.6-4.7 6-8.1 11.2-8.1z"/></svg>Continue with Google</button><p class="note" id="auth-status" role="status">${esc(authMessage)}</p>`;
    return;
  }
  $("#loginbox").innerHTML = `<h1>You’re signed in</h1><p style="margin-top:8px">Signed in as ${esc(user.email)}.</p><a class="btn btn-green btn-block" style="margin-top:24px" href="${next}">Continue</a><button class="btn btn-out btn-block" style="margin-top:12px" data-a="logout">Log out</button>`;
}

/* ---------- events ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const a = b.dataset.a, s = b.dataset.s, p = find(s);
  const go = {
    add: () => { addItem(s); openCart(); },
    "offer-add": () => { addItem("sarat-gold-tea-1kg", 2); openCart(); },
    cart: openCart, closecart: closeCart,
    logout, acct: () => user ? logout() : goLogin("cart.html"),
    "google-login": signInWithGoogle,

    inc: () => setQty(s, cart.find(l => l.slug === s && (l.format || "") === (b.dataset.fmt || "")).qty + 1, b.dataset.fmt || ""), dec: () => setQty(s, cart.find(l => l.slug === s && (l.format || "") === (b.dataset.fmt || "")).qty - 1, b.dataset.fmt || ""), rm: () => setQty(s, 0, b.dataset.fmt || ""),
    checkout: () => { closeCart(); if (!user) goLogin("checkout.html"); else location.href = "checkout.html"; },
    "checkout-login": () => signInWithGoogle(),
    "confirm-cod": () => confirmCashOnDelivery(b),
    "current-location": () => useCurrentLocation(b),
    menu: () => { const o = $("#mobnav").classList.toggle("open"); b.setAttribute("aria-expanded", o); },
    top: () => window.scrollTo({ top: 0, behavior: "smooth" }),
    search: () => { $("#searchbar").classList.toggle("open"); $("#searchbar input").focus(); },
    thumb: () => { pd.img = +b.dataset.i; renderProduct(); },
    "pack-prev": () => showPack(packagingIndex - 1), "pack-next": () => showPack(packagingIndex + 1), "pack-dot": () => showPack(+b.dataset.i),
    pinc: () => { pd.qty = Math.min(99, pd.qty + 1); renderProduct(); }, pdec: () => { pd.qty = Math.max(1, pd.qty - 1); renderProduct(); },
    padd: () => { addItem(s, pd.qty, pd.format); openCart(); },
    buy: () => { addItem(s, pd.qty, pd.format); if (!user) goLogin("cart.html"); else location.href = "cart.html"; },
    cat: () => { shop.cat = s; renderShop(); }, filt: () => { const o = $("#filters").classList.toggle("open"); b.setAttribute("aria-expanded", o); }
  };
  go[a] && go[a]();
});
document.addEventListener("change", e => { if (e.target.id === "bulk-format") pd.format = e.target.value; });
document.addEventListener("change", e => { if (e.target.name === "address_method") setAddressMode(e.target.value); });
document.addEventListener("submit", e => { if (e.target.id === "checkout-form") { e.preventDefault(); submitCheckout(e.target); } });
document.addEventListener("submit", e => { if (e.target.id === "upi-reference-form") { e.preventDefault(); submitUpiReference(e.target); } });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });

chrome();
const loaderStartedAt = Date.now();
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
  startOfferCountdown();
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    user = data.session?.user || null;
    supabase.auth.onAuthStateChange((_event, session) => { user = session?.user || null; if (page === "login") renderLogin(); });
  }
  render();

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
window.addEventListener("load", () => setTimeout(() => $("#site-loader").classList.add("loaded"), Math.max(0, 850 - (Date.now() - loaderStartedAt))), { once: true });
setTimeout(() => $("#site-loader").classList.add("loaded"), 5000);
})();
