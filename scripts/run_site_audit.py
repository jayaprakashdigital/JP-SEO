#!/usr/bin/env python3
"""
Site audit crawler for drshivdiggikar.com — writes directly to OpenSEO SQLite.
Run: python3 /root/run_site_audit.py
"""
import sqlite3, uuid, json, time, re
from datetime import datetime, timezone
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError
from html.parser import HTMLParser

DB_SRC = '/app/.wrangler/state/v3/d1/miniflare-D1DatabaseObject/8776b4b8f1ef4325faa1c4edcc1d76726313abcd813c380a6b567bfe699b1f34.sqlite'
DB_TMP = '/tmp/openseo_audit.sqlite'
PROJECT_ID = 'd3d37c23-cc93-4b17-87f8-ad5f8c68cc39'
USER_ID = 'local-admin'
START_URL = 'https://drshivdiggikar.com'
MAX_PAGES = 100

HEADERS = {
    'User-Agent': 'OpenSEO-Audit-Bot/1.0 (+https://drshivdiggikar.com)',
    'Accept': 'text/html,application/xhtml+xml',
    'Accept-Language': 'en-US,en;q=0.9',
}

class SEOParser(HTMLParser):
    def __init__(self, base_url):
        super().__init__()
        self.base_url = base_url
        self.base_domain = urlparse(base_url).netloc
        self.title = ''
        self.meta_description = ''
        self.canonical = ''
        self.robots_meta = ''
        self.og_title = ''
        self.og_description = ''
        self.og_image = ''
        self.h_counts = {1:0,2:0,3:0,4:0,5:0,6:0}
        self.h_order = []
        self.images = []
        self.internal_links = set()
        self.external_links = set()
        self.has_schema = False
        self.hreflang = []
        self._in_title = False
        self._in_body = False
        self._body_text = []
        self._current_h = None
        self._script_type = None
        self._in_script = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'title': self._in_title = True
        elif tag == 'meta':
            name = (attrs.get('name') or '').lower()
            prop = (attrs.get('property') or '').lower()
            content = attrs.get('content', '')
            if name == 'description': self.meta_description = content
            elif name == 'robots': self.robots_meta = content
            elif prop == 'og:title': self.og_title = content
            elif prop == 'og:description': self.og_description = content
            elif prop == 'og:image': self.og_image = content
        elif tag == 'link':
            rel = (attrs.get('rel') or '').lower()
            if rel == 'canonical': self.canonical = attrs.get('href', '')
            elif rel == 'alternate' and attrs.get('hreflang'):
                self.hreflang.append({'lang': attrs['hreflang'], 'href': attrs.get('href', '')})
        elif tag in ('h1','h2','h3','h4','h5','h6'):
            n = int(tag[1])
            self.h_counts[n] += 1
            self.h_order.append(tag)
            self._current_h = tag
        elif tag == 'img':
            src = attrs.get('src', '')
            alt = attrs.get('alt')
            if src:
                self.images.append({'src': src, 'alt': alt or '', 'missing_alt': alt is None or alt.strip() == ''})
        elif tag == 'a':
            href = attrs.get('href', '')
            if href and not href.startswith(('#','mailto:','tel:','javascript:')):
                full = urljoin(self.base_url, href)
                parsed = urlparse(full)
                if parsed.netloc == self.base_domain:
                    self.internal_links.add(full)
                elif parsed.netloc:
                    self.external_links.add(full)
        elif tag == 'script':
            stype = attrs.get('type', '')
            if 'application/ld+json' in stype:
                self.has_schema = True
                self._script_type = 'json-ld'
            self._in_script = True
        elif tag == 'body':
            self._in_body = True

    def handle_endtag(self, tag):
        if tag == 'title': self._in_title = False
        elif tag in ('h1','h2','h3','h4','h5','h6'): self._current_h = None
        elif tag == 'script':
            self._in_script = False
            self._script_type = None

    def handle_data(self, data):
        if self._in_title and not self.title:
            self.title = data.strip()
        if self._in_body and not self._in_script:
            text = data.strip()
            if text:
                self._body_text.append(text)
        if self._script_type == 'json-ld' and data.strip():
            self.has_schema = True

    @property
    def word_count(self):
        full_text = ' '.join(self._body_text)
        return len(full_text.split())

def fetch_page(url):
    start = time.time()
    try:
        req = Request(url, headers=HEADERS)
        resp = urlopen(req, timeout=15)
        elapsed = int((time.time() - start) * 1000)
        content = resp.read()
        charset = 'utf-8'
        ct = resp.headers.get('Content-Type', '')
        if 'charset=' in ct:
            charset = ct.split('charset=')[-1].strip()
        html = content.decode(charset, errors='replace')
        final_url = resp.geturl()
        return {'ok': True, 'status': resp.status, 'html': html, 'url': final_url,
                'redirect': final_url if final_url != url else None, 'ms': elapsed}
    except HTTPError as e:
        return {'ok': False, 'status': e.code, 'html': '', 'url': url, 'redirect': None, 'ms': int((time.time()-start)*1000)}
    except URLError as e:
        return {'ok': False, 'status': 0, 'html': '', 'url': url, 'redirect': None, 'ms': int((time.time()-start)*1000)}

def is_indexable(robots_meta, status_code):
    if status_code not in (200, 301, 302): return False
    rm = (robots_meta or '').lower()
    return 'noindex' not in rm

import subprocess
import shutil

# Copy DB from container
print(f"Copying database from container...")
subprocess.run(['docker', 'cp', f'openseo-d2ed-openseo-1:{DB_SRC}', DB_TMP], check=True, capture_output=True)

conn = sqlite3.connect(DB_TMP)
c = conn.cursor()

# Create audit record
audit_id = str(uuid.uuid4())
now = datetime.now(timezone.utc).isoformat()
config = json.dumps({'maxPages': MAX_PAGES, 'lighthouseStrategy': 'none'})
c.execute("""INSERT INTO audits (id, project_id, started_by_user_id, start_url, status, config,
    pages_crawled, pages_total, lighthouse_total, lighthouse_completed, lighthouse_failed, current_phase, started_at)
    VALUES (?,?,?,?,'running',?,0,?,0,0,0,'discovery',?)""",
    (audit_id, PROJECT_ID, USER_ID, START_URL, config, MAX_PAGES, now))
conn.commit()
print(f"Audit ID: {audit_id}")

# Crawl
visited = set()
queue = [START_URL]
crawled = []
base_domain = urlparse(START_URL).netloc

print(f"\nCrawling {START_URL}...")
while queue and len(crawled) < MAX_PAGES:
    url = queue.pop(0)
    # Normalize URL
    parsed = urlparse(url)
    norm = parsed._replace(fragment='', query='').geturl()
    if norm in visited: continue
    visited.add(norm)

    print(f"  [{len(crawled)+1}] {url[:70]}")
    result = fetch_page(url)

    page_data = {
        'id': str(uuid.uuid4()),
        'url': url,
        'status_code': result['status'],
        'redirect_url': result.get('redirect'),
        'response_time_ms': result['ms'],
        'title': '', 'meta_description': '', 'canonical_url': '',
        'robots_meta': '', 'og_title': '', 'og_description': '', 'og_image': '',
        'h1_count': 0, 'h2_count': 0, 'h3_count': 0, 'h4_count': 0, 'h5_count': 0, 'h6_count': 0,
        'heading_order_json': '[]', 'word_count': 0,
        'images_total': 0, 'images_missing_alt': 0, 'images_json': '[]',
        'internal_link_count': 0, 'external_link_count': 0,
        'has_structured_data': False, 'hreflang_tags_json': '[]', 'is_indexable': False,
    }

    if result['ok'] and result['html']:
        parser = SEOParser(url)
        try:
            parser.feed(result['html'])
        except Exception: pass
        page_data.update({
            'title': parser.title[:512] if parser.title else '',
            'meta_description': parser.meta_description[:512],
            'canonical_url': parser.canonical[:512],
            'robots_meta': parser.robots_meta,
            'og_title': parser.og_title[:512],
            'og_description': parser.og_description[:512],
            'og_image': parser.og_image[:512],
            'h1_count': parser.h_counts[1],
            'h2_count': parser.h_counts[2],
            'h3_count': parser.h_counts[3],
            'h4_count': parser.h_counts[4],
            'h5_count': parser.h_counts[5],
            'h6_count': parser.h_counts[6],
            'heading_order_json': json.dumps(parser.h_order[:50]),
            'word_count': parser.word_count,
            'images_total': len(parser.images),
            'images_missing_alt': sum(1 for img in parser.images if img['missing_alt']),
            'images_json': json.dumps(parser.images[:100]),
            'internal_link_count': len(parser.internal_links),
            'external_link_count': len(parser.external_links),
            'has_structured_data': parser.has_schema,
            'hreflang_tags_json': json.dumps(parser.hreflang),
            'is_indexable': is_indexable(parser.robots_meta, result['status']),
        })
        # Add new internal links to queue
        for link in parser.internal_links:
            p = urlparse(link)
            norm_link = p._replace(fragment='', query='').geturl()
            if norm_link not in visited and p.netloc == base_domain:
                if not any(norm_link.endswith(ext) for ext in ('.jpg','.png','.gif','.pdf','.zip','.css','.js')):
                    queue.append(link)

    c.execute("""INSERT INTO audit_pages
        (id,audit_id,url,status_code,redirect_url,title,meta_description,canonical_url,robots_meta,
         og_title,og_description,og_image,h1_count,h2_count,h3_count,h4_count,h5_count,h6_count,
         heading_order_json,word_count,images_total,images_missing_alt,images_json,
         internal_link_count,external_link_count,has_structured_data,hreflang_tags_json,is_indexable,response_time_ms)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        (page_data['id'], audit_id, page_data['url'], page_data['status_code'], page_data['redirect_url'],
         page_data['title'], page_data['meta_description'], page_data['canonical_url'], page_data['robots_meta'],
         page_data['og_title'], page_data['og_description'], page_data['og_image'],
         page_data['h1_count'], page_data['h2_count'], page_data['h3_count'],
         page_data['h4_count'], page_data['h5_count'], page_data['h6_count'],
         page_data['heading_order_json'], page_data['word_count'],
         page_data['images_total'], page_data['images_missing_alt'], page_data['images_json'],
         page_data['internal_link_count'], page_data['external_link_count'],
         1 if page_data['has_structured_data'] else 0,
         page_data['hreflang_tags_json'], 1 if page_data['is_indexable'] else 0,
         page_data['response_time_ms']))

    crawled.append(page_data)
    c.execute("UPDATE audits SET pages_crawled=?, pages_total=? WHERE id=?", (len(crawled), len(crawled), audit_id))
    conn.commit()
    time.sleep(0.3)

# Complete
completed_at = datetime.now(timezone.utc).isoformat()
c.execute("UPDATE audits SET status='completed', current_phase='complete', completed_at=?, pages_total=? WHERE id=?",
          (completed_at, len(crawled), audit_id))
conn.commit()
conn.close()

# Copy back
subprocess.run(['docker', 'cp', DB_TMP, f'openseo-d2ed-openseo-1:{DB_SRC}'], check=True, capture_output=True)

print(f"\n✅ Audit complete: {len(crawled)} pages crawled")
pages_no_title = sum(1 for p in crawled if not p['title'])
pages_no_desc = sum(1 for p in crawled if not p['meta_description'])
pages_no_h1 = sum(1 for p in crawled if p['h1_count'] == 0)
print(f"   Missing title: {pages_no_title}")
print(f"   Missing description: {pages_no_desc}")
print(f"   Missing H1: {pages_no_h1}")
print(f"\nView at: https://openseo-d2ed.srv1654276.hstgr.cloud/p/{PROJECT_ID}/audit")
