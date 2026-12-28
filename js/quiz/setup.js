// 台灣汽車駕照筆試刷題系統 - 測驗設定與錯題本管理

const WRONG_STATS_KEY = 'tw_car_license_wrong_stats';
const LEGACY_WRONG_IDS_KEY = 'tw_car_license_wrong_ids';

let currentReviewMinWrong = 1;

/**
 * 讀取錯題統計 { [id]: { wrongCount, correctCount, lastWrongAt } }
 * 若有舊版 tw_car_license_wrong_ids 會自動遷移
 */
function getWrongStats() {
    try {
        const raw = localStorage.getItem(WRONG_STATS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                return parsed;
            }
        }
        const legacyRaw = localStorage.getItem(LEGACY_WRONG_IDS_KEY);
        if (legacyRaw) {
            const legacyIds = JSON.parse(legacyRaw);
            if (Array.isArray(legacyIds) && legacyIds.length > 0) {
                const migrated = {};
                legacyIds.forEach(id => {
                    migrated[String(id)] = {
                        wrongCount: 1,
                        correctCount: 0,
                        lastWrongAt: new Date().toISOString()
                    };
                });
                saveWrongStats(migrated);
                localStorage.removeItem(LEGACY_WRONG_IDS_KEY);
                return migrated;
            }
        }
    } catch (e) {
        // ignore parse/storage errors
    }
    return {};
}

function saveWrongStats(stats) {
    try {
        localStorage.setItem(WRONG_STATS_KEY, JSON.stringify(stats));
    } catch (e) {
        // ignore storage quota errors
    }
}

function getWrongQuestionIds(minWrongCount = 1) {
    const stats = getWrongStats();
    return Object.entries(stats)
        .filter(([, rec]) => (rec?.wrongCount || 0) >= minWrongCount)
        .sort((a, b) => (b[1].wrongCount - a[1].wrongCount) || (Number(a[0]) - Number(b[0])))
        .map(([id]) => Number(id));
}

function updateWrongBankButton() {
    const wrongIds = getWrongQuestionIds(1);
    const btn = document.getElementById('wrongBankBtn');
    if (btn) {
        btn.textContent = `只刷錯題本 (${wrongIds.length})`;
        btn.disabled = wrongIds.length === 0;
    }
    const reviewBtn = document.getElementById('wrongReviewBtn');
    if (reviewBtn) {
        reviewBtn.textContent = `查看錯題紀錄 (${wrongIds.length})`;
        reviewBtn.disabled = wrongIds.length === 0;
    }
}

/**
 * 套用快速分類／模擬考預設
 */
function applyPreset(start, end, count, random) {
    const maxId = questionBank.length;
    document.getElementById('startQuestion').value = start;
    document.getElementById('endQuestion').value = Math.min(end, maxId);
    document.getElementById('numQuestions').value = count;
    document.getElementById('randomSampling').checked = random;
}

/**
 * 開始測驗共用進入點
 */
function launchQuizWithQuestions(selectedQuestions) {
    const randomSample = document.getElementById('randomSampling').checked;
    const shuffleOpts = document.getElementById('shuffleOptions')?.checked;
    const selectedMode = document.querySelector('input[name="quizMode"]:checked')?.value || 'instant';
    quizMode = selectedMode;
    recordWrongEnabled = document.getElementById('recordWrongEnabled')?.checked ?? true;

    currentQuestions = selectedQuestions.map(question => {
        const hasFixedOptionOrder = question.options.some(
            opt => opt.image || /以上皆/.test(opt.text)
        );
        return {
            ...question,
            options: (shuffleOpts && !hasFixedOptionOrder)
                ? shuffleArray(question.options)
                : [...question.options]
        };
    });

    if (randomSample) {
        currentQuestions = shuffleArray(currentQuestions);
    }

    userAnswers = {};
    isSubmitted = false;
    questionStatus = {};

    document.getElementById('setupPanel').style.display = 'none';
    document.getElementById('wrongReviewPanel').style.display = 'none';
    const kbPanel = document.getElementById('knowledgePanel');
    if (kbPanel) kbPanel.style.display = 'none';
    document.getElementById('controlsPanel').style.display = 'block';
    document.getElementById('quizWrapper').style.display = 'block';
    document.getElementById('scoreContainer').style.display = 'none';

    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = quizMode === 'instant' ? '結束並結算成績' : '提交評分';
    }

    document.querySelector('.container').classList.remove('submitted');

    updateRecordTogglePill();
    renderProgressGrid();
    renderQuestions();
    updateProgressGrid();

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * 使用選定的參數開始測驗
 */
function startQuiz() {
    const maxId = questionBank.length;
    const startQ = parseInt(document.getElementById('startQuestion').value, 10);
    const endQ = parseInt(document.getElementById('endQuestion').value, 10);
    const numQ = parseInt(document.getElementById('numQuestions').value, 10);
    const randomSample = document.getElementById('randomSampling').checked;

    if (isNaN(startQ) || isNaN(endQ) || startQ < 1 || endQ > maxId || startQ > endQ) {
        alert(`請輸入有效的題目範圍 (1-${maxId})`);
        return;
    }

    const filteredQuestions = questionBank.filter(q => q.id >= startQ && q.id <= endQ);

    if (isNaN(numQ) || numQ < 1 || numQ > filteredQuestions.length) {
        alert(`題目數量必須在 1 到 ${filteredQuestions.length} 之間`);
        return;
    }

    let selectedQuestions;
    if (randomSample && numQ < filteredQuestions.length) {
        selectedQuestions = shuffleArray(filteredQuestions).slice(0, numQ);
    } else {
        selectedQuestions = filteredQuestions.slice(0, numQ);
    }

    launchQuizWithQuestions(selectedQuestions);
}

/**
 * 只刷錯題本
 */
function startWrongQuestionsQuiz() {
    const wrongIds = getWrongQuestionIds(1);
    if (wrongIds.length === 0) {
        alert('目前錯題紀錄是空的，先做一次測驗吧！');
        return;
    }
    const qMap = new Map(questionBank.map(q => [q.id, q]));
    const selectedQuestions = wrongIds.map(id => qMap.get(id)).filter(Boolean);
    launchQuizWithQuestions(selectedQuestions);
}

/**
 * 開啟錯題紀錄／高頻錯題檢視面板
 */
function openWrongReviewPanel() {
    document.getElementById('setupPanel').style.display = 'none';
    document.getElementById('controlsPanel').style.display = 'none';
    document.getElementById('quizWrapper').style.display = 'none';
    document.getElementById('scoreContainer').style.display = 'none';
    document.getElementById('wrongReviewPanel').style.display = 'block';

    renderWrongReviewList(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeWrongReviewPanel() {
    document.getElementById('wrongReviewPanel').style.display = 'none';
    document.getElementById('setupPanel').style.display = 'block';
    updateWrongBankButton();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * 單題移出錯題紀錄（誤按或已熟練時使用）
 */
function removeWrongQuestion(questionId) {
    const stats = getWrongStats();
    delete stats[String(questionId)];
    saveWrongStats(stats);
    updateWrongBankButton();
    renderWrongReviewList(currentReviewMinWrong);
}

function renderWrongReviewList(minWrongCount = 1) {
    currentReviewMinWrong = minWrongCount;

    const allBtn = document.getElementById('filterAllWrongBtn');
    const freqBtn = document.getElementById('filterFrequentWrongBtn');
    if (allBtn) allBtn.classList.toggle('active', minWrongCount === 1);
    if (freqBtn) freqBtn.classList.toggle('active', minWrongCount >= 2);

    const stats = getWrongStats();
    const allWrongIds = getWrongQuestionIds(1);
    const frequentIds = getWrongQuestionIds(2);
    const filteredIds = minWrongCount >= 2 ? frequentIds : allWrongIds;

    const summaryEl = document.getElementById('wrongReviewSummary');
    if (summaryEl) {
        summaryEl.textContent = `共累計 ${allWrongIds.length} 題曾答錯（其中錯 2 次以上高頻錯題：${frequentIds.length} 題），依錯誤次數由高到低排列`;
    }

    const practiceBtn = document.getElementById('practiceWrongFilteredBtn');
    if (practiceBtn) {
        practiceBtn.disabled = filteredIds.length === 0;
        practiceBtn.textContent = `只刷目前顯示題目 (${filteredIds.length})`;
    }

    const listEl = document.getElementById('wrongReviewList');
    if (!listEl) return;

    if (filteredIds.length === 0) {
        listEl.innerHTML = `<div class="wrong-review-empty">目前沒有符合條件的錯題紀錄。</div>`;
        return;
    }

    const qMap = new Map(questionBank.map(q => [q.id, q]));
    listEl.innerHTML = filteredIds.map(id => {
        const q = qMap.get(id);
        if (!q) return '';
        const rec = stats[String(id)] || { wrongCount: 1, correctCount: 0 };
        const imagesHtml = (q.images && q.images.length > 0)
            ? `<div class="question-images">${q.images.map((src, i) =>
                `<figure class="question-figure">
                    <img src="${src}" alt="題目圖示 ${i + 1}" class="question-img" loading="lazy">
                    ${q.images.length > 1 ? `<figcaption>圖 ${i + 1}</figcaption>` : ''}
                </figure>`
            ).join('')}</div>`
            : '';

        const optionsHtml = q.options.map((opt, idx) => `
            <li class="review-option ${opt.correct ? 'is-correct' : ''}">
                <span class="option-key">(${idx + 1})</span>
                ${opt.image
                    ? `<img src="${opt.image}" alt="選項圖示 ${idx + 1}" class="option-img" loading="lazy">`
                    : `<span>${opt.text}</span>`}
                ${opt.correct ? '<span class="correct-tag">正解</span>' : ''}
            </li>
        `).join('');

        return `
            <div class="wrong-review-card">
                <div class="wrong-review-card-top">
                    <div>
                        <span class="question-number">題庫編號：${q.id}</span>
                        <span class="question-type single" style="margin-left: 8px; margin-bottom: 0;">${q.category || ''}</span>
                    </div>
                    <div class="wrong-badges">
                        <span class="badge-wrong-count">錯 ${rec.wrongCount} 次</span>
                        ${rec.correctCount > 0 ? `<span class="badge-correct-count">曾答對 ${rec.correctCount} 次</span>` : ''}
                        <button type="button" class="btn-remove-wrong" onclick="removeWrongQuestion(${q.id})" title="將此題移出錯題紀錄">移出紀錄</button>
                    </div>
                </div>
                ${imagesHtml}
                <div class="question-stem" style="margin-top: 12px;">${q.stem}</div>
                <ul class="review-options">${optionsHtml}</ul>
            </div>
        `;
    }).join('');
}

function practiceFilteredWrong() {
    const ids = getWrongQuestionIds(currentReviewMinWrong);
    if (ids.length === 0) {
        alert('目前沒有符合條件的錯題可練習！');
        return;
    }
    const qMap = new Map(questionBank.map(q => [q.id, q]));
    const selectedQuestions = ids.map(id => qMap.get(id)).filter(Boolean);
    launchQuizWithQuestions(selectedQuestions);
}

function clearWrongStats() {
    if (!confirm('確定要清空所有錯題次數紀錄嗎？此動作無法復原。')) {
        return;
    }
    localStorage.removeItem(WRONG_STATS_KEY);
    localStorage.removeItem(LEGACY_WRONG_IDS_KEY);
    updateWrongBankButton();
    renderWrongReviewList(1);
}
