const { app, BrowserWindow, protocol, session, shell, ipcMain, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const { Readable } = require('stream');

const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

// Protocolo privilegiado app://museoar/ sin abrir ningún puerto TCP ni servidor Node local
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true
    }
  }
]);

// Aceleración gráfica GPU por hardware para WebGL / Three.js / MindAR
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('ignore-gpu-blocklist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.vtt': 'text/vtt; charset=utf-8',
  '.mind': 'application/octet-stream',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.woff2': 'font/woff2'
};

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}

function resolvePublicFile(requestUrl) {
  const parsed = new URL(requestUrl);
  let relPath = decodeURIComponent(parsed.pathname || '/');
  if (!relPath || relPath === '/') relPath = '/index.html';
  relPath = relPath.replace(/^\/+/, '');
  const candidate = path.resolve(PUBLIC_DIR, relPath);
  if (candidate !== PUBLIC_DIR && !candidate.startsWith(PUBLIC_DIR + path.sep)) {
    return null;
  }
  return candidate;
}

function registerAppProtocol() {
  protocol.handle('app', async (request) => {
    try {
      const targetPath = resolvePublicFile(request.url);
      if (!targetPath || !fs.existsSync(targetPath)) {
        return new Response('Not Found', { status: 404 });
      }
      const stat = fs.statSync(targetPath);
      if (stat.isDirectory()) {
        const indexFallback = path.join(targetPath, 'index.html');
        if (!fs.existsSync(indexFallback)) return new Response('Not Found', { status: 404 });
        const data = fs.readFileSync(indexFallback);
        return new Response(data, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }

      const mime = getMimeType(targetPath);
      const total = stat.size;
      const rangeHeader = request.headers.get('range');

      if (rangeHeader && /^bytes=\d*-\d*$/i.test(rangeHeader)) {
        const [startStr, endStr] = rangeHeader.replace(/bytes=/i, '').split('-');
        const start = startStr ? Math.max(0, parseInt(startStr, 10)) : 0;
        const end = endStr ? Math.min(total - 1, parseInt(endStr, 10)) : total - 1;
        if (start > end || start >= total) {
          return new Response('', {
            status: 416,
            headers: { 'Content-Range': `bytes */${total}` }
          });
        }
        const chunkSize = end - start + 1;
        const stream = Readable.toWeb(fs.createReadStream(targetPath, { start, end }));
        return new Response(stream, {
          status: 206,
          headers: {
            'Content-Type': mime,
            'Content-Length': String(chunkSize),
            'Content-Range': `bytes ${start}-${end}/${total}`,
            'Accept-Ranges': 'bytes',
            'Cache-Control': targetPath.endsWith('.mind') ? 'no-cache' : 'public, max-age=3600'
          }
        });
      }

      const stream = Readable.toWeb(fs.createReadStream(targetPath));
      return new Response(stream, {
        status: 200,
        headers: {
          'Content-Type': mime,
          'Content-Length': String(total),
          'Accept-Ranges': 'bytes',
          'Cache-Control': targetPath.endsWith('.mind') ? 'no-cache' : 'public, max-age=3600'
        }
      });
    } catch (err) {
      return new Response(String(err?.message || err), { status: 500 });
    }
  });
}

let mainWindow = null;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1420,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    center: true,
    show: false,
    backgroundColor: '#F4F5F8',
    title: 'MuseoAR Studio · Plataforma WebAR & Turismo Espacial',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: true
    }
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    if (!process.env.MUSEOAR_HEADLESS) {
      mainWindow.focus();
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.loadURL('app://museoar/index.html');
}

function setupAppMenu() {
  const isMac = process.platform === 'darwin';
  const navigateTo = (page) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.loadURL(`app://museoar/${page}`);
    }
  };
  const template = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about', label: 'Acerca de MuseoAR Studio' },
              { type: 'separator' },
              { role: 'hide', label: 'Ocultar' },
              { role: 'quit', label: 'Salir de MuseoAR Studio' }
            ]
          }
        ]
      : []),
    {
      label: 'Vistas',
      submenu: [
        { label: 'Portal Principal', accelerator: 'CmdOrCtrl+1', click: () => navigateTo('index.html') },
        { label: 'Estudio AR & Superadmin', accelerator: 'CmdOrCtrl+2', click: () => navigateTo('superadmin.html') },
        { label: 'Escáner AR · Yumá Kastí', accelerator: 'CmdOrCtrl+3', click: () => navigateTo('ar.html?museumId=museo-arqueologia-yuma-kasti') },
        { label: 'Cazador de Promos 360°', accelerator: 'CmdOrCtrl+4', click: () => navigateTo('cazador.html') },
        { label: 'Qué Hacer en Barquisimeto', accelerator: 'CmdOrCtrl+5', click: () => navigateTo('que-hacer.html') },
        { label: 'Mapa Interactivo', accelerator: 'CmdOrCtrl+6', click: () => navigateTo('map.html') },
        { type: 'separator' },
        { role: 'reload', label: 'Recargar Vista' },
        { role: 'togglefullscreen', label: 'Pantalla Completa' },
        { role: 'toggleDevTools', label: 'Consola Desarrollador' }
      ]
    },
    {
      label: 'Edición',
      submenu: [
        { role: 'undo', label: 'Deshacer' },
        { role: 'redo', label: 'Rehacer' },
        { type: 'separator' },
        { role: 'cut', label: 'Cortar' },
        { role: 'copy', label: 'Copiar' },
        { role: 'paste', label: 'Pegar' },
        { role: 'selectAll', label: 'Seleccionar todo' }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(() => {
  const allowedPermissions = new Set(['media', 'camera', 'microphone', 'geolocation', 'notifications', 'sensors']);
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(allowedPermissions.has(permission));
  });
  session.defaultSession.setPermissionCheckHandler((_wc, permission) => {
    return allowedPermissions.has(permission);
  });

  ipcMain.handle('museo:open-external', (_ev, url) => {
    if (typeof url === 'string' && (url.startsWith('https://') || url.startsWith('http://'))) {
      return shell.openExternal(url);
    }
    return false;
  });

  registerAppProtocol();
  setupAppMenu();
  createMainWindow();
});

// Cero procesos zombis en segundo plano al cerrar la ventana
app.on('window-all-closed', () => {
  app.quit();
});
