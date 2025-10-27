const axios = require("axios");
require("dotenv").config();

const GEM_API = process.env.GEMLOGIN_API;
const PROFILE_ID = process.env.PROFILE_ID;

async function launchBrowser() {
  try {
    const res = await axios.get(
      `${GEM_API}/api/profiles/start/${PROFILE_ID}`
    );
    if (res.data.success !== true) throw new Error("Không mở được profile");

    const { ws: wsEndpoint } = res.data.data;
    const puppeteer = require("puppeteer");

    const browser = await puppeteer.connect({ browserWSEndpoint: wsEndpoint });
    const pages = await browser.pages();
    const page = pages[0] || (await browser.newPage());

    await page.setViewport({ width: 1280, height: 720 });

    return { browser, page };
  } catch (err) {
    console.error("🚨 Lỗi mở trình duyệt:", err.message);
    throw err;
  }
}

module.exports = { launchBrowser };
