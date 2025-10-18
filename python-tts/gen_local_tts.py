import os
import sys
import hashlib
import asyncio

# Try import edge-tts and gTTS lazily
try:
    import edge_tts  # type: ignore
except Exception:
    edge_tts = None

try:
    from gtts import gTTS  # type: ignore
except Exception:
    gTTS = None

DEFAULT_VOICE = 'vi-VN-HoaiMyNeural'
OUTPUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend', 'uploads', 'audio'))


def get_hash(text: str) -> str:
    return hashlib.md5(text.encode('utf-8')).hexdigest()


async def gen_with_edge_tts(text: str, outfile: str, voice: str = DEFAULT_VOICE) -> bool:
    if edge_tts is None:
        return False
    try:
        communicate = edge_tts.Communicate(text, voice)
        await communicate.save(outfile)
        return os.path.exists(outfile) and os.path.getsize(outfile) > 1024
    except Exception as e:
        print(f"edge-tts failed: {e}")
        return False


def gen_with_gtts(text: str, outfile: str) -> bool:
    if gTTS is None:
        return False
    try:
        tts = gTTS(text=text, lang='vi')
        tts.save(outfile)
        return os.path.exists(outfile) and os.path.getsize(outfile) > 1024
    except Exception as e:
        print(f"gTTS failed: {e}")
        return False


def main():
    if len(sys.argv) < 2:
        print("Cách dùng: python gen_local_tts.py \"Nội dung cần đọc\" [question|answer|explanation]")
        return 1
    text = sys.argv[1]
    ftype = (sys.argv[2] if len(sys.argv) >= 3 else 'answer').lower()
    if ftype not in ('question', 'answer', 'explanation'):
        ftype = 'answer'

    # Prepare output path
    outdir = os.path.join(OUTPUT_DIR, ftype + 's')
    os.makedirs(outdir, exist_ok=True)
    filename = f"{get_hash(text)}.mp3"
    outfile = os.path.join(outdir, filename)

    # Try edge-tts first, then gTTS
    ok = False
    if edge_tts is not None:
        print("Đang tạo bằng edge-tts ...")
        ok = asyncio.run(gen_with_edge_tts(text, outfile))
    if not ok and gTTS is not None:
        print("Chuyển sang gTTS ...")
        ok = gen_with_gtts(text, outfile)

    if ok:
        print("TẠO THÀNH CÔNG:", outfile)
        # In ra URL mà backend có thể phục vụ
        rel = f"/uploads/audio/{ftype}s/{filename}"
        print("URL:", rel)
        return 0
    else:
        print("TẠO THẤT BẠI. Hãy đảm bảo có ít nhất một trong hai thư viện: edge-tts hoặc gTTS (pip install edge-tts gTTS)")
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
