# ============================================================
# pruebas_e2e_playwright.py  (evidencia de pruebas - numeral 2.11 y 2.12)
# ------------------------------------------------------------
# Prueba la app LatteSoftware como lo haria una persona:
# entra, vende, cobra en efectivo y con Bold, imprime el
# recibo, revisa el historial, edita precios y cierra caja.
# Guarda capturas en docs/evidencias/ y un resumen .txt
#
# Requisito:  pip install playwright   (usa el Edge ya instalado)
# Uso:        python docs/pruebas_e2e_playwright.py
# Levanta su propio servidor web temporal SOLO para probar;
# la app en si no depende de ningun servidor.
# ============================================================

import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent.parent          # carpeta LatteSoftware/
EVIDENCIAS = Path(__file__).resolve().parent / "evidencias"
EVIDENCIAS.mkdir(parents=True, exist_ok=True)
PUERTO = 8766
URL = f"http://127.0.0.1:{PUERTO}/index.html"

resultados = []
errores = []


def registrar(caso, descripcion, esperado, obtenido, ok):
    estado = "PASS" if ok else "FAIL"
    resultados.append(f"{caso} | {estado} | {descripcion} | Esperado: {esperado} | Obtenido: {obtenido}")
    print(resultados[-1])


def handler(*args, **kwargs):
    return SimpleHTTPRequestHandler(*args, directory=str(RAIZ), **kwargs)


def main():
    servidor = ThreadingHTTPServer(("127.0.0.1", PUERTO), handler)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()

    with sync_playwright() as p:
        try:
            navegador = p.chromium.launch(channel="msedge")
        except Exception:
            navegador = p.chromium.launch(executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe")
        pagina = navegador.new_page(viewport={"width": 1280, "height": 800})
        pagina.on("pageerror", lambda e: errores.append(str(e)))
        pagina.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)

        pagina.goto(URL)
        pagina.wait_for_selector("#loginForm")
        pagina.screenshot(path=str(EVIDENCIAS / "01_login.png"))
        es = page_text = pagina.evaluate("getComputedStyle(document.querySelector('.brand-logo')).backgroundImage.includes('logo-suma-iuiai.jpg')")
        registrar("CP-01", "Login muestra el logo de Suma iuiai", "logo cargado", f"fondo logo: {es}", bool(es))

        # ---- Login invalido (CP-02) ----
        pagina.fill("#loginUser", "admin"); pagina.fill("#loginPass", "9999")
        pagina.click("#loginForm button[type=submit]"); pagina.wait_for_timeout(300)
        txt = pagina.text_content("#loginError")
        registrar("CP-02", "Clave incorrecta es rechazada", "mensaje de error visible", txt.strip()[:50], "incorrectos" in txt)

        # ---- Login Administradora Alejandra (CP-03) ----
        pagina.click('[data-fill="admin|1234"]')
        pagina.click("#loginForm button[type=submit]"); pagina.wait_for_timeout(400)
        top = pagina.text_content("#topUser"); rol = pagina.text_content("#topRole")
        registrar("CP-03", "Ingreso Administradora Alejandra Leyton", "Alejandra Leyton / Administrador", f"{top} / {rol}", top == "Alejandra Leyton" and rol == "Administrador")

        # ---- Categorias y conteo (CP-04) ----
        cats = pagina.locator(".cat-btn").count()
        todas = pagina.locator(".product-card").count()
        registrar("CP-04", "Barra de categorias y productos precargados", "11 botones (Todas+10) y 68 productos", f"{cats} categorias, {todas} productos", cats == 11 and todas == 68)

        # ---- Categoria Cafe = 19 (CP-05) ----
        pagina.evaluate("document.querySelector('[data-cat=\"Café\"]').click()"); pagina.wait_for_timeout(250)
        n_cafe = pagina.locator(".product-card").count()
        pagina.screenshot(path=str(EVIDENCIAS / "02_pos_categoria_cafe.png"))
        registrar("CP-05", "Categoria Cafe muestra sus productos", "19 productos", f"{n_cafe} productos", n_cafe == 19)

        # ---- Agregar al carrito y total (CP-06) ----
        pagina.evaluate("""(() => {
          const add = n => [...document.querySelectorAll('.product-card')]
            .find(c => c.querySelector('.p-name').textContent === n).querySelector('[data-add]').click();
          add('Latte'); add('Latte'); add('Tinto');
        })()""")
        pagina.wait_for_timeout(300)
        total_txt = pagina.text_content("#cartTotal")
        registrar("CP-06", "Carrito suma 2xLatte + 1xTinto", "$ 23.000", total_txt.strip(), "23.000" in total_txt)

        # ---- Cobro efectivo con teclado: cambio (CP-07) ----
        pagina.click("#btnCharge"); pagina.wait_for_timeout(350)
        for tecla in ["5", "0", "0", "0", "0"]:
            pagina.click(f'#keypad [data-k="{tecla}"]'); pagina.wait_for_timeout(90)
        cambio = pagina.text_content("#payChange")
        pagina.screenshot(path=str(EVIDENCIAS / "03_cobro_efectivo_teclado.png"))
        registrar("CP-07", "Efectivo $50.000 -> Cambio $27.000", "$ 27.000", cambio.strip(), "27.000" in cambio)

        # ---- Recibo efectivo (CP-08) ----
        pagina.click("#btnConfirmPay"); pagina.wait_for_timeout(500)
        rec = pagina.text_content("#rNumber"); ticket = pagina.text_content("#ticketBox")
        pagina.screenshot(path=str(EVIDENCIAS / "04_recibo_efectivo.png"))
        registrar("CP-08", "Recibo de venta en efectivo", "Recibo visible con cambio y logo", rec.strip(), "Cambio" in ticket and "Alejandra Leyton" in ticket)

        # ---- Bold pendiente bloquea (CP-09) ----
        pagina.click("#btnNewSale"); pagina.wait_for_timeout(300)
        pagina.evaluate("""(() => { const c=[...document.querySelectorAll('.product-card')].find(x=>x.querySelector('.p-name').textContent==='Capuccino'); c.querySelector('[data-add]').click(); })()""")
        pagina.click("#btnCharge"); pagina.click("#tabBold")
        pagina.click('#boldState [data-s="Pendiente"]'); pagina.wait_for_timeout(200)
        pagina.screenshot(path=str(EVIDENCIAS / "05_cobro_bold_pendiente.png"))
        pagina.click("#btnConfirmPay"); pagina.wait_for_timeout(300)
        visible = pagina.evaluate("!document.getElementById('payModal').classList.contains('hidden')")
        registrar("CP-09", "Bold Pendiente no completa la venta", "modal sigue abierto", f"modal abierto: {visible}", visible)

        # ---- Bold aprobada completa (CP-10) ----
        pagina.click('#boldState [data-s="Aprobada"]'); pagina.wait_for_timeout(150)
        pagina.click("#btnConfirmPay"); pagina.wait_for_timeout(1500)
        rec2 = pagina.text_content("#rNumber"); ticket2 = pagina.text_content("#ticketBox")
        pagina.screenshot(path=str(EVIDENCIAS / "06_recibo_bold_aprobada.png"))
        registrar("CP-10", "Bold Aprobada genera recibo", "Recibo # 2 con estado Aprobada", rec2.strip(), "Aprobada" in ticket2)

        # ---- Historial y totales (CP-11) ----
        pagina.evaluate("document.querySelector('[data-nav=\"history\"]').click()"); pagina.wait_for_timeout(400)
        filas = pagina.locator("#historyBody tr").count()
        total_gral = pagina.text_content("#stAll")
        pagina.screenshot(path=str(EVIDENCIAS / "07_historial.png"))
        registrar("CP-11", "Historial con las 2 ventas", "2 filas y total $ 32.500", f"{filas} filas, total {total_gral.strip()}", filas == 2 and "32.500" in total_gral)

        # ---- Admin: editar precio (CP-12) ----
        pagina.evaluate("document.querySelector('[data-nav=\"products\"]').click()"); pagina.wait_for_timeout(400)
        pagina.evaluate("""(() => {
          const fila = [...document.querySelectorAll('#adminBody tr')].find(r => r.querySelector('td').textContent.trim() === 'Tinto');
          const inp = fila.querySelector('[data-price]');
          inp.value = '4500'; inp.dispatchEvent(new Event('change', {bubbles:true}));
        })()""")
        pagina.wait_for_timeout(300)
        precio = pagina.evaluate("JSON.parse(localStorage.getItem('latte_products_v1')).find(p=>p.name==='Tinto').price")
        registrar("CP-12", "Administradora edita un precio", "Tinto = 4500 guardado", f"precio={precio}", precio == 4500)

        # ---- Admin: agregar producto (CP-13) ----
        pagina.fill("#newName", "Jugo de maracuya (prueba)")
        pagina.evaluate("document.getElementById('newCategory').value='Café'; document.getElementById('newPrice').value='8000';")
        pagina.click("#addProductForm button[type=submit]"); pagina.wait_for_timeout(400)
        existe = pagina.evaluate("document.getElementById('adminBody').textContent.includes('Jugo de maracuya (prueba)')")
        pagina.screenshot(path=str(EVIDENCIAS / "08_productos_admin.png"))
        registrar("CP-13", "Administradora agrega un producto", "producto nuevo en la tabla", f"existe: {existe}", bool(existe))

        # ---- Cierre de caja (CP-14) ----
        pagina.evaluate("document.querySelector('[data-nav=\"close\"]').click()"); pagina.wait_for_timeout(400)
        pagina.click("#btnDoClose"); pagina.wait_for_timeout(250)
        pagina.click("#confirmOk"); pagina.wait_for_timeout(400)
        cierres = pagina.evaluate("JSON.parse(localStorage.getItem('latte_cierres_v1')||'[]').length")
        pagina.screenshot(path=str(EVIDENCIAS / "09_cierre_caja.png"))
        registrar("CP-14", "Cierre de caja del turno", "1 cierre registrado", f"cierres={cierres}", cierres == 1)

        # ---- Cajero: acceso restringido (CP-15) ----
        pagina.click("#btnLogoutTop"); pagina.wait_for_timeout(300)
        pagina.click('[data-fill="cajero|1234"]')
        pagina.click("#loginForm button[type=submit]"); pagina.wait_for_timeout(400)
        ocultos = pagina.evaluate("""(() => ['history','products','close'].map(n => {
          const el = document.querySelector('[data-nav="'+n+'"]'); return el.classList.contains('hidden'); }))()""")
        vender_visible = pagina.evaluate("!document.querySelector('[data-nav=\"pos\"]').classList.contains('hidden')")
        pagina.screenshot(path=str(EVIDENCIAS / "10_pos_cajero.png"))
        registrar("CP-15", "Cajero solo ve Vender y Salir", "historial/productos/cierre ocultos", f"ocultos={ocultos}, vender={vender_visible}", all(ocultos) and vender_visible)

        navegador.close()

    servidor.shutdown()
    resumen = "\n".join(resultados) + f"\n\nErrores de consola/pagina: {len(errores)}\n" + "\n".join(errores[:10])
    (EVIDENCIAS / "resultados_pruebas.txt").write_text(
        "LatteSoftware - Resultados de pruebas funcionales (Playwright + Edge)\n" + "=" * 70 + "\n" + resumen + "\n", encoding="utf-8")
    pasaron = sum(1 for r in resultados if "| PASS |" in r)
    print(f"\nRESUMEN: {pasaron}/{len(resultados)} casos PASS. Detalle en docs/evidencias/resultados_pruebas.txt")


if __name__ == "__main__":
    main()
