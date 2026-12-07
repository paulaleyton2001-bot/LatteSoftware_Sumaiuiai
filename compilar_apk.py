
# ============================================================
# ARCHIVO: compilar_apk.py
# Compila el APK de LatteSoftware con un solo comando:
#
#     python compilar_apk.py
#
# Que hace (paso a paso, para que lo puedas revisar):
#   1. Copia la app web (index.html, css/, js/, logo) dentro
#      del proyecto Android (android/app/src/main/assets/www/)
#   2. Busca el JDK (Java) y el SDK de Android en tu equipo
#   3. Ejecuta Gradle para construir el APK
#   4. Copia el resultado a LatteSoftware/LatteSoftware.apk
#
# La app en si es HTML/CSS/JavaScript. Android exige una
# "carcasa" minima en Java (MainActivity.java) que abre la
# web dentro de la tablet; esa parte no se toca casi nunca.
# ============================================================

import os
import shutil
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent          # carpeta LatteSoftware/
ANDROID = RAIZ / "android"                      # proyecto Android
WWW = ANDROID / "app/src/main/assets/www"       # donde vive la web en el APK


def copiar_web_al_apk():
    """Paso 1: copiar index.html, css/, js/ y el logo a los assets."""
    if WWW.exists():
        shutil.rmtree(WWW)
    WWW.mkdir(parents=True)
    shutil.copy2(RAIZ / "index.html", WWW / "index.html")
    shutil.copy2(RAIZ / "logo-suma-iuiai.jpg", WWW / "logo-suma-iuiai.jpg")
    shutil.copytree(RAIZ / "css", WWW / "css")
    shutil.copytree(RAIZ / "js", WWW / "js")
    print("1) App web copiada a android/app/src/main/assets/www/")


def buscar_java():
    """Paso 2a: encontrar el JDK. Primero JAVA_HOME; si no,
    el que trae Android Studio; si no, el de la ruta del sistema."""
    java_home = os.environ.get("JAVA_HOME", "")
    candidatos = [
        java_home,
        r"C:\Program Files\Android\Android Studio\jbr",
        str(Path.home() / ".jdks"),
    ]
    for ruta in candidatos:
        if ruta and (Path(ruta) / "bin" / "java.exe").exists():
            return ruta
        if ruta and (Path(ruta) / "bin" / "java").exists():
            return ruta
    return None


def buscar_sdk():
    """Paso 2b: encontrar el SDK de Android."""
    for variable in ("ANDROID_HOME", "ANDROID_SDK_ROOT"):
        if os.environ.get(variable):
            return os.environ[variable]
    posible = Path(os.environ.get("LOCALAPPDATA", str(Path.home()))) / "Android" / "Sdk"
    if posible.exists():
        return str(posible)
    return str(Path.home() / "Android" / "Sdk")


def main():
    copiar_web_al_apk()

    java_home = buscar_java()
    if not java_home:
        print("\nERROR: no encontre Java (JDK 17 o superior).")
        print("Instala Android Studio (trae su propio Java) o un JDK 17+.")
        sys.exit(1)
    os.environ["JAVA_HOME"] = java_home

    sdk = buscar_sdk()
    os.environ["ANDROID_HOME"] = sdk
    os.environ["ANDROID_SDK_ROOT"] = sdk
    # Gradle necesita saber donde esta el SDK: archivo local.properties
    (ANDROID / "local.properties").write_text(
        "sdk.dir=" + sdk.replace("\\", "\\\\") + "\n", encoding="utf-8")

    print(f"2) JAVA_HOME    = {java_home}")
    print(f"   ANDROID_HOME = {sdk}")
    print("3) Compilando con Gradle (la primera vez descarga lo necesario)...")

    es_windows = os.name == "nt"
    gradlew = str(ANDROID / ("gradlew.bat" if es_windows else "gradlew"))
    resultado = subprocess.run([gradlew, "assembleDebug"], cwd=str(ANDROID),
                               shell=es_windows)
    if resultado.returncode != 0:
        print("\nERROR: Gradle fallo. Revisa los mensajes de arriba.")
        sys.exit(1)

    apk = ANDROID / "app/build/outputs/apk/debug/app-debug.apk"
    destino = RAIZ / "LatteSoftware.apk"
    shutil.copy2(apk, destino)
    mb = destino.stat().st_size / (1024 * 1024)
    print("\n4) APK LISTO:")
    print(f"   {destino}  ({mb:.2f} MB)")
    print("   Instalalo en la tablet o con:  adb install -r LatteSoftware.apk")


if __name__ == "__main__":
    main()
