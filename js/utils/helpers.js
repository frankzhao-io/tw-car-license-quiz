// SAP MM 英語練習應用程式 - 工具函數

/**
 * 使用 Fisher-Yates 演算法隨機打亂陣列
 * @param {Array} array - 要打亂的陣列
 * @returns {Array} - 新的已打亂陣列
 */
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}
