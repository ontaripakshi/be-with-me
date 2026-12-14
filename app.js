/* No private details in this file: the repository is public.
   The topic and WhatsApp number arrive once, through the private link
   (.../#t=TOPIC&w=NUMBER), and are then remembered on the phone. */
function loadSettings() {
  const link = new URLSearchParams(location.hash.slice(1));
  const read = (key, name) => {
    let value = link.get(key);
    try {
      if (value) localStorage.setItem(name, value);
      else value = localStorage.getItem(name);
    } catch (e) {}
    return value || "";
  };
  const settings = { NTFY_TOPIC: read("t", "bwmTopic"), WHATSAPP_NUMBER: read("w", "bwmNumber") };
  if (location.hash) history.replaceState(null, "", location.pathname);
  return settings;
}
const CONFIG = loadSettings();

const PATHS = {
  text: {
    icon: "💬", label: "Text me", notify: "She needs you: on text",
    heading: "How should I text you?",
    love: "I love you. I'm right here, and you're going to be alright.",
    options: [
      { icon: "💬", label: "Just text me", text: "Please text me." },
      { icon: "🎈", label: "Distract me", text: "Please text me and distract me." },
      { icon: "😂", label: "Send me memes", text: "Please send me memes." },
      { icon: "🤍", label: "Whatever you like", text: "Text me whatever you like. I just want you there." }
    ]
  },
  call: {
    icon: "📞", label: "Call me", notify: "She needs you: on call",
    heading: "What should our call be?",
    love: "I love you so much. You're not alone, I'm with you.",
    options: [
      { icon: "🤫", label: "Stay on call, no talking", text: "Please stay on a call with me. No talking needed." },
      { icon: "💭", label: "Talk about anything else", text: "Please call me and talk about anything else." },
      { icon: "🌙", label: "Sleep with me on call", text: "Please stay on a call with me while I sleep." },
      { icon: "🧱", label: "Do an activity with me", text: "Please call me and do an activity with me." }
    ]
  },
  space: {
    icon: "🌿", label: "Not okay, need space", note: "Space is okay, no guilt",
    notify: "She needs you: just letting you know",
    text: "I'm not okay and I need some space. Just letting you know."
  }
};

const QUICK_MESSAGE = "I'm having a hard moment and I'd like you close. Please call or message me when you see this.";

const $ = (id) => document.getElementById(id);
let chosen = {};    // what she picked, ready to send
let pending = null; // the message being sent, kept for retry
let busy = false;

function show(name, push = true) {
  document.querySelectorAll(".screen").forEach(s => s.hidden = s.id !== name);
  if (push) history.pushState({ name }, "");
  window.scrollTo(0, 0);
}

function card(item, onTap) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "card";
  b.innerHTML = `<span class="icon" aria-hidden="true">${item.icon}</span><span><span class="label">${item.label}</span>${item.note ? `<span class="note">${item.note}</span>` : ""}</span>`;
  b.addEventListener("click", onTap);
  return b;
}

function pickPath(path) {
  if (!path.options) return review(path.text, path.notify);
  $("optionsTitle").textContent = path.heading;
  $("optionsLove").textContent = path.love;
  $("optionCards").replaceChildren(...path.options.map(o => card(o, () => review(o.text, path.notify))));
  show("options");
}

function review(message, title) {
  chosen = { message, title };
  $("preview").textContent = message;
  setWhatsApp($("waReview"), message);
  show("review");
}

// With no number saved, WhatsApp opens and lets her pick the chat
function setWhatsApp(el, message) {
  el.href = `https://wa.me/${CONFIG.WHATSAPP_NUMBER.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

async function send(message, title) {
  if (busy) return;
  pending = { message, title };
  if (!CONFIG.NTFY_TOPIC) {
    $("errorText").textContent = "This phone isn't set up yet. Open the private link he sent you, then try again.";
    setWhatsApp($("waError"), message);
    show("error");
    return;
  }
  busy = true;
  show("sending", false);
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 12000);
  try {
    // JSON publishing keeps the request simple and allows any characters
    const res = await fetch("https://ntfy.sh/", {
      method: "POST",
      body: JSON.stringify({ topic: CONFIG.NTFY_TOPIC, title, message, priority: 5, tags: ["heart"] }),
      signal: stop.signal
    });
    if (!res.ok) throw new Error(res.status);
    $("sentTitle").textContent = "Sent. He's with you.";
    $("sentText").textContent = message;
    show("sent");
  } catch (err) {
    $("errorText").textContent = !navigator.onLine
      ? "Your phone seems to be offline. Turn on Wi-Fi or mobile data, then try again."
      : "It didn't go through. That's not your fault. Please try again.";
    setWhatsApp($("waError"), message);
    show("error");
  } finally {
    clearTimeout(timer);
    busy = false;
  }
}

$("pathCards").append(...Object.values(PATHS).map(p => card(p, () => pickPath(p))));
$("quick").addEventListener("click", () => send(QUICK_MESSAGE, "She needs you"));
$("sendBtn").addEventListener("click", () => send(chosen.message, chosen.title));
$("retryBtn").addEventListener("click", () => send(pending.message, pending.title));
document.querySelectorAll("[data-home]").forEach(b => b.addEventListener("click", () => show("home")));
document.querySelectorAll("[data-back]").forEach(b => b.addEventListener("click", () => history.back()));

history.replaceState({ name: "home" }, "");
window.addEventListener("popstate", e => show(e.state ? e.state.name : "home", false));

// A quiet "she opened the app" note, at most once every 10 minutes
async function tellHimSheOpened() {
  if (!CONFIG.NTFY_TOPIC || document.visibilityState !== "visible") return;
  let last = 0;
  try { last = Number(localStorage.getItem("openedAt")) || 0; } catch (e) {}
  if (Date.now() - last < 10 * 60 * 1000) return;
  try { localStorage.setItem("openedAt", Date.now()); } catch (e) {}
  try {
    const res = await fetch("https://ntfy.sh/", {
      method: "POST",
      body: JSON.stringify({ topic: CONFIG.NTFY_TOPIC, title: "She opened the app", message: "Nothing sent yet. She may want you nearby.", priority: 3, tags: ["eyes"] })
    });
    if (!res.ok) throw new Error(res.status);
  } catch (e) {
    try { localStorage.removeItem("openedAt"); } catch (err) {}
  }
}
document.addEventListener("visibilitychange", tellHimSheOpened);
tellHimSheOpened();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
