"""Network review, no content import. Run from repository root."""
import difflib, hashlib, html, json, re, subprocess
from pathlib import Path
from compare141 import api, download

def module(path):
    return json.loads(Path(path).read_text().split('=',1)[1].strip()[:-1])

source = html.unescape(re.sub('<[^>]+>','',api('fa',102189,'text')))
for key, block in module('data/post.js').items():
    assert block in source
    print(key,len(block),hashlib.sha256(block.encode()).hexdigest())
raw = api('ar',283602,'wikitext')
body = subprocess.check_output(['node','--input-type=module','-e',
    'import {editions} from "./data/editions.js"; process.stdout.write(editions.find(x=>x[0]==="shaq")[6][0][1])']).decode()
ops = difflib.SequenceMatcher(None,body,raw,autojunk=False).get_opcodes()
print('shaq:1 app offset, raw range, raw-only sequence')
for op,i,j,a,b in ops:
    if op=='equal':continue
    assert op=='insert' and not raw[a:b].strip(" '\n")
    print(i,a,b,repr(raw[a:b]))
events=json.loads(Path('data/events.js').read_text().split(',events=')[1].strip()[:-1])
feed=json.loads(download('https://www.duas.org/data_v2/events-data.json'))
for e in events:
    original=feed[int(e['id'][1:])]
    assert e['reference']==original['date']+' · '+original['title']
    assert e['key']=='-'.join(str(int(n)) for n in original['date'].split('-'))
print('Calendar feed references',len(events),'alternative fields populated',sum(bool(e['alternatives']) for e in events))
for month in range(1,13):
    print(month,sum(e['key'].split('-')[0]==str(month) for e in events))
