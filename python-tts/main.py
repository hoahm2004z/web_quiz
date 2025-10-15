import asyncio
import os
import hashlib
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import edge_tts

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app, origins=os.getenv('ALLOWED_ORIGINS', '*'))

# Configuration
VOICE = os.getenv('DEFAULT_VOICE', 'vi-VN-HoaiMyNeural')
OUTPUT_DIR = os.getenv('OUTPUT_DIR', './output')
RATE = os.getenv('RATE', '+0%')
VOLUME = os.getenv('VOLUME', '+0%')

# Ensure output directories exist
os.makedirs(os.path.join(OUTPUT_DIR, 'questions'), exist_ok=True)
os.makedirs(os.path.join(OUTPUT_DIR, 'answers'), exist_ok=True)

def get_file_hash(text):
    """Tạo hash từ text để làm tên file"""
    return hashlib.md5(text.encode('utf-8')).hexdigest()

async def generate_tts(text, output_file, voice=VOICE, rate=RATE, volume=VOLUME):
    """
    Tạo file âm thanh từ văn bản sử dụng edge-tts
    
    Args:
        text (str): Văn bản cần chuyển thành giọng nói
        output_file (str): Đường dẫn file output
        voice (str): Giọng đọc (mặc định: vi-VN-HoaiMyNeural)
        rate (str): Tốc độ đọc (vd: +0%, +20%, -20%)
        volume (str): Âm lượng (vd: +0%, +20%, -20%)
    """
    try:
        communicate = edge_tts.Communicate(text, voice, rate=rate, volume=volume)
        await communicate.save(output_file)
        return True
    except Exception as e:
        print(f"Error generating TTS: {str(e)}")
        return False

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'success': True,
        'message': 'TTS Service is running',
        'voice': VOICE
    }), 200

@app.route('/generate', methods=['POST'])
def generate_audio():
    """
    API endpoint để tạo âm thanh từ văn bản
    
    Request body:
        {
            "text": "Văn bản cần chuyển thành giọng nói",
            "type": "question" hoặc "answer",
            "voice": "vi-VN-HoaiMyNeural" (optional),
            "rate": "+0%" (optional),
            "volume": "+0%" (optional)
        }
    """
    try:
        data = request.json
        
        if not data:
            return jsonify({
                'success': False,
                'message': 'Request body is required'
            }), 400
        
        text = data.get('text')
        file_type = data.get('type', 'question')
        voice = data.get('voice', VOICE)
        rate = data.get('rate', RATE)
        volume = data.get('volume', VOLUME)
        
        # Validate
        if not text or text.strip() == '':
            return jsonify({
                'success': False,
                'message': 'Text is required'
            }), 400
        
        if file_type not in ['question', 'answer']:
            return jsonify({
                'success': False,
                'message': 'Type must be "question" or "answer"'
            }), 400
        
        # Generate filename using hash
        text_hash = get_file_hash(text)
        filename = f"{file_type}_{text_hash}.mp3"
        
        # Determine output path
        folder = f"{file_type}s"  # questions or answers
        output_path = os.path.join(OUTPUT_DIR, folder, filename)
        
        # Check if file already exists
        if os.path.exists(output_path):
            print(f"Audio file already exists: {filename}")
            return jsonify({
                'success': True,
                'message': 'Audio file already exists',
                'audio_url': f'/audio/{folder}/{filename}',
                'cached': True
            }), 200
        
        # Generate audio
        success = asyncio.run(generate_tts(text, output_path, voice, rate, volume))
        
        if not success:
            return jsonify({
                'success': False,
                'message': 'Failed to generate audio'
            }), 500
        
        print(f"Audio generated successfully: {filename}")
        
        return jsonify({
            'success': True,
            'message': 'Audio generated successfully',
            'audio_url': f'/audio/{folder}/{filename}',
            'cached': False
        }), 200
        
    except Exception as e:
        print(f"Error in generate_audio: {str(e)}")
        return jsonify({
            'success': False,
            'message': f'Internal server error: {str(e)}'
        }), 500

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
        'current_voice': VOICE
    }), 200

@app.route('/audio/<folder>/<filename>', methods=['GET'])
def serve_audio(folder, filename):
    """Serve audio files"""
    from flask import send_file
    
    try:
        file_path = os.path.join(OUTPUT_DIR, folder, filename)
        
        if not os.path.exists(file_path):
            return jsonify({
                'success': False,
                'message': 'File not found'
            }), 404
        
        return send_file(file_path, mimetype='audio/mpeg')
    except Exception as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

@app.route('/delete/<folder>/<filename>', methods=['DELETE'])
def delete_audio(folder, filename):
    """Xóa file âm thanh"""
    try:
        file_path = os.path.join(OUTPUT_DIR, folder, filename)
        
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
    
    print(f"""
    ╔═══════════════════════════════════════╗
    ║   🎙️  TTS Service Started              ║
    ║                                       ║
    ║   Port: {port}                        ║
    ║   Voice: {VOICE}      ║
    ║   URL: http://localhost:{port}        ║
    ╚═══════════════════════════════════════╝
    """)
    
    app.run(host='0.0.0.0', port=port, debug=debug)

