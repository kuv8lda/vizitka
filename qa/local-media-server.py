"""Local QA only. Map exact media URL to separately staged original; no prod writes."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import sys
root=Path(__file__).parent.resolve()
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root/'candidate/site'),**kwargs)
    def end_headers(self):
        self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
        super().end_headers()
    def translate_path(self,path):
        if path.split('?',1)[0]=='/media/order-demo-v1.mp4': return str(root/'media/order-demo-v1.mp4')
        if path.split('?',1)[0]=='/media/order-demo-v1.vtt': return str(root/'media/order-demo-v1.vtt')
        if path.split('?',1)[0]=='/construction/vor-checked.xlsx': return str(root/'media/vor-checked.xlsx')
        return super().translate_path(path)
ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),Handler).serve_forever()
