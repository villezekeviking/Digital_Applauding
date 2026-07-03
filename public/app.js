// Frontend logic for Digital Applauding
const eventSelect = document.getElementById("eventSelect");
const sessionSelect = document.getElementById("sessionSelect");
const applause = document.getElementById("applause");
const results = document.getElementById("results");
const netScoreEl = document.getElementById("netScore");
const totalClapsEl = document.getElementById("totalClaps");
const toast = document.getElementById("toast");

let resultsTimer = null;

async function loadEvents() {
  const res = await fetch("/api/events");
  const events = await res.json();
  eventSelect.innerHTML =
    '<option value="">Select an event</option>' +
    events.map((e) => `<option value="${e.EventId}">${e.Name}</option>`).join("");
}

async function loadSessions(eventId) {
  const res = await fetch(`/api/events/${eventId}/sessions`);
  const sessions = await res.json();
  sessionSelect.innerHTML =
    '<option value="">Select a session</option>' +
    sessions
      .map((s) => `<option value="${s.SessionId}">${s.Name}</option>`)
      .join("");
  sessionSelect.disabled = false;
}

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => (toast.hidden = true), 1500);
}

async function sendApplause(value) {
  const sessionId = parseInt(sessionSelect.value, 10);
  if (!sessionId) return;
  const res = await fetch("/api/applause", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, value }),
  });
  if (res.ok) {
    showToast("Thanks for your feedback!");
    loadResults();
  } else {
    showToast("Something went wrong.");
  }
}

async function loadResults() {
  const sessionId = parseInt(sessionSelect.value, 10);
  if (!sessionId) return;
  const res = await fetch(`/api/sessions/${sessionId}/results`);
  const data = await res.json();
  netScoreEl.textContent = data.summary.NetScore;
  totalClapsEl.textContent = data.summary.TotalClaps;
}

eventSelect.addEventListener("change", () => {
  applause.hidden = true;
  results.hidden = true;
  sessionSelect.value = "";
  if (eventSelect.value) {
    loadSessions(eventSelect.value);
  } else {
    sessionSelect.disabled = true;
  }
});

sessionSelect.addEventListener("change", () => {
  const hasSession = Boolean(sessionSelect.value);
  applause.hidden = !hasSession;
  results.hidden = !hasSession;
  clearInterval(resultsTimer);
  if (hasSession) {
    loadResults();
    resultsTimer = setInterval(loadResults, 5000);
  }
});

applause.addEventListener("click", (e) => {
  const btn = e.target.closest("button.clap");
  if (btn) sendApplause(parseInt(btn.dataset.value, 10));
});

loadEvents();
