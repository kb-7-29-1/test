const http = require('https');

const key = "f828db07d31cfe36a6aae4980594b811aa3fc8ef4993de6fee88aa1eb4a3d19f";

function test(queryParam) {
  return new Promise((resolve) => {
    const url = `https://api.data.go.kr/openapi/tn_pubr_public_scrty_lmp_api?serviceKey=${key}&type=json&pageNo=1&numOfRows=20&${queryParam}`;
    console.log("\nTesting URL:", url);

    http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          const msg = parsed.response?.header?.resultMsg || "OK";
          const code = parsed.response?.header?.resultCode || "00";
          console.log(`-> Result: Code: ${code}, Msg: ${msg}`);
          if (parsed.response?.body?.items) {
            const items = parsed.response.body.items;
            console.log(`-> Retrieved ${items.length} items.`);
            if (items.length > 0) {
              console.log("-> Sample Item Address:", items[0].rdnmadr || items[0].lnmadr || items[0].LNMADR);
            }
          }
        } catch (e) {
          console.log("-> Parse error:", e.message);
        }
        resolve();
      });
    }).on("error", (err) => {
      console.log("-> Network error:", err.message);
      resolve();
    });
  });
}

async function run() {
  // Test 1: Query by LNMADR (소재지지번주소) with '군자동'
  await test(`LNMADR=${encodeURIComponent('군자동')}`);

  // Test 2: Query by LNMADR with '서울특별시 광진구 군자동'
  await test(`LNMADR=${encodeURIComponent('서울특별시 광진구 군자동')}`);

  // Test 3: Query by RDNMADR (소재지도로명주소) with '군자로'
  await test(`RDNMADR=${encodeURIComponent('군자로')}`);
}

run();
