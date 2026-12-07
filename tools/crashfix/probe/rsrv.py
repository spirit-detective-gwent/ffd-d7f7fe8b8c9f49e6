"""Static server with HTTP Range (206) support, like the real host. serve(root) -> port."""
import http.server, socketserver, threading, functools, os, re
class R(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def send_head(self):
        rng = self.headers.get('Range'); path = self.translate_path(self.path)
        if not rng or os.path.isdir(path) or not os.path.exists(path): return super().send_head()
        m = re.match(r'bytes=(\d*)-(\d*)', rng); size = os.path.getsize(path)
        if not m: return super().send_head()
        a, b = m.group(1), m.group(2)
        if a == '': a, b = max(0, size - int(b)), size - 1
        else: a = int(a); b = int(b) if b else size - 1
        b = min(b, size - 1)
        if a >= size: self.send_error(416); return None
        f = open(path, 'rb'); f.seek(a); self._rem = b - a + 1
        self.send_response(206); self.send_header('Content-Type', self.guess_type(path)); self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Range', 'bytes %d-%d/%d' % (a, b, size)); self.send_header('Content-Length', str(self._rem)); self.end_headers(); return f
    def copyfile(self, src, dst):
        rem = getattr(self, '_rem', None)
        if rem is None: return super().copyfile(src, dst)
        while rem > 0:
            buf = src.read(min(65536, rem))
            if not buf: break
            try: dst.write(buf)
            except (BrokenPipeError, ConnectionResetError): break
            rem -= len(buf)
        self._rem = None
class S(socketserver.ThreadingTCPServer): allow_reuse_address = True; daemon_threads = True
def serve(root):
    srv = S(('127.0.0.1', 0), functools.partial(R, directory=root)); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return port
