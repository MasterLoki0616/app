const data = {
  races: [
    {
      id: "tr-istanbul-2026-02-01-r3",
      date: "2026-02-01",
      track: "Veliefendi (Istanbul)",
      country: "TR",
      raceNumber: 3,
      time: "14:30",
      distance: 1600,
      surface: "Turf",
      going: "Good",
      horses: [
        {
          id: "h-ankara-flame",
          name: "Ankara Flame",
          saddle: 4,
          jockey: "M. Demir",
          trainer: "E. Kaya",
          winProb: 0.31,
          top3Prob: 0.66,
          confidence: "high",
          factors: [
            { k: "Recent form", v: "+ last 3 avg finish 2.0" },
            { k: "Distance fit", v: "+ strong at 1400–1700m" },
            { k: "Track profile", v: "+ 2 wins at this track" },
            { k: "Weight", v: "- carries +1.5kg vs field avg" }
          ],
          stats: { ageSex: "4yo M", last5: "1-2-3-1-2", jockeyWin30: "15%", trainerWin30: "12%" }
        },
        {
          id: "h-bosphorus-wind",
          name: "Bosphorus Wind",
          saddle: 1,
          jockey: "A. Yildiz",
          trainer: "S. Aras",
          winProb: 0.24,
          top3Prob: 0.57,
          confidence: "medium",
          factors: [
            { k: "Draw bias", v: "+ favorable low draw" },
            { k: "Jockey form", v: "+ top-3 in 42% last 90d" },
            { k: "Surface", v: "- turf win rate below field avg" }
          ],
          stats: { ageSex: "5yo G", last5: "3-4-2-5-1", jockeyWin30: "11%", trainerWin30: "9%" }
        },
        {
          id: "h-golden-steppe",
          name: "Golden Steppe",
          saddle: 7,
          jockey: "K. Akin",
          trainer: "F. Goren",
          winProb: 0.16,
          top3Prob: 0.45,
          confidence: "medium",
          factors: [
            { k: "Pace setup", v: "+ benefits from likely fast pace" },
            { k: "Class move", v: "- stepping up in class" }
          ],
          stats: { ageSex: "3yo F", last5: "2-6-3-2-4", jockeyWin30: "8%", trainerWin30: "10%" }
        },
        {
          id: "h-kapadokya-star",
          name: "Kapadokya Star",
          saddle: 2,
          jockey: "R. Soylu",
          trainer: "N. Tunc",
          winProb: 0.12,
          top3Prob: 0.34,
          confidence: "low",
          factors: [
            { k: "Recency", v: "- 75 days since last run" },
            { k: "Distance", v: "+ improved at mile" }
          ],
          stats: { ageSex: "4yo F", last5: "7-2-5-3-8", jockeyWin30: "6%", trainerWin30: "7%" }
        }
      ]
    },
    {
      id: "tr-izmir-2026-02-01-r5",
      date: "2026-02-01",
      track: "Sirinyer (Izmir)",
      country: "TR",
      raceNumber: 5,
      time: "16:05",
      distance: 1200,
      surface: "Dirt",
      going: "Fast",
      horses: [
        {
          id: "h-aegean-bolt",
          name: "Aegean Bolt",
          saddle: 6,
          jockey: "T. Cakir",
          trainer: "D. Koc",
          winProb: 0.29,
          top3Prob: 0.61,
          confidence: "high",
          factors: [
            { k: "Sprint speed", v: "+ best last-600m split" },
            { k: "Surface", v: "+ proven dirt runner" }
          ],
          stats: { ageSex: "4yo M", last5: "1-1-4-2-3", jockeyWin30: "13%", trainerWin30: "14%" }
        },
        {
          id: "h-smyrna-mist",
          name: "Smyrna Mist",
          saddle: 3,
          jockey: "C. Er",
          trainer: "Y. Turan",
          winProb: 0.21,
          top3Prob: 0.52,
          confidence: "medium",
          factors: [
            { k: "Consistency", v: "+ low finish variance" },
            { k: "Weight", v: "- top carried weight" }
          ],
          stats: { ageSex: "5yo F", last5: "2-2-3-4-2", jockeyWin30: "10%", trainerWin30: "8%" }
        },
        {
          id: "h-anatolia-run",
          name: "Anatolia Run",
          saddle: 8,
          jockey: "P. Ince",
          trainer: "B. Duran",
          winProb: 0.14,
          top3Prob: 0.37,
          confidence: "low",
          factors: [
            { k: "Draw", v: "- wide gate in sprint" },
            { k: "Upside", v: "+ improving speed trend" }
          ],
          stats: { ageSex: "3yo C", last5: "6-5-3-2-4", jockeyWin30: "7%", trainerWin30: "9%" }
        }
      ]
    }
  ]
};

let selectedRace = data.races[0];
let sortBy = "win";
const watchlist = JSON.parse(localStorage.getItem("watchlist") || "[]");

const dateFilter = document.getElementById("dateFilter");
const trackFilter = document.getElementById("trackFilter");
const surfaceFilter = document.getElementById("surfaceFilter");
const raceList = document.getElementById("raceList");
const predictionsEl = document.getElementById("predictions");
const raceMeta = document.getElementById("raceMeta");
const drawer = document.getElementById("detailDrawer");
const drawerContent = document.getElementById("drawerContent");
const closeDrawer = document.getElementById("closeDrawer");
const watchlistBtn = document.getElementById("watchlistBtn");
const watchlistModal = document.getElementById("watchlistModal");
const closeWatchlist = document.getElementById("closeWatchlist");
const watchlistItems = document.getElementById("watchlistItems");
const watchCount = document.getElementById("watchCount");

function uniqueTracks() {
  return ["all", ...new Set(data.races.map((r) => r.track))];
}

function confidenceLabel(c) {
  return c === "high" ? "High confidence" : c === "medium" ? "Medium confidence" : "Low confidence";
}

function renderFilters() {
  dateFilter.value = selectedRace.date;
  trackFilter.innerHTML = uniqueTracks()
    .map((t) => `<option value="${t}">${t === "all" ? "All tracks" : t}</option>`)
    .join("");
}

function filteredRaces() {
  return data.races.filter((r) => {
    const dateOk = !dateFilter.value || r.date === dateFilter.value;
    const trackOk = trackFilter.value === "all" || !trackFilter.value || r.track === trackFilter.value;
    const surfaceOk = surfaceFilter.value === "all" || r.surface === surfaceFilter.value;
    return dateOk && trackOk && surfaceOk;
  });
}

function renderRaceList() {
  const races = filteredRaces();
  if (!races.length) {
    raceList.innerHTML = `<p class="muted">No races match filters.</p>`;
    return;
  }

  if (!races.find((r) => r.id === selectedRace.id)) {
    selectedRace = races[0];
  }

  raceList.innerHTML = races
    .map(
      (r) => `
      <article class="race-item ${r.id === selectedRace.id ? "active" : ""}" data-race="${r.id}">
        <strong>R${r.raceNumber} · ${r.track}</strong>
        <div class="muted">${r.date} ${r.time} · ${r.distance}m · ${r.surface} · ${r.horses.length} runners</div>
      </article>`
    )
    .join("");
}

function sortedHorses() {
  const horses = [...selectedRace.horses];
  return horses.sort((a, b) => (sortBy === "win" ? b.winProb - a.winProb : b.top3Prob - a.top3Prob));
}

function addToWatchlist(type, id, label) {
  if (watchlist.some((x) => x.type === type && x.id === id)) return;
  watchlist.push({ type, id, label, at: new Date().toISOString() });
  localStorage.setItem("watchlist", JSON.stringify(watchlist));
  renderWatchlist();
}

function renderPredictions() {
  raceMeta.innerHTML = `
    <strong>${selectedRace.track} · Race ${selectedRace.raceNumber}</strong>
    <div class="muted">${selectedRace.date} ${selectedRace.time} · ${selectedRace.distance}m ${selectedRace.surface} · Going: ${selectedRace.going}</div>
  `;

  const cards = sortedHorses();
  predictionsEl.innerHTML = cards
    .map(
      (h, i) => `
      <article class="prediction-card">
        <div class="top-row">
          <div>
            <span class="rank">#${i + 1}</span>
            <strong>${h.name}</strong>
            <span class="muted">(Saddle ${h.saddle})</span>
          </div>
          <span class="chip ${h.confidence}">${confidenceLabel(h.confidence)}</span>
        </div>

        <div class="bar-wrap">
          <div class="bar-label"><span>Win Probability</span><span>${(h.winProb * 100).toFixed(1)}%</span></div>
          <div class="bar"><div class="fill" style="width:${(h.winProb * 100).toFixed(1)}%"></div></div>
        </div>

        <div class="bar-wrap">
          <div class="bar-label"><span>Top-3 Probability</span><span>${(h.top3Prob * 100).toFixed(1)}%</span></div>
          <div class="bar"><div class="fill" style="width:${(h.top3Prob * 100).toFixed(1)}%"></div></div>
        </div>

        <div class="actions">
          <button class="tiny" data-detail="${h.id}">Horse/Jockey details</button>
          <button class="tiny" data-explain="${h.id}">Why this prediction?</button>
          <button class="tiny" data-fav="horse:${h.id}:${h.name}">Add to watchlist</button>
        </div>
      </article>`
    )
    .join("");
}

function openHorseDetails(horseId, explain = false) {
  const h = selectedRace.horses.find((x) => x.id === horseId);
  if (!h) return;

  const factors = h.factors
    .map((f) => `<li><strong>${f.k}</strong>: ${f.v}</li>`)
    .join("");

  drawerContent.innerHTML = `
    <h3>${h.name}</h3>
    <p class="muted">${h.stats.ageSex} · Jockey: ${h.jockey} · Trainer: ${h.trainer}</p>

    <p><strong>Recent form:</strong> ${h.stats.last5}</p>
    <p><strong>Jockey win rate (30d):</strong> ${h.stats.jockeyWin30}</p>
    <p><strong>Trainer win rate (30d):</strong> ${h.stats.trainerWin30}</p>

    <h4>${explain ? "Why this prediction?" : "Key factors"}</h4>
    <ul>${factors}</ul>
    <p class="muted">Compared with this race field average. Updated ${new Date().toLocaleString()}.</p>
    <p class="muted">Probabilities are model estimates, not certainties.</p>

    <button class="primary-btn" data-fav="horse:${h.id}:${h.name}">Add to watchlist</button>
  `;
  drawer.classList.remove("hidden");
}

function renderWatchlist() {
  watchCount.textContent = String(watchlist.length);
  watchlistItems.innerHTML = watchlist.length
    ? watchlist
        .map((w) => `<div class="watch-item"><strong>${w.label}</strong><div class="muted">${w.type} · saved ${new Date(w.at).toLocaleString()}</div></div>`)
        .join("")
    : `<p class="muted">No favorites yet.</p>`;
}

function bindEvents() {
  document.querySelectorAll(".race-item").forEach((el) => {
    el.addEventListener("click", () => {
      const raceId = el.dataset.race;
      const race = data.races.find((r) => r.id === raceId);
      if (!race) return;
      selectedRace = race;
      render();
    });
  });

  document.querySelectorAll(".sort-btn").forEach((btn) => {
    btn.onclick = () => {
      sortBy = btn.dataset.sort;
      document.querySelectorAll(".sort-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderPredictions();
      bindEvents();
    };
  });

  document.querySelectorAll("[data-detail]").forEach((btn) => {
    btn.onclick = () => openHorseDetails(btn.dataset.detail, false);
  });

  document.querySelectorAll("[data-explain]").forEach((btn) => {
    btn.onclick = () => openHorseDetails(btn.dataset.explain, true);
  });

  document.querySelectorAll("[data-fav]").forEach((btn) => {
    btn.onclick = () => {
      const [type, id, ...labelParts] = btn.dataset.fav.split(":");
      addToWatchlist(type, id, labelParts.join(":"));
    };
  });
}

function render() {
  renderRaceList();
  renderPredictions();
  renderWatchlist();
  bindEvents();
}

[dateFilter, trackFilter, surfaceFilter].forEach((el) => {
  el.addEventListener("change", render);
});

closeDrawer.addEventListener("click", () => drawer.classList.add("hidden"));
watchlistBtn.addEventListener("click", () => watchlistModal.classList.remove("hidden"));
closeWatchlist.addEventListener("click", () => watchlistModal.classList.add("hidden"));
watchlistModal.addEventListener("click", (e) => {
  if (e.target === watchlistModal) watchlistModal.classList.add("hidden");
});

function init() {
  renderFilters();
  render();
}

init();
