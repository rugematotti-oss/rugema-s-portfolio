// Config: set these to your own values.
const CHAT_URL = "https://rugema-s-portfolio.onrender.com/chat";

document.getElementById("year").textContent = new Date().getFullYear();

// Contact form: Formspree free tier needs FormData, with no explicit Content-Type.
const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  status.className = "";
  status.textContent = "Sending…";
  try {
    const res = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    status.className = "is-ok";
    status.textContent = "Message sent. I will reply soon.";
  } catch {
    status.className = "is-err";
    status.textContent = "The message was not sent. Check your connection and try again, or email me directly.";
  }
});

// Chat widget: talks to the Flask proxy, never to Groq directly.
const toggle = document.getElementById("chat-toggle");
const panel = document.getElementById("chat");
const log = document.getElementById("chat-log");
const chatForm = document.getElementById("chat-form");
const input = document.getElementById("chat-input");

toggle.addEventListener("click", () => {
  const open = panel.hidden;
  panel.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  if (open) input.focus();
});

function addMsg(text, who) {
  const p = document.createElement("p");
  p.className = "chat__msg chat__msg--" + who;
  p.textContent = text;
  log.appendChild(p);
  log.scrollTop = log.scrollHeight;
  return p;
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = input.value.trim();
  if (!message) return;
  addMsg(message, "me");
  input.value = "";
  const wait = addMsg("Thinking…", "bot");
  try {
    const res = await fetch(CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: cbHistory })
    });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    wait.textContent = data.reply || data.response || data.message || "No answer came back.";
  } catch {
    wait.textContent = "The assistant is offline right now. Render’s free tier can take a minute to wake up, so try again shortly.";
  }
});