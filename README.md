# LatteSoftware — POS para Suma iuiai café

Aplicación de caja para el café-bar **Suma iuiai café**, en su verde de marca
y con su logo. Funciona **100% en el dispositivo, sin internet y sin servidor**:
los productos, precios, ventas y cierres se guardan en el equipo
(`localStorage`), y el carrito vive en memoria.

- **Administradora:** Alejandra Leyton (`admin` / `1234`)
- **Cajero:** `cajero` / `1234`
- **APK ya compilado:** `LatteSoftware.apk` (en esta carpeta)

---

## 🗂️ Mapa del proyecto (qué archivo hace qué)

```
LatteSoftware/
├─ index.html               ← La estructura: login, menú lateral, caja,
│                             cobro, recibo, historial, admin y cierre
├─ css/
│  └─ styles.css            ← TODOS los colores y estilos (el verde está
│                             en las primeras variables, :root)
├─ js/
│  ├─ datos.js              ← EL MENÚ: categorías, productos y precios COP
│  │                         + los usuarios. ¡Este es el que más editarás!
│  └─ app.js                 ← La lógica: login, venta, cobro con teclado,
│                             cambio, recibo, historial y cierre de caja
├─ logo-suma-iuiai.jpg      ← El logo del café (login, barra, menú, recibo
│                             e icono de la app)
├─ logo-original.jpg        ← Copia del logo original tal cual llegó
├─ servidor.py              ← Python: ver la app en el navegador (desarrollo)
├─ compilar_apk.py          ← Python: compilar el APK con un comando
├─ compilar-apk.ps1         ← Lo mismo que compilar_apk.py, en PowerShell
├─ LatteSoftware.apk        ← APK listo para instalar en la tablet
├─ .vscode/                 ← Ajustes y tareas para Visual Studio Code
├─ .gitignore               ← Lo que NO se sube a GitHub (builds, etc.)
└─ android/                 ← Proyecto Android
   └─ app/src/main/
      ├─ java/.../MainActivity.java   ← Puente WebView (no se toca casi nunca)
      ├─ assets/www/                  ← Copia de la web dentro del APK
      └─ res/                        ← Icono (tu logo) y tema verde
```

**La app es HTML + CSS + JavaScript.** Python se usa para dos cosas simples
(verla en el navegador y compilar el APK). La única parte Java es
`MainActivity.java`, una carcasa corta que Android exige para abrir la web
dentro de la tablet: tiene comentarios en español, pero normalmente no
tendrás que tocarla.

---

## 💻 Trabajar en Visual Studio Code

1. Abre **Visual Studio Code**.
2. `Archivo → Abrir carpeta...` y elige esta carpeta `LatteSoftware`.
3. VS Code te ofrecerá instalar la extensión de Python: acéptala (queda
   guardado en `.vscode/extensions.json`).
4. Edita los archivos con normalidad: `js/datos.js` para el menú,
   `css/styles.css` para colores, `index.html` para textos.

### Ver los cambios en el navegador (2 formas)

**Opción 1 — doble clic:** abre `index.html` en tu navegador. Funciona solo,
sin servidor.

**Opción 2 — servidor Python (recomendada mientras desarrollas):**

```bash
python servidor.py
```

Abre http://127.0.0.1:8765 y deja la terminal abierta: cada vez que guardes
un cambio, recarga la página (F5) y lo verás. Para apagarlo: `Ctrl + C`.
En VS Code también está como tarea: `Terminal → Run Task → Vista previa en
el navegador (Python)`.

> El servidor es **solo para desarrollo**. La app no depende de él: en la
> tablet (APK) y abriendo el archivo directo funciona igual.

---

## 🛒 La caja, en resumen

- **Barra de categorías** con los 68 productos y precios en COP (10 categorías:
  Variedad de Té, Café, Cacao, Cerveza Artesanal, Bebida Ancestral, Otras
  Bebidas con Alcohol, Tortas, Sándwiches, Cremas y Sopas, Helados).
- Botón **Agregar** por producto, cantidades `+ / −`, total automático.
- **Cobro en Efectivo:** teclado numérico táctil, montos rápidos y cálculo de
  **Cambio / Vueltas**. **Datáfono Bold:** Aprobada / Pendiente / Rechazada.
- **Recibo** con el logo, número, fecha/hora, detalle, total, método y cambio:
  botones *Imprimir* y *Nueva venta* (más Enviar recibo y Abrir cajón).
- **Alejandra (Administradora)** además puede: editar precios, agregar
  productos, ver el historial con totales, exportar CSV y hacer el
  **cierre de caja**. El Cajero solo vende.

### Editar el menú a mano

Abre `js/datos.js`. Cada producto es una línea `["Nombre", precio],` dentro
de su categoría. Para uno nuevo, copia una línea y cambia nombre y precio.
Guarda, recarga la página… y listo. (Si editas precios desde el panel
*Productos y precios*, quedan guardados en ese dispositivo; si quieres que
queden en el código para GitHub, cámbialos aquí en `datos.js`.)

### Cambiar el verde o el logo

- **Color:** en `css/styles.css`, las primeras variables (`--navy`, `--green`…)
  y el degradado de la barra (`#9DBE9C`, el verde de tu dashboard).
- **Logo:** reemplaza el archivo `logo-suma-iuiai.jpg` por el nuevo con el
  **mismo nombre**. Nada más que tocar: login, barra, menú, recibo e icono
  del APK lo toman de ahí. (El icono del APK se regenera al compilar si el
  logo cambió de forma importante: vuelve a correr `compilar_apk.py`.)

---

## 📱 Instalar en cualquier tablet o celular (Android 7.0 o superior)

El APK es una aplicación normal e instalable: tiene icono (tu logo), nombre
**LatteSoftware**, aparece en el cajón de apps y se desinstala como cualquier
otra. **No necesita internet, cuenta, servidor ni estar prendido el computador.**

¿Por qué no depende de un servidor? Porque al compilar, la web completa
(`index.html`, `css/`, `js/` y el logo) va **empaquetada dentro del propio
APK** (en `assets/www/`). La app abre esos archivos internos del teléfono —
como cuando abres un archivo guardado en Descargas — y guarda ventas y datos
en la memoria del equipo. El `servidor.py` es **solo** una ayuda para ver
cambios en tu computador mientras programas; la tablet nunca lo usa.

### Compatibilidad

- Android **7.0 o superior** (del 2016 en adelante: prácticamente todo).
- Cualquier marca y arquitectura (Samsung, Xiaomi, Motorola, tablets…):
  la app no trae código nativo, es un solo APK universal de 0,27 MB.
- Recomendado: tablet de 8" o más y Android 10+ para que se vea cómoda;
  en celular también funciona (la pantalla se apila).

### Instalación paso a paso (sin computador)

1. Pasa el archivo **`LatteSoftware.apk`** a la tablet o celular, como
   prefieras: cable USB (a la carpeta Descargas), enviarte el archivo por
   WhatsApp/Telegram, Bluetooth, Google Drive o correo.
2. En el dispositivo, abre el archivo desde **Descargas** (o desde el explorador
   de archivos) y toca **Instalar**.
3. La primera vez Android pregunta si permites instalar desde esa fuente
   (*Permitir / Instalar de todos modos*): acepta. Es normal en toda app
   que no viene de Play Store.
4. Terminada la instalación aparece el icono con tu logo. Ábrelo e ingresa:
   `admin` / `1234` (**Alejandra Leyton**, Administradora) o `cajero` / `1234`.
5. ¡Listo! Ya puedes vender sin señal. Apágalo, reinícialo: las ventas,
   productos y precios quedan guardados **en ese equipo**.

### Notas importantes

- **Actualizaciones:** si luego compilas una versión nueva y la instalas
  encima de la anterior, las ventas guardadas se conservan (mismo APK,
  mismo computador de compilación).
- **No borres datos:** desinstalar la app o borrar su almacenamiento borra
  el historial de ese equipo. Como respaldo, entra como Administradora a
  *Historial de ventas → Exportar CSV* de vez en cuando.
- **Cada equipo es independiente:** sin servidor no hay sincronización entre
  tablets; cada una lleva su propia caja, que es justo lo que se pidió.

---

## 📦 Compilar el APK

Requisitos la primera vez: **JDK 17+** y **Android SDK** (Android Studio trae
ambos). Después:

```bash
python compilar_apk.py
```

El script copia `index.html`, `css/`, `js/` y el logo al proyecto Android,
busca Java y el SDK, compila con Gradle y deja el resultado en:

```
LatteSoftware/LatteSoftware.apk
```

Instálalo en la tablet copiando el archivo, o desde el computador:

```bash
adb install -r LatteSoftware.apk
```

(Equivalente en PowerShell: `.\compilar-apk.ps1`.)

---

## 🐙 Subirlo a GitHub paso a paso

Ya tienes listo el `.gitignore` (deja fuera las carpetas de compilación,
`local.properties` y cachés de Python; el `LatteSoftware.apk` sí se sube
porque es pequeño y así cualquiera lo puede descargar e instalar).

1. Abre esta carpeta en **GitHub.com** → `+` → *New repository*.
   Nombre sugerido: `LatteSoftware-Suma-iuiai-cafe`. Déjalo **sin** README
   inicial (para que no haya conflicto) y pulsa *Create repository*.
2. En VS Code, abre la terminal (`Ctrl + ñ`) estando en esta carpeta y ejecuta:

   ```bash
   git init
   git add .
   git commit -m "LatteSoftware POS - Suma iuiai cafe v1"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
   git push -u origin main
   ```

   Cambia `TU_USUARIO/TU_REPO` por la dirección que te dio GitHub
   (botón verde *Code* en tu repositorio nuevo).
3. Recarga GitHub: verás `index.html`, `css/`, `js/`, los `.py`, el logo y
   el APK.

**Para guardar cambios siguientes** (después de editar algo):

```bash
git add .
git commit -m "Descripcion breve del cambio"
git push
```

> Si prefieres no usar comandos, GitHub Desktop hace lo mismo con botones:
> *Add Local Repository* → elige esta carpeta → escribe el mensaje →
> *Commit* → *Push origin*.

---

## Nota final

Los usuarios de prueba (`admin`/`cajero`, clave `1234`) se validan en el
dispositivo, pensando en la caja del café sin señal ni servidor. Si el día
de mañana quieren sincronizar ventas entre varios equipos, eso ya pediría
un servidor aparte; hoy la prioridad era que funcionara sola, rápido y en
su verde, con su logo.
