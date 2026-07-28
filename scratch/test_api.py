import urllib.request
import urllib.parse
import json
import ssl

def test():
    # Force bypass SSL verification for testing if any issues occur
    context = ssl._create_unverified_context()
    
    key = "f828db07d31cfe36a6aae4980594b811aa3fc8ef4993de6fee88aa1eb4a3d19f"
    inst = "서울특별시 광진구"
    encoded_inst = urllib.parse.quote(inst)
    
    # 1. Test with INSTITUTION_NM
    url = f"https://api.data.go.kr/openapi/tn_pubr_public_scrty_lmp_api?serviceKey={key}&type=json&pageNo=1&numOfRows=10&INSTITUTION_NM={encoded_inst}"
    print(f"Calling URL: {url}\n")
    
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, context=context) as response:
            html = response.read().decode('utf-8')
            print("Response length:", len(html))
            print("Response head:", html[:800])
            
            # Parse JSON to verify items layout
            data = json.loads(html)
            print("\nKeys inside JSON:")
            print(data.keys())
            
            if 'response' in data:
                print("response keys:", data['response'].keys())
                if 'body' in data['response']:
                    print("body keys:", data['response']['body'].keys())
                    items = data['response']['body'].get('items', [])
                    print(f"Found {len(items)} items.")
                    if items:
                        print("Sample item:", json.dumps(items[0], indent=2, ensure_ascii=False))
    except Exception as e:
        print("Error during test:", e)

if __name__ == "__main__":
    test()
