#!/usr/bin/env node
// 도름스 교실 스펙(classroom.json) 로컬 검증기 — node 단독, 의존성 0.
// 서버 검증(도름스 /api/classroom/spec)과 같은 결정적 규칙을 미리 확인한다.
// 사용법: node validate.mjs <classroom.json 경로>
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

const COLS = 12;
const ROWS = 8;
const ROT_STEP = 45;
const MAX_ITEMS = 200;
const MAX_ASSETS = 20;
const ASSET_MAX_BYTES = 256 * 1024;
const ASSET_MAX_DIM = 96;
const ASSET_DIM_STEP = 32;

const FLOORS = ["wood", "office", "parquet", "checker", "lounge", "meeting", "dark", "concrete", "plain", "sand"];
const WALLS = ["wainscot", "cream", "charcoal", "diamond"];
const CATALOG_KEYS = new Set([
  "bookshelf", "teatable", "sofa", "armchair", "bed", "wardrobe", "tansu", "roundtable", "locker",
  "lamp", "tablelamp", "floorlamp", "lantern", "candle", "wallcandle", "studiolight",
  "plant", "succulent", "pottedtree", "palm", "bonsai", "vase", "clock", "globe", "teddybear",
  "fruitbasket", "standmirror", "tv",
  "rug", "curtain", "poster", "frame", "window",
  "xmas_tree", "xmas_wreath", "xmas_stocking", "xmas_gift", "xmas_fireplace", "xmas_nutcracker",
  "xmas_reindeer", "xmas_lights", "hw_pumpkin", "hw_ghost", "hw_cauldron", "hw_tombstone",
  "hw_batgarland", "party_balloon", "party_bunting", "party_cake", "harvest_moon", "lunar_table",
  "lunar_cushion",
  "piano", "jukebox", "drumkit", "radio", "speaker", "discoball", "djbooth",
  "pet_cat", "pet_butterfly", "fishtank",
]);
const ASSET_KEY_RE = /^[a-z0-9_-]{1,32}$/;
const SLOT_RE = /^(blackboard|desk:[1-9]|frame:[1-9])$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function pngDims(buf) {
  if (buf.length < 24) return null;
  const SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let i = 0; i < 8; i++) if (buf[i] !== SIG[i]) return null;
  if (buf[12] !== 0x49 || buf[13] !== 0x48 || buf[14] !== 0x44 || buf[15] !== 0x52) return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

const file = process.argv[2];
if (!file) {
  console.error("사용법: node validate.mjs <classroom.json 경로>");
  process.exit(2);
}

const errors = [];
const warns = [];
let spec;
try {
  spec = JSON.parse(readFileSync(file, "utf8"));
} catch (cause) {
  console.error(`JSON 을 읽지 못했어요: ${cause.message}`);
  process.exit(1);
}

if (spec?.version !== 1) errors.push("version 은 1 이어야 해요.");
const layout = spec?.layout;
if (!layout || typeof layout !== "object") errors.push("layout 이 필요해요.");
if (layout?.floor !== undefined && !FLOORS.includes(layout.floor)) errors.push(`floor 는 ${FLOORS.join(", ")} 중 하나예요.`);
if (layout?.wall !== undefined && !WALLS.includes(layout.wall)) errors.push(`wall 은 ${WALLS.join(", ")} 중 하나예요.`);

const assets = Array.isArray(spec?.customAssets) ? spec.customAssets : [];
if (assets.length > MAX_ASSETS) errors.push(`customAssets 는 최대 ${MAX_ASSETS}개예요.`);
const assetKeys = new Set();
for (const asset of assets) {
  if (!ASSET_KEY_RE.test(asset?.key ?? "")) errors.push(`에셋 키 형식이 틀렸어요: ${asset?.key} (소문자·숫자·-·_ 1~32자)`);
  if (assetKeys.has(asset?.key)) errors.push(`에셋 키가 겹쳐요: ${asset.key}`);
  assetKeys.add(asset?.key);
  if (asset?.w !== undefined && !(Number.isInteger(asset.w) && asset.w >= 1 && asset.w <= 3)) errors.push(`${asset.key}: w 는 1~3 정수예요.`);
  if (asset?.h !== undefined && !(Number.isInteger(asset.h) && asset.h >= 1 && asset.h <= 3)) errors.push(`${asset.key}: h 는 1~3 정수예요.`);
  // 로컬에 PNG 가 있으면 미리 검사해 준다(제출 시 서버가 다시 검사).
  if (typeof asset?.file === "string") {
    const assetPath = path.resolve(path.dirname(path.resolve(file)), asset.file);
    if (!existsSync(assetPath)) {
      warns.push(`${asset.key}: ${asset.file} 파일을 아직 못 찾았어요(제출할 때 같이 올리면 돼요).`);
    } else {
      const buf = readFileSync(assetPath);
      if (buf.length > ASSET_MAX_BYTES) errors.push(`${asset.key}: PNG 가 ${Math.round(ASSET_MAX_BYTES / 1024)}KB 를 넘어요.`);
      const dims = pngDims(buf);
      if (!dims) errors.push(`${asset.key}: PNG 파일이 아니에요.`);
      else {
        if (dims.w > ASSET_MAX_DIM || dims.h > ASSET_MAX_DIM) errors.push(`${asset.key}: ${ASSET_MAX_DIM}x${ASSET_MAX_DIM} 이하만 돼요(지금 ${dims.w}x${dims.h}).`);
        if (dims.w % ASSET_DIM_STEP !== 0 || dims.h % ASSET_DIM_STEP !== 0)
          errors.push(`${asset.key}: 가로·세로가 ${ASSET_DIM_STEP}px 배수여야 해요(지금 ${dims.w}x${dims.h}).`);
      }
    }
  }
}

const items = Array.isArray(layout?.items) ? layout.items : [];
if (!Array.isArray(layout?.items)) errors.push("layout.items 배열이 필요해요.");
if (items.length > MAX_ITEMS) errors.push(`items 는 최대 ${MAX_ITEMS}개예요.`);
items.forEach((item, index) => {
  const at = `items[${index}]`;
  if (typeof item?.key !== "string" || !item.key) errors.push(`${at}: key 가 필요해요.`);
  else if (item.key.startsWith("custom:")) {
    if (!assetKeys.has(item.key.slice(7))) errors.push(`${at}: 선언되지 않은 커스텀 에셋이에요(${item.key}).`);
  } else if (!CATALOG_KEYS.has(item.key)) errors.push(`${at}: 카탈로그에 없는 키예요(${item.key}).`);
  if (!(Number.isInteger(item?.x) && item.x >= 0 && item.x < COLS)) errors.push(`${at}: x 는 0~${COLS - 1} 정수예요.`);
  if (!(Number.isInteger(item?.y) && item.y >= 0 && item.y < ROWS)) errors.push(`${at}: y 는 0~${ROWS - 1} 정수예요.`);
  if (item?.rot !== undefined && !(Number.isInteger(item.rot) && item.rot >= 0 && item.rot < 360 && item.rot % ROT_STEP === 0))
    errors.push(`${at}: rot 는 ${ROT_STEP}도 단위(0~315)예요.`);
});

const pins = Array.isArray(spec?.pins) ? spec.pins : [];
if (pins.length > 12) errors.push("pins 는 최대 12개예요.");
const slots = new Set();
pins.forEach((pin, index) => {
  const at = `pins[${index}]`;
  if (!SLOT_RE.test(pin?.slot ?? "")) errors.push(`${at}: slot 은 blackboard, desk:N, frame:N 형식이에요.`);
  if (slots.has(pin?.slot)) errors.push(`${at}: 슬롯이 겹쳐요(${pin.slot}).`);
  slots.add(pin?.slot);
  if (!["post", "app", "resource"].includes(pin?.type)) errors.push(`${at}: type 은 post/app/resource 예요.`);
  if (pin?.slot === "blackboard" && pin?.type !== "post") errors.push(`${at}: 칠판 슬롯에는 post 만 걸 수 있어요.`);
  if (String(pin?.slot ?? "").startsWith("desk:") && pin?.type !== "app") errors.push(`${at}: 책상 슬롯에는 app 만 올릴 수 있어요.`);
  if (String(pin?.slot ?? "").startsWith("frame:") && pin?.type !== "resource") errors.push(`${at}: 액자 슬롯에는 resource 만 걸 수 있어요.`);
  if (!UUID_RE.test(pin?.id ?? "")) errors.push(`${at}: id 는 UUID 예요.`);
});

for (const warning of warns) console.warn(`[안내] ${warning}`);
if (errors.length) {
  console.error(`검증 실패 (${errors.length}건):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`통과: 아이템 ${items.length}개 · 커스텀 에셋 ${assets.length}개 · 진열 ${pins.length}개. 이대로 제출해도 좋아요.`);
