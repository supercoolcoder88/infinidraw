import { app, BrowserWindow, dialog, ipcMain, Menu } from 'electron';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import started from 'electron-squirrel-startup';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

// The default menu's zoom accelerators would scale the page on top of the canvas zoom.
Menu.setApplicationMenu(null);

const filters = [{ name: 'Infinidraw', extensions: ['infinidraw'] }];
ipcMain.handle('save', async (_, text: string) => {
  const { filePath } = await dialog.showSaveDialog({
    defaultPath: 'untitled.infinidraw',
    filters,
  });
  if (filePath) await writeFile(filePath, text);
});
ipcMain.handle('open', async () => {
  const { filePaths } = await dialog.showOpenDialog({ filters });
  return filePaths[0] && readFile(filePaths[0], 'utf8');
});
const launched = process.argv.find((a) => a.endsWith('.infinidraw'));
ipcMain.handle('launched', () => launched && readFile(launched, 'utf8'));

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  createWindow();

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
