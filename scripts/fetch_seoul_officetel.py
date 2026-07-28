import os
import sys
import xml.etree.ElementTree as ET
import pandas as pd
import requests
from datetime import datetime

# 서울 25개 자치구 법정동 코드 (5자리)
SEOUL_LAWD_CODES = {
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
}

SERVICE_KEY = 'f828db07d31cfe36a6aae4980594b811aa3fc8ef4993de6fee88aa1eb4a3d19f'


def get_recent_months(count=3):
    now = datetime.now()
    months = []
    for i in range(count):
        # Calculate YYYYMM
        month = now.month - i
        year = now.year
        while month <= 0:
            month += 12
            year -= 1
        months.append(f'{year}{month:02d}')
    return months


def fetch_officetel_data():
    months = get_recent_months(3)
    print(f'🔍 최근 3개월 수집 대상: {months}')

    all_records = []

    for lawd_cd, gu_name in SEOUL_LAWD_CODES.items():
        print(f'📦 [{gu_name} ({lawd_cd})] 수집 중...')
        for deal_ymd in months:
            url = 'http://apis.data.go.kr/1613000/RTMSDataSvcOffiRent/getRTMSDataSvcOffiRent'
            params = {
                'serviceKey': SERVICE_KEY,
                'LAWD_CD': lawd_cd,
                'DEAL_YMD': deal_ymd,
                'numOfRows': '1000',
                '_type': 'xml',
            }

            try:
                res = requests.get(url, params=params, timeout=10)
                if res.status_code == 200:
                    root = ET.fromstring(res.text)
                    items = root.findall('.//item')
                    for item in items:
                        def get_text(tag):
                            node = item.find(tag)
                            return node.text.strip() if node is not None and node.text else ''

                        dong = get_text('법정동') or get_text('umdNm')
                        jibun = get_text('지번') or get_text('jibun')
                        offi_name = get_text('단지') or get_text('offiNm')
                        build_year = get_text('건축년도') or get_text('buildYear')
                        deal_year = get_text('년') or get_text('dealYear')
                        deal_month = get_text('월') or get_text('dealMonth')
                        deal_day = get_text('일') or get_text('dealDay')
                        area = get_text('전용면적') or get_text('excluUseAr')
                        deposit_str = get_text('보증금액') or get_text('deposit')
                        monthly_rent_str = get_text('월세금액') or get_text('monthlyRent')
                        floor = get_text('층') or get_text('floor')

                        deposit = int(deposit_str.replace(',', '')) if deposit_str else 0
                        monthly_rent = int(monthly_rent_str.replace(',', '')) if monthly_rent_str else 0
                        area_val = float(area) if area else 0.0

                        # 구분: 월세 / 전세
                        rent_type = '월세' if monthly_rent > 0 else '전세'

                        all_records.append({
                            'gu': gu_name,
                            'lawd_cd': lawd_cd,
                            'dong': dong,
                            'jibun': jibun,
                            'full_address': f'서울특별시 {gu_name} {dong} {jibun}'.strip(),
                            'offi_name': offi_name,
                            'rent_type': rent_type,
                            'deposit_ten_thousand': deposit,  # 만원 단위
                            'monthly_rent_ten_thousand': monthly_rent,  # 만원 단위
                            'area_m2': area_val,
                            'pyeong': round(area_val / 3.30578, 1),
                            'floor': floor,
                            'build_year': build_year,
                            'deal_date': f'{deal_year}-{int(deal_month):02d}-{int(deal_day):02d}' if deal_year and deal_month and deal_day else deal_ymd
                        })
            except Exception as e:
                print(f'❌ 에러 발생 ({gu_name} {deal_ymd}): {e}')

    df_raw = pd.DataFrame(all_records)
    print(f'✅ 총 {len(df_raw)}건 수집 완료!')
    return df_raw


def main():
    out_dir = os.path.join(os.getcwd(), 'public', 'data')
    os.makedirs(out_dir, exist_ok=True)

    df_raw = fetch_officetel_data()

    if df_raw.empty:
        print('⚠️ 수집된 데이터가 없습니다.')
        return

    # 1. 원천 데이터 CSV 저장 (UTF-8 with BOM for Excel compatibility)
    raw_path = os.path.join(out_dir, 'seoul_officetel_raw.csv')
    df_raw.to_csv(raw_path, index=False, encoding='utf-8-sig')
    print(f'💾 원천 데이터 저장: {raw_path}')

    # 2. 동(법정동)별 시세 평균 통계 집계
    # 전세 / 월세 그룹 분리 통계 연산
    df_jeonse = df_raw[df_raw['rent_type'] == '전세']
    df_wolse = df_raw[df_raw['rent_type'] == '월세']

    jeonse_avg = df_jeonse.groupby(['gu', 'dong']).agg(
        jeonse_count=('deposit_ten_thousand', 'count'),
        avg_jeonse_deposit=('deposit_ten_thousand', 'mean'),
        avg_jeonse_deposit_per_pyeong=('deposit_ten_thousand', lambda x: (x / df_jeonse.loc[x.index, 'pyeong']).mean() if len(x) > 0 else 0)
    ).reset_index()

    wolse_avg = df_wolse.groupby(['gu', 'dong']).agg(
        wolse_count=('deposit_ten_thousand', 'count'),
        avg_wolse_deposit=('deposit_ten_thousand', 'mean'),
        avg_wolse_rent=('monthly_rent_ten_thousand', 'mean'),
        avg_wolse_rent_per_pyeong=('monthly_rent_ten_thousand', lambda x: (x / df_wolse.loc[x.index, 'pyeong']).mean() if len(x) > 0 else 0)
    ).reset_index()

    total_count = df_raw.groupby(['gu', 'dong']).agg(
        total_count=('offi_name', 'count'),
        avg_area_m2=('area_m2', 'mean'),
        avg_pyeong=('pyeong', 'mean')
    ).reset_index()

    # Merge 통계
    df_dong_summary = pd.merge(total_count, jeonse_avg, on=['gu', 'dong'], how='left')
    df_dong_summary = pd.merge(df_dong_summary, wolse_avg, on=['gu', 'dong'], how='left')

    # Fill NaN
    df_dong_summary['jeonse_count'] = df_dong_summary['jeonse_count'].fillna(0).astype(int)
    df_dong_summary['wolse_count'] = df_dong_summary['wolse_count'].fillna(0).astype(int)
    df_dong_summary['avg_jeonse_deposit'] = df_dong_summary['avg_jeonse_deposit'].fillna(0).round(1)
    df_dong_summary['avg_wolse_deposit'] = df_dong_summary['avg_wolse_deposit'].fillna(0).round(1)
    df_dong_summary['avg_wolse_rent'] = df_dong_summary['avg_wolse_rent'].fillna(0).round(1)
    df_dong_summary['avg_area_m2'] = df_dong_summary['avg_area_m2'].round(1)
    df_dong_summary['avg_pyeong'] = df_dong_summary['avg_pyeong'].round(1)
    df_dong_summary['avg_jeonse_deposit_per_pyeong'] = df_dong_summary['avg_jeonse_deposit_per_pyeong'].fillna(0).round(1)
    df_dong_summary['avg_wolse_rent_per_pyeong'] = df_dong_summary['avg_wolse_rent_per_pyeong'].fillna(0).round(1)

    # 칼럼 한글명 매핑
    df_dong_summary.rename(columns={
        'gu': '자치구',
        'dong': '법정동',
        'total_count': '전체거래건수',
        'avg_area_m2': '평균전용면적(m2)',
        'avg_pyeong': '평균평수',
        'jeonse_count': '전세거래건수',
        'avg_jeonse_deposit': '전세평균보증금(만원)',
        'avg_jeonse_deposit_per_pyeong': '전세평당보증금(만원)',
        'wolse_count': '월세거래건수',
        'avg_wolse_deposit': '월세평균보증금(만원)',
        'avg_wolse_rent': '월세평균월세금(만원)',
        'avg_wolse_rent_per_pyeong': '월세평당월세금(만원)',
    }, inplace=True)

    # Sort by 거래건수 많은 순
    df_dong_summary.sort_values(by='전체거래건수', ascending=False, inplace=True)

    # 3. 동별 시세 평균 CSV 저장
    dong_avg_path = os.path.join(out_dir, 'seoul_officetel_dong_avg.csv')
    df_dong_summary.to_csv(dong_avg_path, index=False, encoding='utf-8-sig')
    print(f'📊 동별 시세 평균 데이터 저장: {dong_avg_path}')

    print('\n🎉 모든 수집 및 동별 시세 통계 작성이 완료되었습니다!')


if __name__ == '__main__':
    main()
