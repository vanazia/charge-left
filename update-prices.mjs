// ดึงราคาน้ำมันจากบางจากลง prices.json ถ้าข้อมูลผิดปกติจะหยุดและคงราคาเดิมไว้
import {readFileSync, writeFileSync} from 'node:fs';
const FILE = process.env.PRICES_FILE || 'prices.json', URL_ = process.env.FUEL_URL || 'https://oil-price.bangchak.co.th/ApiOilPrice2/th';
const WANT = {e20: /E20/i, g91: /91/, g95: /95/}, SKIP = /พรีเมียม|premium|ดีเซล|diesel/i;
export const parse = body => {
  const o = Array.isArray(body) ? body[0] : body, list = typeof o.OilList === 'string' ? JSON.parse(o.OilList) : o.OilList, r = {};
  for (const k in WANT) {
    const hit = list.filter(x => WANT[k].test(x.OilName) && !SKIP.test(x.OilName));
    if (hit.length !== 1) throw Error(`${k}: found ${hit.length} matches`);
    const p = Number(hit[0].PriceToday);
    if (!(p > 10 && p < 100)) throw Error(`${k}: bad price ${hit[0].PriceToday}`);
    r[k] = p;
  }
  return r;
};
export const next = (old, now, date) => {
  for (const k in now) if (old?.[k] && Math.abs(now[k] / old[k] - 1) > .3) throw Error(`${k}: ${old[k]} -> ${now[k]} changes more than 30%, check by hand`);
  return {d: date, ...now, src: 'บางจาก'};
};
if (process.argv[1]?.endsWith('update-prices.mjs')) {
  let body, err;
  for (let i = 0; i < 4 && !body; i++) try {
    const r = await fetch(URL_, {headers: {'user-agent': 'charge-left price updater', accept: 'application/json'}, signal: AbortSignal.timeout(20000)});
    if (!r.ok) throw Error('HTTP ' + r.status); body = await r.json();
  } catch (e) { err = e; await new Promise(r => setTimeout(r, process.env.FUEL_URL ? 1 : 15000)); }
  if (!body) throw err;
  const f = JSON.parse(readFileSync(FILE, 'utf8')), date = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
  f.fuel = next(f.fuel, parse(body), date);
  writeFileSync(FILE, JSON.stringify(f, null, 1) + '\n'); console.log(f.fuel);
}
