import json, requests, urllib.parse, datetime, os
from fastapi import FastAPI, Request, Query
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from auth import gsc_headers, SITE_URL, PROJECT, CRUX_API_KEY

app = FastAPI()
app.mount("/gsc/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

ENC_SITE = urllib.parse.quote(SITE_URL, safe="")
WM_BASE  = f"https://www.googleapis.com/webmasters/v3/sites/{ENC_SITE}"
SC_BASE  = "https://searchconsole.googleapis.com/v1"

# ─── date helpers ─────────────────────────────────────────────────────────────

def today():
    return datetime.date.today()

def days_ago(n):
    return today() - datetime.timedelta(days=n)

# Period -> number of days mapping (GSC style tabs)
PERIODS = [(7, "7 days"), (28, "28 days"), (30, "30 days"),
           (90, "3 months"), (180, "6 months"), (365, "12 months"),
           (480, "16 months")]

# ─── search-analytics helpers ─────────────────────────────────────────────────

def sc_query(body: dict) -> dict:
    # Never pass dataState="all" — matches GSC UI which shows confirmed data only
    body.pop("dataState", None)
    try:
        r = requests.post(f"{WM_BASE}/searchAnalytics/query",
                          headers=gsc_headers(), json=body, timeout=30)
        return r.json() if r.ok else {"rows": [], "error": r.text}
    except Exception as e:
        return {"rows": [], "error": str(e)}

def totals(rows):
    clicks = int(sum(r.get("clicks", 0) for r in rows))
    imps   = int(sum(r.get("impressions", 0) for r in rows))
    ctr = round((clicks / imps * 100), 1) if imps else 0.0
    pos_rows = [r["position"] for r in rows if "position" in r]
    pos = round(sum(pos_rows) / len(pos_rows), 1) if pos_rows else 0.0
    return clicks, imps, ctr, pos

def fmt_num(n):
    n = float(n)
    if n >= 1_000_000: return f"{n/1_000_000:.1f}M"
    if n >= 1_000:     return f"{n/1_000:.1f}K"
    return str(int(n))

def dim_rows(rows, idx=0):
    """Normalize searchAnalytics rows into dicts."""
    out = []
    for r in rows:
        keys = r.get("keys", [])
        out.append({
            "key": keys[idx] if idx < len(keys) else "",
            "keys": keys,
            "clicks": int(r.get("clicks", 0)),
            "impressions": int(r.get("impressions", 0)),
            "ctr": round(r.get("ctr", 0) * 100, 1),
            "pos": round(r["position"], 1) if "position" in r else 0.0,
        })
    return out

def pct_change(cur, prev):
    if prev == 0:
        return ("new" if cur > 0 else "—"), "up" if cur > 0 else "flat"
    diff = (cur - prev) / prev * 100
    arrow = "up" if diff > 0 else ("down" if diff < 0 else "flat")
    return (f"{'+' if diff >= 0 else ''}{diff:.0f}%"), arrow

# ─── country code -> name + flag ──────────────────────────────────────────────

COUNTRY = {
    "ind": ("India", "🇮🇳"), "usa": ("United States", "🇺🇸"), "gbr": ("United Kingdom", "🇬🇧"),
    "are": ("United Arab Emirates", "🇦🇪"), "can": ("Canada", "🇨🇦"), "aus": ("Australia", "🇦🇺"),
    "deu": ("Germany", "🇩🇪"), "fra": ("France", "🇫🇷"), "omn": ("Oman", "🇴🇲"),
    "sau": ("Saudi Arabia", "🇸🇦"), "pak": ("Pakistan", "🇵🇰"), "bgd": ("Bangladesh", "🇧🇩"),
    "npl": ("Nepal", "🇳🇵"), "lka": ("Sri Lanka", "🇱🇰"), "sgp": ("Singapore", "🇸🇬"),
    "mys": ("Malaysia", "🇲🇾"), "qat": ("Qatar", "🇶🇦"), "kwt": ("Kuwait", "🇰🇼"),
    "bhr": ("Bahrain", "🇧🇭"), "zaf": ("South Africa", "🇿🇦"), "nga": ("Nigeria", "🇳🇬"),
    "phl": ("Philippines", "🇵🇭"), "idn": ("Indonesia", "🇮🇩"), "tha": ("Thailand", "🇹🇭"),
    "jpn": ("Japan", "🇯🇵"), "chn": ("China", "🇨🇳"), "kor": ("South Korea", "🇰🇷"),
    "ita": ("Italy", "🇮🇹"), "esp": ("Spain", "🇪🇸"), "nld": ("Netherlands", "🇳🇱"),
    "bra": ("Brazil", "🇧🇷"), "mex": ("Mexico", "🇲🇽"), "arg": ("Argentina", "🇦🇷"),
    "egy": ("Egypt", "🇪🇬"), "tur": ("Turkey", "🇹🇷"), "rus": ("Russia", "🇷🇺"),
    "irl": ("Ireland", "🇮🇪"), "che": ("Switzerland", "🇨🇭"), "swe": ("Sweden", "🇸🇪"),
    "nor": ("Norway", "🇳🇴"), "dnk": ("Denmark", "🇩🇰"), "pol": ("Poland", "🇵🇱"),
    "nzl": ("New Zealand", "🇳🇿"), "ken": ("Kenya", "🇰🇪"), "gha": ("Ghana", "🇬🇭"),
}

def country_name(code):
    return COUNTRY.get(code, (code.upper(), "🏳"))[0]

def country_flag(code):
    return COUNTRY.get(code, (code.upper(), "🏳"))[1]

DEVICE_LABEL = {"DESKTOP": "Desktop", "MOBILE": "Mobile", "TABLET": "Tablet"}

SEARCH_APPEARANCE_LABEL = {
    "AMP_BLUE_LINK": "AMP non-rich results",
    "AMP_TOP_STORIES": "AMP article",
    "AMP_STORY": "Web Stories",
    "RICHCARD": "Rich card",
    "RICHSNIPPET": "Rich snippet",
    "BREADCRUMBS": "Breadcrumbs",
    "SITELINKS_SEARCHBOX": "Sitelinks searchbox",
    "TRANSLATED_RESULT": "Translated result",
    "VIDEO": "Videos",
    "REVIEW_SNIPPET": "Review snippet",
    "PRODUCT_SNIPPETS": "Product snippets",
    "FAQ_RICH": "FAQ rich results",
    "HOWTO_RICH": "How-to rich results",
    "MERCHANT_LISTINGS": "Merchant listings",
    "EVENT": "Events",
    "RECIPE_FEATURE": "Recipes",
    "JOB_LISTING": "Job listings",
    "ORGANIZATION": "Organization",
    "VIDEO_HOME_PAGE_HOST": "Video on home page",
    "LEARNING_VIDEO": "Learning videos",
}

def sa_label(code):
    return SEARCH_APPEARANCE_LABEL.get(code, code.replace("_", " ").title())

# ─── overview / performance shared builder ────────────────────────────────────

def perf_payload(period, type_="web"):
    start, end = str(days_ago(period)), str(today())
    rows_date = sc_query({"startDate": start, "endDate": end,
                          "dimensions": ["date"], "type": type_}).get("rows", [])
    clicks_total, imps_total, ctr, pos = totals(rows_date)
    dates  = [r["keys"][0] for r in rows_date]
    clicks = [int(r["clicks"]) for r in rows_date]
    imps   = [int(r["impressions"]) for r in rows_date]
    return {
        "rows_date": rows_date,
        "clicks_total": clicks_total, "imps_total": imps_total,
        "ctr": ctr, "pos": pos,
        "dates": dates, "clicks": clicks, "imps": imps,
    }

# ════════════════════════════════════════════════════════════════════════════
# ROUTES
# ════════════════════════════════════════════════════════════════════════════

@app.get("/gsc/", response_class=HTMLResponse)
@app.get("/gsc", response_class=HTMLResponse)
async def overview(request: Request):
    period = 30
    start, end = str(days_ago(period)), str(today())
    pstart, pend = str(days_ago(period * 2)), str(days_ago(period + 1))

    cur = perf_payload(period)
    # previous period for comparison
    prev_rows = sc_query({"startDate": pstart, "endDate": pend,
                          "dimensions": ["date"]}).get("rows", [])
    p_clicks, p_imps, p_ctr, p_pos = totals(prev_rows)

    clicks_chg, clicks_dir = pct_change(cur["clicks_total"], p_clicks)
    imps_chg, imps_dir     = pct_change(cur["imps_total"], p_imps)
    ctr_chg, ctr_dir       = pct_change(cur["ctr"], p_ctr)
    # position: lower is better, invert direction
    pos_chg, pos_dir = pct_change(cur["pos"], p_pos)
    if pos_dir == "up": pos_dir = "down"
    elif pos_dir == "down": pos_dir = "up"

    # top queries
    top_q = dim_rows(sc_query({"startDate": start, "endDate": end,
                               "dimensions": ["query"], "rowLimit": 10}).get("rows", []))
    # top pages
    top_p = dim_rows(sc_query({"startDate": start, "endDate": end,
                               "dimensions": ["page"], "rowLimit": 10}).get("rows", []))
    # devices
    dev_rows = dim_rows(sc_query({"startDate": start, "endDate": end,
                                  "dimensions": ["device"]}).get("rows", []))
    devices = {r["key"]: r for r in dev_rows}
    dev_data = [devices.get(d, {"clicks": 0, "impressions": 0}) for d in ["DESKTOP", "MOBILE", "TABLET"]]
    # countries
    ctry = dim_rows(sc_query({"startDate": start, "endDate": end,
                              "dimensions": ["country"], "rowLimit": 10}).get("rows", []))
    for c in ctry:
        c["name"] = country_name(c["key"]); c["flag"] = country_flag(c["key"])
    # search appearance
    sa = dim_rows(sc_query({"startDate": start, "endDate": end,
                            "dimensions": ["searchAppearance"]}).get("rows", []))
    for s in sa:
        s["label"] = sa_label(s["key"])
    # discover
    disc = perf_payload(period, "discover")

    return templates.TemplateResponse("overview.html", {
        "request": request, "active": "overview", "site_url": SITE_URL,
        "period": period,
        "clicks_total": fmt_num(cur["clicks_total"]), "clicks_raw": cur["clicks_total"],
        "imps_total": fmt_num(cur["imps_total"]), "imps_raw": cur["imps_total"],
        "avg_ctr": f"{cur['ctr']}%", "avg_position": cur["pos"],
        "clicks_chg": clicks_chg, "clicks_dir": clicks_dir,
        "imps_chg": imps_chg, "imps_dir": imps_dir,
        "ctr_chg": ctr_chg, "ctr_dir": ctr_dir,
        "pos_chg": pos_chg, "pos_dir": pos_dir,
        "p_clicks": p_clicks, "p_imps": p_imps,
        "dates": json.dumps(cur["dates"]),
        "clicks_series": json.dumps(cur["clicks"]),
        "imps_series": json.dumps(cur["imps"]),
        "queries": top_q, "pages": top_p,
        "dev_data": dev_data,
        "dev_json": json.dumps([d["clicks"] for d in dev_data]),
        "countries": ctry,
        "search_appearance": sa,
        "discover_clicks": fmt_num(disc["clicks_total"]),
        "discover_imps": fmt_num(disc["imps_total"]),
        "has_discover": disc["imps_total"] > 0,
        "fmt": fmt_num,
    })


@app.get("/gsc/performance", response_class=HTMLResponse)
async def performance(request: Request, period: int = Query(30), type: str = Query("web")):
    if type not in ("web", "image", "video", "news", "discover", "googleNews"):
        type = "web"
    start, end = str(days_ago(period)), str(today())
    cur = perf_payload(period, type)

    # previous period
    pstart, pend = str(days_ago(period * 2)), str(days_ago(period + 1))
    prev_rows = sc_query({"startDate": pstart, "endDate": pend,
                          "dimensions": ["date"], "type": type}).get("rows", [])
    p_clicks, p_imps, p_ctr, p_pos = totals(prev_rows)
    # build previous series aligned by index
    prev_clicks = [int(r["clicks"]) for r in prev_rows]
    prev_imps   = [int(r["impressions"]) for r in prev_rows]

    def fetch(dim, limit=200):
        return dim_rows(sc_query({"startDate": start, "endDate": end,
                                  "dimensions": [dim], "rowLimit": limit,
                                  "type": type}).get("rows", []))

    queries   = fetch("query", 500)
    pages     = fetch("page", 500)
    countries = fetch("country", 250)
    for c in countries:
        c["name"] = country_name(c["key"]); c["flag"] = country_flag(c["key"])
    devices   = fetch("device")
    for d in devices:
        d["label"] = DEVICE_LABEL.get(d["key"], d["key"])
    dates_dim = fetch("date", 500)
    appearance = fetch("searchAppearance")
    for a in appearance:
        a["label"] = sa_label(a["key"])

    # device donut data
    dmap = {d["key"]: d["clicks"] for d in devices}
    donut = [dmap.get("DESKTOP", 0), dmap.get("MOBILE", 0), dmap.get("TABLET", 0)]

    return templates.TemplateResponse("performance.html", {
        "request": request, "active": "performance", "site_url": SITE_URL,
        "period": period, "type": type, "periods": PERIODS,
        "clicks_total": fmt_num(cur["clicks_total"]),
        "impressions_total": fmt_num(cur["imps_total"]),
        "avg_ctr": f"{cur['ctr']}%", "avg_position": cur["pos"],
        "p_clicks": fmt_num(p_clicks), "p_imps": fmt_num(p_imps),
        "p_ctr": f"{p_ctr}%", "p_pos": p_pos,
        "dates": json.dumps(cur["dates"]),
        "clicks_series": json.dumps(cur["clicks"]),
        "imps_series": json.dumps(cur["imps"]),
        "prev_clicks": json.dumps(prev_clicks),
        "prev_imps": json.dumps(prev_imps),
        "queries": queries, "pages": pages, "countries": countries,
        "devices": devices, "dates_dim": dates_dim, "appearance": appearance,
        "donut": json.dumps(donut),
    })


@app.get("/gsc/discover", response_class=HTMLResponse)
async def discover(request: Request, period: int = Query(30)):
    start, end = str(days_ago(period)), str(today())
    cur = perf_payload(period, "discover")
    pages = dim_rows(sc_query({"startDate": start, "endDate": end,
                               "dimensions": ["page"], "rowLimit": 100,
                               "type": "discover"}).get("rows", []))
    return templates.TemplateResponse("discover.html", {
        "request": request, "active": "discover", "site_url": SITE_URL,
        "period": period, "periods": PERIODS,
        "clicks_total": fmt_num(cur["clicks_total"]),
        "impressions_total": fmt_num(cur["imps_total"]),
        "ctr": f"{cur['ctr']}%",
        "has_data": cur["imps_total"] > 0,
        "dates": json.dumps(cur["dates"]),
        "clicks_series": json.dumps(cur["clicks"]),
        "imps_series": json.dumps(cur["imps"]),
        "pages": pages,
    })


@app.get("/gsc/search-appearance", response_class=HTMLResponse)
async def search_appearance(request: Request, period: int = Query(30)):
    start, end = str(days_ago(period)), str(today())
    rows = dim_rows(sc_query({"startDate": start, "endDate": end,
                              "dimensions": ["searchAppearance"]}).get("rows", []))
    for r in rows:
        r["label"] = sa_label(r["key"])
    return templates.TemplateResponse("search_appearance.html", {
        "request": request, "active": "search-appearance", "site_url": SITE_URL,
        "period": period, "periods": PERIODS,
        "rows": rows,
    })


@app.get("/gsc/links", response_class=HTMLResponse)
async def links(request: Request, period: int = Query(90)):
    start, end = str(days_ago(period)), str(today())
    # top linked pages = top pages by impressions (external visibility proxy)
    top_pages = dim_rows(sc_query({"startDate": start, "endDate": end,
                                   "dimensions": ["page"], "rowLimit": 100}).get("rows", []))
    top_pages.sort(key=lambda x: x["impressions"], reverse=True)
    # top anchor queries
    anchors = dim_rows(sc_query({"startDate": start, "endDate": end,
                                 "dimensions": ["query"], "rowLimit": 100}).get("rows", []))
    anchors.sort(key=lambda x: x["impressions"], reverse=True)
    # page + query cross-dimension (which queries lead to which pages)
    cross = sc_query({"startDate": start, "endDate": end,
                      "dimensions": ["page", "query"], "rowLimit": 100}).get("rows", [])
    cross_rows = []
    for r in cross:
        cross_rows.append({
            "page": r["keys"][0], "query": r["keys"][1],
            "clicks": int(r["clicks"]), "impressions": int(r["impressions"]),
        })
    cross_rows.sort(key=lambda x: x["impressions"], reverse=True)
    return templates.TemplateResponse("links.html", {
        "request": request, "active": "links", "site_url": SITE_URL,
        "period": period, "periods": PERIODS,
        "top_pages": top_pages, "anchors": anchors, "cross": cross_rows,
    })


@app.get("/gsc/sitemaps", response_class=HTMLResponse)
async def sitemaps(request: Request):
    try:
        r = requests.get(f"{WM_BASE}/sitemaps", headers=gsc_headers(), timeout=30)
        sitemap_list = r.json().get("sitemap", []) if r.ok else []
    except Exception:
        sitemap_list = []
    sitemaps_data = []
    for s in sitemap_list:
        sitemaps_data.append({
            "path": s.get("path", ""),
            "type": s.get("type", ""),
            "submitted": s.get("submitted", ""),
            "lastDownloaded": s.get("lastDownloaded", "")[:10] if s.get("lastDownloaded") else "—",
            "lastSubmitted": s.get("lastSubmitted", "")[:10] if s.get("lastSubmitted") else "—",
            "warnings": s.get("warnings", 0),
            "errors": s.get("errors", 0),
            "contents": s.get("contents", []),
        })
    return templates.TemplateResponse("sitemaps.html", {
        "request": request, "active": "sitemaps", "site_url": SITE_URL,
        "sitemaps": sitemaps_data,
    })


@app.get("/gsc/url-inspection", response_class=HTMLResponse)
async def url_inspection_page(request: Request, url: str = ""):
    result = None
    error  = None
    if url:
        payload = {"inspectionUrl": url, "siteUrl": SITE_URL}
        try:
            r = requests.post(f"{SC_BASE}/urlInspection/index:inspect",
                              headers=gsc_headers(), json=payload, timeout=60)
            if r.ok:
                result = r.json().get("inspectionResult", {})
            else:
                error = r.json().get("error", {}).get("message", r.text)
        except Exception as e:
            error = str(e)
    return templates.TemplateResponse("url_inspection.html", {
        "request": request, "active": "url-inspection", "site_url": SITE_URL,
        "inspected_url": url, "result": result, "error": error,
    })


# ─── CrUX helpers ─────────────────────────────────────────────────────────────

CWV_KEYS = ["largest_contentful_paint", "interaction_to_next_paint",
            "cumulative_layout_shift", "first_contentful_paint",
            "experimental_time_to_first_byte"]
CWV_LABELS = {"largest_contentful_paint": "LCP",
              "interaction_to_next_paint": "INP",
              "cumulative_layout_shift": "CLS",
              "first_contentful_paint": "FCP",
              "experimental_time_to_first_byte": "TTFB"}
CWV_NAMES = {"largest_contentful_paint": "Largest Contentful Paint",
             "interaction_to_next_paint": "Interaction to Next Paint",
             "cumulative_layout_shift": "Cumulative Layout Shift",
             "first_contentful_paint": "First Contentful Paint",
             "experimental_time_to_first_byte": "Time to First Byte"}
CWV_THRESHOLDS = {"largest_contentful_paint": (2500, 4000),
                  "interaction_to_next_paint": (200, 500),
                  "cumulative_layout_shift": (0.1, 0.25),
                  "first_contentful_paint": (1800, 3000),
                  "experimental_time_to_first_byte": (800, 1800)}

def crux_request(endpoint, form_factor):
    url = f"https://chromeuxreport.googleapis.com/v1/records:{endpoint}"
    params = {"key": CRUX_API_KEY} if CRUX_API_KEY else {}
    try:
        r = requests.post(url, params=params,
                          json={"origin": SITE_URL.rstrip("/"),
                                "formFactor": form_factor,
                                "metrics": CWV_KEYS}, timeout=30)
        if r.ok:
            return r.json().get("record", {})
    except Exception:
        pass
    return {}

def cwv_status(p75, key):
    if p75 is None: return "no-data"
    lo, hi = CWV_THRESHOLDS.get(key, (0, 0))
    if p75 <= lo: return "good"
    if p75 <= hi: return "needs-improvement"
    return "poor"

def fmt_p75(p75, key):
    if p75 is None: return "—"
    if key == "cumulative_layout_shift":
        return f"{float(p75):.2f}"
    p75 = float(p75)
    if p75 >= 1000:
        return f"{p75/1000:.1f}s"
    return f"{int(p75)}ms"

def parse_cwv_record(record):
    metrics = record.get("metrics", {})
    out = {}
    for k in CWV_KEYS:
        m = metrics.get(k, {})
        hist = m.get("histogram", [])
        p75 = m.get("percentiles", {}).get("p75")
        try:
            p75 = float(p75) if p75 is not None else None
        except (TypeError, ValueError):
            p75 = None
        out[k] = {
            "label": CWV_LABELS[k], "name": CWV_NAMES[k],
            "p75": p75, "p75_display": fmt_p75(p75, k),
            "status": cwv_status(p75, k),
            "good": round(hist[0]["density"] * 100) if len(hist) > 0 else 0,
            "ni":   round(hist[1]["density"] * 100) if len(hist) > 1 else 0,
            "poor": round(hist[2]["density"] * 100) if len(hist) > 2 else 0,
        }
    return out

def parse_cwv_history(record):
    """Return {key: [p75 values over collection periods]} for sparklines."""
    metrics = record.get("metrics", {})
    out = {}
    for k in CWV_KEYS:
        series = metrics.get(k, {}).get("percentilesTimeseries", {}).get("p75s", [])
        clean = []
        for v in series:
            try:
                clean.append(float(v))
            except (TypeError, ValueError):
                clean.append(None)
        out[k] = clean
    return out


@app.get("/gsc/core-web-vitals", response_class=HTMLResponse)
async def core_web_vitals(request: Request):
    mobile_rec  = crux_request("queryRecord", "PHONE")
    desktop_rec = crux_request("queryRecord", "DESKTOP")
    mob_hist  = crux_request("queryHistoryRecord", "PHONE")
    desk_hist = crux_request("queryHistoryRecord", "DESKTOP")

    has_data = bool(mobile_rec) or bool(desktop_rec)

    # Top pages from GSC — always available, useful even without CrUX
    top_pages = dim_rows(sc_query({"startDate": str(days_ago(90)),
                                   "endDate": str(today()),
                                   "dimensions": ["page"], "rowLimit": 15}).get("rows", []))

    # Device breakdown from GSC — useful performance context
    dev_rows = sc_query({"startDate": str(days_ago(30)), "endDate": str(today()),
                         "dimensions": ["device"]}).get("rows", [])
    devices = []
    for r in dev_rows:
        key = r.get("keys", [""])[0]
        devices.append({
            "key": key,
            "label": DEVICE_LABEL.get(key, key.title()),
            "clicks": int(r.get("clicks", 0)),
            "impressions": int(r.get("impressions", 0)),
            "ctr": round(r.get("ctr", 0) * 100, 1),
            "pos": round(r["position"], 1) if "position" in r else 0.0,
        })

    # PSI direct links for top pages
    psi_base = "https://pagespeed.web.dev/report?url="
    psi_links = [{"url": p["key"], "psi_url": psi_base + urllib.parse.quote(p["key"], safe="")} for p in top_pages[:8]]

    return templates.TemplateResponse("core_web_vitals.html", {
        "request": request, "active": "core-web-vitals", "site_url": SITE_URL,
        "mobile": parse_cwv_record(mobile_rec),
        "desktop": parse_cwv_record(desktop_rec),
        "mobile_hist": json.dumps(parse_cwv_history(mob_hist)),
        "desktop_hist": json.dumps(parse_cwv_history(desk_hist)),
        "cwv_keys": CWV_KEYS,
        "has_data": has_data,
        "has_crux_key": bool(CRUX_API_KEY),
        "top_pages": top_pages,
        "devices": devices,
        "psi_links": psi_links,
    })


@app.get("/gsc/indexing", response_class=HTMLResponse)
async def indexing(request: Request):
    rows = dim_rows(sc_query({"startDate": str(days_ago(30)), "endDate": str(today()),
                              "dimensions": ["page"], "rowLimit": 200}).get("rows", []))
    return templates.TemplateResponse("indexing.html", {
        "request": request, "active": "indexing", "site_url": SITE_URL,
        "pages": rows, "total": len(rows),
    })


@app.get("/gsc/settings", response_class=HTMLResponse)
async def settings(request: Request):
    # property/permission info from sites endpoint
    perm = "—"; verified = False
    user_email = "—"
    try:
        r = requests.get(f"https://www.googleapis.com/webmasters/v3/sites/{ENC_SITE}",
                         headers=gsc_headers(), timeout=30)
        if r.ok:
            data = r.json()
            perm = data.get("permissionLevel", "—")
            verified = True
    except Exception:
        pass
    # OAuth user info
    try:
        h = gsc_headers()
        ui = requests.get("https://www.googleapis.com/oauth2/v2/userinfo",
                          headers={"Authorization": h["Authorization"]}, timeout=30)
        if ui.ok:
            user_email = ui.json().get("email", "—")
    except Exception:
        pass
    # sitemap count
    sm_count = 0
    try:
        sr = requests.get(f"{WM_BASE}/sitemaps", headers=gsc_headers(), timeout=30)
        if sr.ok:
            sm_count = len(sr.json().get("sitemap", []))
    except Exception:
        pass
    # API status checks
    api_status = []
    try:
        t = sc_query({"startDate": str(days_ago(7)), "endDate": str(today()),
                      "dimensions": ["date"]})
        api_status.append(("Search Analytics API", "error" not in t))
    except Exception:
        api_status.append(("Search Analytics API", False))
    api_status.append(("Sitemaps API", verified))
    api_status.append(("URL Inspection API", verified))
    api_status.append(("CrUX API", bool(CRUX_API_KEY)))

    return templates.TemplateResponse("settings.html", {
        "request": request, "active": "settings", "site_url": SITE_URL,
        "permission": perm, "verified": verified,
        "user_email": user_email, "project": PROJECT,
        "sitemap_count": sm_count, "api_status": api_status,
        "site_type": "URL prefix" if SITE_URL.startswith("http") else "Domain",
    })


@app.get("/gsc/health")
async def health():
    return JSONResponse({"status": "ok"})
