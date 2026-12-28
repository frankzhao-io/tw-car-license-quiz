// 台灣汽車駕照筆試刷題系統 - 評分函數

/**
 * 提交測驗並計算分數
 */
function submitQuiz() {
    if (isSubmitted) return;

    const unanswered = currentQuestions.filter(q => !userAnswers[q.id] || userAnswers[q.id].length === 0);
    if (unanswered.length > 0) {
        if (!confirm(`您有 ${unanswered.length} 題尚未作答，確定要交卷結算嗎？`)) {
            return;
        }
    }

    // 在即答即評模式下，已作答的題目已經即時寫過紀錄，只對尚未評分的題目寫入
    const ungradedIds = new Set(
        currentQuestions.filter(q => !questionStatus[q.id]).map(q => q.id)
    );

    isSubmitted = true;
    document.getElementById('submitBtn').disabled = true;
    document.querySelector('.container').classList.add('submitted');

    // 鎖定所有輸入框
    document.querySelectorAll('#quizContainer input').forEach(inp => {
        inp.disabled = true;
    });

    const results = calculateScores();

    if (recordWrongEnabled) {
        const toSync = quizMode === 'instant'
            ? results.questionResults.filter(r => ungradedIds.has(r.questionId))
            : results.questionResults;
        if (toSync.length > 0) {
            syncWrongQuestionBank(toSync);
        }
    }

    markAnswers();
    displayResults(results);
    updateProgressGrid();

    document.getElementById('scoreContainer').scrollIntoView({ behavior: 'smooth' });
}

/**
 * 單題即時同步至 localStorage 錯題統計
 */
function syncSingleQuestionStat(questionId, isCorrect) {
    const stats = getWrongStats();
    const key = String(questionId);
    const now = new Date().toISOString();

    if (!isCorrect) {
        const prev = stats[key] || { wrongCount: 0, correctCount: 0 };
        stats[key] = {
            wrongCount: prev.wrongCount + 1,
            correctCount: prev.correctCount || 0,
            lastWrongAt: now
        };
    } else if (stats[key]) {
        stats[key].correctCount = (stats[key].correctCount || 0) + 1;
    }

    saveWrongStats(stats);
    updateWrongBankButton();
}

/**
 * 將錯題批次累積至 localStorage（保留歷史錯誤次數與後來答對次數）
 */
function syncWrongQuestionBank(questionResults) {
    const stats = getWrongStats();
    const now = new Date().toISOString();

    questionResults.forEach(res => {
        const key = String(res.questionId);
        if (!res.isCompletelyCorrect) {
            const prev = stats[key] || { wrongCount: 0, correctCount: 0 };
            stats[key] = {
                wrongCount: prev.wrongCount + 1,
                correctCount: prev.correctCount || 0,
                lastWrongAt: now
            };
        } else if (stats[key]) {
            stats[key].correctCount = (stats[key].correctCount || 0) + 1;
        }
    });

    saveWrongStats(stats);
    updateWrongBankButton();
}

/**
 * 計算測驗分數
 */
function calculateScores() {
    let totalQuestions = currentQuestions.length;
    let correctQuestions = 0;
    let totalPoints = 0;
    let maxPoints = 0;

    const questionResults = currentQuestions.map(question => {
        const userAnswer = userAnswers[question.id] || [];
        const correctOptions = question.options.filter(opt => opt.correct).map(opt => opt.key);

        maxPoints += question.correctCount;

        const isCompletelyCorrect =
            userAnswer.length === correctOptions.length &&
            userAnswer.every(ans => correctOptions.includes(ans)) &&
            correctOptions.every(correct => userAnswer.includes(correct));

        if (isCompletelyCorrect) {
            correctQuestions++;
            totalPoints += question.correctCount;
            questionStatus[question.id] = 'correct';
        } else {
            questionStatus[question.id] = 'incorrect';
        }

        let partialPoints = 0;
        if (question.type === 'multi' && !isCompletelyCorrect) {
            const correctSelected = userAnswer.filter(ans => correctOptions.includes(ans)).length;
            const incorrectSelected = userAnswer.filter(ans => !correctOptions.includes(ans)).length;
            partialPoints = Math.max(0, correctSelected - incorrectSelected);
            totalPoints += partialPoints;
        }

        return {
            questionId: question.id,
            isCompletelyCorrect,
            partialPoints,
            userAnswer,
            correctOptions
        };
    });

    return {
        totalQuestions,
        correctQuestions,
        totalPoints,
        maxPoints,
        percentage: maxPoints > 0 ? Math.round((totalPoints / maxPoints) * 100) : 0,
        questionResults
    };
}

/**
 * 標記答案為正確、錯誤或遺漏
 */
function markAnswers() {
    currentQuestions.forEach(question => {
        const questionCard = document.querySelector(`[data-question-id="${question.id}"]`);
        if (!questionCard) return;
        const userAnswer = userAnswers[question.id] || [];

        question.options.forEach(option => {
            const input = questionCard.querySelector(`input[value="${option.key}"]`);
            if (!input) return;
            const label = input.parentElement;

            if (option.correct && userAnswer.includes(option.key)) {
                label.classList.add('correct');
            } else if (option.correct && !userAnswer.includes(option.key)) {
                label.classList.add('missed');
            } else if (!option.correct && userAnswer.includes(option.key)) {
                label.classList.add('incorrect');
            }
        });
    });
}

/**
 * 顯示測驗結果 (台灣汽車筆試 85 分及格)
 */
function displayResults(results) {
    const container = document.getElementById('scoreContainer');
    const passed = results.percentage >= 85;
    const gradeText = passed
        ? '恭喜及格！(筆試及格標準為 85 分)'
        : '尚未及格，再接再厲！(筆試及格標準為 85 分)';
    const recordNote = recordWrongEnabled
        ? '本次錯題已納入錯題紀錄'
        : '本次測驗設定為「不記錄」，未寫入錯題本';
    const wrongCount = getWrongQuestionIds(1).length;

    container.innerHTML = `
        <div class="score-display" style="color: ${passed ? 'var(--success-color)' : 'var(--danger-color)'};">
            得分：${results.percentage} 分 (${results.correctQuestions}/${results.totalQuestions} 題)
        </div>
        <div style="font-size: 1.15rem; margin-bottom: 6px; font-weight: 600; color: ${passed ? 'var(--success-color)' : 'var(--danger-color)'};">
            ${gradeText}
        </div>
        <div style="font-size: 0.9rem; color: #6c757d; margin-bottom: 14px;">
            ${recordNote}
        </div>
        <div class="score-details">
            <div class="score-item">
                <div class="label">答對題數</div>
                <div class="value" style="color: var(--success-color);">${results.correctQuestions}</div>
            </div>
            <div class="score-item">
                <div class="label">答錯 / 未答</div>
                <div class="value" style="color: var(--danger-color);">${results.totalQuestions - results.correctQuestions}</div>
            </div>
            <div class="score-item">
                <div class="label">總作答題數</div>
                <div class="value">${results.totalQuestions}</div>
            </div>
            <div class="score-item">
                <div class="label">錯題本累計</div>
                <div class="value" style="color: var(--warning-color);">${wrongCount} 題</div>
            </div>
        </div>
        <div class="score-actions">
            <button type="button" class="btn" onclick="goHome()">回到首頁</button>
            <button type="button" class="btn btn-success" onclick="openWrongReviewPanel()" ${wrongCount === 0 ? 'disabled' : ''}>查看錯題紀錄</button>
        </div>
    `;

    container.style.display = 'block';
}
