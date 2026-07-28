import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('query');

    if (!query) {
      return NextResponse.json({ error: '검색어가 필요합니다.' }, { status: 400 });
    }

    const clientId = process.env.NAVER_SEARCH_CLIENT_ID;
    const clientSecret = process.env.NAVER_SEARCH_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return NextResponse.json({ error: 'NAVER_SEARCH_CLIENT_ID 설정 누락' }, { status: 500 });
    }

    // 1. Call Naver Local Search API
    const searchUrl = `https://openapi.naver.com/v1/search/local.json?query=${encodeURIComponent(query)}&display=5`;
    const searchRes = await fetch(searchUrl, {
      headers: {
        'X-Naver-Client-Id': clientId,
        'X-Naver-Client-Secret': clientSecret,
      },
    });

    if (!searchRes.ok) {
      const errText = await searchRes.text();
      console.error('Naver Search API Error:', errText);
      return NextResponse.json({ error: '네이버 검색 API 호출 실패' }, { status: searchRes.status });
    }

    const searchData = await searchRes.json();
    const items = searchData.items || [];

    // Convert items & resolve coordinates using Naver Geocode API or Katec/WGS84 fallback
    const mapClientId = process.env.NEXT_PUBLIC_NAVER_CLIENT_ID;
    const mapClientSecret = process.env.NAVER_CLIENT_SECRET;

    const results = await Promise.all(
      items.map(async (item: any) => {
        const cleanTitle = item.title.replace(/<[^>]*>?/g, '');
        const searchAddr = item.roadAddress || item.address || cleanTitle;

        let lat = 37.5514;
        let lng = 127.0738;

        // Try Geocoding API if client secret available
        if (mapClientId && mapClientSecret && searchAddr) {
          try {
            const geoUrl = `https://naveropenapi.apigw.ntruss.com/map-geocode/v2/geocode?query=${encodeURIComponent(searchAddr)}`;
            const geoRes = await fetch(geoUrl, {
              headers: {
                'X-NCP-APIGW-API-KEY-ID': mapClientId,
                'X-NCP-APIGW-API-KEY': mapClientSecret,
              },
            });
            if (geoRes.ok) {
              const geoData = await geoRes.json();
              if (geoData.addresses && geoData.addresses.length > 0) {
                lat = parseFloat(geoData.addresses[0].y);
                lng = parseFloat(geoData.addresses[0].x);
              }
            }
          } catch (e) {
            console.warn('Geocoding Fallback for:', cleanTitle);
          }
        }

        // Fallback for mapx / mapy WGS84 integer scaling
        if (lat === 37.5514 && item.mapx && item.mapy) {
          const mx = parseInt(item.mapx, 10);
          const my = parseInt(item.mapy, 10);
          if (mx > 120000000) {
            lng = mx / 10000000;
            lat = my / 10000000;
          } else if (mx > 1000000) {
            lng = mx / 100000;
            lat = my / 100000;
          }
        }

        return {
          title: cleanTitle,
          category: item.category,
          address: item.address,
          roadAddress: item.roadAddress,
          link: item.link,
          lat,
          lng,
        };
      })
    );

    return NextResponse.json({ results });
  } catch (err: any) {
    console.error('Naver Search API Error:', err);
    return NextResponse.json({ error: err.message || '서버 오류' }, { status: 500 });
  }
}
