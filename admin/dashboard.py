"""Private single-owner console. Start from the checkout root."""
import json, os, secrets, subprocess, sys, tempfile, time
from pathlib import Path
from http.server import BaseHTTPRequestHandler, HTTPServer
from providers import PROVIDERS, ADAPTERS, monitor

def owner(action,*ids):
    subprocess.run(["node","admin/owner.mjs",action,str(queue),*ids],check=True,timeout=60,stdout=subprocess.DEVNULL)

def save(state):
    with tempfile.NamedTemporaryFile(mode="w",dir=queue.parent,delete=False) as f:
        json.dump(state,f,ensure_ascii=False)
    os.replace(f.name,queue)

def command(data):
    state=json.loads(queue.read_text())
    rows=state["rows"]
    action=data["action"]
    if action=="integrity":
        return json.loads(subprocess.check_output(["node","admin/integrity.mjs"],timeout=15))
    if action=="list":
        return dict(rows=rows,providers=PROVIDERS,feeds=list(ADAPTERS))
    if action=="probe":
        return monitor(data["source"])
    if action=="sync":
        seen={r["source"] for r in rows}
        for r in ADAPTERS[data["provider"]]():
            if r["source"] not in seen:
                rows.append(r)
                seen.add(r["source"])
        save(state)
        return True
    if data.get("version")!=revision():
        raise ValueError()
    key=data["id"]
    selected=next((r for r in rows if r["id"]==key),None)
    if action=="save":
        row=data["row"]
        if not key.startswith("ext-") or key!=row["id"] or any(
            r["id"]!=key and (r["source"],r["title"])==(row["source"],row["title"]) for r in rows
        ): raise ValueError()
        row["status"]="review"
        if selected:rows[rows.index(selected)]=row
        else:rows.append(row)
        save(state)
    elif action=="discard" and selected and selected["status"]=="review":
        # Never change the live catalog when discarding a local draft.
        rows.remove(selected)
        save(state)
    elif action in ("publish","remove") and selected and data.get("confirm")==key:
        if selected["status"]!=("review" if action=="publish" else "published"):raise ValueError()
        owner(action,key)
    else:raise ValueError()
    return True

def revision():
    import hashlib
    return hashlib.sha256(queue.read_bytes()).hexdigest()

class Console(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def reply(self,body,mime):
        self.send_response(200)
        self.send_header("Content-Type",mime+"; charset=utf-8")
        self.send_header("Cache-Control","no-store")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Security-Policy","default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        if self.headers.get("Host")!=host or self.path not in ("/","/panel.js"):
            return self.send_error(403)
        js=self.path!="/"
        self.reply(Path("admin/panel."+("js" if js else "html")).read_bytes(),"text/javascript" if js else "text/html")
    def do_POST(self):
        if (self.path!="/api" or self.headers.get("Host")!=host or
            self.headers.get("Origin")!="http://"+host or time.monotonic()>expires or
            not secrets.compare_digest(self.headers.get("X-Owner",""),token)):
            return self.send_error(403)
        try:
            n=int(self.headers.get("Content-Length",0))
            if not 0<n<=1200000:raise ValueError()
            result=command(json.loads(self.rfile.read(n)))
            self.reply(json.dumps(dict(result=result,version=revision())).encode(),"application/json")
        except Exception:
            self.send_error(400,"Check review data, revision, permissions or provider availability")

if __name__=="__main__":
    os.umask(0o077)
    queue=Path(sys.argv[1]).resolve()
    if queue.is_relative_to(Path.cwd()) or queue.parent.stat().st_mode & 0o077:
        raise SystemExit("Use a private directory (0700) outside the checkout")
    owner("queue" if queue.exists() else "pull")
    token=secrets.token_urlsafe(32)
    expires=time.monotonic()+3600
    server=HTTPServer(("127.0.0.1",0),Console)
    host="127.0.0.1:"+str(server.server_port)
    print("http://"+host+"/#"+token,flush=True)
    server.serve_forever()
