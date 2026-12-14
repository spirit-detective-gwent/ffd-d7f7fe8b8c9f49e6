"""Static file server for the harness (rebuilt Dec 14, 2026; see h.py)."""
import http.server, socketserver, threading, functools
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True; daemon_threads = True
def serve(root):
    srv = TS(('127.0.0.1', 0), functools.partial(Q, directory=str(root))); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return port
