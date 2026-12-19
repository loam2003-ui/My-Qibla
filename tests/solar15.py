"""Approximate sanity check only. NOAA fractional-year equations, local apparent noon iteration omitted."""
import math as m,csv,datetime as dt
from zoneinfo import ZoneInfo
def compare(r):
 day=dt.date.fromisoformat(r['date'])
 lat=m.radians(float(r['lat']))
 gamma=2*m.pi*(day.timetuple().tm_yday-1)/365
 c,s=m.cos,m.sin
 eq=229.18*(.000075+.001868*c(gamma)-.032077*s(gamma)-.014615*c(2*gamma)-.040849*s(2*gamma))
 dec=.006918-.399912*c(gamma)+.070257*s(gamma)-.006758*c(2*gamma)+.000907*s(2*gamma)-.002697*c(3*gamma)+.00148*s(3*gamma)
 zone=ZoneInfo(r['zone'])
 offset=dt.datetime.combine(day,dt.time(12),zone).utcoffset().total_seconds()/60
 noon=720-4*float(r['lon'])-eq+offset
 out=[r['city'],r['date']]
 for field,angle,direction in [('Fajr',16,-1),('Sunrise',.833,-1),('Dhuhr',0,0),('Sunset',.833,1),('Maghrib',4,1),('Isha',14,1)]:
  x=(-s(m.radians(angle))-s(lat)*s(dec))/(c(lat)*c(dec))
  if direction and abs(x)>1:
   out.append('no crossing');continue
  observed=noon+(direction*4*m.degrees(m.acos(x)) if direction else 0)
  h,minute=map(int,r[field].split(':'))
  out.append(round((60*h+minute-observed+720)%1440-720,1))
 return out
with open('evidence/seasonal.csv') as f,open('evidence/seasonal-deltas.csv','w',newline='') as g:
 w=csv.writer(g,lineterminator='\n')
 w.writerow('City Date Fajr Sunrise Dhuhr Sunset Maghrib Isha'.split())
 for row in csv.DictReader(f):
  if row['Isha']:w.writerow(compare(row))
