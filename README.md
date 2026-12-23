# Mis apps

Dos apps web personales para iPhone: **Mis finanzas** y **Mi día**. JavaScript sin dependencias, funcionan sin internet.

Los datos se guardan en IndexedDB, solo en el dispositivo. La política de seguridad de cada página bloquea conexiones a otros sitios.

## Publicar en GitHub Pages

1. Crea un repositorio público llamado `mis-apps`.
2. Sube el contenido de esta carpeta (`index.html`, `README.md`, `finanzas/` y `mi-dia/`) a la raíz.
3. Ve a **Settings > Pages**, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)` y guarda.
4. En uno o dos minutos quedan en `https://TU-USUARIO.github.io/mis-apps/`.

## Instalar en el iPhone

1. Abre `.../mis-apps/finanzas/` en Safari.
2. Toca **Compartir > Agregar a inicio** y deja activado **Abrir como app web**.
3. Repite con `.../mis-apps/mi-dia/`.

Registra tus datos desde el ícono, no desde Safari: cada uno guarda por separado.

## Respaldo

El botón **Guardar respaldo** crea un archivo `.json`. Guárdalo en Archivos o iCloud Drive. **No lo subas a este repositorio**, porque es público.

## Actualizar

Reemplaza los archivos en GitHub. La app toma la versión nueva al abrirla con internet y conserva los datos.
