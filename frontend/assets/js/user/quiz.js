/**
 * Quiz Interface
 */

// Check authentication
if (!Storage.isLoggedIn()) {
    window.location.href = '/frontend/pages/login.html';
}

// Get session from URL
const sessionId = Helpers.getQueryParam('session');
if (!sessionId) {
    window.location.href = 'home.html';
}

// Quiz state
let currentSession = null;
let questions = [];
let currentQuestionIndex = 0;
let userAnswers = [];
let timer = null;
let timeLeft = 30;

// Load quiz
async function loadQuiz() {
    try {
        // Get session info
        const sessionResult = await api.getQuizSession(sessionId);
        if (sessionResult.success) {
            currentSession = sessionResult.session;
            
            // Update UI
            document.getElementById('topicName').textContent = currentSession.topic_name || 'Quiz';
            document.getElementById('sessionCode').textContent = `Mã phiên: ${currentSession.session_code}`;
            
            // Load questions
            const questionsResult = await api.getQuestionsByTopic(currentSession.topic_id);
            if (questionsResult.success) {
                questions = questionsResult.questions;
                
                if (questions.length > 0) {
                    showQuestion(0);
                } else {
                    showError('Không có câu hỏi nào trong chủ đề này');
                }
            }
        }
    } catch (error) {
        console.error('Error loading quiz:', error);
        showError(error.message);
    }
}

// Show question
function showQuestion(index) {
    if (index >= questions.length) {
        finishQuiz();
        return;
    }
    
    currentQuestionIndex = index;
    const question = questions[index];
    
    // Update counter
    document.getElementById('questionCounter').textContent = `${index + 1}/${questions.length}`;
    
    // Update progress
    const progress = ((index + 1) / questions.length) * 100;
    document.getElementById('progressBar').style.width = `${progress}%`;
    
    // Update question text
    document.getElementById('questionText').textContent = question.question_text;
    
    // Show audio if available
    if (question.question_audio_url) {
        document.getElementById('audioControls').style.display = 'block';
        document.getElementById('questionAudio').src = `http://localhost:3000${question.question_audio_url}`;
    } else {
        document.getElementById('audioControls').style.display = 'none';
    }
    
    // Show answers
    const answersContainer = document.getElementById('answersContainer');
    answersContainer.innerHTML = '';
    
    if (question.answers && Array.isArray(question.answers)) {
        question.answers.forEach(answer => {
            const answerDiv = document.createElement('div');
            answerDiv.className = 'answer-option';
            answerDiv.textContent = answer.answer_text;
            answerDiv.dataset.answerId = answer.id;
            
            answerDiv.addEventListener('click', () => selectAnswer(answer.id));
            
            answersContainer.appendChild(answerDiv);
        });
    }
    
    // Start timer
    timeLeft = question.time_limit || 30;
    startTimer();
}

// Select answer
async function selectAnswer(answerId) {
    // Stop timer
    stopTimer();
    
    // Mark selected
    const options = document.querySelectorAll('.answer-option');
    options.forEach(opt => {
        if (opt.dataset.answerId == answerId) {
            opt.classList.add('selected');
        }
        opt.style.pointerEvents = 'none';
    });
    
    // Calculate time taken
    const question = questions[currentQuestionIndex];
    const timeTaken = (question.time_limit || 30) - timeLeft;
    
    try {
        // Submit answer
        const result = await api.submitAnswer(sessionId, question.id, answerId, timeTaken);
        
        if (result.success) {
            // Update points
            const currentPoints = parseInt(document.getElementById('currentPoints').textContent);
            document.getElementById('currentPoints').textContent = currentPoints + (result.result.points_earned || 0);
            
            // Show correct/wrong
            options.forEach(opt => {
                const optAnswerId = parseInt(opt.dataset.answerId);
                const correctAnswer = question.answers.find(a => a.is_correct);
                
                if (optAnswerId === correctAnswer.id) {
                    opt.classList.add('correct');
                } else if (optAnswerId == answerId && !result.result.is_correct) {
                    opt.classList.add('wrong');
                }
            });
            
            // Save answer
            userAnswers.push({
                question_id: question.id,
                answer_id: answerId,
                is_correct: result.result.is_correct,
                points_earned: result.result.points_earned
            });
            
            // Move to next question after delay
            setTimeout(() => {
                showQuestion(currentQuestionIndex + 1);
            }, 2000);
        }
    } catch (error) {
        console.error('Error submitting answer:', error);
        // Move to next question anyway
        setTimeout(() => {
            showQuestion(currentQuestionIndex + 1);
        }, 2000);
    }
}

// Timer functions
function startTimer() {
    const timerElement = document.getElementById('timer');
    timerElement.textContent = timeLeft;
    
    timer = setInterval(() => {
        timeLeft--;
        timerElement.textContent = timeLeft;
        
        if (timeLeft <= 0) {
            stopTimer();
            // Auto submit (skip question)
            showQuestion(currentQuestionIndex + 1);
        }
    }, 1000);
}

function stopTimer() {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }
}

// Finish quiz
function finishQuiz() {
    // Hide question section
    document.getElementById('questionSection').style.display = 'none';
    
    // Calculate results
    const totalPoints = userAnswers.reduce((sum, ans) => sum + (ans.points_earned || 0), 0);
    const correctCount = userAnswers.filter(ans => ans.is_correct).length;
    const accuracy = Math.round((correctCount / questions.length) * 100);
    
    // Show results
    document.getElementById('finalPoints').textContent = totalPoints;
    document.getElementById('correctAnswers').textContent = `${correctCount}/${questions.length}`;
    document.getElementById('finalAccuracy').textContent = `${accuracy}%`;
    
    document.getElementById('resultsScreen').style.display = 'flex';
}

// Audio player
const playAudioBtn = document.getElementById('playAudioBtn');
if (playAudioBtn) {
    playAudioBtn.addEventListener('click', () => {
        const audio = document.getElementById('questionAudio');
        audio.play();
    });
}

// Show error
function showError(message) {
    document.getElementById('questionSection').innerHTML = `
        <div class="error-message">
            <p>${message}</p>
            <a href="home.html" class="btn btn-primary">Về trang chủ</a>
        </div>
    `;
}

// Load quiz on page load
loadQuiz();

