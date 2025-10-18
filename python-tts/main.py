import asyncio
import os
import hashlib
from pathlib import Path
from flask import Flask, request, jsonify
from flask_cors import CORS

# Optional imports; run even if not installed
try:
    import edge_tts
except Exception:
    edge_tts = None

try:
    from gtts import gTTS
except Exception:
    gTTS = None

app = Flask(__name__)
CORS(app, origins='*')

# Configuration with safe defaults (no .env required)
DEFAULT_VOICE = os.getenv('DEFAULT_VOICE', 'vi-VN-HoaiMyNeural')
BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = os.getenv('OUTPUT_DIR') or str((BASE_DIR / '../backend/uploads').resolve())
RATE = os.getenv('RATE', '+0%')
VOLUME = os.getenv('VOLUME', '+0%')

# Ensure output directories exist
os.makedirs(os.path.join(OUTPUT_DIR, 'audio', 'questions'), exist_ok=True)
os.makedirs(os.path.join(OUTPUT_DIR, 'audio', 'answers'), exist_ok=True)
os.makedirs(os.path.join(OUTPUT_DIR, 'audio', 'explanations'), exist_ok=True)

def get_file_hash(text):
    return hashlib.md5(text.encode('utf-8')).hexdigest()

async def generate_with_edge_tts(text, output_file, voice=DEFAULT_VOICE, rate=RATE, volume=VOLUME):
    if edge_tts is None:
        return False, 'edge-tts not available'
    try:
        communicate = edge_tts.Communicate(text, voice, rate=rate, volume=volume)
        await communicate.save(output_file)
        return True, 'edge-tts ok'
    except Exception as e:
        return False, f'edge-tts error: {e}'

def generate_with_gtts(text, output_file):
    if gTTS is None:
        return False, 'gTTS not available'
    try:
        t = gTTS(text=text, lang='vi')
        t.save(output_file)
        return True, 'gTTS ok'
    except Exception as e:
        return False, f'gTTS error: {e}'

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'success': True, 'message': 'TTS Service is running', 'voice': DEFAULT_VOICE}), 200

@app.route('/generate', methods=['POST'])
def generate_audio():
    try:
        data = request.json or {}
        text = data.get('text', '').strip()
        file_type = data.get('type', 'question')
        voice = data.get('voice', DEFAULT_VOICE)
        rate = data.get('rate', RATE)
        volume = data.get('volume', VOLUME)

        if not text:
            return jsonify({'success': False, 'message': 'Text is required'}), 400
        if file_type not in ['question', 'answer', 'explanation']:
            return jsonify({'success': False, 'message': 'Type must be "question", "answer", or "explanation"'}), 400

        # Paths
        text_hash = get_file_hash(text)
        filename = f"{text_hash}.mp3"
        folder = f"{file_type}s"
        output_path = os.path.join(OUTPUT_DIR, 'audio', folder, filename)

        # Cache only if file exists and >0 bytes
        if os.path.exists(output_path):
            try:
                if os.path.getsize(output_path) > 0:
                    return jsonify({'success': True, 'message': 'Audio file already exists', 'audio_url': f'/uploads/audio/{folder}/{filename}', 'cached': True}), 200
                else:
                    os.remove(output_path)
            except Exception:
                pass

        # Try edge-tts then fallback to gTTS
        success = False
        detail = ''
        if edge_tts is not None:
            success, detail = asyncio.run(generate_with_edge_tts(text, output_path, voice, rate, volume))
        if not success and gTTS is not None:
            success, detail = generate_with_gtts(text, output_path)

        # Verify output
        if not success or not os.path.exists(output_path) or os.path.getsize(output_path) == 0:
            try:
                if os.path.exists(output_path):
                    os.remove(output_path)
            except Exception:
                pass
            return jsonify({'success': False, 'message': f'Failed to generate audio ({detail})'}), 500

        return jsonify({'success': True, 'message': 'Audio generated successfully', 'audio_url': f'/uploads/audio/{folder}/{filename}', 'cached': False}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': f'Internal server error: {e}'}), 500

@app.route('/voices', methods=['GET'])
def list_voices():
    """
    Liệt kê các giọng đọc tiếng Việt có sẵn
    """
    vietnamese_voices = [
        {
            'name': 'vi-VN-HoaiMyNeural',
            'gender': 'Female',
            'description': 'Giọng nữ Hoài My'
        },
        {
            'name': 'vi-VN-NamMinhNeural',
            'gender': 'Male',
            'description': 'Giọng nam Nam Minh'
        }
    ]
    
    return jsonify({
        'success': True,
        'voices': vietnamese_voices,
        'current_voice': DEFAULT_VOICE
    }), 200

@app.route('/delete/<folder>/<filename>', methods=['DELETE'])
def delete_audio(folder, filename):
    """Xóa file âm thanh"""
    try:
        file_path = os.path.join(OUTPUT_DIR, 'audio', folder, filename)
        
        if os.path.exists(file_path):
            os.remove(file_path)
            return jsonify({
                'success': True,
                'message': 'File deleted successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'File not found'
            }), 404
    except Exception as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

if __name__ == '__main__':
    port = int(os.getenv('FLASK_PORT', 5000))
    debug = os.getenv('FLASK_ENV', 'development') == 'development'
    print(f"\nTTS Service Started\nPort: {port}\nVoice: {DEFAULT_VOICE}\nOUTPUT_DIR: {OUTPUT_DIR}\nURL: http://localhost:{port}\n")
    app.run(host='0.0.0.0', port=port, debug=debug)
