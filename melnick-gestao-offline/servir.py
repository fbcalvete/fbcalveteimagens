#!/usr/bin/env python3
# Servidor local para rodar o app offline (sem hospedar em lugar nenhum).
# Ele serve os arquivos em 127.0.0.1 e abre o navegador. Nada fica publico.
import http.server, socketserver, webbrowser, os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8787
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def log_message(self, *a): pass
with socketserver.TCPServer(("127.0.0.1", PORT), H) as httpd:
    url = f"http://127.0.0.1:{PORT}/index.html"
    print("App rodando em", url, "\nFeche esta janela para parar.")
    try: webbrowser.open(url)
    except Exception: pass
    httpd.serve_forever()
