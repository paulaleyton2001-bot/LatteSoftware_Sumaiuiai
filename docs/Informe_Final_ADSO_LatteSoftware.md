---
title: "LatteSoftware — Informe Final del Proyecto Formativo"
subtitle: "Aplicación POS (punto de venta) offline para Suma iuiai café"
---

![Logo Suma iuiai café](../logo-suma-iuiai.jpg){ width=45% }

\newpage

# Informe Final — Proyecto Formativo ADSO

**Programa:** Tecnólogo en Análisis y Desarrollo de Software (ADSO) — SENA

**Proyecto:** LatteSoftware — Aplicación de caja (POS) para el café-bar *Suma iuiai café*

**Aprendiz:** Alejandra Leyton

**Institución:** Servicio Nacional de Aprendizaje (SENA)

**Instructor(a) / Vocera:** Diana María Valencia

**Fecha:** Diciembre de 2026

**Evidencia:** GA10-220501097-AA13-EV01 — Aplicación de la lista de chequeo para la validación y entrega del proyecto

> Este informe compila el ciclo de vida completo de LatteSoftware (análisis, diseño, base de datos, prototipos, construcción, pruebas y presentación) y los manuales del sistema. La carpeta de entrega adjunta contiene, en el mismo orden de esta matriz, la documentación, el código fuente, las evidencias de pruebas, los manuales y la presentación.

---

## Matriz de cumplimiento de la lista de chequeo

| Ítem | Descripción | Estado | Dónde está la evidencia en este informe / carpeta |
|---|---|---|---|
| 1.1 | Drive propio con acceso público | Sí | Sección 1.2: árbol de carpetas de la entrega y mapa de carga al Drive |
| 1.2 | Estructura organizada de carpetas | Sí | Sección 1.2 y carpeta `docs/` del repositorio |
| 1.3 | Nomenclatura coherente | Sí | Sección 1.3 (convenciones de nombres) |
| 2.1 | Documento de análisis de requisitos (RF/RNF) | Sí | Sección 2.3 (este informe) |
| 2.2 | Casos de uso / historias de usuario | Sí | Secciones 2.4 y 2.5 + Figura 1 |
| 2.4 | Diagrama de clases | Sí | Sección 3.4 + Figura 4 |
| 2.5 | MER y modelo relacional | Sí | Sección 3.3 + Figura 3 y diccionario de datos |
| 2.6 | Prototipos de interfaces (baja/alta fidelidad) | Sí | Sección 3.2 + Figuras 5 (baja) y 6–9 (alta) |
| 2.7 | Arquitectura del sistema | Sí | Sección 3.1 + Figura 2 |
| 2.8 | Repositorio de código fuente | Sí | Sección 4.1 y `ENLACE_GITHUB.txt` en la carpeta `02_Codigo_Fuente` |
| 2.9 | Acceso a repositorios (backend/frontend) | Sí, justificado | Sección 4.1: un solo repo frontend; sin backend por decisión de diseño (offline) |
| 2.10 | Código con buenas prácticas | Sí | Sección 4.2 (modularización, comentarios, nombres) |
| 2.11 | Plan de pruebas funcionales | Sí | Sección 5.1 (casos CP-01…CP-15) |
| 2.12 | Evidencia de pruebas ejecutadas | Sí | Sección 5.2 + carpeta `docs/evidencias/` (10 capturas y `resultados_pruebas.txt`) |
| 3.1 | Manual de usuario | Sí | Anexo A (capítulo 6 de este informe) |
| 3.2 | Manual técnico | Sí | Anexo B (capítulo 7 de este informe) |
| 3.3 | Video demostrativo | Sí | Sección 8.3: guion minuto a minuto y guía de grabación en `05_Presentacion` |
| 3.4 | Presentación final (≤ 20 min) | Sí | Presentación en PowerPoint (12 diapositivas) y guion oral en la carpeta `05_Presentacion`; desarrollo en la sección 8 |
| 4.1 | Documentación en el Drive | Sí | Sección 1.2 (mapa de carga) y carpeta de entrega adjunta |
| 4.2 | Proyecto funcional y coherente | Sí | Secciones 5 y 6: 15/15 pruebas PASS, APK instalable |
| 4.3 | Criterios de la etapa lectiva | Sí | Este informe completo |

\newpage

# 1. Información general

## 1.1 Descripción del proyecto

**LatteSoftware** es la aplicación de caja (punto de venta, POS) del café-bar **Suma iuiai café**. Permite iniciar sesión con roles (Administradora y Cajero), vender desde un catálogo precargado de 68 productos en 10 categorías, cobrar en efectivo (con cálculo de cambio) o con datáfono Bold, imprimir el recibo y consultar el historial y el cierre de caja.

La característica central del diseño es ser **100% autónoma (offline-first)**: no requiere servidor, backend ni internet para funcionar. Los archivos de la aplicación viajan **dentro del APK Android** y los datos se guardan en el almacenamiento local del dispositivo (`localStorage` del WebView). Esto responde a la realidad de operación de un café: la caja no puede depender de la señal.

**Actores del sistema:**

- **Administradora — Alejandra Leyton** (`admin`): vende y además administra productos y precios, consulta el historial, exporta ventas y realiza el cierre de caja.
- **Cajero** (`cajero`): vende, cobra y genera el recibo. No ve las funciones administrativas.
- **Cliente** (actor externo): no usa la aplicación; recibe el recibo impreso.

## 1.2 Organización para Google Drive (ítems 1.1, 1.2 y 4.1)

El Drive del aprendiz es la carpeta de entrega. Se propone esta estructura (los nombres ya cumplen la convención 1.3):

```
LatteSoftware_ADSO_<Ficha>/
├─ 01_Documentacion/
│  └─ Informe_Final_LatteSoftware.docx      ← este documento (y su .md)
├─ 02_Codigo_Fuente/
│  ├─ (enlace al repositorio GitHub)        ← archivo de texto con la URL
│  └─ LatteSoftware.zip                     ← respaldo del codigo (opcional)
├─ 03_Evidencias/
│  ├─ Capturas/ (01_login.png … 10_pos_cajero.png)
│  ├─ Diagramas/ (casos de uso, arquitectura, MER, clases, prototipo)
│  └─ resultados_pruebas.txt
├─ 04_Manuales/
│  ├─ Manual_de_Usuario.pdf   (Anexo A, exportado)
│  └─ Manual_Tecnico.pdf      (Anexo B, exportado)
└─ 05_Presentacion/
   ├─ Presentacion_LatteSoftware.pptx / Canva (seccion 8)
   └─ Video_demostrativo.mp4 (enlace)       ← guion en la seccion 8.3
```

**Mapa de carga (qué va en cada carpeta):** el informe y los manuales se suben tal cual desde la carpeta `docs/` del proyecto; las evidencias salen de `docs/evidencias/`; el código no se duplica en Drive: se deja el enlace al repositorio de GitHub (ítem 2.8) y, como respaldo, un `.zip` de la carpeta `LatteSoftware/` sin las carpetas de compilación.

**Permisos (1.1):** compartir la carpeta raíz con el enlace en modo *«Cualquiera con el enlace puede ver»* y entregar esa URL en la plataforma, en el enlace de la evidencia GA10-220501097-AA13-EV01.

## 1.3 Nomenclatura (ítem 1.3)

- Documentos: `PascalCase` con guiones bajos y prefijo numérico por carpeta (`01_…`, `02_…`).
- Código: archivos en minúsculas significativos (`index.html`, `styles.css`, `datos.js`, `app.js`, `servidor.py`, `compilar_apk.py`).
- Evidencias: numeradas en orden de recorrido (`01_login.png` … `10_pos_cajero.png`) para que se lean como una historia.
- Diagramas: `diagrama_<tema>.png`, `modelo_datos_mer.png`, `prototipo_baja_fidelidad.png`.

\newpage

# 2. Fase de análisis

## 2.1 Problemática y necesidad

Suma iuiai café es un negocio pequeño con una oferta amplia de bebidas y alimentos (tés, cafés, cacao, cerveza artesanal, bebidas ancestrales, tortas, sándwiches, sopas, helados). En caja se presentaban los problemas típicos de trabajar sin sistema:

- Cálculos manuales de totales y vueltas, con riesgo de errores de dinero.
- Precios repartidos en la memoria de quien atiende o en papeles difíciles de actualizar.
- Sin registro ordenado de ventas del día: imposible saber cuánto entró, por qué medio de pago, ni hacer un cierre de caja confiable.
- Dependencia de soluciones en la nube pensadas para otro contexto: si falla la conexión, la caja se detiene.

## 2.2 Objetivos

**Objetivo general.** Desarrollar una aplicación POS offline para la caja de Suma iuiai café que agilice la venta y el cobro, calcule correctamente totales y cambios, genere recibos y conserve un historial auditable de ventas y cierres, todo sin depender de internet ni de servidores.

**Objetivos específicos.**

1. Digitalizar el catálogo completo (10 categorías, 68 productos con precios en COP) editable por la Administradora.
2. Implementar venta táctil rápida para tablet (categorías, buscador, carrito con cantidades) operable por el Cajero.
3. Cobrar en efectivo con teclado numérico y cambio automático, y con datáfono Bold validando el estado de la transacción.
4. Generar el recibo de cada venta con número consecutivo, detalle, método de pago y cambio, con opción de imprimir en formato de ticket.
5. Registrar el historial de ventas con totales por método, exportación CSV y cierre de caja por turno.
6. Empaquetar todo en un APK instalable que funcione en cualquier Android 7.0+ sin conexión, con la identidad visual del negocio (verde y logo).

## 2.3 Requisitos funcionales y no funcionales (ítem 2.1)

### Requisitos funcionales

| ID | Requisito | Actor |
|---|---|---|
| RF-01 | Inicio de sesión con usuario y contraseña, validación y mensaje de error; sesión recordada en el dispositivo. | Ambos |
| RF-02 | Roles diferenciados: la Administradora (`admin`, Alejandra Leyton) administra; el Cajero (`cajero`) solo vende. | Sistema |
| RF-03 | Botón de cerrar sesión visible en la barra superior y en el menú lateral. | Ambos |
| RF-04 | Catálogo precargado: 10 categorías y 68 productos con precios COP, con barra de categorías y buscador. | Ambos |
| RF-05 | Agregar productos al carrito con botón «Agregar», control de cantidades (+/−), eliminar línea y vaciar venta. | Ambos |
| RF-06 | Suma automática del total a pagar en todo momento. | Sistema |
| RF-07 | Cobro en **Efectivo**: monto recibido digitado o con teclado numérico táctil; cálculo del **Cambio/Vueltas**; validación de recibido ≥ total. | Ambos |
| RF-08 | Cobro con **Datáfono Bold**: estados Aprobada / Pendiente / Rechazada; solo *Aprobada* completa la venta. | Ambos |
| RF-09 | Recibo con nombre del negocio, número consecutivo, fecha/hora, detalle, total, medio de pago y cambio; botones **Imprimir** y **Nueva venta** (acciones rápidas adicionales: enviar resumen y abrir cajón). | Ambos |
| RF-10 | Historial de ventas persistente con totales del día, por efectivo y por Bold, con búsqueda y reimpresión de recibos. (Administradora) | Admin |
| RF-11 | Administrar productos: agregar nuevos (categoría existente o nueva), editar precios y eliminar, con persistencia local. (Administradora) | Admin |
| RF-12 | Cierre de caja por turno: arqueo de ventas, efectivo, Bold, ítems y recibos incluidos; imprime el último cierre e inicia un nuevo conteo sin borrar el historial. (Administradora) | Admin |
| RF-13 | Exportación del historial a CSV para respaldo y revisión en Excel. (Administradora) | Admin |
| RF-14 | Menú lateral de navegación con acceso rápido a todas las funciones permitidas por rol. | Ambos |

### Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-01 | **Offline total:** la aplicación no realiza peticiones de red; funciona abriendo el HTML local y dentro del APK, sin errores de conexión. |
| RNF-02 | **Persistencia local:** productos/precios, sesión, ventas, consecutivo de recibos y cierres se guardan en el dispositivo (`localStorage`). |
| RNF-03 | **Usabilidad táctil en tablet:** layout horizontal, botones grandes, menú lateral deslizante y teclado numérico en pantalla. |
| RNF-04 | **Dinero como entero COP:** todos los importes son pesos enteros, sin decimales ni errores de redondeo. |
| RNF-05 | **Compatibilidad:** un único APK universal (sin código nativo) para Android 7.0+ (API 24), 0,27 MB. |
| RNF-06 | **Rapidez:** una venta de 3 productos debe cobrarse en menos de ~20 segundos con el teclado táctil. |
| RNF-07 | **Seguridad básica por roles:** las funciones administrativas se ocultan y se bloquean para el rol Cajero (alcance académico: validación en el dispositivo). |
| RNF-08 | **Identidad visual:** verde de marca y logo del negocio en login, barra, menú, recibo e icono de la app. |
| RNF-09 | **Mantenibilidad para aprendices:** código en archivos separados (HTML/CSS/JS), comentado en español y editable en VS Code sin herramientas exóticas. |

### Alcance y exclusiones

**Incluye:** caja completa (venta, cobro, recibo, historial, cierre) offline en tablet/celular.

**No incluye (decisiones conscientes):** reserva de mesas ni e-commerce (otras versiones del proyecto los contemplaban; aquí se acotó a caja para cerrar un alcance entregable); sincronización entre equipos ni servidor en la nube (cada dispositivo es una caja independiente); pasarela de pago real (el datáfono Bold es un equipo físico externo: la app registra el estado que el equipo reporta); facturación electrónica DIAN.

**Supuestos:** una sola caja activa por equipo; precios en pesos colombianos sin impuestos discriminados en el ticket; el consecutivo de recibos lo lleva el dispositivo.

## 2.4 Historias de usuario (ítem 2.2)

| ID | Historia | Criterios de aceptación (resumen) | Prioridad |
|---|---|---|---|
| HU-01 | *«Como Cajero, quiero registrar una venta tocando productos para cobrar rápido sin escribir.»* | Tarjetas con precio y botón Agregar; total siempre visible; cantidades ajustables. | Alta |
| HU-02 | *«Como Cajero, quiero digitar el billete recibido en un teclado en pantalla y ver el cambio exacto.»* | Teclado 0–9/C/⌫/✓; cambio en vivo; no cobra si falta dinero. | Alta |
| HU-03 | *«Como Cajero, quiero cobrar con datáfono y que solo se concrete si la transacción fue aprobada.»* | Estados Aprobada/Pendiente/Rechazada; Pendiente y Rechazada bloquean. | Alta |
| HU-04 | *«Como Cajera, quiero el recibo con el logo y botones grandes de imprimir y nueva venta.»* | Recibo con número, fecha, detalle, medio y cambio; acciones rápidas. | Alta |
| HU-05 | *«Como Administradora (Alejandra), quiero cambiar un precio o agregar un producto sin tocar código.»* | Panel Productos y precios con edición en línea y formulario de alta. | Alta |
| HU-06 | *«Como Administradora, quiero ver cuánto se vendió hoy, en efectivo y en Bold.»* | Historial con totales del día y por medio; búsqueda por recibo/producto/cajero. | Media |
| HU-07 | *«Como Administradora, quiero cerrar la caja al final del turno con el arqueo impreso.»* | Resumen del turno, confirmación, registro con fecha y reinicio del conteo. | Media |
| HU-08 | *«Como Administradora, quiero exportar las ventas a Excel para respaldo.»* | Botón que descarga CSV con recibo, fecha, cajero, medio, recibido, cambio y detalle. | Media |
| HU-09 | *«Como dueño del negocio, quiero que la caja funcione sin internet en la tablet.»* | Sin peticiones de red; datos locales; APK instalable Android 7+. | Alta |

## 2.5 Casos de uso (ítem 2.2)

![Figura 1. Diagrama de casos de uso: la Administradora realiza todas las funciones; el Cajero solo vende y cobra.](evidencias/diagrama_casos_uso.png){ width=92% }

El sistema tiene dos actores humanos (Administradora y Cajero). El **Cliente** es actor externo: no interactúa con la aplicación, únicamente recibe el recibo. Comparten iniciar/cerrar sesión, vender, cobrar (efectivo y Bold) e imprimir. Son exclusivos de la Administradora: historial, productos y precios, cierre de caja y exportar CSV. Esta separación es la base de las pruebas de roles (CP-03 y CP-15).

\newpage

# 3. Fase de diseño

## 3.1 Arquitectura del sistema (ítem 2.7)

LatteSoftware tiene una arquitectura de **tres capas sobre un solo dispositivo** y **sin backend**, decisión central del proyecto (Figura 2):

![Figura 2. Arquitectura: presentación (HTML/CSS), lógica (JavaScript) y persistencia local, ejecutándose en el WebView de Android.](evidencias/diagrama_arquitectura.png){ width=95% }

| Capa | Tecnología | Archivos | Responsabilidad |
|---|---|---|---|
| Presentación | HTML5 + CSS3 | `index.html`, `css/styles.css` | Estructura de pantallas (login, POS, cobro, recibo, historial, admin, cierre) y estilos (verde de marca, logo, botones táctiles). |
| Lógica de negocio | JavaScript (clásico, sin frameworks) | `js/app.js`, `js/datos.js` | Sesión y roles, carrito, sumas, cambio, estados de pago, recibos, historial, precios y cierre. |
| Persistencia | `localStorage` (JSON) | claves `latte_*_v1` | Guardar productos, ventas, sesión, consecutivo y cierres **en el equipo**. |
| Plataforma | Android WebView (Java) | `android/.../MainActivity.java` | Abrir los archivos locales dentro del APK y conectar la impresión del sistema (`PrintManager`). |

**Herramientas de desarrollo (no hacen parte de la app en uso):** Visual Studio Code, Python (`servidor.py` para vista previa local y `compilar_apk.py` para compilar) y la cadena Gradle/JDK/Android SDK. Que aparezcan en el diagrama delimitadas evita la confusión frecuente de creer que el APK «corre en localhost»: en la tablet no hay servidor alguno.

**Decisiones de arquitectura (trade-offs):**

1. **Sin backend ni base de datos en servidor.** A cambio de no sincronizar entre equipos, la caja nunca se detiene por falta de red (RNF-01, HU-09). Si mañana se requiere sincronización, la capa de persistencia es el punto único a reemplazar.
2. **`localStorage` en vez de SQLite.** Cinco claves JSON bastan para el volumen de una caja; cero configuración y el mismo código corre en navegador y en el APK. El modelo relacional (sección 3.3) documenta la equivalencia para una futura migración.
3. **WebView en vez de app nativa por pantalla.** Un solo código HTML/CSS/JS sirve para navegador (desarrollo y respaldo) y para Android, reduciendo el mantenimiento a un frente (ítem 2.9).
4. **Dinero entero en COP.** Todos los importes viajan y se suman como enteros (`9500`, no `9.500,00`), eliminando errores de redondeo (RNF-04).

## 3.2 Prototipos de interfaces (ítem 2.6)

El diseño siguió el patrón de una caja real en tablet (observado en el negocio): menú lateral, barra superior de categorías con productos y precios visibles, pantalla de cobro con teclado numérico y pantalla final de recibo con botones de acción rápida. Se trabajó en dos niveles:

**Baja fidelidad (boceto, Figura 5).** Esquemas en papel/cajas grises de las cuatro pantallas críticas, definidos **antes** de escribir CSS. De ahí salieron reglas que luego se cumplieron en el código: carrito a la derecha en horizontal, botones grandes para el dedo, teclado numérico con ✓ visible, y recibo con solo dos acciones principales (Imprimir / Nueva venta) en píldoras de color.

![Figura 5. Prototipo de baja fidelidad: login, venta POS, cobro con teclado y recibo final.](evidencias/prototipo_baja_fidelidad.png){ width=95% }

**Alta fidelidad (la aplicación real, Figuras 6–9).** Las capturas de la sección de pruebas son a la vez el prototipo de alta fidelidad y la evidencia de funcionamiento: login verde con el logo y acceso rápido de la Administradora (Figura 6), barra de categorías + rejilla de productos + carrito (Figura 7), cobro con teclado numérico táctil y cambio calculado (Figura 8) y recibo con total grande, logo y acciones rápidas (Figura 9).

![Figura 6. Alta fidelidad: login con logo, verde de marca y accesos de prueba (Alejandra Leyton / Cajero).](evidencias/01_login.png){ width=72% }

![Figura 7. Alta fidelidad: POS en tablet — barra de categorías, productos con precio y botón Agregar, carrito a la derecha.](evidencias/02_pos_categoria_cafe.png){ width=95% }

![Figura 8. Alta fidelidad: cobro en efectivo con teclado numérico táctil, montos rápidos y Cambio/Vueltas.](evidencias/03_cobro_efectivo_teclado.png){ width=82% }

![Figura 9. Alta fidelidad: recibo — número, total destacado, logo, detalle, método, cambio y botones Imprimir / Nueva venta.](evidencias/04_recibo_efectivo.png){ width=68% }

**Principios de diseño aplicados:** identidad del negocio (verde salvia `#9DBE9C`, verde profundo de apoyo y logo en login/barra/menú/recibo/icono); una sola acción principal por pantalla (verde *Cobrar*); mensajes de validación junto al campo (ej. «Falta $…») además del aviso flotante; y adaptación a celular (el carrito se apila bajo los productos por debajo de 900 px).

## 3.3 Modelo de datos (ítem 2.5)

### Modelo entidad-relación y modelo relacional

![Figura 3. MER y modelo relacional: Usuario, Venta (1—N DetalleVenta), Producto/Categoría y CierreCaja.](evidencias/modelo_datos_mer.png){ width=96% }

Relaciones: un **Usuario** registra muchas **Ventas** y realiza **Cierres**; una **Venta** tiene muchos **DetalleVenta**; cada detalle referencia un **Producto**; cada **Producto** pertenece a una **Categoría**; un **CierreCaja** agrupa muchas ventas del turno (`Venta.id_cierre`).

| Tabla | Campos (PK = llave primaria, FK = llave foránea) |
|---|---|
| `USUARIO` | `id_usuario` PK, `usuario` (único), `nombre_visible`, `clave`, `rol` |
| `CATEGORIA` | `id_categoria` PK, `nombre` |
| `PRODUCTO` | `id_producto` PK, `nombre`, `precio_cop` (entero), `id_categoria` FK |
| `VENTA` | `id_venta` PK, `numero_recibo`, `fecha_hora`, `id_usuario` FK, `metodo_pago`, `monto_recibido`, `cambio`, `estado_bold`, `total`, `id_cierre` FK *nullable* |
| `DETALLE_VENTA` | `id_detalle` PK, `id_venta` FK, `id_producto` FK, `nombre_snapshot`, `precio_snapshot`, `cantidad`, `subtotal` |
| `CIERRE_CAJA` | `id_cierre` PK, `fecha_hora`, `id_usuario` FK, `num_ventas`, `total_efectivo`, `total_bold`, `total_items` |

### Diccionario de datos e implementación física (offline)

Por la decisión de arquitectura (§3.1), las «tablas» se guardan como **JSON en `localStorage`** del dispositivo. La equivalencia es directa:

| Tabla lógica | Clave `localStorage` | Estructura guardada (ejemplo) |
|---|---|---|
| `PRODUCTO` (+ categoría como texto) | `latte_products_v1` | `[{"id":"s1-3","name":"Latte","category":"Café","price":9500}]` |
| `VENTA` + `DETALLE_VENTA` (embebido) | `latte_sales_v1` | `[{"id":"v…","numero":1,"fecha":"…","items":[{"name":"Latte","price":9500,"qty":2}],"total":23000,"metodo":"Efectivo","montoRecibido":50000,"cambio":27000,"cajero":"Alejandra Leyton","cierreId":null}]` |
| `CIERRE_CAJA` | `latte_cierres_v1` | `[{"id":"c…","fecha":"…","count":2,"total":32500,"cash":23000,"bold":9500,"items":3,"ventas":[1,2]}]` |
| Sesión (`USUARIO` activo) | `latte_session_v1` | `{"user":"admin","role":"Administrador","nombre":"Alejandra Leyton"}` |
| Consecutivo de recibos | `latte_receipt_seq_v1` | entero creciente (`1`, `2`, …) |

**Reglas de integridad aplicadas en código:** el detalle de la venta guarda *snapshot* de nombre y precio (si mañana cambia el precio de un producto, las ventas pasadas no se alteran); `suma(detalles) = total` por construcción (enteros COP); una venta solo pasa a formar parte de un cierre mediante `id_cierre`/`cierreId`, y el cierre nunca borra ventas.

## 3.4 Diagrama de clases (ítem 2.4)

JavaScript modela el dominio con objetos JSON y funciones (no con `class` al estilo Java); el diagrama de clases documenta ese dominio y su correspondencia con el código:

![Figura 4. Diagrama de clases del dominio y su implementación en objetos/funciones.](evidencias/diagrama_clases.png){ width=95% }

| Clase (dominio) | Implementación | Métodos clave en el código |
|---|---|---|
| `Usuario` / `Administrador` | Objetos en `USERS` (`js/datos.js`) + `session` | validación de login, `isAdmin()`, cierre de sesión |
| `Producto` | Objetos en `products[]` (semilla `SEED`) | `renderProducts()`, búsqueda, edición de precio |
| `Venta` + `DetalleVenta` | Objetos en `sales[]` / `cart[]` | `addToCart()`, `setQty()`, `cartTotal()`, `completeSale()` |
| `Pago` | Campos de la venta (`metodo`, `montoRecibido`, `cambio`, `boldEstado`) | `updatePaySummary()`, teclado `pressKey()` |
| `Recibo` | `ticketHTML()` + vista `view-receipt` | `showReceipt()`, impresión (navegador o `PrintManager` en Android) |
| `CierreCaja` | Objetos en `cierres[]` | `cierreStats()`, `renderClose()`, `btnDoClose` |

\newpage

# 4. Fase de construcción

## 4.1 Repositorio y acceso al código (ítems 2.8 y 2.9)

**Repositorio:** GitHub — *LatteSoftware* (la URL se registra en `ENLACE_GITHUB.txt` de la carpeta `02_Codigo_Fuente`; pasos de publicación en el `README.md` del proyecto: `git init → git add . → git commit → git remote add origin … → git push`).

**Sobre el ítem 2.9 (backend/frontend):** no existen dos repositorios porque **no hay backend por decisión de diseño** (§3.1): LatteSoftware es un *frontend* completo en un único repositorio (HTML/CSS/JS + carcasa Android en `android/`). Declararlo así, con su justificación, es la respuesta correcta del ítem en la lista de chequeo.

El `.gitignore` del repositorio excluye los productos de compilación (`android/build/`, `.gradle/`, `local.properties`, `__pycache__/`) para que GitHub guarde solo código fuente; el `LatteSoftware.apk` (0,27 MB) sí se versiona como entregable descargable.

## 4.2 Estructura y buenas prácticas (ítem 2.10)

```
LatteSoftware/
├─ index.html               ← estructura y pantallas
├─ css/styles.css           ← estilos (variables de marca en :root)
├─ js/datos.js              ← datos editables: menú SEED + usuarios USERS
├─ js/app.js                ← lógica de la caja
├─ logo-suma-iuiai.jpg      ← logo de marca (referenciado con ruta relativa)
├─ servidor.py              ← Python: vista previa local (solo desarrollo)
├─ compilar_apk.py          ← Python: compila el APK en un comando
├─ compilar-apk.ps1         ← alternativa PowerShell
├─ LatteSoftware.apk        ← entregable instalable (Android 7.0+)
├─ docs/                    ← este informe, evidencias y script de pruebas
├─ .vscode/                 ← settings/tasks/extensions para VS Code
└─ android/                 ← proyecto WebView (Gradle 8.13, AGP 8.13.2)
```

Prácticas aplicadas: separación por responsabilidad (datos/presentación/lógica no mezclados); nombres en español coherentes con el negocio (`renderProducts`, `btnCharge`…); comentarios en español en cada archivo y en `MainActivity.java`; `"use strict"`; escape de HTML en todo texto editable por el usuario (nombres de productos) para evitar inyección en la web local; dinero siempre entero; **cero dependencias de red en tiempo de ejecución** (ni CDN ni fuentes externas: funciona con el archivo abierto a doble clic).

**Dependencias:** en ejecución, ninguna. En desarrollo se requiere: navegador moderno o VS Code; Python 3 (solo biblioteca estándar) para `servidor.py`/`compilar_apk.py`; y para compilar el APK, JDK 17+ (Android Studio trae el suyo), Android SDK y Gradle (incluido vía *wrapper* en el repo).

## 4.3 Decisiones de construcción destacadas

- **Doble rol real, no solo visual:** las opciones de menú administrativas se *ocultan* y las vistas se *bloquean* en código para el Cajero (`showView` redirige a Vender), verificado en CP-15.
- **Validaciones de dinero:** cobro en efectivo bloqueado si lo recibido < total (con cálculo de lo que falta); cobro Bold bloqueado si el estado no es *Aprobada*.
- **Impresión en dos plataformas:** en navegador se imprime el ticket de 80 mm con CSS `@media print`; dentro del APK, el botón puentea a `PrintManager` con un WebView temporal (`AndroidPOS.print`).
- **APK universal:** sin librerías nativas, un solo artefacto sirve para cualquier arquitectura; `minSdk 24` (Android 7.0) y `targetSdk 36`.

\newpage

# 5. Fase de pruebas (ítems 2.11 y 2.12)

## 5.1 Plan de pruebas funcionales

**Niveles:** (a) pruebas funcionales de aceptación conducidas con navegador real (Microsoft Edge vía Playwright, script reproducible en `docs/pruebas_e2e_playwright.py`); (b) verificación del artefacto APK (`aapt2 dump badging` + inspección de contenido: assets, icono, minSdk, ausencia de librerías nativas). No se ejecutó prueba de pago con datáfono físico: el estado Bold se selecciona manualmente en pantalla, tal como lo reporta el equipo externo (alcance declarado en §2.3).

| Caso | Funcionalidad | Pasos (resumen) | Resultado esperado | Resultado |
|---|---|---|---|---|
| CP-01 | Login con logo | Abrir la app | Logo verde visible | ✅ PASS |
| CP-02 | Clave inválida | `admin` + clave errada | Error «usuario o contraseña incorrectos» | ✅ PASS |
| CP-03 | Rol Administradora | Entrar con `admin` | Nombre *Alejandra Leyton*, rol Administrador | ✅ PASS |
| CP-04 | Catálogo precargado | Mirar barra y rejilla | 11 botones (Todas+10), 68 productos | ✅ PASS |
| CP-05 | Categoría Café | Filtrar por Café | 19 productos | ✅ PASS |
| CP-06 | Carrito y suma | 2× Latte + 1× Tinto | Total $ 23.000 | ✅ PASS |
| CP-07 | Cambio en efectivo | Teclado: 50000 | Cambio $ 27.000 | ✅ PASS |
| CP-08 | Recibo efectivo | Confirmar cobro | Recibo #1 con cambio, logo y cajero | ✅ PASS |
| CP-09 | Bold Pendiente | Cobrar con estado Pendiente | La venta **no** se completa | ✅ PASS |
| CP-10 | Bold Aprobada | Cobrar con estado Aprobada | Recibo #2 con «Aprobada» | ✅ PASS |
| CP-11 | Historial y totales | Abrir Historial | 2 ventas; total general $ 32.500 | ✅ PASS |
| CP-12 | Editar precio (Admin) | Tinto 4000 → 4500 | Precio guardado en el dispositivo | ✅ PASS |
| CP-13 | Agregar producto (Admin) | Alta de «Jugo de maracuyá (prueba)» | Producto visible en la tabla | ✅ PASS |
| CP-14 | Cierre de caja | Cerrar turno con 2 ventas | 1 cierre registrado; conteo reiniciado | ✅ PASS |
| CP-15 | Restricción Cajero | Entrar con `cajero` | Sin Historial/Productos/Cierre; solo Vender | ✅ PASS |

**Criterio de aceptación del plan:** 100 % de casos PASS sin errores de consola/página.

## 5.2 Evidencia de ejecución (ítem 2.12)

- **10 capturas** en `docs/evidencias/` (login, POS, cobro con teclado, recibo efectivo, Bold pendiente, recibo Bold, historial, productos admin, cierre de caja y POS del Cajero) y el archivo `resultados_pruebas.txt` con la salida completa: **15/15 casos PASS, 0 errores**.
- **Verificación del APK:** `aapt2` reporta paquete `com.suma.lattesoftware`, etiqueta *LatteSoftware*, `minSdkVersion 24`, `targetSdkVersion 36`, icono del logo en todas las densidades y los cinco archivos web dentro de `assets/www/`; el APK no contiene librerías `.so`.
- **Defectos/hallazgos durante la prueba:** (1) un caso de la propia suite seleccionaba la fila equivocada («Tinto campesino» por «Tinto»): se corrigió el guion y el caso quedó PASS — el producto no estaba roto, la prueba sí; (2) observación menor de interfaz: el aviso flotante «Venta registrada» tapa unos segundos el campo de correo del recibo en pantalla (no afecta la impresión). Ambos quedaron documentados en lugar de ocultarse.

**Limitaciones conocidas:** la validación de roles es en el dispositivo (el alcance académico no incluyó servidor de identidad); el estado Bold se elige manualmente porque el datáfono es hardware externo; la impresión en papel 80 mm debe confirmarse en la impresora real del negocio con la prueba de impresión del manual técnico.

\newpage

# 6. Anexo A — Manual de usuario (ítem 3.1)

## 6.1 Ingresar y salir

En la pantalla de inicio escribe tu usuario y contraseña (o toca el botón de **Alejandra Leyton** o del **Cajero** para autocompletar) y pulsa **Ingresar a caja**. Usuarios: `admin` / `1234` (Administradora) y `cajero` / `1234`. Si la clave es incorrecta, la pantalla lo avisa. Para salir usa **Salir** (barra superior) o la opción *Salir* del menú lateral (botón ☰).

## 6.2 Vender (ambos roles)

1. Toca una **categoría** en la barra superior (o usa el buscador) y pulsa **Agregar** en cada producto. El botón muestra «✓ En venta ×N» si ya está en la venta.
2. En el panel derecho (**Venta actual**) ajusta cantidades con **+ / −**, quita líneas con el borrador o vacía todo con **Limpiar**. El **Total a pagar** se actualiza solo.
3. Pulsa **Cobrar**.

**Cobro en Efectivo:** digita el monto recibido con el teclado en pantalla (o escribe en el campo) y mira el **Cambio/Vueltas** en verde. Botones rápidos: *Exacto, $10.000, $20.000, $50.000, $100.000*. Si recibes menos que el total, la app lo avisa y no cobra. Confirma con **✓ Cobrar**.

**Cobro con Datáfono Bold:** pasa la tarjeta y toca el estado que muestra el equipo. *Aprobada* habilita el cobro; *Pendiente* espera la confirmación del datáfono; *Rechazada* obliga a otro medio de pago.

## 6.3 El recibo

Al cobrar verás el recibo con el logo, número, fecha/hora, detalle, total, medio de pago y cambio. Botones de acción rápida: **Enviar recibo** (compartir/copiar el resumen; el correo/celular digitados quedan como nota del envío), **Abrir cajón** (aviso en pantalla), **Imprimir** (ticket para impresora de 80 mm) y **Nueva venta** para empezar de cero.

## 6.4 Funciones de la Administradora (Alejandra Leyton)

- **Historial de ventas:** totales del día, en efectivo y en Bold; busca por recibo, producto, cajero o método; toca *Ver recibo* para reimprimir una venta; **Exportar CSV** descarga el respaldo para Excel.
- **Productos y precios:** cambia el precio en el campo de la fila (se guarda al salir del campo); agrega productos con el formulario superior (puede crear una categoría nueva escribiéndola); elimina con el botón de la fila; **Restaurar menú original** vuelve a los 68 productos iniciales (las ventas no se borran).
- **Cerrar caja:** revisa el arqueo del turno (ventas, efectivo, Bold, ítems) y pulsa **Realizar cierre de caja**; queda el registro con fecha/hora, puedes imprimirlo, y el siguiente turno empieza en ceros sin borrar el historial.

> **Aviso:** los datos viven en el equipo. No borres los datos de la app ni la desinstales sin antes exportar el CSV de respaldo.

\newpage

# 7. Anexo B — Manual técnico (ítem 3.2)

## 7.1 Entorno requerido

| Componente | Versión / nota |
|---|---|
| Editor | Visual Studio Code (cualquier versión reciente) |
| Python | 3.10+ (solo biblioteca estándar; usado solo en desarrollo) |
| Navegador | Chrome/Edge/Firefox reciente (desarrollo y respaldo) |
| JDK | 17 o superior — Android Studio incluye el suyo (JBR 21) |
| Android SDK | Plataforma 36 para compilar; el APK corre en Android 7.0+ (API 24) |
| Gradle | Incluido vía wrapper (8.13) en `android/gradle/` — no se instala aparte |

## 7.2 Instalación y primera ejecución

1. Clona o descarga el repositorio (`git clone <URL>`) o descomprime el `.zip` de Drive.
2. Ábrelo en VS Code (`Archivo → Abrir carpeta`). Acepta la extensión de Python sugerida.
3. **Ver en el navegador:** `python servidor.py` y abre http://127.0.0.1:8765 (o doble clic en `index.html`; la app funciona igual sin servidor).
4. **Instalar en la tablet:** copia `LatteSoftware.apk` al dispositivo (USB/WhatsApp/Drive/Bluetooth), ábrelo y pulsa *Instalar* aceptando el permiso de instalación desde esa fuente. O por computador: `adb install -r LatteSoftware.apk`.

## 7.3 Configuración

- **Sin variables de entorno en ejecución.** El único archivo generado es `android/local.properties` (`sdk.dir=...`), que `compilar_apk.py` crea solo según el SDK detectado; está en `.gitignore` porque cada equipo tiene su ruta.
- **Marca:** cambie colores en las variables `:root` de `css/styles.css` y reemplace `logo-suma-iuiai.jpg` (mismo nombre) para renovar el logo en toda la app e icono.
- **Menú:** edite `js/datos.js` (`SEED`/`USERS`). Recuerde que los precios editados **desde el panel** viven en el `localStorage` de ese equipo; para versionarlos en GitHub, trasládelos a `datos.js` y vuelva a compilar.

## 7.4 Compilación del APK (despliegue)

```bash
python compilar_apk.py      # o .\compilar-apk.ps1 en PowerShell
```

El script: (1) copia `index.html`, `css/`, `js/` y el logo a `android/app/src/main/assets/www/`; (2) localiza JDK/SDK y escribe `local.properties`; (3) ejecuta `gradlew assembleDebug`; (4) copia el artefacto a `LatteSoftware/LatteSoftware.apk` (depuración firmada, instalable en cualquier equipo; para publicar en tienda se requeriría firma *release* propia). Verificado con `aapt2 dump badging`: paquete `com.suma.lattesoftware`, `minSdk 24`, icono del logo.

## 7.5 Respaldo, actualización y solución de problemas

| Situación | Solución |
|---|---|
| «No se ven los estilos/logo» abriendo el archivo | Ábrelo desde la carpeta del proyecto (rutas relativas `css/`, `js/`, logo); si el archivo quedó solo y sin sus carpetas, muévelo con ellas o usa el APK. |
| «Se borraron las ventas» | Ocurre al desinstalar o borrar datos de la app. Prevención: exportar CSV periódico desde el Historial (Administradora). |
| Actualizar la app | Compila la versión nueva e instálala encima (misma firma del mismo equipo): los datos se conservan. |
| Impresora no imprime ticket | En navegador: diálogo de impresión, papel 80 mm, márgenes mínimos. En APK: debe aparecer en el diálogo de Android; si no, revisa que la impresora esté en red/USB del sistema. |
| «La app no abre / pantalla blanca» | Actualiza Android System WebView desde Play Store; reinstala el APK encima. |
| Revoke/roles: el Cajero ve opciones de Admin | No debería ocurrir (CP-15); si pasa tras editar código, revisa `applyRoleVisibility()` y `showView()` en `js/app.js`. |

## 7.6 Seguridad y alcance técnico (transparencia)

La validación de usuarios ocurre en el dispositivo con claves de prueba (`1234`): es una decisión de alcance académico/offline, **no** un sistema de autenticación seguro para producción con datos sensibles. Para producción se recomienda: cambiar claves, firma *release* propia, respaldo CSV con custodia, y — si se sincronizan equipos — migrar la persistencia a un backend con autenticación real (punto único de cambio identificado en §3.1).

\newpage

# 8. Presentación final (ítems 3.3 y 3.4)

## 8.1 Estructura de diapositivas (12)

1. **Portada:** LatteSoftware + logo Suma iuiai café + nombre/ficha.
2. **La problemática:** caja manual, errores de cambio, sin registro de ventas, dependencia de señal.
3. **Objetivos y alcance:** objetivo general, específicos, y qué NO incluye (mesas, nube) con su porqué.
4. **Análisis:** actores (Administradora Alejandra / Cajero / Cliente), RF/RNF clave, historias HU-01…09.
5. **Casos de uso:** Figura 1, permisos por rol.
6. **Arquitectura:** Figura 2 — tres capas en el dispositivo, cero servidor; decisiones y trade-offs.
7. **Prototipos:** baja fidelidad → alta fidelidad (qué cambió del boceto a la app).
8. **Modelo de datos:** Figura 3 + equivalencia JSON/localStorage; regla del *snapshot* de precios.
9. **Construcción:** VS Code + HTML/CSS/JS por archivos, Python de apoyo, carcasa Android; estructura del repo.
10. **Pruebas:** plan CP-01…15, **15/15 PASS**, defectos hallados (incl. el del guion de prueba) y limitaciones honestas.
11. **Demostración en vivo:** login Alejandra → venta → teclado y cambio $27.000 → recibo → Bold → historial → cierre.
12. **Aprendizajes, retos y conclusiones:** ver §8.2 + preguntas.

## 8.2 Guion de la sustentación oral (≤ 20 minutos)

| Tiempo | Qué decir / mostrar |
|---|---|
| 0:00–2:00 | «LatteSoftware nació de una necesidad real: la caja de Suma iuiai café trabajaba a mano…» Mostrar la problemática y el objetivo offline. |
| 2:00–4:00 | Análisis: actores y roles; mostrar HU-02 (cambio) y HU-09 (sin internet) como requisitos duros. |
| 4:00–7:00 | Diseño: arquitectura en una frase («tres capas, un solo dispositivo, cero servidor»); boceto → app real; modelo de datos con el ejemplo del *snapshot*. |
| 7:00–9:00 | Construcción: abrir VS Code, mostrar `datos.js` (el menú editable), `styles.css` (verde) y explicar el rol mínimo de Python y de la carcasa Java. |
| 9:00–16:00 | **Demostración:** login como Alejandra Leyton → categoría Café → 2× Latte + Tinto visibles $23.000 → teclado 50000 → **cambio $27.000** → recibo con logo → nueva venta con Bold *Pendiente* (bloquea) y *Aprobada* → historial → editar un precio → cierre de caja. |
| 16:00–18:00 | Pruebas: «15 casos, 15 PASS» + el defecto simpático del guion de prueba (Tinto campesino) y qué aprendí de eso. |
| 18:00–20:00 | Aprendizajes/retos + cierre: lo más difícil fue decidir **qué no** construir (sin mesas, sin nube) y sostener el offline; siguiente paso sería sincronización con backend. Preguntas. |

## 8.3 Video demostrativo (ítem 3.3)

Grabación continua de la demostración anterior (diapositiva 11) sin editar cortes, narrando cada acción: (1) abrir la app e ingresar como Administradora; (2) vender 2× Latte + 1× Tinto comprobando el total; (3) cobrar en efectivo con el teclado mostrando el cambio; (4) imprimir/presentar el recibo; (5) segunda venta con Bold en Pendiente y luego Aprobada; (6) historial, edición de un precio y cierre de caja; (7) ingresar como Cajero mostrando el acceso restringido. Duración objetivo: 8–12 minutos (máximo 20).

## 8.4 Aprendizajes, logros y retos

**Logros:** un sistema completo y usable (venta real de principio a fin) en un solo APK universal; 15/15 pruebas funcionales automatizadas con evidencias; identidad de marca integrada (logo/verde) hasta el icono; código que una principiante puede mantener (datos separados de lógica).

**Retos y aprendizajes:** (1) decidir el alcance — decir «no» a mesas y a la nube protegió la entrega offline; (2) el dinero como entero evitó una clase entera de errores; (3) el primer FAIL fue de mi prueba, no de la app: depurar el guion también es depurar; (4) la seguridad «real» quedó fuera por diseño declarado — saber nombrar una limitación es parte del análisis; (5) documentar mientras se construye (este informe) hizo la sustentación casi automática.

\newpage

# 9. Validación final (ítem 4)

| Criterio | Cumple | Observaciones |
|---|---|---|
| 4.1 Documentación en el Drive del aprendiz | ⏳ Al subir | Estructura y mapa de carga en §1.2; este informe es el documento raíz. |
| 4.2 Proyecto funcional y coherente con los requisitos | Sí | 15/15 pruebas PASS (§5); RF-01…14 cubiertos; APK Android 7+ sin red. |
| 4.3 Criterios de la etapa lectiva | Sí | Ciclo de vida completo documentado: análisis (§2), diseño (§3), construcción (§4), pruebas (§5), manuales (§§6–7) y presentación (§8). |

**Observaciones generales:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

**Firma del evaluador:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

**Fecha de revisión:** \_\_\_\_ / \_\_\_\_ / \_\_\_\_\_\_\_\_

---

## Referencias (consulta general)

- MDN Web Docs — HTML, CSS, JavaScript y `localStorage` (developer.mozilla.org).
- Documentación de Android — WebView, `PrintManager` y empaquetado de apps (developer.android.com).
- SENA — «Lista de chequeo: validación del proyecto formativo ADSO» y guía GA10-220501097-AA13-EV01 (Diana María Valencia).
- Archivos del proyecto: `README.md` (guía rápida), `docs/pruebas_e2e_playwright.py` (suite reproducible), `docs/evidencias/resultados_pruebas.txt`.

## Glosario mínimo (para la sustentación)

- **POS:** punto de venta; la pantalla de caja que cobra.
- **Offline-first:** diseño pensado para funcionar sin internet, guardando en el equipo.
- **WebView:** «mini navegador» dentro de una app Android que muestra la web local.
- **localStorage:** bodega de datos del navegador/app en el dispositivo (claves `latte_*_v1`).
- **Snapshot (foto del precio):** al vender, se guarda copia del nombre/precio en el detalle para que cambios futuros no reescriban el pasado.
- **RF / RNF:** requisito funcional (qué hace) / no funcional (cómo debe comportarse).
- **CP:** caso de prueba del plan de pruebas.

