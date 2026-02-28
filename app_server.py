#!/usr/bin/env python3
import json
import re
import urllib.parse
import urllib.request
from datetime import datetime
from html import unescape
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

TJK_DAILY_URL = "https://www.tjk.org/TR/YarisSever/Info/Page/GunlukYarisProgrami"


def _fetch(url: str) -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (compatible; AIHorseRacingMVP/1.0)",
            "Accept-Language": "tr-TR,tr;q=0.9,en;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def _strip_html(text: str) -> str:
    text = re.sub(r"<script[\s\S]*?</script>", "", text, flags=re.I)
    text = re.sub(r"<style[\s\S]*?</style>", "", text, flags=re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    return re.sub(r"\s+", " ", unescape(text)).strip()


def _to_float(s: str):
    if not s:
        return None
    s = s.replace(".", "").replace(",", ".")
    m = re.search(r"\d+(?:\.\d+)?", s)
    return float(m.group(0)) if m else None


def _parse_horses(table_html: str):
    horses = []
    rows = re.findall(r"<tr[^>]*>([\s\S]*?)</tr>", table_html, flags=re.I)
    for row in rows:
        name_match = re.search(r'gunluk-GunlukYarisProgrami-AtAdi"[^>]*>([\s\S]*?)</td>', row, flags=re.I)
        if not name_match:
            continue
        raw_name = _strip_html(name_match.group(1))
        horse_name = re.sub(r"\(\d+\)", "", raw_name).strip()
        horse_name = re.sub(r"\s+", " ", horse_name)

        no_match = re.search(r'gunluk-GunlukYarisProgrami-SiraId"[^>]*>([\s\S]*?)</td>', row, flags=re.I)
        jockey_match = re.search(r'gunluk-GunlukYarisProgrami-JokeAdi"[^>]*>([\s\S]*?)</td>', row, flags=re.I)
        trainer_match = re.search(r'gunluk-GunlukYarisProgrami-AntronorAdi"[^>]*>([\s\S]*?)</td>', row, flags=re.I)
        gny_match = re.search(r'gunluk-GunlukYarisProgrami-Gny"[^>]*>([\s\S]*?)</td>', row, flags=re.I)
        agf_match = re.search(r'gunluk-GunlukYarisProgrami-AGFORAN"[^>]*>([\s\S]*?)</td>', row, flags=re.I)

        saddle = int(_to_float(_strip_html(no_match.group(1))) or 0)
        jockey = _strip_html(jockey_match.group(1)) if jockey_match else "-"
        trainer = _strip_html(trainer_match.group(1)) if trainer_match else "-"
        gny_raw = _strip_html(gny_match.group(1)) if gny_match else ""
        agf_raw = _strip_html(agf_match.group(1)) if agf_match else ""

        agf_percent = None
        agf_m = re.search(r"%(\d+(?:,\d+)?)", agf_raw)
        if agf_m:
            agf_percent = float(agf_m.group(1).replace(",", "."))

        horses.append(
            {
                "id": f"h-{re.sub(r'[^a-z0-9]+', '-', horse_name.lower())}".strip("-"),
                "name": horse_name or "Unknown",
                "saddle": saddle,
                "jockey": jockey,
                "trainer": trainer,
                "gny": gny_raw,
                "agf": agf_percent,
            }
        )

    # Probability estimation based on available public odds (GNY) / AGF fallback
    strengths = []
    for h in horses:
        odd = _to_float(h.get("gny", ""))
        if odd and odd > 0:
            strengths.append(1.0 / odd)
        elif h.get("agf"):
            strengths.append(max(h["agf"], 0.5) / 100)
        else:
            strengths.append(0.01)

    total = sum(strengths) or 1.0
    for i, h in enumerate(horses):
        win = strengths[i] / total
        h["winProb"] = round(win, 4)
        h["top3Prob"] = round(min(0.95, win * 2.25 + 0.07), 4)
        h["confidence"] = "high" if win >= 0.2 else "medium" if win >= 0.1 else "low"
        h["factors"] = [
            {"k": "Market odds", "v": f"GNY: {h.get('gny') or '-'}"},
            {"k": "Public support", "v": f"AGF: %{h.get('agf') if h.get('agf') is not None else '-'}"},
            {"k": "Connections", "v": f"J: {h['jockey']} · T: {h['trainer']}"},
        ]
        h["stats"] = {
            "ageSex": "-",
            "last5": "-",
            "jockeyWin30": "-",
            "trainerWin30": "-",
        }

    return horses


def fetch_races_from_tjk():
    homepage = _fetch(TJK_DAILY_URL)

    date_match = re.search(r'QueryParameter_Tarih"[^>]*value="([0-9/]+)"', homepage)
    query_date = date_match.group(1) if date_match else datetime.now().strftime("%d/%m/%Y")

    city_links = re.findall(
        r'<a[^>]+data-sehir-id="(\d+)"[^>]+href="([^"]*Info/Sehir/GunlukYarisProgrami[^"]*)"[^>]*>(.*?)</a>',
        homepage,
        flags=re.I,
    )

    races = []
    for sehir_id, href, title_html in city_links:
        city_name = _strip_html(title_html)
        lowered = city_name.lower()
        # Keep Türkiye tracks; skip common foreign markers
        if any(x in lowered for x in ["abd", "dubai", "malezya", "afrika"]):
            continue

        url = urllib.parse.urljoin("https://www.tjk.org", unescape(href))
        try:
            city_html = _fetch(url)
        except Exception:
            continue

        race_blocks = re.findall(
            r'<h3 class="race-no">([\s\S]*?)</h3>[\s\S]*?<table summary="Kosular" class="tablesorter">([\s\S]*?)</table>',
            city_html,
            flags=re.I,
        )

        for header_html, table_html in race_blocks:
            header_text = _strip_html(header_html)
            m = re.search(r"(\d+)\.\s*Koşu:?\s*([0-9:.]+)?", header_text, flags=re.I)
            if not m:
                continue

            race_number = int(m.group(1))
            race_time = (m.group(2) or "--:--").replace(".", ":")
            horses = _parse_horses(table_html)
            if not horses:
                continue

            races.append(
                {
                    "id": f"tr-{sehir_id}-{query_date.replace('/', '-')}-r{race_number}",
                    "date": datetime.strptime(query_date, "%d/%m/%Y").strftime("%Y-%m-%d"),
                    "track": city_name,
                    "country": "TR",
                    "raceNumber": race_number,
                    "time": race_time,
                    "distance": None,
                    "surface": "-",
                    "going": "-",
                    "horses": horses,
                }
            )

    # Stable ordering: track then race no
    races.sort(key=lambda r: (r["track"], r["raceNumber"]))
    return {"source": "tjk.org", "fetchedAt": datetime.utcnow().isoformat() + "Z", "races": races}


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/races":
            try:
                payload = fetch_races_from_tjk()
                body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
                self.send_response(200)
            except Exception as exc:
                body = json.dumps({"error": str(exc), "races": []}, ensure_ascii=False).encode("utf-8")
                self.send_response(500)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        super().do_GET()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", 4173), Handler)
    print("Serving at http://localhost:4173")
    server.serve_forever()
