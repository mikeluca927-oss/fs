"""Attach experience + years to public/data.json and build a firm index."""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'public', 'data.json')
d = json.load(open(D))
exp = json.load(open(os.path.join(ROOT, 'scripts', 'internships.json')))
years = json.load(open(os.path.join(ROOT, 'scripts', 'years.json')))

ALIAS = {
    'J.P. Morgan': 'JPMorgan', 'JPMorgan Chase': 'JPMorgan', 'JPMorganChase': 'JPMorgan',
    'Truist Securities': 'Truist', 'Jefferies Credit Partners': 'Jefferies',
    'McKinsey & Company': 'McKinsey', 'Bain & Company': 'Bain', 'FT Partners': 'FT Partners',
    'Citizens Capital Markets & Advisory': 'Citizens', 'Societe Generale': 'Societe Generale',
}
def firm(c):
    return ALIAS.get(c, c)

def status(period):
    p = period or ''
    if p == 'Current':
        return 'now'
    if p == 'Full-time' or '2027' in p:
        return 'incoming'
    return 'past'

def slug(u):
    return u.rstrip('/').split('/in/')[1]

# Move people whose class is decided by the cohort post (profile unclear)
move_to_2027 = {'davidcgerth'}
for p in list(d['alumni']):
    if slug(p['url']) in move_to_2027:
        d['alumni'].remove(p); p['year'] = 2027; d['scholars'].append(p)

for group in ('scholars', 'alumni'):
    for p in d[group]:
        s = slug(p['url'])
        if not p.get('year') and s in years:
            p['year'] = years[s]
        p['exp'] = [{'title': t, 'firm': firm(c), 'when': w, 'status': status(w)}
                    for t, c, w in exp.get(s, []) if c]

json.dump(d, open(D, 'w'), indent=1)
print(len(d['scholars']), 'scholars', len(d['alumni']), 'alumni',
      sum(1 for g in ('scholars', 'alumni') for p in d[g] if p['exp']), 'with experience')

# ---------- Bios ----------
import re as _re
def clean_title(t):
    t = _re.sub(r'^Incoming (Summer )?(20\d\d )?', '', t or '').strip()
    t = _re.sub(r'\s*\(return offer\)', '', t)
    if ', ' in t:
        head, rest = t.split(', ', 1)
        t = f'{head} ({rest})'
    return t
def art(t):
    return 'an' if t[:1].upper() in 'AEIOU' else 'a'
def join(xs):
    xs = list(dict.fromkeys(xs))
    return xs[0] if len(xs) == 1 else ', '.join(xs[:-1]) + ' and ' + xs[-1]

def bio(p, alum):
    first = _re.sub(r'\(.*?\)', '', p['name']).split()[0]
    ex = p.get('exp', [])
    s = []
    if alum:
        s.append(f"{p['name']} is a Carolina Finance Scholars alum" + (f", Class of {p['year']}." if p.get('year') else "."))
    else:
        s.append(f"{p['name']} is a Class of {p['year']} Carolina Finance Scholar at the Darla Moore School of Business.")
    now = [e for e in ex if e['status'] == 'now']
    inc = [e for e in ex if e['status'] == 'incoming']
    past = [e for e in ex if e['status'] == 'past']
    if now:
        e = now[0]; t = clean_title(e['title'])
        s.append(f"{first} is currently {art(t)} {t} at {e['firm']}." if t else f"{first} currently works at {e['firm']}.")
    for e in inc[:2]:
        t = clean_title(e['title'])
        if e['when'] == 'Full-time':
            s.append(f"{first} will join {e['firm']} full-time as {art(t)} {t}.")
        elif not t or 'offer' in t.lower():
            s.append(f"{first} will join {e['firm']} in {e['when'].lower()}.")
        else:
            s.append(f"{first} will join {e['firm']} as {art(t)} {t} in {e['when'].lower()}.")
    firms_past = [e['firm'] for e in past if e['firm'] not in {x['firm'] for x in now + inc}]
    if firms_past:
        verb = 'interned at' if not alum and all(_re.search(r'Intern|Summer|Analyst|Extern|Fellow', e['title'], _re.I) for e in past) else 'previously worked at'
        s.append(f"{first} {verb} {join(firms_past[:4])}.")
    return ' '.join(s)

for group, alum in (('scholars', False), ('alumni', True)):
    for p in d[group]:
        p['bio'] = bio(p, alum)
json.dump(d, open(D, 'w'), indent=1)
print(d['scholars'][4]['bio']); print(d['alumni'][3]['bio'])
