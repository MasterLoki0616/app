# AI Horse Racing Analysis System — MVP Specification

## 1) Product Definition

### Problem statement
Bettors and racing enthusiasts often struggle to convert scattered race-card data, historical performance, and track conditions into consistent decisions; an MVP web app can solve this by turning raw race data into a clear ranked list of horses with calibrated win/top-3 probabilities, transparent key factors, and simple explanations that help both beginners and advanced users make faster, more informed race-day judgments.

### MVP success metrics

| Metric area | KPI | MVP target (first 8–12 weeks) | Notes |
|---|---|---:|---|
| Activation | New users who run first prediction within 5 minutes of signup | >55% | Core “aha” moment |
| Engagement | Weekly active users / total registered users | >30% | Early product-market signal |
| Retention | Week-4 retention (users returning at least once) | >20% | Focus on race-day utility |
| Conversion | Free → paid conversion | 3–7% | Depends on pricing experiment |
| Prediction usefulness | Brier score improvement vs naive baseline | >15% better | Baseline: equal probability |
| Trust / UX | “Prediction explanation is understandable” survey score (4/5+) | >70% respondents | In-product quick poll |

### Core user stories (priority order)
1. **As a user, I can select a race by date/track/time and instantly see ranked horses with win and top-3 probabilities.**
2. **As a user, I can view why each horse is ranked where it is (top factors in plain language).**
3. **As a user, I can inspect horse/jockey/trainer recent form from one detail view without leaving the race context.**
4. **As a user, I can compare 2–3 horses side-by-side on key indicators (form, distance suitability, track preference).**
5. **As a user, I can save favorite horses or races to a watchlist for quick revisit.**
6. **As a user, I can see whether model confidence is high/medium/low so I understand uncertainty.**
7. **As a user, I can view historical result vs prediction for prior races (light performance transparency).**
8. **As an admin/operator, I can trigger and monitor daily data ingestion + prediction jobs.**

---

## 2) MVP Feature Scope (strict)

### MUST-HAVE
- Responsive web app (desktop + mobile browser).
- Race calendar and race selection (date, track, race number/time).
- Prediction output per selected race:
  - Ranked horses.
  - Win probability (%).
  - Top-3 probability (%).
  - Confidence tag (high/med/low).
- Explanation panel (“Why this prediction?”) with 3–5 key factors in plain language.
- Horse/Jockey/Trainer detail cards with recent stats (last 5 runs, strike rates).
- Data pipeline (daily historical sync + pre-race updates).
- Baseline ML model + probability calibration.
- Basic authentication (email/social optional) and user favorites/watchlist.
- Event logging for product metrics.

### NICE-TO-HAVE (post-MVP)
- Live odds integration + value indicator.
- Personalized betting style profiles.
- Telegram/push alerts for watched races.
- Side-by-side advanced compare matrix.
- Multi-language UI (TR first, EN next).
- Scenario simulation (“if pace is fast / track turns soft”).

### Explicitly OUT OF SCOPE (MVP guardrails)
- Deep learning architectures (LSTM/transformers).
- Real-money betting execution / sportsbook integration.
- Full social features (feeds, comments, follows).
- Native iOS/Android apps.
- Real-time streaming model inference on every odds tick.
- Long-form editorial content/news platform.

---

## 3) UX / Screens (wireframe-level)

## Screen flow
1. **Home / Race Finder** → 2. **Race List** → 3. **Predictions Page** → 4. **Horse Detail Drawer/Page** → 5. **Watchlist**

### 3.1 Home / Race Finder
**Purpose:** fast race discovery.

**Key components**
- Date picker (default: today).
- Country + track filter (Turkey default, globally extensible).
- Race type filter (flat/turf/synthetic, distance bucket).
- “Today’s top races” quick cards.

### 3.2 Race List
**Purpose:** pick one race quickly.

**Key components**
- Table/list: track, race number, start time, distance, surface, runner count.
- Status chips: upcoming / closed / result available.
- “Analyze” CTA on each row.

### 3.3 Predictions Page (primary value screen)
**Purpose:** ranked and explainable predictions.

**Key components**
- Header: race metadata (track, time, distance, surface, weather/going if available).
- Ranked horse list:
  - Rank badge.
  - Horse name + saddle number.
  - Win % bar.
  - Top-3 % bar.
  - Confidence chip.
  - Quick factors tags (e.g., “Strong recent form”, “Distance fit”).
- Toggle: sort by win% vs top-3%.
- “Why this prediction?” expandable panel per horse.

### 3.4 Horse/Jockey Detail View (drawer/modal or page)
**Purpose:** deeper context, still simple.

**Key components**
- Horse profile: age/sex, recent finishes, preferred distance/surface.
- Jockey mini-card: recent strike rate, track familiarity.
- Trainer mini-card: 30/90-day stats.
- Lightweight trend chart: finishing position over last N races.

### 3.5 Explanation Panel (“Why this prediction?”)
**Purpose:** trust and comprehension.

**Key components**
- Top positive factors (up arrows).
- Top negative factors (down arrows).
- “Compared with field average” text snippets.
- Data freshness timestamp.
- Confidence disclaimer (“Probabilities are model estimates, not certainties”).

### 3.6 Favorites / Watchlist (MVP-worthy)
**Purpose:** habit loop and retention.

**Key components**
- Saved horses and races list.
- Next upcoming race badges.
- One-click jump to prediction screen.

---

## 4) Data & Modeling Plan

## 4.1 MVP entities & schema

### `tracks`
- `id` (PK)
- `name`
- `country_code`
- `surface_types` (array/json)
- `left_or_right_handed` (nullable)
- `timezone`

### `races`
- `id` (PK)
- `external_race_id` (unique)
- `track_id` (FK)
- `race_date`
- `off_time`
- `race_number`
- `distance_m`
- `surface`
- `going_condition` (nullable)
- `class_level` (nullable)
- `runner_count`
- `status` (scheduled/closed/resulted)

### `horses`
- `id` (PK)
- `external_horse_id` (unique)
- `name`
- `birth_year`
- `sex`
- `country_code`

### `jockeys`
- `id` (PK)
- `external_jockey_id` (unique)
- `name`
- `country_code`

### `trainers`
- `id` (PK)
- `external_trainer_id` (unique)
- `name`
- `country_code`

### `race_entries`
- `id` (PK)
- `race_id` (FK)
- `horse_id` (FK)
- `jockey_id` (FK)
- `trainer_id` (FK)
- `draw_number`
- `weight_kg`
- `morning_line_odds` (nullable)
- `is_scratched` (bool)

### `results`
- `id` (PK)
- `race_id` (FK)
- `horse_id` (FK)
- `finish_position`
- `official_time_ms` (nullable)
- `beaten_lengths` (nullable)
- `starting_price_odds` (nullable)

### `predictions`
- `id` (PK)
- `race_id` (FK)
- `horse_id` (FK)
- `model_version`
- `win_probability`
- `top3_probability`
- `confidence_level`
- `explanation_json`
- `generated_at`

### `odds_snapshots` (optional in MVP)
- `id` (PK)
- `race_id` (FK)
- `horse_id` (FK)
- `bookmaker`
- `decimal_odds`
- `captured_at`

### `user_watchlist`
- `id` (PK)
- `user_id` (FK)
- `entity_type` (horse/race)
- `entity_id`
- `created_at`

## 4.2 Feature engineering (reliable MVP set)
1. Horse last-1 finish position.
2. Horse last-3 average finish.
3. Horse last-5 win rate.
4. Horse last-5 top-3 rate.
5. Horse days since last race.
6. Horse distance delta vs today (today distance - median previous winning distance).
7. Horse surface win rate (surface-specific).
8. Horse track win rate at current track.
9. Horse going-condition performance index.
10. Horse speed figure mean (last 3, if available).
11. Horse speed figure trend (slope over last 5).
12. Horse consistency index (std dev of finish).
13. Jockey last-30-day win rate.
14. Jockey last-90-day top-3 rate.
15. Trainer last-30-day win rate.
16. Trainer-horse combo win rate.
17. Jockey-horse combo top-3 rate.
18. Trainer-jockey combo win rate.
19. Draw position bias score (track-distance specific).
20. Carried weight z-score vs race field.
21. Field strength index (average competitor rating).
22. Class movement indicator (up/down/same class).
23. Runner count (field size effect).
24. Race pace proxy (share of front-runners in field).
25. Implied probability from available odds (optional blended feature).

## 4.3 Modeling approach (MVP)
- **Baseline model:** Gradient Boosted Trees (e.g., XGBoost/LightGBM) for win classification + separate model for top-3 classification.
- **Fallback/interpretable baseline:** Logistic regression with standardized numerical features + one-hot categorical variables.
- **Why this stack:** fast to train, handles mixed data well, strong tabular performance, explainable with SHAP.

### Training/validation strategy
- Use **time-based split** to avoid leakage:
  - Train: oldest 70% races.
  - Validation: next 15% races.
  - Test: most recent 15% races.
- Optional rolling-origin backtests by month for stability checks.
- Exclude post-race features (official result metrics) from pre-race prediction dataset.

### Calibration
- Apply **Platt scaling** (sigmoid) or **isotonic regression** on validation predictions.
- Why it matters: ranking-only models may be accurate but miscalibrated; bettors need probability quality (e.g., a 30% horse should win roughly 30 out of 100 similar cases).

## 4.4 Explainability approach
- Compute SHAP values (or model-native feature contributions) for each horse prediction.
- Map technical signals into plain-language templates:
  - “Recent form is stronger than field average (+X impact).”
  - “Distance profile is weaker for today’s race (-Y impact).”
- Show only top 3 positive + top 2 negative contributors to avoid overload.
- Add non-advisory disclaimer: informative analytics, not guaranteed outcomes.

---

## 5) Data Acquisition Plan

## Path A) Official API integration (preferred)
**Flow**
1. Select provider(s) with race cards + historical results coverage (Turkey first).
2. Build ingestion connectors (scheduled pulls).
3. Normalize into internal schema.
4. Incremental sync by `updated_at` / cursor.
5. Daily data quality checks and missing-field alerts.

**Pros**
- Better reliability, fewer parsing breaks, clearer SLAs.

**Cons**
- Licensing cost, regional coverage variability.

## Path B) Web scraping + cleaning pipeline (fallback)
**Tools**
- Scrapy or Playwright for extraction.
- BeautifulSoup/lxml parsing.
- PostgreSQL staging tables.
- Airflow/Prefect/Cron for orchestration.

**Pipeline steps**
1. Discover target pages (race cards, runners, results, horse profiles).
2. Crawl schedule by date/track.
3. Parse HTML into raw JSON records.
4. Store raw snapshots (for audit/reparse).
5. Transform and normalize to canonical tables.
6. Deduplicate by external IDs + composite keys (track/date/race_no/horse).
7. Validate quality rules (null thresholds, plausible ranges, referential integrity).
8. Publish to production tables + trigger feature generation.

**Rate limits and anti-blocking**
- Respect robots.txt and terms.
- Request throttling + randomized backoff.
- Rotating user-agent (not deceptive login bypass).
- Retry with capped exponential backoff.

**Data quality checks**
- Unique key collision checks.
- Missing critical fields (`race_id`, `horse_id`, `finish_position`) alerts.
- Drift checks (sudden drop in runner count, odd distribution spikes).
- Daily reconciliation sample (source vs DB counts).

### Legal/ethical cautions (high-level)
- Confirm rights to collect/store/use racing data commercially.
- Respect source ToS, robots directives, and jurisdictional privacy laws.
- Avoid implying betting guarantees; include responsible gambling messaging.

---

## 6) Architecture

## 6.1 Recommended MVP stack (lean)
- **Frontend:** Next.js (React, TypeScript), Tailwind CSS, chart library (Recharts).
- **Backend API:** Python FastAPI (or Node NestJS; pick one). FastAPI recommended for ML adjacency.
- **Database:** PostgreSQL.
- **Cache/queue:** Redis + RQ/Celery for jobs.
- **ML training:** Python (pandas, scikit-learn, LightGBM/XGBoost, SHAP).
- **Infra:** Docker Compose (MVP), then move to managed services.
- **Monitoring:** basic logs + Sentry + uptime checks.

## 6.2 Text diagram (components + data flow)
1. **Data Sources (API/Scrapers)**
2. → **Ingestion Jobs (scheduled workers)**
3. → **Raw/Staging tables (PostgreSQL)**
4. → **Feature Builder job**
5. → **Model Training job (daily/weekly)**
6. → **Prediction Batch job (per upcoming races)**
7. → **Predictions table + Explanation payloads**
8. → **FastAPI endpoints**
9. → **Next.js Web UI**
10. → **User actions/events** back to analytics store.

## 6.3 Batch vs real-time for MVP
- **MVP choice: mostly batch.**
  - Generate predictions every morning + refresh near post-time (e.g., every 30–60 min).
  - On-demand recalculation only for manual admin trigger.
- Rationale: simpler ops, stable latency, sufficient for early users.

---

## 7) Build Plan & Timeline (6–8 weeks)

## Sprint 1 (Weeks 1–2): Foundations
**Deliverables**
- Finalized schema + migrations.
- Basic ingestion connector (API or scraping MVP).
- Seed data load for at least 3 months historical races.
- Low-fidelity UI skeleton (race list + placeholder predictions).

**Risks**
- Data source inconsistency; schema churn.

**Acceptance criteria**
- Daily ingestion runs automatically.
- User can browse tracks/races with valid metadata.

## Sprint 2 (Weeks 3–4): Modeling + core UX
**Deliverables**
- Feature generation pipeline.
- Baseline win/top-3 model + calibration.
- Predictions page with ranked list + probability bars.
- Explanation panel (top factors text templates).

**Risks**
- Label leakage, weak baseline performance.

**Acceptance criteria**
- Offline evaluation report produced.
- Predictions rendered for upcoming races with confidence tags.

## Sprint 3 (Weeks 5–6): Productization
**Deliverables**
- Auth + watchlist.
- Horse/jockey/trainer detail view.
- Monitoring dashboards + failure alerts.
- Event tracking for activation/retention/conversion.

**Risks**
- Scope creep from advanced analytics asks.

**Acceptance criteria**
- End-to-end flow works for real users.
- Watchlist entities persist and are retrievable.

## Sprint 4 (Optional Weeks 7–8): Stabilization + launch prep
**Deliverables**
- Performance tuning, bug fixes.
- Simple paywall experiment.
- A/B test copy for explanation clarity.
- Responsible-use disclaimers and legal page.

**Risks**
- Last-minute legal/data provider constraints.

**Acceptance criteria**
- Launch checklist complete.
- Production readiness signoff.

## MVP release checklist
- [ ] Data ingestion success rate >95% last 7 days.
- [ ] Model retrain + prediction jobs automated.
- [ ] Calibration validated on holdout set.
- [ ] Key endpoints p95 latency acceptable (e.g., <500ms cached reads).
- [ ] Error tracking enabled.
- [ ] Analytics events verified.
- [ ] Terms/disclaimer pages published.
- [ ] Onboarding flow tested on mobile + desktop.

---

## 8) Monetization (MVP-friendly)

### Option 1: Freemium + Pro subscription
- **Free:** limited daily race analyses, basic ranking, limited explanation depth.
- **Pro:** unlimited race access, full factor explanations, watchlist alerts, historical comparison tools.

### Option 2: Pay-per-race credits
- Users buy credits to unlock premium analysis for selected races.
- Good for casual bettors with irregular usage.

### Option 3: Hybrid (subscription + credits)
- Subscription for core access; extra credits for special/major race days.

### Paywall strategy (without hurting adoption)
Keep these **free**:
- Basic ranked list + top 3 horses for selected races.
- Basic horse/jockey summary.

Put these behind **paywall**:
- Full probability table for all runners.
- Detailed explanation panel with factor impacts.
- Watchlist alerts and advanced historical performance views.

---

## Turkey-first, internationally adaptable design choices
- Localize date/time, odds format, and track naming conventions.
- Store normalized country/track codes for multi-country expansion.
- Keep language resources externalized (i18n-ready from day 1).
- Abstract data-source connectors per region to avoid lock-in.
