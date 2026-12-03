"""Merge scraped LinkedIn data into public/data.json and public/photos/*.jpg.

Sources:
  base: /home/claude/site/data.json   (group members, small photos, years)
  hd:   optional JSON with {"ph": {slug: {p, name, head}}, "edu": {slug: {y, seg}}}
"""
import base64, io, json, os, re, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHOTOS = os.path.join(ROOT, 'public', 'photos')
os.makedirs(PHOTOS, exist_ok=True)

base = json.load(open('/home/claude/site/data.json'))
hd = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {'ph': {}, 'edu': {}}

def slug_of(u):
    return u.rstrip('/').split('/in/')[1]

def save_photo(slug, data_url, size):
    if not data_url:
        return ''
    raw = base64.b64decode(data_url.split(',', 1)[1])
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    w, h = im.size
    s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))
    if s > size:
        im = im.resize((size, size), Image.LANCZOS)
    path = f'photos/{slug}.jpg'
    im.save(os.path.join(ROOT, 'public', path), quality=86, optimize=True)
    return path

people = {}
for group in ('cur', 'alum'):
    for r in base[group]:
        s = slug_of(r['u'])
        people[s] = {'slug': s, 'name': r['n'], 'headline': r['h'], 'year': r['y'],
                     'photo_small': r['p']}

# Year overrides: graduation date on USC education entry (checked by hand)
YEAR = {'jacob-kaliberda': 2027, 'wesleyayersjr': 2027, 
    'andrew-english-': 2028, 'niccolo-nisato': 2028, 'jotieyadav': 2027,
    'michaelsilvioluca': 2028,
    'charlesfaletti': 2027,
}

# New scholars found outside the group: slug -> (name, year from USC education)
NEW = {
    'sophiachapman1': ('Sophia Chapman', 2028), 'clifford-daniel-93869131b': ('Cliff Daniel', 2028),
    'lachlanlanik': ('Lachlan Lanik', 2028), 'lily-obrien': ("Lily O'Brien", 2028),
    'sahil-agarwal-066056202': ('Sahil Agarwal', 2028), 'william-obryan': ("William O'Bryan", 2028),
    'henry-schrader-86441432a': ('Henry Schrader', 2028),
    'siena-ainge': ('Siena Ainge', 2027), 'rafael-restano-freitas': ('Rafael Freitas', 2027),
    'nategrabowski': ('Nate Grabowski', 2027), 'mike-lawson45': ('Michael Lawson', 2027),
    'lukeribar': ('Luke Ribar', 2027), 'jackrichardson2005': ('Jack Richardson', 2027),
    'brandon-jung-thapa-3694a1298': ('Brandon Thapa', 2027), 'nicholas-riga': ('Nicholas Riga', 2027),
    'aravpatel1': ('Arav Patel', 2027),
    'alainajackson': ('Alaina Jackson', 2029), 'ryanbranham08': ('Ryan Branham', 2029),
    'hudson-garraux': ('Hudson Garraux', 2029),
}
for s, (n, y) in NEW.items():
    people.setdefault(s, {'slug': s, 'name': n, 'headline': '', 'year': y, 'photo_small': ''})
    people[s]['year'] = y

# Use exact year from the education read when available
for s, e in hd.get('edu', {}).items():
    if s in people and str(e.get('y', '')).isdigit() and s not in YEAR:
        people[s]['year'] = int(e['y'])
        people[s]['edu'] = e.get('seg', '')
for s, y in YEAR.items():
    if s in people:
        people[s]['year'] = y

def clean_head(h):
    h = re.sub(r'Carolina Finance Scholars?( Program)?( at the [^|]+)?', '', h or '', flags=re.I)
    h = h.replace('University of South Carolina', 'UofSC').replace('Darla Moore School of Business', 'Moore School')
    parts = [p.strip(' |·-') for p in re.split(r'[|·]', h)]
    return ' · '.join(p for p in parts if p)

# Headlines + HD photos
for s, v in hd.get('ph', {}).items():
    if s not in people:
        continue
    head = v.get('head', '')
    bits = [b.strip() for b in head.split(' / ')]
    if len(bits) > 1 and not people[s]['headline']:
        # first line is name; headline follows (skip pronouns / degree markers)
        for b in bits[1:]:
            if len(b) > 12 and not re.match(r'^(He|She|They)/', b):
                people[s]['headline'] = b
                break
    people[s]['photo_hd'] = v.get('p', '')

# Current = graduates Dec 2026 or later (Dec 2026 grads still enrolled this month)
DEC_2026 = {'jacob-kaliberda', 'wesleyayersjr'}
out = {'scholars': [], 'alumni': []}
for s, p in people.items():
    photo = ''
    if p.get('photo_hd'):
        photo = save_photo(s, p['photo_hd'], 640)
    elif p.get('photo_small'):
        photo = save_photo(s, p['photo_small'], 400)
    rec = {'name': p['name'], 'headline': clean_head(p['headline']), 'year': p['year'],
           'url': f'https://www.linkedin.com/in/{s}/', 'photo': photo, 'hd': bool(p.get('photo_hd'))}
    y = p['year']
    if (y and y >= 2027) or s in DEC_2026:
        out['scholars'].append(rec)
    else:
        out['alumni'].append(rec)

json.dump(out, open(os.path.join(ROOT, 'public', 'data.json'), 'w'), indent=1)
print(len(out['scholars']), 'scholars,', len(out['alumni']), 'alumni,',
      sum(r['hd'] for r in out['scholars']), 'scholars with HD photos')
