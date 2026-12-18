import json,time,sys,tempfile,threading,http.client,secrets
from pathlib import Path
sys.path.insert(0,'admin')
import dashboard as d
with tempfile.TemporaryDirectory() as root:
 d.queue=Path(root)/'queue.json'
 d.queue.write_text('{"rows":[]}')
 d.token=secrets.token_urlsafe(32)
 d.expires=time.monotonic()+60
 with d.HTTPServer(('127.0.0.1',0),d.Console) as server:
  d.host='127.0.0.1:'+str(server.server_port)
  threading.Thread(target=server.serve_forever,daemon=True).start()
  def check(token,origin,status):
   conn=http.client.HTTPConnection(d.host,timeout=15)
   conn.request('POST','/api',json.dumps(dict(action='integrity')),{"Origin":origin,"X-Owner":token})
   r=conn.getresponse()
   assert r.status==status,r.status
   if status==200:
    report=json.loads(r.read())['result']
    assert len(report['records'])==123 and len(report['coverage'])==12
   conn.close()
  check('','http://'+d.host,403)
  check(d.token,'https://example.org',403)
  check(d.token,'http://'+d.host,200)
  d.expires=0
  check(d.token,'http://'+d.host,403)
  server.shutdown()
print('PASS owner-only integrity API, origin, expiry and report')
