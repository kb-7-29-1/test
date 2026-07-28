import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: '텍스트가 입력되지 않았습니다.' },
        { status: 400 },
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY가 설정되지 않았습니다.' },
        { status: 500 },
      );
    }

    // System prompt for structured intent parsing using gpt-4o-mini
    const systemPrompt = `너는 대한민국 부동산 안심 플랫폼의 AI 음성 의도 및 대한민국 위치 좌표 파싱기이다.
사용자의 자연어 음성 입력을 분석하여 JSON 형태로 필터 정보와 언급된 위치의 실제 GPS 좌표(위도, 경도)를 반환해야 한다.

반환할 JSON 구조:
{
  "buildingType": "오피스텔" 또는 "빌라" 또는 null,
  "roomType": "원룸" 또는 "투룸" 또는 null,
  "showSafety": true 또는 false (치안, 안전, CCTV, 가로등, 보안, 파출소 관련 언급이 있으면 true),
  "showStores": true 또는 false (편의점, 마트 언급이 있으면 true),
  "locationName": "목적지/지역 이름" (예: "서울대학교", "강남역", "세종대", "홍대", "건대", "부산", "제주도" 등),
  "targetLat": 언급된 장소의 실제 WGS84 위도 (Latitude 숫자, 예: 서울대 37.4599, 강남역 37.4979, 세종대 37.5514, 홍대 37.5563, 제주도 33.4996, 없으면 37.5514),
  "targetLng": 언급된 장소의 실제 WGS84 경도 (Longitude 숫자, 예: 서울대 126.9519, 강남역 127.0276, 세종대 127.0738, 홍대 126.9226, 제주도 126.5312, 없으면 127.0738),
  "aiSummary": "요약 설명" (예: "서울대학교 근처 좌표 탐색 및 CPTED 안전성 분석")
}

반드시 다른 설명 없이 JSON 객체만 반환하라.`;

    const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: text },
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' },
      }),
    });

    if (!openaiRes.ok) {
      const errText = await openaiRes.text();
      console.error('OpenAI API Error:', errText);
      return NextResponse.json(
        { error: 'OpenAI API 호출 실패' },
        { status: openaiRes.status },
      );
    }

    const data = await openaiRes.json();
    const content = data.choices?.[0]?.message?.content;
    const parsedJson = JSON.parse(content || '{}');

    return NextResponse.json(parsedJson);
  } catch (err: any) {
    console.error('AI Intent Parsing Exception:', err);
    return NextResponse.json(
      { error: err.message || '서버 오류가 발생했습니다.' },
      { status: 500 },
    );
  }
}
