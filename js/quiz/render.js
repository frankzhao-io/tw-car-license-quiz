// 台灣汽車駕照筆試刷題系統 - 渲染函數

/**
 * 渲染顯示所有題目的進度網格
 */
function renderProgressGrid() {
    const grid = document.getElementById('progressGrid');
    grid.innerHTML = '';

    currentQuestions.forEach((q, index) => {
        const item = document.createElement('div');
        item.className = 'progress-item';
        item.textContent = index + 1;
        item.setAttribute('data-index', index);
        item.onclick = () => scrollToQuestion(index);
        grid.appendChild(item);
    });
}

/**
 * 根據當前答案和提交狀態更新進度網格與頂部即時統計
 */
function updateProgressGrid() {
    const items = document.querySelectorAll('.progress-item');
    let answeredCount = 0;
    let correctCount = 0;
    let incorrectCount = 0;

    items.forEach((item, index) => {
        const question = currentQuestions[index];
        const answered = userAnswers[question.id] && userAnswers[question.id].length > 0;
        if (answered) answeredCount++;

        item.classList.remove('answered', 'correct', 'incorrect');

        if (questionStatus[question.id] === 'correct') {
            item.classList.add('correct');
            correctCount++;
        } else if (questionStatus[question.id] === 'incorrect') {
            item.classList.add('incorrect');
            incorrectCount++;
        } else if (answered) {
            item.classList.add('answered');
        }
    });

    const statsEl = document.getElementById('liveStats');
    if (statsEl) {
        if (quizMode === 'instant' || isSubmitted) {
            statsEl.textContent = `進度 ${answeredCount}/${currentQuestions.length} ｜ 對 ${correctCount}・錯 ${incorrectCount}`;
        } else {
            statsEl.textContent = `已答 ${answeredCount} / ${currentQuestions.length} 題`;
        }
    }
}

/**
 * 滾動到指定的題目
 * @param {number} index - 要滾動到的題目索引
 */
function scrollToQuestion(index) {
    const questionCard = document.querySelectorAll('.question-card')[index];
    if (questionCard) {
        questionCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

/**
 * 渲染所有測驗題目
 */
function renderQuestions() {
    const container = document.getElementById('quizContainer');
    container.innerHTML = '';

    const wrongStats = typeof getWrongStats === 'function' ? getWrongStats() : {};

    currentQuestions.forEach((question, index) => {
        const questionCard = document.createElement('div');
        questionCard.className = 'question-card';
        questionCard.setAttribute('data-question-id', question.id);
        questionCard.setAttribute('id', `question-${index}`);

        const categoryLabel = question.category || '單選題';
        const wrongCount = wrongStats[String(question.id)]?.wrongCount || 0;
        const wrongBadge = wrongCount > 0
            ? `<span class="badge-wrong-count" style="margin-left: 8px;">曾錯 ${wrongCount} 次</span>`
            : '';

        const imagesHtml = (question.images && question.images.length > 0)
            ? `<div class="question-images">${question.images.map((src, i) =>
                `<figure class="question-figure">
                    <img src="${src}" alt="題目圖示 ${i + 1}" class="question-img" loading="lazy">
                    ${question.images.length > 1 ? `<figcaption>圖 ${i + 1}</figcaption>` : ''}
                </figure>`
            ).join('')}</div>`
            : '';

        questionCard.innerHTML = `
            <div class="question-header">
                <div class="question-number">第 ${index + 1} 題 (題庫編號：${question.id}) ${wrongBadge}</div>
                <div class="question-type ${question.type}">${categoryLabel}</div>
            </div>
            ${imagesHtml}
            <div class="question-stem">${question.stem}</div>
            <ul class="options">
                ${question.options.map((option, optIdx) => `
                    <li class="option">
                        <label>
                            <input type="${question.type === 'multi' ? 'checkbox' : 'radio'}" 
                                   name="question_${question.id}" 
                                   value="${option.key}"
                                   data-correct="${option.correct}"
                                   aria-label="Option ${option.key}">
                            <div class="option-text">
                                <span class="option-key">(${optIdx + 1})</span>
                                ${option.image
                                    ? `<img src="${option.image}" alt="選項圖示 ${optIdx + 1}" class="option-img" loading="lazy">`
                                    : option.text}
                            </div>
                        </label>
                    </li>
                `).join('')}
            </ul>
            <div class="instant-feedback" id="feedback-${question.id}" style="display: none;"></div>
        `;

        container.appendChild(questionCard);
    });

    addAnswerListeners();
}
