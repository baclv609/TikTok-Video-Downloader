import { downloadTikTokVideo } from "./controllers/tiktokController";

async function main() {
  // Nhập URL TikTok từ command line
  const args = process.argv.slice(2);
  const tiktokUrl = args[0];

  if (!tiktokUrl) {
    console.log('❌ Vui lòng nhập URL TikTok!');
    console.log('📝 Cách dùng: node index.js <TikTok_URL>');
    console.log('📝 Ví dụ: node index.js https://www.tiktok.com/@user/video/1234567890');
    process.exit(1);
  }

  try {
    console.log('🚀 Bắt đầu tải video TikTok...');
    await downloadTikTokVideo(tiktokUrl);
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    process.exit(1);
  }
}

main();

