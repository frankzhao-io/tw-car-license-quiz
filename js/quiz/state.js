// 台灣汽車駕照筆試刷題系統 - 全域狀態管理

// 當前測驗題目
let currentQuestions = [];

// 使用者答案儲存 (題目ID -> 選中的選項鍵值陣列)
let userAnswers = {};

// 測驗提交狀態
let isSubmitted = false;

// 題目狀態追蹤 (題目ID -> 'correct' | 'incorrect')
let questionStatus = {};

// 作答模式: 'instant' (即答即評) | 'exam' (交卷統一評分)
let quizMode = 'instant';

// 是否將錯題納入錯題紀錄
let recordWrongEnabled = true;
