const fallbackData = {
  races: [
    {
      id: "fallback-race",
      date: "2026-02-01",
      track: "Fallback Track",
      country: "TR",
      raceNumber: 1,
      time: "14:30",
      distance: null,
      surface: "-",
      going: "-",
      horses: [
        {
          id: "fallback-horse",
          name: "No data horse",
          saddle: 1,
          jockey: "-",
          trainer: "-",
          winProb: 1,
          top3Prob: 1,
          confidence: "low",
          factors: [{ k: "Data", v: "Could not fetch TJK data" }],
          stats: { ageSex: "-", last5: "-", jockeyWin30: "-", trainerWin30: "-" }
        }
      ]
    }
  ]
};

const i18n = {
  en: {
    title: "AI Horse Racing Analysis",
    subtitle: "Turkey-first MVP · Explainable win / top-3 probabilities",
    raceSelection: "1) Race Selection",
    date: "Date",
    track: "Track",
    surface: "Surface",
    predictions: "2) Predictions",
    sortBy: "Sort by:",
    watchlist: "Watchlist",
    reload: "Reload Races",
    close: "Close",
    favorites: "Favorites / Watchlist",
    noFavorites: "No favorites yet.",
    allTracks: "All tracks",
    noRaces: "No races match filters.",
    horseDetails: "Horse/Jockey details",
    why: "Why this prediction?",
    add: "Add to watchlist",
    win: "Win Probability",
    top3: "Top-3 Probability",
    confidenceHigh: "High confidence",
    confidenceMedium: "Medium confidence",
    confidenceLow: "Low confidence",
    loading: "Loading real races from TJK...",
    loaded: "Live races loaded from tjk.org",
    loadFail: "Could not load live races. Showing fallback data."
  },
  tr: {
    title: "Yapay Zeka At Yarışı Analizi",
    subtitle: "Türkiye odaklı MVP · Açıklanabilir kazanma / ilk 3 olasılıkları",
    raceSelection: "1) Yarış Seçimi",
    date: "Tarih",
    track: "Hipodrom",
    surface: "Pist",
    predictions: "2) Tahminler",
    sortBy: "Sırala:",
    watchlist: "Takip Listesi",
    reload: "Yarışları Yenile",
    close: "Kapat",
    favorites: "Favoriler / Takip Listesi",
    noFavorites: "Henüz favori yok.",
    allTracks: "Tüm hipodromlar",
    noRaces: "Filtrelere uygun yarış bulunamadı.",
    horseDetails: "At/Jokey detayları",
    why: "Bu tahmin neden?",
    add: "Takibe ekle",
    win: "Kazanma Olasılığı",
    top3: "İlk 3 Olasılığı",
    confidenceHigh: "Yüksek güven",
    confidenceMedium: "Orta güven",
    confidenceLow: "Düşük güven",
    loading: "Gerçek yarışlar TJK'dan yükleniyor...",
    loaded: "Canlı yarışlar tjk.org üzerinden yüklendi",
    loadFail: "Canlı yarışlar yüklenemedi. Yedek veri gösteriliyor."
  }
};

let currentLang = "en";
let data = fallbackData;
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
const langBtn = document.getElementById("langBtn");
const reloadBtn = document.getElementById("reloadBtn");
const statusMsg = document.getElementById("statusMsg");

const t = (key) => i18n[currentLang][key] || key;

function applyI18n() {
  document.getElementById("titleText").textContent = t("title");
  document.getElementById("subtitleText").textContent = t("subtitle");
  document.getElementById("raceSelectionText").textContent = t("raceSelection");
  document.getElementById("dateText").textContent = t("date");
  document.getElementById("trackText").textContent = t("track");
  document.getElementById("surfaceText").textContent = t("surface");
  document.getElementById("predictionsTitle").textContent = t("predictions");
  document.getElementById("sortByText").textContent = t("sortBy");
  document.getElementById("sortWinBtn").textContent = "Win %";
  document.getElementById("sortTop3Btn").textContent = "Top-3 %";
  document.getElementById("watchlistTitle").textContent = t("favorites");
  closeWatchlist.textContent = t("close");
  reloadBtn.textContent = t("reload");
  watchlistBtn.childNodes[0].textContent = `${t("watchlist")} (`;
  langBtn.textContent = currentLang === "en" ? "TR" : "EN";
}

function uniqueTracks() {
  return ["all", ...new Set(data.races.map((r) => r.track))];
}

function confidenceLabel(c) {
  return c === "high" ? t("confidenceHigh") : c === "medium" ? t("confidenceMedium") : t("confidenceLow");
}

function renderFilters() {
  dateFilter.value = selectedRace?.date || "";
  trackFilter.innerHTML = uniqueTracks()
    .map((tr) => `<option value="${tr}">${tr === "all" ? t("allTracks") : tr}</option>`)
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
    raceList.innerHTML = `<p class="muted">${t("noRaces")}</p>`;
    predictionsEl.innerHTML = "";
    raceMeta.innerHTML = "";
    return;
  }

  if (!selectedRace || !races.find((r) => r.id === selectedRace.id)) {
    selectedRace = races[0];
  }

  raceList.innerHTML = races
    .map(
      (r) => `
      <article class="race-item ${r.id === selectedRace.id ? "active" : ""}" data-race="${r.id}">
        <strong>R${r.raceNumber} · ${r.track}</strong>
        <div class="muted">${r.date} ${r.time} · ${r.distance || "-"}m · ${r.surface} · ${r.horses.length} runners</div>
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
  if (!selectedRace) return;
  raceMeta.innerHTML = `
    <strong>${selectedRace.track} · Race ${selectedRace.raceNumber}</strong>
    <div class="muted">${selectedRace.date} ${selectedRace.time} · ${selectedRace.distance || "-"}m ${selectedRace.surface} · Going: ${selectedRace.going}</div>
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
          <div class="bar-label"><span>${t("win")}</span><span>${(h.winProb * 100).toFixed(1)}%</span></div>
          <div class="bar"><div class="fill" style="width:${(h.winProb * 100).toFixed(1)}%"></div></div>
        </div>

        <div class="bar-wrap">
          <div class="bar-label"><span>${t("top3")}</span><span>${(h.top3Prob * 100).toFixed(1)}%</span></div>
          <div class="bar"><div class="fill" style="width:${(h.top3Prob * 100).toFixed(1)}%"></div></div>
        </div>

        <div class="actions">
          <button class="tiny" data-detail="${h.id}">${t("horseDetails")}</button>
          <button class="tiny" data-explain="${h.id}">${t("why")}</button>
          <button class="tiny" data-fav="horse:${h.id}:${h.name}">${t("add")}</button>
        </div>
      </article>`
    )
    .join("");
}

function openHorseDetails(horseId, explain = false) {
  const h = selectedRace.horses.find((x) => x.id === horseId);
  if (!h) return;

  const factors = (h.factors || []).map((f) => `<li><strong>${f.k}</strong>: ${f.v}</li>`).join("");

  drawerContent.innerHTML = `
    <h3>${h.name}</h3>
    <p class="muted">${h.stats?.ageSex || "-"} · Jockey: ${h.jockey} · Trainer: ${h.trainer}</p>
    <p><strong>Recent form:</strong> ${h.stats?.last5 || "-"}</p>
    <h4>${explain ? t("why") : "Key factors"}</h4>
    <ul>${factors}</ul>
    <p class="muted">Probabilities are model estimates, not certainties.</p>
    <button class="primary-btn" data-fav="horse:${h.id}:${h.name}">${t("add")}</button>
  `;
  drawer.classList.remove("hidden");
  bindEvents();
}

function renderWatchlist() {
  watchCount.textContent = String(watchlist.length);
  watchlistItems.innerHTML = watchlist.length
    ? watchlist
        .map((w) => `<div class="watch-item"><strong>${w.label}</strong><div class="muted">${w.type} · saved ${new Date(w.at).toLocaleString()}</div></div>`)
        .join("")
    : `<p class="muted">${t("noFavorites")}</p>`;
}

function bindEvents() {
  document.querySelectorAll(".race-item").forEach((el) => {
    el.onclick = () => {
      const race = data.races.find((r) => r.id === el.dataset.race);
      if (race) {
        selectedRace = race;
        render();
      }
    };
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

  document.querySelectorAll("[data-detail]").forEach((btn) => (btn.onclick = () => openHorseDetails(btn.dataset.detail, false)));
  document.querySelectorAll("[data-explain]").forEach((btn) => (btn.onclick = () => openHorseDetails(btn.dataset.explain, true)));
  document.querySelectorAll("[data-fav]").forEach((btn) => {
    btn.onclick = () => {
      const [type, id, ...labelParts] = btn.dataset.fav.split(":");
      addToWatchlist(type, id, labelParts.join(":"));
    };
  });
}

function render() {
  applyI18n();
  renderFilters();
  renderRaceList();
  renderPredictions();
  renderWatchlist();
  bindEvents();
}

async function loadLiveRaces() {
  statusMsg.textContent = t("loading");
  try {
    const res = await fetch("/api/races", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    if (!payload.races || payload.races.length === 0) throw new Error("No races");
    data = { races: payload.races };
    selectedRace = data.races[0];
    statusMsg.textContent = `${t("loaded")} · ${new Date(payload.fetchedAt).toLocaleString()}`;
  } catch (err) {
    data = fallbackData;
    selectedRace = data.races[0];
    statusMsg.textContent = `${t("loadFail")} (${err.message})`;
  }
  render();
}

[dateFilter, trackFilter, surfaceFilter].forEach((el) => el.addEventListener("change", render));
closeDrawer.addEventListener("click", () => drawer.classList.add("hidden"));
watchlistBtn.addEventListener("click", () => watchlistModal.classList.remove("hidden"));
closeWatchlist.addEventListener("click", () => watchlistModal.classList.add("hidden"));
watchlistModal.addEventListener("click", (e) => {
  if (e.target === watchlistModal) watchlistModal.classList.add("hidden");
});
langBtn.addEventListener("click", () => {
  currentLang = currentLang === "en" ? "tr" : "en";
  render();
});
reloadBtn.addEventListener("click", loadLiveRaces);

loadLiveRaces();
