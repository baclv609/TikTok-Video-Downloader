import { app, BrowserWindow, ipcMain } from 'electron';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { downloadTikTokVideo } from '../controllers/tiktokController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: join(__dirname, 'preload.js')
    },
    icon: join(__dirname, '..', 'assets', 'icon.png'),
    title: 'TikTok Video Downloader'
  });

  mainWindow.loadFile(join(__dirname, '..', 'views', 'index.html'));
  
  // Mở DevTools trong chế độ dev
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Handle download video request
ipcMain.handle('download-video', async (event, tiktokUrl) => {
  try {
    console.log('Bắt đầu tải video:', tiktokUrl);
    const result = await downloadTikTokVideo(tiktokUrl);
    return { success: true, message: 'Tải video thành công!', data: result };
  } catch (error) {
    console.error('Lỗi:', error);
    return { success: false, message: error.message };
  }
});

