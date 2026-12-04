const { app, BrowserWindow, dialog } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, 'desktop-app');
let server;
let mainWindow;
let errorShown = false;

function writeLog(message) {
  try {
    const logPath = path.join(app.getPath('userData'), 'startup.log');
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    fs.appendFileSync(logPath, new Date().toISOString() + ' ' + String(message) + '\\n', 'utf8');
  } catch (_) {}
}

function showStartupError(title, error) {
  const detail = error && (error.stack || error.message) ? (error.stack || error.message) : String(error);
  writeLog(title + ': ' + detail);
  if (!errorShown) {
    errorShown = true;
    dialog.showErrorBox(title, detail + '\\n\\nسجل التشخيص محفوظ في مجلد بيانات التطبيق باسم startup.log');
  }
}

function mime(file) {
  const ext = path.extname(file).toLowerCase();
  return ({
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.json': 'application/json',
    '.webmanifest': 'application/manifest+json'
  }[ext] || 'application/octet-stream');
}

function startServer() {
  return new Promise((resolve, reject) => {
    server = http.createServer((req, res) => {
      let pathname;
      try {
        pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      } catch (error) {
        res.writeHead(400);
        return res.end('Bad request');
      }
      if (pathname === '/') pathname = '/index.html';
      const file = path.resolve(root, '.' + pathname);
      if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) {
        res.writeHead(403);
        return res.end('Forbidden');
      }
      fs.readFile(file, (error, data) => {
        if (error) {
          writeLog('File read failed: ' + file + ' — ' + error.message);
          res.writeHead(404);
          return res.end('Not found');
        }
        res.writeHead(200, {
          'Content-Type': mime(file),
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        });
        res.end(data);
      });
    });
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      writeLog('Local app server listening on 127.0.0.1:' + address.port);
      resolve(address.port);
    });
  });
}

async function createWindow() {
  try {
    if (!fs.existsSync(path.join(root, 'index.html'))) {
      throw new Error('ملف الواجهة desktop-app/index.html غير موجود داخل التثبيت.');
    }
    const port = await startServer();
    mainWindow = new BrowserWindow({
      width: 1280,
      height: 850,
      minWidth: 900,
      minHeight: 650,
      title: 'HENKEL ALGÉRIE — ZAKARY GRD',
      autoHideMenuBar: true,
      show: true,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true
      }
    });
    mainWindow.webContents.on('did-fail-load', (_event, code, description, url, isMainFrame) => {
      if (isMainFrame) showStartupError('تعذر فتح واجهة HENKEL ZAKARY GRD', code + ' — ' + description + '\\n' + url);
    });
    mainWindow.webContents.on('render-process-gone', (_event, details) => {
      showStartupError('توقف محرك التطبيق', JSON.stringify(details));
    });
    mainWindow.webContents.on('console-message', (_event, level, message, line, sourceId) => {
      if (level >= 2) writeLog('Renderer console: ' + message + ' (' + sourceId + ':' + line + ')');
    });
    await mainWindow.loadURL('http://127.0.0.1:' + port + '/');
    writeLog('Application window loaded successfully.');
  } catch (error) {
    showStartupError('تعذر تشغيل HENKEL ZAKARY GRD', error);
    app.quit();
  }
}

app.whenReady().then(createWindow).catch(error => {
  showStartupError('خطأ عند بدء التطبيق', error);
  app.quit();
});

app.on('window-all-closed', () => {
  if (server) server.close();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

process.on('uncaughtException', error => showStartupError('خطأ غير متوقع في التطبيق', error));
process.on('unhandledRejection', error => showStartupError('فشل بدء أحد مكونات التطبيق', error));
