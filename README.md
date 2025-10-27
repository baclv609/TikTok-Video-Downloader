# TikTok Video Downloader 🎬

Dự án tải video TikTok không có watermark/logo bằng Puppeteer và Electron.

## Yêu cầu

- Node.js (v16 trở lên)
- npm hoặc yarn

## Cài đặt

```bash
npm install
```

## Cách sử dụng

### Chạy ứng dụng Electron

```bash
npm start
```

Hoặc chế độ dev (có DevTools):

```bash
npm run dev
```

### Build ứng dụng

```bash
npm run build
```

File build sẽ có trong thư mục `dist/`

## Cách sử dụng

1. Chạy ứng dụng: `npm start`
2. Dán link TikTok vào ô input
3. Click nút "Tải Video"
4. Video sẽ được tải về thư mục project

## Công nghệ sử dụng

- **Electron**: Desktop app framework
- **Puppeteer**: Browser automation
- **Node.js**: Runtime environment
- **HTML/CSS/JS**: Giao diện người dùng

## Build cho các nền tảng

- **Windows**: NSIS installer (.exe)
- **macOS**: DMG package
- **Linux**: AppImage

## Lưu ý

- Video được tải về sẽ lưu trong thư mục gốc của dự án
- Tên file: `tiktok_video_[timestamp].mp4`
- Video tải về là video gốc, không có watermark
- Cần kết nối internet để tải video

## License

ISC
