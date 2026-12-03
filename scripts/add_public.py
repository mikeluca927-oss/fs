"""Add alumni named as Carolina Finance Scholars in public USC and Poets&Quants pages."""
import json

SC_SHAW = 'https://www.sc.edu/study/colleges_schools/moore/about/press_room/news_and_announcements/2023/shawcircle.php'
SC_PQ = 'https://www.sc.edu/study/colleges_schools/moore/about/press_room/news_and_announcements/2024/pandqstudents.php'
PQ = 'https://poetsandquantsforundergrads.com/admissions/under-the-radar-inside-darla-moores-pipeline-to-top-wall-street-firms/'
PQ2 = 'https://poetsandquantsforundergrads.com/admissions/under-the-radar-inside-darla-moores-pipeline-to-top-wall-street-firms/2/'
MCNAIR = 'https://sc.edu/about/offices_and_divisions/fellowships_and_scholar_programs/top_scholars/top_scholar_alumni/2020/mcnair/barton_stephanie.php'

PEOPLE = [
    ('Jordan Fowler', 2024, SC_PQ, [['Founder and CEO', 'Shaw Circle', '2023']],
     'Jordan Fowler is a Carolina Finance Scholars alum, Class of 2024. Jordan founded Shaw Circle, a student-run hedge fund, and was named a Poets&Quants Best & Brightest business major.'),
    ('Carter Burns', 2024, SC_SHAW, [['Chief Investment Officer', 'Shaw Circle', '2023']],
     'Carter Burns is a Carolina Finance Scholars alum, Class of 2024. Carter co-founded Shaw Circle and served as its chief investment officer.'),
    ('Alexa Zunich', 2024, SC_SHAW, [['Director of Investor Relations', 'Shaw Circle', '2023']],
     'Alexa Zunich is a Carolina Finance Scholars alum, Class of 2024. Alexa was director of investor relations at Shaw Circle.'),
    ('Christian Welch', 2024, SC_SHAW, [['Director of Fund Development', 'Shaw Circle', '2023']],
     'Christian Welch is a Carolina Finance Scholars alum, Class of 2024. Christian was director of fund development at Shaw Circle.'),
    ('Andrew Nye', 2025, SC_SHAW, [['Chief Financial Officer', 'Shaw Circle', '2023']],
     'Andrew Nye is a Carolina Finance Scholars alum, Class of 2025. Andrew was chief financial officer of Shaw Circle.'),
    ('Ryan Henry', 2025, SC_SHAW, [['Director of Business Development', 'Shaw Circle', '2023']],
     'Ryan Henry is a Carolina Finance Scholars alum, Class of 2025. Ryan was director of business development at Shaw Circle.'),
    ('Spencer Allen', 2024, PQ, [['Summer Analyst (Aerospace, Defense & Government)', 'Jefferies', 'Summer 2023']],
     'Spencer Allen is a Carolina Finance Scholars alum, Class of 2024. Spencer interned at Jefferies in its aerospace, defense and government group.'),
    ('Haley Dietsch', 2020, PQ2, [['Private Equity Associate', 'AEA Investors', '2022'], ['Investment Banking Analyst', 'Credit Suisse', '2020']],
     'Haley Dietsch is a Carolina Finance Scholars alum, Class of 2020. Haley started in investment banking at Credit Suisse and moved to AEA Investors as a private equity associate.'),
    ('Stephanie Barton', 2020, MCNAIR, [['Financial Analyst', 'Greystar Real Estate Partners', '2020']],
     'Stephanie Barton is a Carolina Finance Scholars alum, Class of 2020. Stephanie joined Greystar Real Estate Partners as a financial analyst in Charleston.'),
]

d = json.load(open('public/data.json'))
have = {p['name'].lower() for k in ('scholars', 'alumni') for p in d[k]}
added = 0
for name, year, src, exp, bio in PEOPLE:
    if name.lower() in have:
        continue
    d['alumni'].append({
        'name': name, 'headline': exp[0][0] + ' at ' + exp[0][1], 'year': year,
        'url': src + '#' + name.lower().replace(' ', '-'), 'photo': '',
        'exp': [{'title': t, 'firm': f, 'when': w, 'status': 'past'} for t, f, w in exp],
        'bio': bio,
    })
    added += 1
json.dump(d, open('public/data.json', 'w'))
print('added', added, 'alumni total', len(d['alumni']))
