# ============================================================
# ARCHIVO: servidor.py
# Sirve para VER la app en el navegador mientras trabajas
# en Visual Studio Code (asi ves los cambios al instante).
#
# OJO: la app NO necesita este servidor para funcionar.
# Es solo una ayuda para desarrollar. En el APK y abriendo
# index.html con doble clic, la app funciona igual de sola.
#
# Uso:  python servidor.py
# Luego abre:  http://127.0.0.1:8765
# Para apagarlo: Ctrl + C en la terminal.
# ============================================================

import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PUERTO = 8765
CARPETA = Path(__file__).resolve().parent  # la carpeta de este archivo


def main():
    # ThreadingHTTPServer = servidor web clasico de Python (solo biblioteca estandar)
    servidor = ThreadingHTTPServer(("127.0.0.1", PUERTO),
                                   lambda *args, **kwargs: SimpleHTTPRequestHandler(
                                       *args, directory=str(CARPETA), **kwargs))
    direccion = f"http://127.0.0.1:{PUERTO}"
    print("=" * 52)
    print("  LatteSoftware - Suma iuiai cafe")
    print(f"  Abre en tu navegador: {direccion}")
    print("  Apaga el servidor con Ctrl + C")
    print("=" * 52)
    webbrowser.open(direccion)  # abre el navegador solo (si se puede)
    try:
        servidor.serve_forever()  # se queda atendiendo peticiones
    except KeyboardInterrupt:
        print("\nServidor apagado. Hasta luego.")


if __name__ == "__main__":
    main()
