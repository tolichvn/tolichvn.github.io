// Kiểm tra tự động trên máy ảo Android: mở app, bấm các mục, thử thông báo, chụp màn hình.
// Điều khiển WebView qua Chrome DevTools (bản debug bật sẵn gỡ lỗi WebView).
import { execSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";

const OUT = "out";
mkdirSync(OUT, { recursive: true });
const sh = (c) => execSync(c, { encoding: "utf8" }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (name) => { execSync(`adb exec-out screencap -p > ${OUT}/${name}.png`); console.log("shot", name); };
const report = { steps: [] };
const log = (k, v) => { report.steps.push([k, v]); console.log(k, JSON.stringify(v)); };

const pid = sh("adb shell pidof com.tolichvannien.app");
log("pid", pid);
sh(`adb forward tcp:9222 localabstract:webview_devtools_remote_${pid}`);
let targets = [];
for (let i = 0; i < 20 && !targets.length; i++) {
  try { targets = (await (await fetch("http://127.0.0.1:9222/json")).json()).filter((t) => t.type === "page"); } catch { }
  if (!targets.length) await sleep(1000);
}
log("targets", targets.map((t) => t.url));
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0; const pending = new Map(); const consoleLines = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === "Runtime.consoleAPICalled") consoleLines.push(m.params.type + ": " + m.params.args.map((a) => a.value ?? a.description).join(" "));
  if (m.method === "Runtime.exceptionThrown") consoleLines.push("EXCEPTION: " + JSON.stringify(m.params.exceptionDetails).slice(0, 400));
});
const send = (method, params = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); return r.result?.result?.value ?? r.result?.exceptionDetails?.exception?.description; };
await send("Runtime.enable");

log("native", await ev("window.Capacitor && Capacitor.isNativePlatform()"));
log("plugins", await ev("[typeof capacitorLocalNotifications, typeof capacitorApp, !!(window.Capacitor && Capacitor.Plugins)]"));
log("title", await ev("document.getElementById('title').textContent"));
log("today", await ev("[document.getElementById('s-day').textContent, document.getElementById('s-lday').textContent, document.getElementById('s-cday').textContent]"));
log("fonts", await ev("document.fonts.ready.then(()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight).join(', '))"));
log("insets", await ev("getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-top')+' / '+getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-bottom')"));
shot("01-hom-nay");
await ev("window.scrollTo(0, 900)"); await sleep(500); shot("02-hom-nay-duoi");
await ev("window.scrollTo(0, 0)");
for (const [v, name] of [["v-month", "03-lich-thang"], ["v-conv", "04-doi-ngay"], ["v-tet", "05-tet"]]) {
  await ev(`document.querySelector('.tabs button[data-v=${v}]').click()`); await sleep(800); shot(name);
}
await ev("document.querySelector('.tabs button[data-v=v-today]').click()"); await sleep(300);

// Thông báo: bật nhắc buổi sáng, đếm số lịch nhắc đã hẹn
await ev("document.getElementById('btn-remind').click()"); await sleep(500);
await ev("document.getElementById('r-morning').click()"); await sleep(4000);
log("remind-status", await ev("document.getElementById('r-status').textContent"));
shot("06-nhac-ngay");
log("pending", await ev("capacitorLocalNotifications.LocalNotifications.getPending().then(r=>r.notifications.length+' | first: '+JSON.stringify(r.notifications[0]&&{t:r.notifications[0].title,at:r.notifications[0].schedule&&r.notifications[0].schedule.at}))"));
await ev("document.getElementById('r-close').click()");
// Hiện ngay một thông báo mẫu để xem biểu tượng, chữ
log("test-notif", await ev("capacitorLocalNotifications.LocalNotifications.schedule({notifications:[{id:7,title:'Hôm nay rằm tháng Mười một',body:'Ngày Tân Mùi. Giờ hoàng đạo: Dần, Mão, Tỵ, Thân, Tuất, Hợi.',channelId:'nhac-ngay',smallIcon:'ic_stat_tolich',iconColor:'#c8202c',isExactNotification:false}]}).then(r=>JSON.stringify(r))"));
await sleep(2500);
sh("adb shell cmd statusbar expand-notifications"); await sleep(2000); shot("07-thong-bao");
sh("adb shell cmd statusbar collapse"); await sleep(800);

// Nút quay lại của Android: từ mục Tết về Hôm nay
await ev("document.querySelector('.tabs button[data-v=v-tet]').click()"); await sleep(400);
sh("adb shell input keyevent KEYCODE_BACK"); await sleep(800);
log("after-back", await ev("document.getElementById('title').textContent"));

log("console", consoleLines.slice(-40));
writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
ws.close();
