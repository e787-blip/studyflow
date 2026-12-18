from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        open('result.txt','wb').write(self.rfile.read(int(self.headers['Content-Length'])))
        self.send_response(200); self.end_headers()
ThreadingHTTPServer(('127.0.0.1', 8796), H).serve_forever()
