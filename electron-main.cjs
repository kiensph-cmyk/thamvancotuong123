const { app, BrowserWindow } = require('electron');
const path = require('path');
const { fork } = require('child_process');

let serverProcess = null;
let mainWindow = null;

function startServer() {
  // Chạy file server đã được biên dịch trong thư mục dist/server.cjs
  // Thiết lập biến môi trường chạy thực tế (production)
  serverProcess = fork(path.join(__dirname, 'dist', 'server.cjs'), [], {
    env: { 
      ...process.env, 
      NODE_ENV: 'production', 
      PORT: '3000'
    }
  });

  serverProcess.on('error', (err) => {
    console.error('Lỗi khởi động Server nội bộ:', err);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "Bình Cờ Đại Sư AI",
    autoHideMenuBar: true, // Ẩn thanh menu chuẩn để giao diện giống ứng dụng chuyên nghiệp
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    }
  });

  // Chờ 1.5 giây để Server Express và Pikafish Engine khởi động hoàn tất
  setTimeout(() => {
    mainWindow.loadURL('http://localhost:3000');
  }, 1500);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  startServer();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Khi đóng toàn bộ cửa sổ, tắt tiến trình Server để giải phóng RAM/CPU
app.on('window-all-closed', () => {
  if (serverProcess) {
    serverProcess.kill();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
