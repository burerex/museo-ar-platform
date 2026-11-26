# 4. Versión Web Local Simple (1 Clic sin Servidor)

Permite abrir la aplicación directamente en Safari, Chrome o Firefox usando archivos estáticos relativos (`./`) y datos precargados (`public/js/offline-seed.js` + `IndexedDB`) sin ejecutar Node.js en segundo plano.

## Archivos incluidos
- **`abrir-en-navegador.html`**: Panel lanzador con enlaces directos a todas las vistas de `../../public/`.
- **`abrir-en-navegador.command`**: Acceso rápido para abrir `../../public/index.html` con doble clic desde macOS Finder.

## Cuándo usar esta versión vs App Mac vs Vercel
- **Web Local Simple (`file://`)**: ideal para revisar UI, consultar el mapa de sitios, inspeccionar marcadores, editar configuraciones locales o simular el holograma Yumá Kastí sin cámara.
- **App Nativa Mac (`versiones/1-version-mac/`)**: usa protocolo seguro `app://museoar/` sin puertos locales y **sí permite cámara web y WebGL hardware acelerado** en Mac.
- **Vercel HTTPS (`versiones/3-version-web-produccion/`)**: ideal para smartphones reales con cámara trasera, brújula magnetométrica, GPS y PWA.
