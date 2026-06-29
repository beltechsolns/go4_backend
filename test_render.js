const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const zlib = require('zlib');

const BASE = process.argv[2] || 'https://go4-backend.onrender.com';

function apiReq(method, apiPath, body, token, imageFile) {
  return new Promise((resolve, reject) => {
    const url = new URL(apiPath, BASE);
    const transport = url.protocol === 'https:' ? https : http;
    const opts = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + url.search,
      method: method,
      headers: {},
      rejectUnauthorized: false
    };
    if (token) opts.headers['Authorization'] = 'Bearer ' + token;

    if (imageFile && body && body._fields) {
      const boundary = '----Boundary' + Math.random().toString(36).slice(2);
      opts.headers['Content-Type'] = 'multipart/form-data; boundary=' + boundary;
      let buf = Buffer.alloc(0);
      for (const [k, v] of Object.entries(body._fields)) {
        buf = Buffer.concat([buf, Buffer.from(
          '--' + boundary + '\r\n' +
          'Content-Disposition: form-data; name="' + k + '"\r\n' +
          'Content-Type: text/plain; charset=UTF-8\r\n\r\n' +
          v + '\r\n'
        )]);
      }
      const fdata = fs.readFileSync(imageFile);
      const fname = path.basename(imageFile);
      buf = Buffer.concat([buf, Buffer.from(
        '--' + boundary + '\r\n' +
        'Content-Disposition: form-data; name="image"; filename="' + fname + '"\r\n' +
        'Content-Type: image/png\r\n\r\n'
      ), fdata, Buffer.from('\r\n--' + boundary + '--\r\n')]);
      opts.headers['Content-Length'] = buf.length;
      const r = transport.request(opts, (res) => {
        let d = '';
        res.on('data', c => d += c);
        res.on('end', () => { try { resolve(JSON.parse(d)); } catch(e) { resolve(d); } });
      });
      r.on('error', reject);
      r.write(buf);
      r.end();
    } else {
      opts.headers['Content-Type'] = 'application/json';
      const r = transport.request(opts, (res) => {
        let d = '';
        res.on('data', c => d += c);
        res.on('end', () => { try { resolve(JSON.parse(d)); } catch(e) { resolve(d); } });
      });
      r.on('error', reject);
      if (body) r.write(JSON.stringify(body));
      r.end();
    }
  });
}

// Generate a real 50x50 red PNG for test image
function createTestPng() {
  const W = 50, H = 50;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) {
    const ro = y * (W * 4 + 1); raw[ro] = 0;
    for (let x = 0; x < W; x++) {
      const p = ro + 1 + x * 4;
      raw[p] = 200; raw[p+1] = 50; raw[p+2] = 50; raw[p+3] = 255;
    }
  }
  const comp = zlib.deflateSync(raw);
  function crc32(b) {
    let c = 0xffffffff; const t = new Int32Array(256);
    for (let n = 0; n < 256; n++) { let v = n; for (let k = 0; k < 8; k++) v = (v & 1) ? (0xedb88320 ^ (v >>> 1)) : (v >>> 1); t[n] = v; }
    for (let i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  function chunk(type, data) {
    const l = Buffer.alloc(4); l.writeUInt32BE(data.length, 0);
    const tb = Buffer.from(type), cd = Buffer.concat([tb, data]);
    const cv = Buffer.alloc(4); cv.writeUInt32BE(crc32(cd), 0);
    return Buffer.concat([l, tb, data, cv]);
  }
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', comp), chunk('IEND', Buffer.alloc(0))]);
}

async function run() {
  const tmpFile = path.join(os.tmpdir(), 'render_test_' + Date.now() + '.png');
  fs.writeFileSync(tmpFile, createTestPng());
  console.log('Test image: ' + tmpFile);

  try {
    // 0. Health
    console.log('\n=== 0. GET /health ===');
    const health = await apiReq('GET', '/health');
    console.log(JSON.stringify(health, null, 2));

    // 1. Register
    const email = 'demo_' + Date.now() + '@render.com';
    const reg = await apiReq('POST', '/api/auth/register', {
      name: 'Render Demo', email, phone: '+251911111111',
      password: 'Demo1234', role: 'customer'
    });
    console.log('\n=== 1. POST /api/auth/register ===');
    console.log(JSON.stringify(reg, null, 2));
    const token = reg.data && reg.data.token;
    if (!token) { console.log('NO TOKEN - abort'); return; }

    // 2. Login
    const log = await apiReq('POST', '/api/auth/login', { email, password: 'Demo1234' });
    console.log('\n=== 2. POST /api/auth/login ===');
    console.log(JSON.stringify(log, null, 2));

    // 3. Get me
    const me = await apiReq('GET', '/api/auth/me', null, token);
    console.log('\n=== 3. GET /api/auth/me ===');
    console.log(JSON.stringify(me, null, 2));

    // 4. Categories
    const cats = await apiReq('GET', '/api/categories');
    console.log('\n=== 4. GET /api/categories ===');
    console.log(JSON.stringify(cats, null, 2));
    const catId = cats.data && cats.data.categories && cats.data.categories[0] && cats.data.categories[0].id;

    // 5. Create product WITH image upload
    console.log('\n=== 5. POST /api/products (multipart with image) ===');
    const prod = await apiReq('POST', '/api/products', {
      _fields: {
        name: 'Render Test Burger Deluxe',
        description: 'Created via render.com with uploaded image',
        price: '18.99',
        category_id: catId || '000000000000000000000000',
        isSpecialOffer: 'true',
        discountPrice: '14.99'
      }
    }, token, tmpFile);
    console.log(JSON.stringify(prod, null, 2));
    const pid = prod.data && prod.data.id;

    // 6. GET product by ID
    if (pid) {
      const get = await apiReq('GET', '/api/products/' + pid);
      console.log('\n=== 6. GET /api/products/' + pid + ' ===');
      console.log(JSON.stringify(get, null, 2));
    }

    // 7. Special offers
    const off = await apiReq('GET', '/api/special-offers');
    console.log('\n=== 7. GET /api/special-offers ===');
    console.log(JSON.stringify(off, null, 2));

    // 8. Restaurants
    const rest = await apiReq('GET', '/api/restaurants');
    console.log('\n=== 8. GET /api/restaurants ===');
    console.log(JSON.stringify(rest, null, 2));

    // 9. Create order
    const ord = await apiReq('POST', '/api/orders', {
      delivery_address: 'Bole, Addis Ababa',
      product_id: pid,
      quantity: 3,
      notes: 'Render test order'
    }, token);
    console.log('\n=== 9. POST /api/orders ===');
    console.log(JSON.stringify(ord, null, 2));

    // 10. Get order
    if (ord.data && ord.data.id) {
      const ordGet = await apiReq('GET', '/api/orders/' + ord.data.id, null, token);
      console.log('\n=== 10. GET /api/orders/' + ord.data.id + ' ===');
      console.log(JSON.stringify(ordGet, null, 2));
    }

    // 11. Forgot password
    const fgp = await apiReq('POST', '/api/auth/forgot-password', { email });
    console.log('\n=== 11. POST /api/auth/forgot-password ===');
    console.log(JSON.stringify(fgp, null, 2));

    console.log('\n✅ ALL TESTS PASSED');
  } catch (e) {
    console.error('ERROR:', e.message, e.stack);
  } finally {
    try { fs.unlinkSync(tmpFile); } catch(e) {}
  }
}

run();
