 []; // 清空題// 全域變數
let table; // 用於儲存載入的 CSV 資料
let allQuestions = []; // 儲存所有問題物件的陣列
let quizQuestions = []; // 儲存本次測驗的四個問題
let currentQuestionIndex = 0; // 當前問題索引 (0 到 3)
let score = 0; // 總得分
let appState = 'START'; // 應用程式狀態: 'START', 'QUIZ', 'RESULT'

const TOTAL_QUESTIONS = 4; // 每次測驗的題目數

// ----------------------
// 載入資料
// ----------------------
function preload() {
  // 載入 'assets' 資料夾中的 questions.csv 檔案
  // 'csv' 告訴 p5.js 這是 CSV 格式
  // 'header' 告訴 p5.js 第一列是標題
  table = loadTable('questions.csv', 'csv', 'header');
}

// ----------------------
// 程式初始化
// ----------------------
function setup() {
  createCanvas(800, 600);
  textAlign(CENTER, CENTER);
  textSize(24);

  // 將表格資料轉換為更容易操作的物件陣列
  for (let r = 0; r < table.getRowCount(); r++) {
    allQuestions.push({
      question: table.getString(r, 'question'),
      options: {
        A: table.getString(r, 'optionA'),
        B: table.getString(r, 'optionB'),
        C: table.getString(r, 'optionC'),
      },
      correct: table.getString(r, 'correct'),
      answered: false, // 是否已回答
      userAnswer: null // 使用者的答案
    });
  }

  // 初始化測驗 (在 setup 結束時進入 'START' 狀態)
}

// ----------------------
// 主繪圖迴圈
// ----------------------
function draw() {
  background(220);

  // 根據應用程式狀態繪製不同畫面
  if (appState === 'START') {
    drawStartScreen();
  } else if (appState === 'QUIZ') {
    drawQuizScreen();
  } else if (appState === 'RESULT') {
    drawResultScreen();
  }
}

// ----------------------
// 畫面繪製函式
// ----------------------

function drawStartScreen() {
  fill(50);
  textSize(40);
  text('歡迎參加 p5.js 測驗！', width / 2, height / 3);
  textSize(24);
  text(`本次測驗共 ${TOTAL_QUESTIONS} 題`, width / 2, height / 2);
  fill(0, 150, 255);
  rect(width / 2 - 100, height * 2 / 3, 200, 50, 10); // 按鈕背景
  fill(255);
  text('開始測驗 (點擊)', width / 2, height * 2 / 3 + 25);
}

function drawQuizScreen() {
  let q = quizQuestions[currentQuestionIndex];
  if (!q) return; // 安全檢查

  fill(50);
  textSize(28);
  text(`第 ${currentQuestionIndex + 1} 題 / 共 ${TOTAL_QUESTIONS} 題`, width / 2, 50);

  textSize(32);
  // 顯示問題
  text(q.question, width / 2, 150);

  textSize(24);
  let options = ['A', 'B', 'C'];
  let yPos = 300;
  let buttonWidth = 400;
  let buttonHeight = 60;

  options.forEach((key, index) => {
    let x = width / 2 - buttonWidth / 2;
    let y = yPos + index * (buttonHeight + 20);

    // 繪製按鈕
    let btnColor = color(100); // 預設顏色
    if (q.answered) {
      // 顯示回饋
      if (key === q.correct) {
        btnColor = color(0, 200, 0); // 正確答案顯示綠色
      } else if (key === q.userAnswer && key !== q.correct) {
        btnColor = color(200, 0, 0); // 錯誤選擇顯示紅色
      }
    } else {
      // 互動效果：滑鼠懸停變色
      if (mouseX > x && mouseX < x + buttonWidth && mouseY > y && mouseY < y + buttonHeight) {
        btnColor = color(150);
      }
    }

    fill(btnColor);
    rect(x, y, buttonWidth, buttonHeight, 10);
    
    fill(255);
    // 顯示選項內容
    text(`${key}. ${q.options[key]}`, width / 2, y + buttonHeight / 2);
  });
  
  // 答題後顯示「下一題」按鈕
  if (q.answered) {
    let nextBtnX = width / 2 - 100;
    let nextBtnY = height - 80;
    let nextBtnW = 200;
    let nextBtnH = 50;

    fill(0, 150, 255);
    rect(nextBtnX, nextBtnY, nextBtnW, nextBtnH, 10);
    fill(255);
    text('下一題 (點擊)', width / 2, nextBtnY + nextBtnH / 2);
  }
}

function drawResultScreen() {
  let resultPercentage = (score / TOTAL_QUESTIONS) * 100;
  let feedback = '';

  if (resultPercentage === 100) {
    feedback = '滿分！您真是太厲害了！🎉';
  } else if (resultPercentage >= 75) {
    feedback = '表現優異！繼續保持！👍';
  } else if (resultPercentage >= 50) {
    feedback = '還不錯，再努力一點！💪';
  } else {
    feedback = '再多複習一下吧！您一定可以進步的！🙏';
  }

  fill(50);
  textSize(40);
  text('測驗結束！', width / 2, height / 4);

  textSize(50);
  fill(0, 150, 255);
  text(`您的成績: ${score} / ${TOTAL_QUESTIONS}`, width / 2, height / 2.5);

  textSize(28);
  fill(50);
  text(feedback, width / 2, height / 1.8);

  // 重來按鈕
  fill(0, 150, 255);
  rect(width / 2 - 100, height * 2 / 3, 200, 50, 10);
  fill(255);
  text('重新測驗 (點擊)', width / 2, height * 2 / 3 + 25);
}


// ----------------------
// 互動處理
// ----------------------

function mousePressed() {
  if (appState === 'START') {
    // 點擊「開始測驗」按鈕
    if (mouseX > width / 2 - 100 && mouseX < width / 2 + 100 &&
        mouseY > height * 2 / 3 && mouseY < height * 2 / 3 + 50) {
      startQuiz();
    }
  } else if (appState === 'QUIZ') {
    handleQuizClick();
  } else if (appState === 'RESULT') {
    // 點擊「重新測驗」按鈕
    if (mouseX > width / 2 - 100 && mouseX < width / 2 + 100 &&
        mouseY > height * 2 / 3 && mouseY < height * 2 / 3 + 50) {
      appState = 'START';
      resetQuiz();
    }
  }
}

function handleQuizClick() {
  let q = quizQuestions[currentQuestionIndex];
  let buttonWidth = 400;
  let buttonHeight = 60;
  let yPos = 300;
  let options = ['A', 'B', 'C'];

  // 處理選項點擊
  if (!q.answered) {
    options.forEach((key, index) => {
      let x = width / 2 - buttonWidth / 2;
      let y = yPos + index * (buttonHeight + 20);

      if (mouseX > x && mouseX < x + buttonWidth && mouseY > y && mouseY < y + buttonHeight) {
        q.userAnswer = key;
        q.answered = true;
        if (key === q.correct) {
          score++;
        }
        // 延遲一點點時間，讓使用者看到答案回饋
        // 這裡我們只設定 answered=true，繪圖函數會立即顯示顏色
      }
    });
  }
  
  // 處理「下一題」按鈕點擊
  if (q.answered) {
    let nextBtnX = width / 2 - 100;
    let nextBtnY = height - 80;
    let nextBtnW = 200;
    let nextBtnH = 50;

    if (mouseX > nextBtnX && mouseX < nextBtnX + nextBtnW && 
        mouseY > nextBtnY && mouseY < nextBtnY + nextBtnH) {
      nextQuestion();
    }
  }
}


// ----------------------
// 測驗流程控制
// ----------------------

function startQuiz() {
  // 1. 亂數抽出題目
  shuffleAndSelectQuestions();
  
  // 2. 重設分數和索引
  score = 0;
  currentQuestionIndex = 0;
  
  // 3. 進入測驗狀態
  appState = 'QUIZ';
}

function shuffleAndSelectQuestions() {
  // 複製所有問題
  let availableQuestions = [...allQuestions]; 
  quizQuestions = [];

  // 亂數抽取 TOTAL_QUESTIONS 題
  for (let i = 0; i < TOTAL_QUESTIONS && availableQuestions.length > 0; i++) {
    let randomIndex = floor(random(availableQuestions.length));
    let selectedQuestion = availableQuestions.splice(randomIndex, 1)[0]; // 移除並取得被選中的題目
    
    // 重設題目狀態
    selectedQuestion.answered = false;
    selectedQuestion.userAnswer = null;
    
    quizQuestions.push(selectedQuestion);
  }
  
  if (quizQuestions.length < TOTAL_QUESTIONS) {
    console.warn(`題庫不足 ${TOTAL_QUESTIONS} 題！實際抽出 ${quizQuestions.length} 題。`);
  }
}

function nextQuestion() {
  currentQuestionIndex++;
  if (currentQuestionIndex >= TOTAL_QUESTIONS) {
    // 測驗結束
    appState = 'RESULT';
  }
}

function resetQuiz() {
  score = 0;
  currentQuestionIndex = 0;
  quizQuestions =目
}