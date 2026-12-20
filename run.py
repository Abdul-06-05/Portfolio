"""Start a local preview of the portfolio with python run.py."""

import errno
import sys
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class PreviewServer(ThreadingHTTPServer):
    # Windows can otherwise let two previews share the same listening port.
    allow_reuse_address = sys.platform != "win32"
    allow_reuse_port = False


def main():
    folder = Path(__file__).resolve().parent
    handler = partial(SimpleHTTPRequestHandler, directory=str(folder))
    host = "127.0.0.1"
    try:
        server = PreviewServer((host, 8000), handler)
    except OSError as error:
        if error.errno not in (errno.EADDRINUSE, errno.EACCES):
            raise
        # Let Windows choose a free port if another preview is running.
        server = PreviewServer((host, 0), handler)

    with server:
        url = f"http://{host}:{server.server_port}/"
        print(f"Portfolio: {url}", flush=True)
        print("Press Ctrl+C to stop the preview.")
        try:
            webbrowser.open(url)
        except (webbrowser.Error, OSError):
            print("Open the link above in your browser.")
        server.serve_forever()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nPreview stopped.")
