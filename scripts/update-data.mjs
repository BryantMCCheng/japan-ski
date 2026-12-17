// 日本雪場整理 — 資料更新腳本（GitHub Actions 或本機 Node 20+ 執行）
// 用法：node scripts/update-data.mjs
// 抓取 Japan Ski Map 繁中雪場頁（彙整各雪場官方報告）與 Open-Meteo 天氣，
// 輸出 repo 根目錄的 data.json，網頁開啟時會讀取它。
// 解析不到的欄位一律存 null，網頁顯示「暫無最新資料」，不推測數字。
import { readFile, writeFile } from "node:fs/promises";

const CATALOG = [
 {
  "slug": "niseko-united",
  "name": "二世谷聯合",
  "nameEn": "Niseko United",
  "nameJa": "ニセコユナイテッド",
  "region": "北海道",
  "prefecture": "北海道",
  "lat": 42.86,
  "lon": 140.7,
  "tags": [
   "粉雪",
   "國際度假村",
   "夜滑",
   "春滑"
  ],
  "blurb": "四座雪場一票通用，Annupuri 一帶粉雪與溫泉兼具。"
 },
 {
  "slug": "rusutsu",
  "name": "留壽都",
  "nameEn": "Rusutsu Resort",
  "nameJa": "ルスツリゾート",
  "region": "北海道",
  "prefecture": "北海道",
  "lat": 42.75,
  "lon": 140.9,
  "tags": [
   "粉雪",
   "家庭",
   "樹林"
  ],
  "blurb": "三座山頭、雪道寬闊，樹林粉雪是招牌。"
 },
 {
  "slug": "kiroro",
  "name": "Kiroro",
  "nameEn": "Kiroro Snow World",
  "nameJa": "キロロ",
  "region": "北海道",
  "prefecture": "北海道",
  "lat": 43.07,
  "lon": 140.99,
  "tags": [
   "粉雪",
   "降雪量大"
  ],
  "blurb": "北海道降雪量名列前茅，季初就常有深積雪。"
 },
 {
  "slug": "furano",
  "name": "富良野",
  "nameEn": "Furano Ski Resort",
  "nameJa": "富良野スキー場",
  "region": "北海道",
  "prefecture": "北海道",
  "lat": 43.33,
  "lon": 142.33,
  "tags": [
   "乾粉雪",
   "晴天率高"
  ],
  "blurb": "內陸乾粉雪、晴天多，雪面品質穩定。"
 },
 {
  "slug": "tomamu",
  "name": "星野 TOMAMU",
  "nameEn": "Hoshino Resorts TOMAMU",
  "nameJa": "星野リゾート トマム",
  "region": "北海道",
  "prefecture": "北海道",
  "lat": 43.06,
  "lon": 142.62,
  "tags": [
   "度假村",
   "家庭",
   "霧冰平台"
  ],
  "blurb": "度假村型雪場，設施集中，適合家庭同行。"
 },
 {
  "slug": "sapporo-teine",
  "name": "札幌手稻",
  "nameEn": "Sapporo Teine",
  "nameJa": "サッポロテイネ",
  "region": "北海道",
  "prefecture": "北海道",
  "lat": 43.08,
  "lon": 141.2,
  "tags": [
   "市區近",
   "海景"
  ],
  "blurb": "札幌市區出發約 40 分，山頂可望石狩灣。"
 },
 {
  "slug": "sapporo-kokusai",
  "name": "札幌國際",
  "nameEn": "Sapporo Kokusai",
  "nameJa": "札幌国際スキー場",
  "region": "北海道",
  "prefecture": "北海道",
  "lat": 43.07,
  "lon": 141.08,
  "tags": [
   "粉雪",
   "市區近"
  ],
  "blurb": "定山溪溫泉旁，降雪量大、雪季長。"
 },
 {
  "slug": "kamui",
  "name": "Kamui Ski Links",
  "nameEn": "Kamui Ski Links",
  "nameJa": "カムイスキーリンクス",
  "region": "北海道",
  "prefecture": "北海道",
  "lat": 43.77,
  "lon": 142.35,
  "tags": [
   "乾粉雪",
   "在地感"
  ],
  "blurb": "旭川近郊，乾粉雪與寬雪道，價格相對親民。"
 },
 {
  "slug": "appi",
  "name": "安比高原",
  "nameEn": "Appi Kogen",
  "nameJa": "安比高原スキー場",
  "region": "東北",
  "prefecture": "岩手",
  "lat": 40.0,
  "lon": 141.0,
  "tags": [
   "度假村",
   "粉雪",
   "樹林"
  ],
  "blurb": "東北最大級度假村型雪場，雪道規劃完整。"
 },
 {
  "slug": "zao-onsen",
  "name": "藏王溫泉",
  "nameEn": "Zao Onsen",
  "nameJa": "蔵王温泉スキー場",
  "region": "東北",
  "prefecture": "山形",
  "lat": 38.17,
  "lon": 140.4,
  "tags": [
   "樹冰",
   "溫泉",
   "長雪道"
  ],
  "blurb": "樹冰（雪怪）與溫泉街，10 公里級長距離雪道。"
 },
 {
  "slug": "geto-kogen",
  "name": "夏油高原",
  "nameEn": "Geto Kogen",
  "nameJa": "夏油高原スキー場",
  "region": "東北",
  "prefecture": "岩手",
  "lat": 39.25,
  "lon": 140.93,
  "tags": [
   "粉雪",
   "樹林",
   "降雪量大"
  ],
  "blurb": "豪雪地帶，樹林粉雪區規劃完善。"
 },
 {
  "slug": "hakkoda",
  "name": "八甲田",
  "nameEn": "Hakkoda",
  "nameJa": "八甲田スキー場",
  "region": "東北",
  "prefecture": "青森",
  "lat": 40.66,
  "lon": 140.85,
  "tags": [
   "樹冰",
   "野雪",
   "纜車"
  ],
  "blurb": "纜車直達樹冰原，野雪氛圍濃厚。"
 },
 {
  "slug": "nekoma",
  "name": "貓魔",
  "nameEn": "Nekoma Mountain",
  "nameJa": "ネコマ マウンテン",
  "region": "東北",
  "prefecture": "福島",
  "lat": 37.63,
  "lon": 140.02,
  "tags": [
   "粉雪",
   "南北兩區"
  ],
  "blurb": "磐梯山南北兩區相連，雪質細膩。"
 },
 {
  "slug": "grandeco",
  "name": "Grandeco",
  "nameEn": "Grandeco Snow Resort",
  "nameJa": "グランデコスノーリゾート",
  "region": "東北",
  "prefecture": "福島",
  "lat": 37.68,
  "lon": 140.03,
  "tags": [
   "粉雪",
   "初學友善"
  ],
  "blurb": "裏磐梯高原，緩坡多、雪質好。"
 },
 {
  "slug": "shizukuishi",
  "name": "雫石",
  "nameEn": "Shizukuishi Ski Resort",
  "nameJa": "雫石スキー場",
  "region": "東北",
  "prefecture": "岩手",
  "lat": 39.7,
  "lon": 140.97,
  "tags": [
   "粉雪",
   "度假村"
  ],
  "blurb": "盛岡近郊，Prince 度假村配套完整。"
 },
 {
  "slug": "gala-yuzawa",
  "name": "GALA 湯澤",
  "nameEn": "GALA Yuzawa",
  "nameJa": "GALA湯沢スキー場",
  "region": "新潟・妙高湯澤",
  "prefecture": "新潟",
  "lat": 36.95,
  "lon": 138.8,
  "tags": [
   "新幹線直達",
   "一日來回"
  ],
  "blurb": "新幹線車站直通雪場，東京出發最快約 71 分。"
 },
 {
  "slug": "naeba",
  "name": "苗場",
  "nameEn": "Naeba Ski Resort",
  "nameJa": "苗場スキー場",
  "region": "新潟・妙高湯澤",
  "prefecture": "新潟",
  "lat": 36.79,
  "lon": 138.78,
  "tags": [
   "度假村",
   "夜滑",
   "家庭"
  ],
  "blurb": "Prince 大型度假村，雪道與設施一應俱全。"
 },
 {
  "slug": "kagura",
  "name": "神樂",
  "nameEn": "Kagura Ski Resort",
  "nameJa": "かぐらスキー場",
  "region": "新潟・妙高湯澤",
  "prefecture": "新潟",
  "lat": 36.89,
  "lon": 138.73,
  "tags": [
   "春滑",
   "粉雪",
   "雪季長"
  ],
  "blurb": "標高高、雪季長，春滑熱門選擇。"
 },
 {
  "slug": "ishiuchi-maruyama",
  "name": "石打丸山",
  "nameEn": "Ishiuchi Maruyama",
  "nameJa": "石打丸山スキー場",
  "region": "新潟・妙高湯澤",
  "prefecture": "新潟",
  "lat": 36.98,
  "lon": 138.81,
  "tags": [
   "夜滑",
   "景觀",
   "初學友善"
  ],
  "blurb": "湯澤高原景觀與夜滑，雪道寬敞。"
 },
 {
  "slug": "lotte-arai",
  "name": "樂天新井",
  "nameEn": "Lotte Arai Resort",
  "nameJa": "ロッテアライリゾート",
  "region": "新潟・妙高湯澤",
  "prefecture": "新潟",
  "lat": 36.99,
  "lon": 138.18,
  "tags": [
   "粉雪",
   "野雪區",
   "度假村"
  ],
  "blurb": "妙高豪雪＋大面積非壓雪區，粉雪愛好者聖地。"
 },
 {
  "slug": "akakura-onsen",
  "name": "赤倉溫泉",
  "nameEn": "Akakura Onsen",
  "nameJa": "赤倉温泉スキー場",
  "region": "新潟・妙高湯澤",
  "prefecture": "新潟",
  "lat": 36.9,
  "lon": 138.18,
  "tags": [
   "溫泉",
   "初學友善"
  ],
  "blurb": "妙高溫泉街旁，緩坡多、氣氛悠閒。"
 },
 {
  "slug": "myoko-suginohara",
  "name": "妙高杉之原",
  "nameEn": "Myoko Suginohara",
  "nameJa": "妙高杉ノ原スキー場",
  "region": "新潟・妙高湯澤",
  "prefecture": "新潟",
  "lat": 36.88,
  "lon": 138.15,
  "tags": [
   "長雪道",
   "粉雪"
  ],
  "blurb": "8.5 公里長距離雪道，妙高山麓寬闊雪面。"
 },
 {
  "slug": "shiga-kogen",
  "name": "志賀高原",
  "nameEn": "Shiga Kogen",
  "nameJa": "志賀高原スキー場",
  "region": "長野・白馬志賀",
  "prefecture": "長野",
  "lat": 36.72,
  "lon": 138.5,
  "tags": [
   "大規模",
   "春滑",
   "雪季長"
  ],
  "blurb": "日本最大級聯合雪場，標高高、雪質乾。"
 },
 {
  "slug": "nozawa-onsen",
  "name": "野澤溫泉",
  "nameEn": "Nozawa Onsen",
  "nameJa": "野沢温泉スキー場",
  "region": "長野・白馬志賀",
  "prefecture": "長野",
  "lat": 36.92,
  "lon": 138.44,
  "tags": [
   "溫泉村",
   "粉雪",
   "長雪道"
  ],
  "blurb": "溫泉街與雪場一體，10 公里下山雪道有名。"
 },
 {
  "slug": "happo-one",
  "name": "白馬八方尾根",
  "nameEn": "Hakuba Happo-One",
  "nameJa": "白馬八方尾根スキー場",
  "region": "長野・白馬志賀",
  "prefecture": "長野",
  "lat": 36.7,
  "lon": 137.86,
  "tags": [
   "陡坡",
   "奧運雪場",
   "北阿爾卑斯"
  ],
  "blurb": "長野奧運主場，陡坡與北阿爾卑斯景觀。"
 },
 {
  "slug": "hakuba-goryu",
  "name": "白馬五龍",
  "nameEn": "Hakuba Goryu",
  "nameJa": "白馬五竜スキー場",
  "region": "長野・白馬志賀",
  "prefecture": "長野",
  "lat": 36.66,
  "lon": 137.82,
  "tags": [
   "夜滑",
   "初學友善"
  ],
  "blurb": "與 Hakuba47 相連，夜滑與寬雪道。"
 },
 {
  "slug": "tsugaike",
  "name": "栂池高原",
  "nameEn": "Tsugaike Mountain Resort",
  "nameJa": "栂池高原スキー場",
  "region": "長野・白馬志賀",
  "prefecture": "長野",
  "lat": 36.75,
  "lon": 137.87,
  "tags": [
   "初學友善",
   "寬雪道",
   "粉雪"
  ],
  "blurb": "白馬最大緩坡面，新手與家庭首選。"
 },
 {
  "slug": "hakuba-iwatake",
  "name": "白馬岩岳",
  "nameEn": "Hakuba Iwatake",
  "nameJa": "白馬岩岳スノーフィールド",
  "region": "長野・白馬志賀",
  "prefecture": "長野",
  "lat": 36.71,
  "lon": 137.83,
  "tags": [
   "景觀",
   "360度展望"
  ],
  "blurb": "山頂展望台與全方位雪道，景觀一流。"
 },
 {
  "slug": "karuizawa",
  "name": "輕井澤王子",
  "nameEn": "Karuizawa Prince Hotel Ski Resort",
  "nameJa": "軽井沢プリンスホテルスキー場",
  "region": "長野・白馬志賀",
  "prefecture": "長野",
  "lat": 36.34,
  "lon": 138.63,
  "tags": [
   "初學友善",
   "購物",
   "人工雪"
  ],
  "blurb": "車站旁、Outlet 相鄰，人工雪季初即開。"
 },
 {
  "slug": "sugadaira",
  "name": "菅平高原",
  "nameEn": "Sugadaira Kogen",
  "nameJa": "菅平高原スノーリゾート",
  "region": "長野・白馬志賀",
  "prefecture": "長野",
  "lat": 36.54,
  "lon": 138.32,
  "tags": [
   "初學友善",
   "晴天率高"
  ],
  "blurb": "高原緩坡、晴天多，適合練習基本功。"
 },
 {
  "slug": "madarao",
  "name": "斑尾高原",
  "nameEn": "Madarao Mountain Resort",
  "nameJa": "斑尾高原スキー場",
  "region": "長野・白馬志賀",
  "prefecture": "長野",
  "lat": 36.85,
  "lon": 138.29,
  "tags": [
   "樹林粉雪",
   "非壓雪"
  ],
  "blurb": "樹林與非壓雪區比例高，粉雪日極受歡迎。"
 }
];

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, " ").trim();
}
function stripTags(s) { return decodeEntities(s.replace(/<[^>]+>/g, " ")); }
function num(s) {
  if (!s) return null;
  const n = Number(String(s).replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

function parseResortPage(html, slug, resortName) {
  const subAreas = [];
  const todayDate = (html.match(/data-today-date="([\d-]+)"/) || [])[1];
  const jstToday = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const ageDays = todayDate ? Math.round((Date.parse(jstToday) - Date.parse(todayDate)) / 86400e3) : 0;
  const fresh = !todayDate || (Number.isFinite(ageDays) && ageDays >= -1 && ageDays <= 2);
  const todayStart = fresh ? html.indexOf('<ul class="today-list">') : -1;
  const sectionStart = fresh ? html.indexOf('<section id="today"') : -1;
  const chunks = [];
  if (todayStart >= 0) {
    chunks.push(...html.slice(todayStart, html.indexOf("</ul>", todayStart)).split("<li>").slice(1));
  } else if (sectionStart >= 0) {
    chunks.push(html.slice(sectionStart, html.indexOf("</section>", sectionStart)));
  }
  for (const chunk of chunks) {
    const name = stripTags((chunk.match(/<h3>([\s\S]*?)<\/h3>/) || [])[1] || "") || resortName;
    const state = stripTags((chunk.match(/today-state[^>]*>([\s\S]*?)<\/p>/) || [])[1] || "") || null;
    const lifts = chunk.match(/纜車運行<\/dt><dd>\s*(\d+)\s*\/\s*(\d+)/);
    const runs = chunk.match(/雪道開放<\/dt><dd>\s*(\d+)\s*\/\s*(\d+)/);
    const snowDd = stripTags((chunk.match(/積雪<\/dt><dd>([\s\S]*?)<\/dd>/) || [])[1] || "") || null;
    const top = snowDd && snowDd.match(/山頂\s*(\d+)\s*cm/);
    const base = snowDd && snowDd.match(/山腳\s*(\d+)\s*cm/);
    const single = snowDd && !top ? [...snowDd.matchAll(/(\d+)\s*cm/g)].map((m) => Number(m[1])) : [];
    const newSnow = chunk.match(/24 小時新雪<\/dt><dd>\s*(\d+)\s*cm/);
    const report = chunk.match(/href="(https?:[^"]+)"[^>]*>官方雪況頁/);
    const reported = chunk.match(/官方更新\s*([^<（]+)/);
    subAreas.push({
      name, state,
      liftsOpen: num(lifts && lifts[1]), liftsTotal: num(lifts && lifts[2]),
      runsOpen: num(runs && runs[1]), runsTotal: num(runs && runs[2]),
      snowTopCm: num(top && top[1]) ?? (single.length ? Math.max(...single) : null),
      snowBaseCm: num(base && base[1]),
      snowText: snowDd,
      newSnowCm: num(newSnow && newSnow[1]),
      reportedAt: reported ? reported[1].trim() : null,
      officialReportUrl: report ? report[1] : null,
    });
  }
  const sum = (pick) => {
    const vals = subAreas.map(pick).filter((v) => v !== null);
    return vals.length ? vals.reduce((a, b) => a + b, 0) : null;
  };
  const max = (pick) => {
    const vals = subAreas.map(pick).filter((v) => v !== null);
    return vals.length ? Math.max(...vals) : null;
  };
  const states = subAreas.map((a) => a.state).filter(Boolean);
  const state = !states.length ? null
    : states.every((s) => s.includes("未營業") || s.includes("尚未")) ? states[0]
    : states.some((s) => s.includes("營業中") || s.includes("部分"))
      ? states.find((s) => s.includes("部分")) || states[0]
      : states[0];

  let ticketYen = null, ticketNote = null;
  const metaTicket = html.match(/成人 1 日券\s*<b>¥([\d,]+)<\/b>\s*（([^）]*)）/);
  const tileTicket = html.match(/<div class="tile"><b>¥([\d,]+)<\/b><span>([^<]*1 日券[^<]*)<\/span>/);
  if (metaTicket) { ticketYen = num(metaTicket[1]); ticketNote = decodeEntities(metaTicket[2] || ""); }
  else if (tileTicket) { ticketYen = num(tileTicket[1]); ticketNote = decodeEntities(tileTicket[2] || ""); }

  const tile = (label) => {
    const m = html.match(new RegExp(`<div class="tile"><b>([\\d.]+)</b><span>${label}</span>`));
    return m ? Number(m[1]) : null;
  };
  const text = stripTags(html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " "));
  const diff = (label) => {
    const row = html.match(new RegExp(`<td>${label}</td><td>\\d+</td><td>(\\d{1,3})%`));
    if (row) return Number(row[1]);
    const m = text.match(new RegExp(`${label}\\s*(\\d{1,3})\\s*%`));
    return m ? Number(m[1]) : null;
  };
  const b = diff("初級"), i = diff("中級"), a = diff("上級");
  const difficulty = b !== null && i !== null && a !== null && b + i + a >= 90 && b + i + a <= 110
    ? { beginner: b, intermediate: i, advanced: a } : null;

  const cams = [...html.matchAll(/data-yt="([\w-]{6,})" data-title="([^"]+)"/g)]
    .map((m) => ({ id: m[1], title: decodeEntities(m[2]) }));
  const officialCam = html.match(/href="(https?:[^"]+)"[^>]*>官方即時鏡頭頁/);
  const access = html.match(/<b>怎麼去<\/b><span>([^<]+)<\/span>/);
  const officialSite = html.match(/<dt>官方網站<\/dt><dd><a href="(https?:[^"]+)"/);

  return {
    state,
    liftsOpen: sum((x) => x.liftsOpen), liftsTotal: sum((x) => x.liftsTotal),
    runsOpen: sum((x) => x.runsOpen), runsTotal: sum((x) => x.runsTotal),
    snowTopCm: max((x) => x.snowTopCm), snowBaseCm: max((x) => x.snowBaseCm),
    snowText: subAreas.length === 1 ? subAreas[0].snowText : null,
    newSnowCm: max((x) => x.newSnowCm),
    reportedAt: (subAreas.find((x) => x.reportedAt) || {}).reportedAt || null,
    officialReportUrl: (subAreas.find((x) => x.officialReportUrl) || {}).officialReportUrl || null,
    subAreas, ticketYen, ticketNote,
    runCount: tile("條雪道"), liftCount: tile("座纜車[^<]*"), pisteKm: tile("公里雪道"),
    difficulty,
    access: access ? decodeEntities(access[1]) : null,
    officialSite: officialSite ? officialSite[1] : null,
    cams,
    officialCamUrl: officialCam ? officialCam[1] : null,
    sourceUrl: `https://japanskimap.com/zh-tw/resorts/${slug}/`,
  };
}

const DATA_URL = new URL("../data.json", import.meta.url);
let prevResorts = {};
try {
  const prev = JSON.parse(await readFile(DATA_URL, "utf8"));
  if (prev && prev.resorts) prevResorts = prev.resorts;
} catch {}

async function fetchRetry(url, opts, tries = 3, baseDelayMs = 1500) {
  let last;
  for (let k = 0; k < tries; k++) {
    try {
      const res = await fetch(url, opts);
      if (res.status === 429 && k < tries - 1) {
        const retryAfter = Number(res.headers.get("retry-after"));
        const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
          ? Math.min(retryAfter * 1000, 15000)
          : baseDelayMs * (k + 1) * 2;
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res;
    } catch (e) {
      last = e;
      if (k < tries - 1) await new Promise((r) => setTimeout(r, baseDelayMs * (k + 1)));
    }
  }
  throw last;
}

async function fetchWeather() {
  const lats = CATALOG.map((r) => r.lat).join(",");
  const lons = CATALOG.map((r) => r.lon).join(",");
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}` +
    `&current=temperature_2m,weather_code,wind_speed_10m` +
    `&daily=snowfall_sum,temperature_2m_max,temperature_2m_min` +
    `&timezone=Asia%2FTokyo&forecast_days=7&past_days=3`;
  const res = await fetchRetry(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; japan-ski-github-pages)" },
  }, 3, 2500);
  const data = await res.json();
  const map = new Map();
  CATALOG.forEach((r, idx) => {
    const d = data[idx] || {};
    const times = (d.daily && d.daily.time) || [];
    const forecast = times.slice(3).map((date, k) => ({
      date,
      snowCm: Math.round(((d.daily.snowfall_sum || [])[k + 3] || 0) * 10) / 10,
      tMax: (d.daily.temperature_2m_max || [])[k + 3] ?? null,
      tMin: (d.daily.temperature_2m_min || [])[k + 3] ?? null,
    }));
    const past = ((d.daily && d.daily.snowfall_sum) || []).slice(0, 3);
    map.set(r.slug, {
      tempC: d.current ? d.current.temperature_2m ?? null : null,
      windKmh: d.current ? d.current.wind_speed_10m ?? null : null,
      weatherCode: d.current ? d.current.weather_code ?? null : null,
      forecast,
      pastSnowCm: past.length ? Math.round(past.reduce((s, v) => s + (v || 0), 0) * 10) / 10 : null,
    });
  });
  return map;
}

const weather = await fetchWeather().catch((e) => {
  console.error("天氣抓取失敗，保留既有天氣資料並僅更新雪況：", e.message);
  return new Map();
});

const resorts = {};
let ok = 0;
for (const r of CATALOG) {
  const prev = prevResorts[r.slug] || {};
  try {
    const res = await fetchRetry(`https://japanskimap.com/zh-tw/resorts/${r.slug}/`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; japan-ski-github-pages)" },
    });
    const html = await res.text();
    const w = weather.get(r.slug);
    resorts[r.slug] = {
      ...parseResortPage(html, r.slug, r.name),
      tempC: w ? (w.tempC ?? null) : (prev.tempC ?? null),
      windKmh: w ? (w.windKmh ?? null) : (prev.windKmh ?? null),
      weatherCode: w ? (w.weatherCode ?? null) : (prev.weatherCode ?? null),
      forecast: w ? (w.forecast || []) : (prev.forecast || []),
      pastSnowCm: w ? (w.pastSnowCm ?? null) : (prev.pastSnowCm ?? null),
    };
    ok++;
    console.log(`ok ${r.slug} 積雪=${resorts[r.slug].snowTopCm} 新雪=${resorts[r.slug].newSnowCm} 鏡頭=${resorts[r.slug].cams.length}`);
  } catch (e) {
    console.error(`fail ${r.slug}: ${e.message}`);
    if (prevResorts[r.slug]) resorts[r.slug] = prevResorts[r.slug];
  }
  await new Promise((resolve) => setTimeout(resolve, 300));
}

if (ok === 0) {
  console.error("全部抓取失敗，不覆寫 data.json");
  process.exit(1);
}
const out = {
  asOf: new Date().toISOString(),
  source: "Japan Ski Map（彙整各雪場官方報告）+ Open-Meteo",
  resorts,
};
await writeFile(DATA_URL, JSON.stringify(out, null, 1) + "\n");
console.log(`完成：${ok}/${CATALOG.length} 座，data.json 已寫入`);
