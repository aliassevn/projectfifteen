'use strict';
// Desktop wrapper: serves the web app on http://127.0.0.1:8888/ (the Spotify redirect URI)
// and shows it in its own window.
const { app, BrowserWindow, shell, dialog } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');

const HOST = '127.0.0.1';
const PORT = 8888;
const ROOT = path.join(__dirname, '..', 'app');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json',
};

let win = null;

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url, `http://${HOST}`).pathname);
      const file = path.normalize(path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath));
      if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
      fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(404); return res.end('Not found'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
        res.end(data);
      });
    });
    server.once('error', reject);
    server.listen(PORT, HOST, () => resolve(server));
  });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 720, minHeight: 500,
    backgroundColor: '#121212', title: 'Music Bingo Host', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  // The karaoke screen opens as a second app window (drag it to a projector or TV);
  // other links (Spotify dashboard, Wikipedia) open in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(`http://${HOST}:${PORT}/`)) {
      return { action: 'allow', overrideBrowserWindowOptions: {
        width: 1100, height: 700, backgroundColor: '#000000', autoHideMenuBar: true, title: 'Karaoke',
        webPreferences: { contextIsolation: true, sandbox: true },
      } };
    }
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.loadURL(`http://${HOST}:${PORT}/`);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(async () => {
    try {
      await startServer();
    } catch (e) {
      // Port in use: maybe the browser version (start.sh / start.bat) is still running.
      const r = dialog.showMessageBoxSync({
        type: 'warning', buttons: ['Use it anyway', 'Quit'], defaultId: 0,
        message: `Port ${PORT} is already in use.`,
        detail: 'Another program (for example the browser version of this app) is using port 8888. ' +
          'If that is this app, you can continue. Otherwise close that program and start again.',
      });
      if (r === 1) return app.quit();
    }
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });
  app.on('window-all-closed', () => app.quit());
}
