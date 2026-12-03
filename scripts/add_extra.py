import json
d=json.load(open('public/data.json'))
extra=[("Sophia Rowan","sophia-rowan",2026),("David Gerth","davidcgerth",2026),("Lucas Niedbalec","lucas-niedbalec",2025),("Nick Magnotta","nickmagnotta",2026),("Thomas Hoban","thomas-hoban",None),("Aidan Mercer","aidan-aj-mercer",None),("Kyle Shue","kyle-shue-735861128",2020),("Fei Zhou","zhou-y-fei",None),("Allison Boone","allisonboone",None),("Sota Asano","sotaasano",None)]
have={r['url'] for r in d['scholars']+d['alumni']}
for n,s,y in extra:
  u=f'https://www.linkedin.com/in/{s}/'
  if u not in have: d['alumni'].append({'name':n,'headline':'','year':y,'url':u,'photo':'','hd':False})
d['scholars'].append({'name':'James Kahl','headline':'','year':2027,'url':'https://www.linkedin.com/in/jamesdkahl/','photo':'','hd':False}) if 'https://www.linkedin.com/in/jamesdkahl/' not in have else None
json.dump(d,open('public/data.json','w'),indent=1)
