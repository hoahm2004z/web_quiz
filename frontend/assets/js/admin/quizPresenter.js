/**
 * Quiz Presenter Page Logic
 */
document.addEventListener('DOMContentLoaded', () => {
    // Basic auth check
    if (!Storage.isLoggedIn() || !Storage.isAdmin()) {
        alert('Bạn không có quyền truy cập trang này.');
        window.location.href = '/frontend/pages/login.html';
        return;
    }

    // --- State Management ---
    let quizSession = null;
    let questions = [];
    let currentQuestionIndex = -1; // -1 means lobby
    let currentState = 'loading'; // loading, lobby, question, reveal, leaderboard, end
    
    // --- Audio Player ---
    let audioPlayer = null;
    let currentlyPlayingButton = null;

    // --- DOM Elements ---
    const screens = {
        loading: document.getElementById('loading-screen'),
        lobby: document.getElementById('lobby-screen'),
        question: document.getElementById('question-screen'),
        reveal: document.getElementById('reveal-screen'),
        leaderboard: document.getElementById('leaderboard-screen'),
        end: document.getElementById('end-screen')
    };
    const adminControls = document.getElementById('admin-controls');
    const nextBtn = document.getElementById('next-btn');
    
    /**
     * Plays an audio file from a given URL.
     * @param {string} audioUrl - The URL of the audio file to play.
     * @param {HTMLElement} buttonEl - The button element that was clicked.
     */
    function playAudio(audioUrl, buttonEl) {
        if (!audioPlayer) {
            audioPlayer = new Audio();
            audioPlayer.addEventListener('ended', () => {
                if (currentlyPlayingButton) {
                    currentlyPlayingButton.classList.remove('playing');
                    currentlyPlayingButton = null;
                }
            });
            audioPlayer.addEventListener('error', () => {
                alert('Lỗi: Không thể phát file âm thanh.');
                if (currentlyPlayingButton) {
                    currentlyPlayingButton.classList.remove('playing');
                    currentlyPlayingButton = null;
                }
            });
        }

        if (currentlyPlayingButton === buttonEl) {
            // If clicking the same button, toggle play/pause
            if (audioPlayer.paused) {
                audioPlayer.play();
                buttonEl.classList.add('playing');
            } else {
                audioPlayer.pause();
                buttonEl.classList.remove('playing');
            }
        } else {
            // Stop any currently playing audio
            if (currentlyPlayingButton) {
                currentlyPlayingButton.classList.remove('playing');
            }
            audioPlayer.src = audioUrl;
            audioPlayer.play();
            buttonEl.classList.add('playing');
            currentlyPlayingButton = buttonEl;
        }
    }
    
    /**
     * Switch between different screens
     * @param {string} screenName 
     */
    function showScreen(screenName) {
        // Ẩn tất cả các màn hình bằng cách thêm class 'hidden'
        Object.values(screens).forEach(screen => {
            if (screen) screen.classList.add('hidden');
        });
        
        // Hiển thị màn hình được chỉ định bằng cách bỏ class 'hidden'
        if (screens[screenName]) {
            screens[screenName].classList.remove('hidden');
            currentState = screenName;
            updateAdminControls();
        }
    }

    /**
     * Initialize the presenter view
     */
    async function initialize() {
        const sessionId = Helpers.getQueryParam('sessionId');
        if (!sessionId) {
            alert('Không tìm thấy ID của phiên quiz.');
            showScreen('end');
            return;
        }

        try {
            const result = await api.getQuizSession(sessionId);
            
            // --- BƯỚC KIỂM TRA DỮ LIỆU ---
            // In toàn bộ dữ liệu nhận được từ backend ra console để kiểm tra
            console.log("--- DỮ LIỆU TỪ BACKEND ---");
            console.log(JSON.stringify(result, null, 2));
            // --- KẾT THÚC BƯỚC KIỂM TRA ---

            if (result.success) {
                quizSession = result.session;
                questions = Helpers.shuffleArray(result.questions); // Shuffle questions
                
                // Setup Lobby
                document.getElementById('lobbyTopicName').textContent = quizSession.topic_name;
                document.getElementById('lobbySessionCode').textContent = quizSession.session_code;
                showScreen('lobby');
            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            console.error('Failed to initialize session:', error);
            alert(`Lỗi: ${error.message}`);
            showScreen('end');
        }
    }

    /**
     * Display the current question
     */
    function displayQuestion() {
        const question = questions[currentQuestionIndex];
        
        // Update texts
        document.getElementById('question-topic-name').textContent = `Chủ đề: ${quizSession.topic_name}`;
        document.getElementById('question-counter').textContent = `Câu ${currentQuestionIndex + 1}/${questions.length}`;
        document.getElementById('question-text').textContent = question.question_text;

        // Handle question audio
        const questionAudioBtn = document.getElementById('question-audio-btn');
        if (question.question_audio_url) {
            questionAudioBtn.classList.remove('hidden');
            questionAudioBtn.dataset.audioUrl = question.question_audio_url;
        } else {
            questionAudioBtn.classList.add('hidden');
        }

        // Display answers
        const answersContainer = document.getElementById('answers-grid');
        answersContainer.innerHTML = ''; // Clear previous answers
        const answerLetters = ['A', 'B', 'C', 'D'];
        
        if (question.answers && Array.isArray(question.answers)) {
            question.answers.forEach((answer, index) => {
                const answerEl = document.createElement('div');
                answerEl.className = 'answer-box';
                
                const answerText = document.createElement('span');
                answerText.textContent = `${answerLetters[index]}. ${answer.answer_text}`;
                answerEl.appendChild(answerText);

                if (answer.answer_audio_url) {
                    const audioBtn = document.createElement('button');
                    audioBtn.className = 'audio-btn';
                    audioBtn.textContent = '🔊';
                    audioBtn.dataset.audioUrl = answer.answer_audio_url;
                    audioBtn.dataset.type = 'answer';
                    answerEl.appendChild(audioBtn);
                }
                
                answersContainer.appendChild(answerEl);
            });
        }
        showScreen('question');
    }

    /**
     * Display the answer reveal screen
     */
    function displayReveal() {
        const question = questions[currentQuestionIndex];
        
        // Update texts
        document.getElementById('reveal-topic-name').textContent = `Chủ đề: ${quizSession.topic_name}`;
        document.getElementById('reveal-question-counter').textContent = `Câu ${currentQuestionIndex + 1}/${questions.length}`;
        document.getElementById('reveal-question-text').textContent = question.question_text;
        
        // Handle question audio on reveal screen
        const revealQuestionAudioBtn = document.getElementById('reveal-question-audio-btn');
        if (question.question_audio_url) {
            revealQuestionAudioBtn.classList.remove('hidden');
            revealQuestionAudioBtn.dataset.audioUrl = question.question_audio_url;
        } else {
            revealQuestionAudioBtn.classList.add('hidden');
        }

        // Display answers with correct/incorrect status
        const answersContainer = document.getElementById('reveal-answers-grid');
        answersContainer.innerHTML = '';
        const answerLetters = ['A', 'B', 'C', 'D'];

        if (question.answers && Array.isArray(question.answers)) {
            question.answers.forEach((answer, index) => {
                const answerEl = document.createElement('div');
                answerEl.className = 'answer-box';
                
                const answerText = document.createElement('span');
                answerText.textContent = `${answerLetters[index]}. ${answer.answer_text}`;
                answerEl.appendChild(answerText);
    
                if (answer.answer_audio_url) {
                    const audioBtn = document.createElement('button');
                    audioBtn.className = 'audio-btn';
                    audioBtn.textContent = '🔊';
                    audioBtn.dataset.audioUrl = answer.answer_audio_url;
                    audioBtn.dataset.type = 'answer';
                    answerEl.appendChild(audioBtn);
                }
    
                if (answer.is_correct) {
                    answerEl.classList.add('correct');
                } else {
                    answerEl.classList.add('incorrect');
                }
                answersContainer.appendChild(answerEl);
            });
        }

        // Display explanation
        const explanationContainer = document.getElementById('explanation-container');
        const explanationAudioBtn = document.getElementById('explanation-audio-btn');
        if (question.explanation) {
            document.getElementById('explanation-text').textContent = question.explanation;
            explanationContainer.classList.remove('hidden');

            if (question.explanation_audio_url) {
                explanationAudioBtn.classList.remove('hidden');
                explanationAudioBtn.dataset.audioUrl = question.explanation_audio_url;
            } else {
                explanationAudioBtn.classList.add('hidden');
            }
        } else {
            explanationContainer.classList.add('hidden');
        }
        
        showScreen('reveal');
    }
    
    /**
     * Logic for the "Next" button
     */
    function handleNext() {
        if (currentState === 'lobby') {
            if (questions.length > 0) {
                currentQuestionIndex = 0;
                displayQuestion();
            } else {
                alert('Chủ đề này không có câu hỏi nào!');
            }
        } else if (currentState === 'question') {
            displayReveal();
        } else if (currentState === 'reveal') {
            if (currentQuestionIndex < questions.length - 1) {
                currentQuestionIndex++;
                displayQuestion();
            } else {
                // End of questions
                showScreen('end');
            }
        }
    }

    /**
     * Update admin controls based on current state
     */
    function updateAdminControls() {
        if (currentState === 'loading' || currentState === 'end') {
            adminControls.style.display = 'none';
        } else {
            adminControls.style.display = 'flex';
        }

        if (currentState === 'lobby') {
            nextBtn.textContent = 'Bắt đầu Quiz';
        } else {
            nextBtn.textContent = 'Tiếp theo';
        }
    }

    // --- Event Listeners ---
    document.getElementById('start-quiz-btn').addEventListener('click', handleNext); // Button in lobby
    nextBtn.addEventListener('click', handleNext);
    document.getElementById('end-quiz-btn').addEventListener('click', () => {
       if(confirm('Bạn có chắc muốn kết thúc quiz không?')) {
           showScreen('end');
       }
    });

    // --- Global Audio Button Listener ---
    document.body.addEventListener('click', (event) => {
        const target = event.target;
        if (target && target.classList.contains('audio-btn')) {
            const audioUrl = target.dataset.audioUrl;
            if (audioUrl) {
                // Prepend the backend URL if it's a relative path
                let backendBase = 'http://localhost:3000';
                try {
                    if (typeof window !== 'undefined') {
                        backendBase = (window.__BACKEND_BASE_URL__ || window.location.origin || backendBase);
                    }
                } catch (e) {}
                const fullUrl = audioUrl.startsWith('http') ? audioUrl : `${backendBase}${audioUrl}`;
                playAudio(fullUrl, target);
            }
        }
    });
   
    // --- Initial Load ---
    initialize();
});
