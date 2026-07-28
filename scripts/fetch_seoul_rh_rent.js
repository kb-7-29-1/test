const fs = require('fs');
const path = require('path');

const SEOUL_LAWD_CODES = {
  '11110': '종로구',
  '11140': '중구',
  '11170': '용산구',
  '11200': '성동구',
  '11215': '광진구',
  '11230': '동대문구',
  '11260': '중랑구',
  '11290': '성북구',
  '11305': '강북구',
  '11320': '도봉구',
  '11350': '노원구',
  '11380': '은평구',
  '11410': '서대문구',
  '11440': '마포구',
  '11470': '양천구',
  '11500': '강서구',
  '11530': '구로구',
  '11545': '금천구',
  '11560': '영등포구',
  '11590': '동작구',
  '11620': '관악구',
  '11650': '서초구',
  '11680': '강남구',
  '11710': '송파구',
  '11740': '강동구',
};

const SERVICE_KEY = 'f828db07d31cfe36a6aae4980594b811aa3fc8ef4993de6fee88aa1eb4a3d19f';

function getRecentMonths(count = 3) {
  const now = new Date();
  const months = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    months.push(`${yyyy}${mm}`);
  }
  return months;
}

function cleanString(str) {
  if (!str) return '';
  return String(str).trim();
}

async function fetchJson(lawdCd, dealYmd) {
  let pageNo = 1;
  let allItems = [];

  while (true) {
    const url = `http://apis.data.go.kr/1613000/RTMSDataSvcRHRent/getRTMSDataSvcRHRent?serviceKey=${encodeURIComponent(
      SERVICE_KEY
    )}&LAWD_CD=${lawdCd}&DEAL_YMD=${dealYmd}&pageNo=${pageNo}&numOfRows=1000&_type=json`;

    try {
      const res = await fetch(url);
      if (!res.ok) break;
      const json = await res.json();
      const body = json?.response?.body;
      const items = body?.items?.item;
      const totalCount = parseInt(body?.totalCount || 0, 10);

      if (Array.isArray(items)) {
        allItems.push(...items);
      } else if (items) {
        allItems.push(items);
      }

      if (allItems.length >= totalCount || !items || (Array.isArray(items) && items.length === 0)) {
        break;
      }
      pageNo++;
    } catch (e) {
      console.error(`Fetch error (${lawdCd} ${dealYmd} page ${pageNo}):`, e.message);
      break;
    }
  }
  return allItems;
}

async function main() {
  const months = getRecentMonths(3);
  console.log(`🔍 [연립다세대] 최근 3개월 수집 대상: ${months.join(', ')}`);

  const allRecords = [];

  for (const [lawdCd, guName] of Object.entries(SEOUL_LAWD_CODES)) {
    process.stdout.write(`📦 [${guName}] 수집 중... `);
    let count = 0;
    for (const dealYmd of months) {
      const items = await fetchJson(lawdCd, dealYmd);
      count += items.length;

      items.forEach((item) => {
        const dong = cleanString(item.법정동 || item.umdNm || '');
        const jibun = cleanString(item.지번 || item.jibun || '');
        const mhouseName = cleanString(item.연립다세대 || item.mhouseNm || '');
        if (!dong) return;

        const deposit = parseInt(String(item.보증금액 || item.deposit || '0').replace(/,/g, ''), 10) || 0;
        const monthlyRent = parseInt(String(item.월세금액 || item.monthlyRent || '0').replace(/,/g, ''), 10) || 0;
        const area = parseFloat(item.전용면적 || item.excluUseAr || '0') || 0;
        const pyeong = Math.round((area / 3.30578) * 10) / 10;
        const rentType = monthlyRent > 0 ? '월세' : '전세';

        allRecords.push({
          gu: guName,
          lawdCd,
          dong,
          jibun,
          fullAddress: `서울특별시 ${guName} ${dong} ${jibun}`.trim(),
          mhouseName: mhouseName || '연립/다세대',
          rentType,
          deposit,
          monthlyRent,
          area,
          pyeong,
          floor: item.층 || item.floor || '',
          buildYear: item.건축년도 || item.buildYear || '',
          dealYmd,
        });
      });
    }
    console.log(`${count}건 완료`);
  }

  console.log(`\n✅ [연립다세대] 총 ${allRecords.length}건 수집 완료!`);

  const outDir = path.resolve(__dirname, '../public/data');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const rawHeaders = [
    '자치구',
    '법정동 코드',
    '법정동',
    '지번',
    '전체주소',
    '단지/건물명',
    '임대구분',
    '보증금(만원)',
    '월세(만원)',
    '전용면적(m2)',
    '평수',
    '층',
    '건축년도',
    '계약년월',
  ];
  const rawRows = allRecords.map((r) => [
    r.gu,
    r.lawdCd,
    `"${r.dong}"`,
    `"${r.jibun}"`,
    `"${r.fullAddress}"`,
    `"${r.mhouseName}"`,
    r.rentType,
    r.deposit,
    r.monthlyRent,
    r.area,
    r.pyeong,
    r.floor,
    r.buildYear,
    r.dealYmd,
  ]);

  const rawCsv = '\uFEFF' + [rawHeaders.join(','), ...rawRows.map((e) => e.join(','))].join('\n');
  const rawPath = path.join(outDir, 'seoul_rh_rent_raw.csv');
  fs.writeFileSync(rawPath, rawCsv, 'utf8');
  console.log(`💾 [연립다세대] 원천 CSV 저장 완료: ${rawPath}`);

  const dongGroups = {};

  allRecords.forEach((r) => {
    const key = `${r.gu}_${r.dong}`;
    if (!dongGroups[key]) {
      dongGroups[key] = {
        gu: r.gu,
        dong: r.dong,
        totalCount: 0,
        jeonseCount: 0,
        jeonseDepositSum: 0,
        jeonsePyeongSum: 0,
        wolseCount: 0,
        wolseDepositSum: 0,
        wolseRentSum: 0,
        wolsePyeongSum: 0,
        areaSum: 0,
        pyeongSum: 0,
      };
    }

    const g = dongGroups[key];
    g.totalCount++;
    g.areaSum += r.area;
    g.pyeongSum += r.pyeong;

    if (r.rentType === '전세') {
      g.jeonseCount++;
      g.jeonseDepositSum += r.deposit;
      if (r.pyeong > 0) g.jeonsePyeongSum += r.deposit / r.pyeong;
    } else {
      g.wolseCount++;
      g.wolseDepositSum += r.deposit;
      g.wolseRentSum += r.monthlyRent;
      if (r.pyeong > 0) g.wolsePyeongSum += r.monthlyRent / r.pyeong;
    }
  });

  const avgHeaders = [
    '자치구',
    '법정동',
    '전체거래건수',
    '평균전용면적(m2)',
    '평균평수',
    '전세거래건수',
    '전세평균보증금(만원)',
    '전세평당보증금(만원)',
    '월세거래건수',
    '월세평균보증금(만원)',
    '월세평균월세금(만원)',
    '월세평당월세금(만원)',
  ];

  const avgRows = Object.values(dongGroups)
    .sort((a, b) => b.totalCount - a.totalCount)
    .map((g) => {
      const avgArea = (g.areaSum / g.totalCount).toFixed(1);
      const avgPyeong = (g.pyeongSum / g.totalCount).toFixed(1);

      const avgJeonseDeposit = g.jeonseCount > 0 ? (g.jeonseDepositSum / g.jeonseCount).toFixed(1) : 0;
      const avgJeonsePyeong = g.jeonseCount > 0 ? (g.jeonsePyeongSum / g.jeonseCount).toFixed(1) : 0;

      const avgWolseDeposit = g.wolseCount > 0 ? (g.wolseDepositSum / g.wolseCount).toFixed(1) : 0;
      const avgWolseRent = g.wolseCount > 0 ? (g.wolseRentSum / g.wolseCount).toFixed(1) : 0;
      const avgWolsePyeong = g.wolseCount > 0 ? (g.wolsePyeongSum / g.wolseCount).toFixed(1) : 0;

      return [
        g.gu,
        `"${g.dong}"`,
        g.totalCount,
        avgArea,
        avgPyeong,
        g.jeonseCount,
        avgJeonseDeposit,
        avgJeonsePyeong,
        g.wolseCount,
        avgWolseDeposit,
        avgWolseRent,
        avgWolsePyeong,
      ];
    });

  const avgCsv = '\uFEFF' + [avgHeaders.join(','), ...avgRows.map((e) => e.join(','))].join('\n');
  const avgPath = path.join(outDir, 'seoul_rh_rent_dong_avg.csv');
  fs.writeFileSync(avgPath, avgCsv, 'utf8');
  console.log(`📊 [연립다세대] 동별 시세 평균 CSV 저장 완료: ${avgPath}`);
  console.log('🎉 연립다세대 전수 수집 완료!');
}

main();
