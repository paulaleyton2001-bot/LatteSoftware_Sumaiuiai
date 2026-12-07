# LatteSoftware - reglas ProGuard por defecto (sin ofuscacion de la interfaz JS)
-keepclassmembers class com.suma.lattesoftware.MainActivity$AndroidBridge {
    public void print(java.lang.String);
}
