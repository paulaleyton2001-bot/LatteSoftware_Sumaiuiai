# LatteSoftware - compila el APK (debug, instalable) y lo copia a la raiz del proyecto.
# Uso (PowerShell, desde esta carpeta):
#   .\compilar-apk.ps1
$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
if (-not $root) { $root = (Get-Location).Path }
$androidDir = Join-Path $root "android"

# 1) JDK: usa el de Android Studio si no hay JAVA_HOME en el sistema
if (-not $env:JAVA_HOME -or -not (Test-Path (Join-Path $env:JAVA_HOME "bin\java.exe"))) {
    $studioJbr = "C:\Program Files\Android\Android Studio\jbr"
    if (Test-Path (Join-Path $studioJbr "bin\java.exe")) { $env:JAVA_HOME = $studioJbr }
}
if (-not $env:JAVA_HOME) { throw "No se encontro JDK. Instala JDK 17+ o Android Studio." }
$env:Path = "$env:JAVA_HOME\bin;$env:Path"

# 2) SDK de Android
if (-not $env:ANDROID_HOME) { $env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk" }
if (-not $env:ANDROID_SDK_ROOT) { $env:ANDROID_SDK_ROOT = $env:ANDROID_HOME }

# 3) Copia la app al proyecto Android y genera local.properties
Copy-Item -Force (Join-Path $root "index.html") (Join-Path $androidDir "app\src\main\assets\www\index.html")
$sdkEscaped = $env:ANDROID_HOME -replace '\\','\\'
Set-Content -Path (Join-Path $androidDir "local.properties") -Value "sdk.dir=$sdkEscaped" -Encoding ASCII

Write-Host "JAVA_HOME   = $env:JAVA_HOME"
Write-Host "ANDROID_HOME= $env:ANDROID_HOME"
Write-Host "Compilando LatteSoftware (assembleDebug)..."
Push-Location $androidDir
try {
    & .\gradlew.bat assembleDebug
    if ($LASTEXITCODE -ne 0) { throw "Gradle fallo con codigo $LASTEXITCODE" }
} finally { Pop-Location }

$apk = Join-Path $androidDir "app\build\outputs\apk\debug\app-debug.apk"
if (-not (Test-Path $apk)) { throw "No se genero el APK: $apk" }
$dest = Join-Path $root "LatteSoftware.apk"
Copy-Item -Force $apk $dest
Write-Host ""
Write-Host "APK LISTO: $dest"
Write-Host "Tamanio: $([math]::Round((Get-Item $dest).Length/1MB,2)) MB"
Write-Host "Instalalo en la tablet con: adb install -r `"$dest`""
