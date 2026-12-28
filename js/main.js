// 台灣汽車駕照筆試刷題系統 - 主程式入口

/**
 * 當 DOM 載入完成時初始化應用程式
 */
document.addEventListener('DOMContentLoaded', function () {
    const submitBtn = document.getElementById('submitBtn');
    const homeBtn = document.getElementById('homeBtn');

    if (submitBtn) {
        submitBtn.addEventListener('click', submitQuiz);
    }

    if (homeBtn) {
        homeBtn.addEventListener('click', goHome);
    }

    const maxId = questionBank.length;
    ['startQuestion', 'endQuestion', 'numQuestions'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.max = maxId;
    });

    updateWrongBankButton();
    console.log(`Loaded ${questionBank.length} questions`);
});
