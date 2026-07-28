import math
import os
import sys
import pandas as pd
import numpy as np

# Windows 콘솔 출력 인코딩 방어
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass


# 1. 하버사인 거리 계산 (단위: m)
def get_dist(lat1, lng1, lat2, lng2):
    R = 6371000
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlng / 2) ** 2
    )
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


# 2. 파일 경로 및 인코딩 자동 대응 CSV 로더 (CP949, EUC-KR, UTF-8 지원)
def load_csv_safe(file_name):
    paths = [
        file_name,
        f"../{file_name}",
        os.path.join(os.getcwd(), file_name),
        os.path.join(os.path.dirname(os.getcwd()), file_name),
    ]
    for path in paths:
        if os.path.exists(path):
            for enc in ["cp949", "euc-kr", "utf-8-sig", "utf-8"]:
                try:
                    return pd.read_csv(path, encoding=enc, on_bad_lines="skip")
                except (UnicodeDecodeError, Exception):
                    continue
    return pd.DataFrame()


SEJONG_LAT, SEJONG_LNG = 37.5514705, 127.073884


def main():
    print("[INFO] 세종대 야간 안전도 점수 백테스트 실행...")

    raw_cctv = load_csv_safe("CCTV정보_서울특별시.csv")
    raw_light = load_csv_safe("서울특별시_가로등 위치 정보_20221108.csv")

    # 세종대 반경 2.5km 이내 인프라 pre-filtering (연산 속도 최적화)
    cctv_list = []
    if not raw_cctv.empty:
        for _, r in raw_cctv.iterrows():
            try:
                lat, lng = float(r.iloc[12]), float(r.iloc[13])
                if abs(lat - SEJONG_LAT) < 0.025 and abs(lng - SEJONG_LNG) < 0.025:
                    cctv_list.append((lat, lng))
            except:
                continue

    light_list = []
    if not raw_light.empty:
        for _, r in raw_light.iterrows():
            try:
                lat, lng = float(r.iloc[1]), float(r.iloc[2])
                if abs(lat - SEJONG_LAT) < 0.025 and abs(lng - SEJONG_LNG) < 0.025:
                    light_list.append((lat, lng))
            except:
                continue

    print(
        f"[OK] 세종대 주변 인프라 구축 완료 (CCTV: {len(cctv_list)}대, 가로등: {len(light_list)}대)"
    )

    # 파출소/경찰서 거점 목록
    police_list = [
        {"name": "화양파출소", "lat": 37.5445, "lng": 127.0683},
        {"name": "군자파출소", "lat": 37.5574, "lng": 127.0768},
        {"name": "광진경찰서", "lat": 37.5428, "lng": 127.0838},
    ]

    # 경로 노드 보간 함수 (10m 간격)
    def interpolate_route(start_lat, start_lng, end_lat, end_lng, interval_m=10):
        total_d = get_dist(start_lat, start_lng, end_lat, end_lng)
        steps = max(2, int(total_d / interval_m))
        lats = np.linspace(start_lat, end_lat, steps)
        lngs = np.linspace(start_lng, end_lng, steps)
        return [(lat, lng) for lat, lng in zip(lats, lngs)], total_d

    # 세종대 정문 앞 능동로 대로변 경로 샘플 생성 (어린이대공원역 -> 건대입구역 방향)
    route_points, route_len = interpolate_route(
        37.5480, 127.0715, 37.5550, 127.0745, interval_m=10
    )

    # 개정된 안전도 점수 계산 엔진
    def calc_scores(points, route_length):
        # 1. 가로등 30m 커버리지 (35점) & 밀도 (10점) - 탐색 반경 25m 적용
        seg_30_count = max(1, int(route_length / 30))
        covered_30 = 0
        for i in range(seg_30_count):
            sub_p = points[
                int(i * len(points) / seg_30_count) : int(
                    (i + 1) * len(points) / seg_30_count
                )
            ]
            if any(
                min([get_dist(p[0], p[1], llat, llng) for llat, llng in light_list])
                <= 25
                for p in sub_p
            ):
                covered_30 += 1
        light_cov_ratio = covered_30 / seg_30_count
        light_cov_score = round(light_cov_ratio * 35, 1)

        near_lights = sum(
            1
            for llat, llng in light_list
            if min([get_dist(p[0], p[1], llat, llng) for p in points]) <= 25
        )
        light_density_score = min(10, round((near_lights / seg_30_count) * 4, 1))

        # 2. CCTV 50m 커버리지 (25점) & 유효 밀도 (10점) - 탐색 반경 35m 적용
        seg_50_count = max(1, int(route_length / 50))
        covered_50 = 0
        for i in range(seg_50_count):
            sub_p = points[
                int(i * len(points) / seg_50_count) : int(
                    (i + 1) * len(points) / seg_50_count
                )
            ]
            if any(
                min([get_dist(p[0], p[1], clat, clng) for clat, clng in cctv_list])
                <= 35
                for p in sub_p
            ):
                covered_50 += 1
        cctv_cov_ratio = covered_50 / seg_50_count
        cctv_cov_score = round(cctv_cov_ratio * 25, 1)

        eff_avg_dist = route_length / max(1, covered_50)
        cctv_density_score = (
            10 if eff_avg_dist <= 60 else (7 if eff_avg_dist <= 100 else 3)
        )

        # 3. 파출소 근접성 거리 감쇄 (10점)
        min_pol_dist = min(
            [
                min(
                    [
                        get_dist(p[0], p[1], pol["lat"], pol["lng"])
                        for pol in police_list
                    ]
                )
                for p in points
            ]
        )
        police_score = 10 if min_pol_dist <= 300 else (5 if min_pol_dist <= 500 else 0)

        total = round(
            light_cov_score
            + light_density_score
            + cctv_cov_score
            + cctv_density_score
            + police_score,
            1,
        )
        return (
            total,
            light_cov_score,
            light_density_score,
            cctv_cov_score,
            cctv_density_score,
            police_score,
        )

    total, l_cov, l_den, c_cov, c_den, pol = calc_scores(route_points, route_len)

    print("\n==========================================")
    print(f"[결과] 세종대 능동로 경로 최종 안전도 점수: {total}점 / 100점")
    print(f"   - 가로등 커버리지: {l_cov}점 (35점 만점)")
    print(f"   - 가로등 밀도: {l_den}점 (10점 만점)")
    print(f"   - CCTV 커버리지: {c_cov}점 (25점 만점)")
    print(f"   - CCTV 유효밀도: {c_den}점 (10점 만점)")
    print(f"   - 파출소 근접성: {pol}점 (10점 만점)")
    print("==========================================\n")


if __name__ == "__main__":
    main()
