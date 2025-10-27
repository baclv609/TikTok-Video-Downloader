import puppeteer from "puppeteer";
import https from "https";
import fs from "fs";
import path from "path";

// Hàm tải file video từ URL
function downloadVideo(videoUrl, filename) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filename);

    https
      .get(videoUrl, (response) => {
        response.pipe(file);

        file.on("finish", () => {
          file.close();
          console.log(`✅ Tải video thành công: ${filename}`);
          resolve();
        });
      })
      .on("error", (err) => {
        fs.unlink(filename, () => {});
        reject(err);
      });
  });
}

// Hàm tải video TikTok
async function downloadTikTokVideo(tiktokUrl) {
  let browser;

  try {
    // Khởi động browser
    browser = await puppeteer.launch({
      headless: "new",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-accelerated-2d-canvas",
        "--disable-gpu",
      ],
    });

    const page = await browser.newPage();

    // Set user agent để tránh bị chặn
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );

    console.log("📱 Đang mở TikTok...");
    await page.goto(tiktokUrl, { waitUntil: "networkidle2", timeout: 30000 });

    await page.waitForTimeout(3000);

    console.log("🔍 Đang tìm video URL...");

    // Thử tìm video URL từ nhiều nguồn khác nhau
    let videoUrl = null;

    // Cách 1: Tìm video element trực tiếp trên page
    const videoData = await page.evaluate(() => {
      const video = document.querySelector("video");
      if (video) {
        const videoSrc = video.src || video.getAttribute("src");
        return videoSrc;
      }
      return null;
    });

    if (videoData) {
      videoUrl = videoData;
      console.log("✅ Tìm thấy video URL từ video element");
    } else {
      // Cách 2: Tìm trong page content
      console.log("🔍 Đang tìm trong page content...");
      const pageContent = await page.content();

      // Tìm video URL với pattern TikTok CDN
      const videoUrlMatches = [
        ...pageContent.matchAll(
          /(https?:\/\/[^"'\s]+?\.tiktokcdn\.com[^"'\s]+\.mp4[^"'\s]*)/gi
        ),
        ...pageContent.matchAll(
          /(https?:\/\/v\d+-f\.tiktokcdn\.com[^"'\s]+)/gi
        ),
        ...pageContent.matchAll(/(https?:\/\/.*video.*\.mp4[^"'\s]*)/gi),
      ];

      // Lấy URL đầu tiên hợp lệ
      for (const match of videoUrlMatches) {
        if (match && match[0] && match[0].includes(".mp4")) {
          videoUrl = match[0].replace(/\\u002F/g, "/").replace(/\\\//g, "/");
          break;
        }
      }
    }

    // Nếu vẫn chưa tìm thấy, thử cách 3: Intercept network requests
    if (!videoUrl) {
      console.log("🔍 Đang theo dõi network requests...");

      // Reload page và bắt network requests
      await page.goto(tiktokUrl, { waitUntil: "networkidle2", timeout: 30000 });

      const networkUrls = [];
      page.on("response", (response) => {
        const url = response.url();
        if (url.includes("tiktokcdn.com") && url.includes(".mp4")) {
          networkUrls.push(url);
        }
      });

      await page.waitForTimeout(5000);

      if (networkUrls.length > 0) {
        videoUrl = networkUrls[0];
        console.log("✅ Tìm thấy video URL từ network requests");
      }
    }

    if (!videoUrl) {
      await browser.close();
      throw new Error(
        "❌ Không tìm thấy video URL. Có thể TikTok đã thay đổi cấu trúc trang web."
      );
    }

    console.log("✅ Video URL:", videoUrl.substring(0, 100) + "...");

    // Tải video về
    const timestamp = Date.now();
    const filename = `tiktok_video_${timestamp}.mp4`;
    await downloadVideo(videoUrl, filename);

    await browser.close();
  } catch (error) {
    if (browser) {
      await browser.close();
    }
    throw error;
  }
}

export { downloadTikTokVideo, downloadVideo };
