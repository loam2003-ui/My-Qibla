"""Public city-centre fixtures only. Compare spherical courses using Cartesian tangent projection."""
import csv,json,math,subprocess,datetime as dt
from concurrent.futures import ThreadPoolExecutor
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
from shutil import which
cities=[
('Beirut',33.8938,35.5018,'Asia/Beirut'),('Tyre',33.2705,35.2038,'Asia/Beirut'),
('Montreal',45.5017,-73.5673,'America/Toronto'),('Calgary',51.0447,-114.0719,'America/Edmonton'),
('Najaf',32.0259,44.3463,'Asia/Baghdad'),('Qom',34.6416,50.8746,'Asia/Tehran'),
('Mecca',21.3891,39.8579,'Asia/Riyadh'),('London',51.5074,-.1278,'Europe/London'),
('Stockholm',59.3293,18.0686,'Europe/Stockholm'),('Sydney',-33.8688,151.2093,'Australia/Sydney')]
def bearing(lat,lon):
 a,b,c,d=map(math.radians,[lat,lon,21.422487,39.826206])
 x,y,z=math.cos(c)*math.cos(d),math.cos(c)*math.sin(d),math.sin(c)
 east=y*math.cos(b)-x*math.sin(b)
 north=z*math.cos(a)-(x*math.cos(b)+y*math.sin(b))*math.sin(a)
 return math.degrees(math.atan2(east,north))%360
def get(arg):
 (city,lat,lon,zone),(month,date)=arg
 day=dt.date(2026,month,date)
 base=[city,lat,lon,day,zone,dt.datetime(2026,month,date,tzinfo=ZoneInfo(zone)).utcoffset(),round(bearing(lat,lon),4)]
 url=f'https://api.aladhan.com/v1/timings/{day:%d-%m-%Y}?latitude={lat}&longitude={lon}&method=0&school=0'
 try:
  d=json.loads(subprocess.check_output(['curl','--retry','1','-fsSL','--max-time','18',url]))['data']
  meta=d['meta'];t=d['timings']
  ok=meta['method']['id']==0 and meta['timezone']==zone and abs(float(meta['latitude'])-lat)<.001 and abs(float(meta['longitude'])-lon)<.001
  return base+['match' if ok else 'inspect',meta['timezone'],meta['latitudeAdjustmentMethod'],*[t[k] for k in ['Fajr','Sunrise','Dhuhr','Asr','Sunset','Maghrib','Isha']]]
 except Exception:return base+['unavailable']
with ThreadPoolExecutor(3) as pool:rows=list(pool.map(get,[(c,m) for c in cities for m in [(6,21),(12,21),(3,1),(3,8),(3,29),(4,5),(10,4),(10,25),(11,1)]]))
with open('evidence/seasonal.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow('city lat lon date zone offset qibla metadata providerZone highLatitudeMethod Fajr Sunrise Dhuhr Asr Sunset Maghrib Isha'.split());w.writerows(rows)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which("chromium"))
 t=b.new_page()
 t.goto('http://127.0.0.1:4174/')
 for name,a,l,z in cities:
  result=t.evaluate('([a,l])=>qibla(a,l)',[a,l])
  assert abs(result-bearing(a,l))<1e-7,name
 print('PASS 10 bearings. Provider metadata matches',sum(r[7]=='match' for r in rows),'of 90')
