import os
import time
import requests

TTS_URL = os.getenv('TTS_URL', 'http://localhost:5000/generate')
TEXT = os.getenv('TTS_TEXT', 'Xin chào, đây là bài kiểm tra âm thanh.')
TYPE = os.getenv('TTS_TYPE', 'answer')  # question | answer | explanation
EXPECTED_DIR = os.getenv('EXPECTED_DIR', '../backend/uploads/audio/answers')
TIMEOUT_SECONDS = int(os.getenv('TTS_TIMEOUT', '20'))


def main():
    try:
        print(f"Gửi yêu cầu TTS tới {TTS_URL} ...")
        res = requests.post(TTS_URL, json={
            'text': TEXT,
            'type': TYPE
        }, timeout=TIMEOUT_SECONDS)
        print(f"HTTP {res.status_code}")
        data = res.json()
        print(data)

        if not data.get('success'):
            print('KẾT QUẢ: FAIL - Service trả về thất bại.')
            return 1

        audio_url = data.get('audio_url')
        if not audio_url:
            print('KẾT QUẢ: FAIL - Không có audio_url trong response.')
            return 1

        # Resolve expected file path from audio_url
        filename = audio_url.strip('/').split('/')[-1]
        folder = audio_url.strip('/').split('/')[-2]
        base_dir = os.path.dirname(EXPECTED_DIR) if os.path.basename(EXPECTED_DIR) != folder else os.path.dirname(EXPECTED_DIR)
        expected_path = os.path.join(os.path.dirname(EXPECTED_DIR), folder, filename) if os.path.basename(EXPECTED_DIR) != folder else os.path.join(EXPECTED_DIR, filename)

        # Wait briefly for file system flush
        time.sleep(0.5)

        if not os.path.exists(expected_path):
            print(f'KẾT QUẢ: FAIL - Không tìm thấy file: {expected_path}')
            return 1

        size = os.path.getsize(expected_path)
        print(f'File tạo ra: {expected_path} ({size} bytes)')
        if size <= 1024:  # < 1KB coi như hỏng
            print('KẾT QUẢ: FAIL - File quá nhỏ, có thể hỏng (<=1KB).')
            return 1

        print('KẾT QUẢ: PASS - File mp3 hợp lệ, kích thước OK.')
        return 0
    except Exception as e:
        print(f'KẾT QUẢ: FAIL - Exception: {e}')
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
