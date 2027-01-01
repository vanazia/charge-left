// เก็บไฟล์แอปไว้ในเครื่องเพื่อเปิดตอนไม่มีเน็ต
const PRE='charge-left-',C=PRE+'abe50d7a01',F=["./", "fb.js", "privacy.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-180.png", "fonts/anuphan-thai-400-normal.woff2", "fonts/anuphan-latin-400-normal.woff2", "fonts/anuphan-thai-500-normal.woff2", "fonts/anuphan-latin-500-normal.woff2", "fonts/anuphan-thai-600-normal.woff2", "fonts/anuphan-latin-600-normal.woff2", "fonts/anuphan-thai-700-normal.woff2", "fonts/anuphan-latin-700-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  const root=new URL('./',location.href).pathname,path=new URL(q.url).pathname;
  if(q.mode==='navigate'&&(path===root||path===root+'index.html')){
    // มีเน็ตใช้รุ่นล่าสุด ถ้าเน็ตช้าเกิน 3 วินาทีหรือไม่มีเน็ตใช้รุ่นในเครื่อง
    e.respondWith((async()=>{const c=await caches.open(C),old=await c.match('./');
      const net=fetch(q.url,{cache:'no-cache',credentials:'same-origin'}).then(r=>{if(r.ok&&!r.redirected)e.waitUntil(c.put('./',r.clone()));return r.ok||!old?r:old});
      if(!old)return net;
      return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(r,3000,old))])})());return}
  e.respondWith(caches.match(q).then(r=>r||fetch(q)))});
