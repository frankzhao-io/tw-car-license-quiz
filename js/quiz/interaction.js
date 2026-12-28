// 台灣汽車駕照筆試刷題系統 - 使用者互動函數

/**
 * 為答案輸入框添加事件監聽器
 */
function addAnswerListeners() {
    const inputs = document.querySelectorAll('input[type="radio"], input[type="checkbox"]');
    inputs.forEach(input => {
        input.addEventListener('change', handleAnswerChange);
    });
}

/**
 * 處理答案選擇變更
 * @param {Event} event - 變更事件
 */
function handleAnswerChange(event) {
    if (isSubmitted) return;

    const input = event.target;
    const questionId = parseInt(input.name.split('_')[1], 10);
    const question = currentQuestions.find(q => q.id === questionId);
    if (!question) return;

    if (question.type === 'single') {
        userAnswers[questionId] = [input.value];
    } else {
        if (!userAnswers[questionId]) {
            userAnswers[questionId] = [];
        }
        if (input.checked) {
            if (!userAnswers[questionId].includes(input.value)) {
                userAnswers[questionId].push(input.value);
            }
        } else {
            userAnswers[questionId] = userAnswers[questionId].filter(val => val !== input.value);
        }
    }

    // 即答即評模式：單選題點選後立刻批改該題
    if (quizMode === 'instant' && question.type === 'single' && !questionStatus[questionId]) {
        gradeSingleQuestionImmediately(question);
    }

    updateProgressGrid();
}

/**
 * 即答即評：立刻批改單題並顯示對錯與正解
 */
function gradeSingleQuestionImmediately(question) {
    const userAnswer = userAnswers[question.id] || [];
    const correctOptions = question.options.filter(opt => opt.correct).map(opt => opt.key);
    const isCorrect =
        userAnswer.length === correctOptions.length &&
        userAnswer.every(ans => correctOptions.includes(ans));

    questionStatus[question.id] = isCorrect ? 'correct' : 'incorrect';

    const card = document.querySelector(`[data-question-id="${question.id}"]`);
    if (card) {
        card.classList.add('instant-graded', isCorrect ? 'graded-correct' : 'graded-incorrect');

        // 鎖定該題選項避免重複觸發
        card.querySelectorAll('input').forEach(inp => {
            inp.disabled = true;
        });

        // 標記選項顏色
        question.options.forEach(option => {
            const inp = card.querySelector(`input[value="${option.key}"]`);
            if (!inp) return;
            const label = inp.parentElement;
            if (option.correct && userAnswer.includes(option.key)) {
                label.classList.add('correct');
            } else if (option.correct && !userAnswer.includes(option.key)) {
                label.classList.add('missed');
            } else if (!option.correct && userAnswer.includes(option.key)) {
                label.classList.add('incorrect');
            }
        });

        // 顯示即時回饋文字
        const fbEl = document.getElementById(`feedback-${question.id}`);
        if (fbEl) {
            const correctIdx = question.options.findIndex(o => o.correct) + 1;
            if (isCorrect) {
                fbEl.className = 'instant-feedback is-correct';
                fbEl.textContent = '✔ 答對！';
            } else {
                fbEl.className = 'instant-feedback is-incorrect';
                fbEl.textContent = `✖ 答錯了，正確答案為 (${correctIdx})`;
            }
            fbEl.style.display = 'block';
        }
    }

    if (recordWrongEnabled) {
        syncSingleQuestionStat(question.id, isCorrect);
    }
}

/**
 * 測驗中即時切換是否記錄錯題
 */
function toggleRecordInQuiz() {
    recordWrongEnabled = !recordWrongEnabled;
    const setupCheckbox = document.getElementById('recordWrongEnabled');
    if (setupCheckbox) {
        setupCheckbox.checked = recordWrongEnabled;
    }
    updateRecordTogglePill();
}

function updateRecordTogglePill() {
    const pill = document.getElementById('recordToggleInQuiz');
    if (!pill) return;
    if (recordWrongEnabled) {
        pill.textContent = '錯題紀錄：開啟';
        pill.classList.remove('is-off');
    } else {
        pill.textContent = '錯題紀錄：不記錄';
        pill.classList.add('is-off');
    }
}

/**
 * 返回首頁（測驗中或測驗完畢皆可使用）
 */
function goHome() {
    const answeredCount = Object.keys(userAnswers).filter(id => userAnswers[id] && userAnswers[id].length > 0).length;
    if (!isSubmitted && answeredCount > 0 && quizMode === 'exam') {
        if (!confirm('目前測驗尚未提交評分，確定要放棄作答並返回首頁嗎？')) {
            return;
        }
    } else if (!isSubmitted && answeredCount > 0 && quizMode === 'instant' && answeredCount < currentQuestions.length) {
        if (!confirm('尚未作答完畢，確定要返回首頁嗎？（已作答的錯題狀態已依設定處理）')) {
            return;
        }
    }

    currentQuestions = [];
    userAnswers = {};
    isSubmitted = false;
    questionStatus = {};

    document.getElementById('controlsPanel').style.display = 'none';
    document.getElementById('quizWrapper').style.display = 'none';
    document.getElementById('scoreContainer').style.display = 'none';
    document.getElementById('wrongReviewPanel').style.display = 'none';
    const kbPanel = document.getElementById('knowledgePanel');
    if (kbPanel) kbPanel.style.display = 'none';
    document.getElementById('setupPanel').style.display = 'block';

    const container = document.querySelector('.container');
    if (container) {
        container.classList.remove('submitted');
    }

    document.getElementById('quizContainer').innerHTML = '';
    document.getElementById('progressGrid').innerHTML = '';
    document.getElementById('submitBtn').disabled = false;

    updateWrongBankButton();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
