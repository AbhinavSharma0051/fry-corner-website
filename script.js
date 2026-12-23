// Owner's WhatsApp number with country code, e.g. "91XXXXXXXXXX"
const PHONE = "919758794900";
const buttons = document.querySelectorAll("[data-f]");
buttons.forEach(b => {
  b.setAttribute("aria-pressed", b.dataset.f === "all");
  b.onclick = () => {
    buttons.forEach(x => x.setAttribute("aria-pressed", x === b));
    document.querySelectorAll("article").forEach(a => a.hidden = b.dataset.f !== "all" && a.dataset.g !== b.dataset.f);
  };
});
const form = document.getElementById("order");
if (form) form.onsubmit = e => {
  e.preventDefault();
  const v = id => document.getElementById(id).value;
  const text = `Hi, I am ${v("name")}. Flavour: ${v("flavour")}. ${v("msg")}`;
  window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`, "_blank");
};

const hero = document.querySelector(".hero");
if (hero) for (let i = 0; i < 14; i++) {
  const s = document.createElement("span");
  s.className = "fry"; s.setAttribute("aria-hidden", "true");
  s.style.left = Math.random() * 100 + "%";
  s.style.animationDuration = 4 + Math.random() * 5 + "s";
  s.style.animationDelay = -Math.random() * 8 + "s";
  hero.append(s);
}
const seen = new IntersectionObserver(list => list.forEach(x => {
  if (x.isIntersecting) { x.target.classList.remove("wait"); seen.unobserve(x.target); }
}));
document.querySelectorAll("article").forEach(a => { a.classList.add("wait"); seen.observe(a); });

// Price popup: same prices for every flavour
const SIZES = [["Small", 60], ["Medium", 80], ["Large", 120]];
const pop = document.createElement("dialog");
pop.id = "prices";
pop.setAttribute("aria-labelledby", "pop-name");
pop.innerHTML = `<button class="x" aria-label="Close">×</button><img alt=""><h2 id="pop-name"></h2>
<div class="tubs"><em class="glide" aria-hidden="true"></em>${SIZES.map(([s, p], i) => `<button class="tub t${i}" aria-pressed="false" data-s="${s}" data-p="${p}"><i></i><b>${s}</b><span>₹${p}</span></button>`).join("")}</div>
<a class="btn" target="_blank" rel="noopener"></a>`;
document.body.append(pop);
const order = pop.querySelector("a");
function pick(tub) {
  pop.querySelector(".glide").style.transform = `translateX(calc(${SIZES.findIndex(s => s[0] === tub.dataset.s)} * (100% + 10px)))`;
  pop.querySelectorAll(".tub").forEach(t => t.setAttribute("aria-pressed", t === tub));
  const name = pop.querySelector("h2").textContent;
  order.textContent = `Order ${tub.dataset.s.toLowerCase()} for ₹${tub.dataset.p}`;
  order.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(`Hi, I would like a ${tub.dataset.s} ${name}${pop.classList.contains("sip") ? "" : " fries"} (₹${tub.dataset.p}).`)}`;
}
function openPrices(card) {
  const drink = card.classList.contains("drink");
  pop.classList.toggle("sip", drink);
  pop.querySelectorAll(".tub").forEach((t, i) => {
    t.dataset.p = drink ? [40, 50, 70][i] : SIZES[i][1];
    t.querySelector("span").textContent = `₹${t.dataset.p}`;
  });
  pop.querySelector("img").src = card.querySelector("img").src;
  pop.querySelector("h2").textContent = card.querySelector("h3").textContent;
  pick(pop.querySelector(".t1"));
  pop.showModal();
}
document.querySelectorAll("article, .drink").forEach(a => { a.tabIndex = 0; a.setAttribute("aria-haspopup", "dialog"); });
document.addEventListener("click", e => {
  const card = e.target.closest("article, .drink");
  if (card) openPrices(card);
});
document.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("article, .drink")) { e.preventDefault(); openPrices(e.target); }
});
pop.onclick = e => {
  const tub = e.target.closest(".tub");
  if (tub) pick(tub);
  if (e.target === pop || e.target.closest(".x")) pop.close();
};
// the outline follows the pointer and keyboard focus too
pop.querySelectorAll(".tub").forEach(t => { t.onpointerenter = t.onfocus = () => pick(t); });

// Combo tub: exactly 3 flavours for ₹200
const picks = [...document.querySelectorAll(".chips input")];
const send = document.getElementById("combo-order");
const drinkBox = document.getElementById("cdrink"), sizeBox = document.getElementById("csize");
function updateCombo() {
  if (!send) return;
  const chosen = picks.filter(p => p.checked).map(p => p.value);
  picks.forEach(p => p.disabled = !p.checked && chosen.length === 3);
  document.getElementById("count").textContent = `${chosen.length} of 3 flavours chosen`;
  send.hidden = chosen.length !== 3;
  const drink = drinkBox.value;
  const total = 200 + (drink ? Number(sizeBox.value) : 0);
  const extra = drink ? ` With a ${sizeBox.selectedOptions[0].text.split(" ")[0].toLowerCase()} ${drink}.` : "";
  sizeBox.disabled = !drink;
  send.textContent = `Order combo for ₹${total}`;
  send.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(`Hi, I would like a combo tub: ${chosen.join(", ")}.${extra} Total ₹${total}.`)}`;
}
picks.forEach(p => p.onchange = updateCombo);
if (send) drinkBox.onchange = sizeBox.onchange = updateCombo;
document.querySelectorAll("[data-combo]").forEach(b => b.onclick = () => {
  const names = b.dataset.combo.split("|");
  picks.forEach(p => { p.checked = names.includes(p.value); p.disabled = false; });
  drinkBox.value = b.dataset.drink;
  sizeBox.value = "50";
  updateCombo();
  send.scrollIntoView({ behavior: "smooth", block: "center" });
});
updateCombo();
