'use strict';

// ===== クイズデータ =====
const quizData = [
  {
    question: 'ラグビーユニオンで「トライ」が成立したとき、何点が入るか？',
    choices: ['3点', '4点', '5点', '7点'],
    answer: 2,
    explanation: 'トライは5点。その後のコンバージョンキック（ゴール）が成功するとさらに2点が加算されます。'
  },
  {
    question: 'ラグビーワールドカップが初めて開催されたのはいつ・どこか？',
    choices: ['1980年・イングランド', '1987年・ニュージーランド＆オーストラリア', '1991年・イングランド', '1995年・南アフリカ'],
    answer: 1,
    explanation: '第1回ラグビーワールドカップは1987年にニュージーランドとオーストラリアの共同開催で行われ、ニュージーランドが初代王者になりました。'
  },
  {
    question: 'ラグビー日本代表チームの公式ニックネームは何か？',
    choices: ['サムライジャパン', 'ジャパンXV', 'ブレイブ・ブロッサムズ', 'チェリーブロッサムズ'],
    answer: 2,
    explanation: '日本代表の愛称は「ブレイブ・ブロッサムズ（Brave Blossoms）」。桜のジャージと勇敢な戦いぶりを表しています。'
  },
  {
    question: 'スクラムハーフの主な役割として最も正しいものはどれか？',
    choices: [
      'スクラム最前列でバインドし相手を押し込む',
      'スクラムやラック・モールからボールを受け取りバックスに供給する',
      'キックオフやペナルティキックを蹴る専門役',
      'ラインアウトでジャンプしてボールを確保する'
    ],
    answer: 1,
    explanation: 'スクラムハーフ（SH）はフォワードとバックスをつなぐ司令塔。スクラム・ラック・モールからボールを素早くバックスへ配球するのが主な役割です。'
  },
  {
    question: '2019年のラグビーワールドカップで優勝した国はどこか？',
    choices: ['イングランド', 'ニュージーランド', '南アフリカ', 'オーストラリア'],
    answer: 2,
    explanation: '2019年大会（日本開催）は南アフリカが優勝。決勝でイングランドを32-12で下し、3度目の世界一に輝きました。'
  }
];

// ===== 状態管理 =====
let currentIndex = 0;
let score = 0;
let answered = false;
let results = [];

// ===== DOM取得 =====
const screenStart  = document.getElementById('screen-start');
const screenQuiz   = document.getElementById('screen-quiz');
const screenResult = document.getElementById('screen-result');

const btnStart     = document.getElementById('btn-start');
const btnNext      = document.getElementById('btn-next');
const btnRetry     = document.getElementById('btn-retry');

const progressBar    = document.getElementById('progress-bar');
const questionNumber = document.getElementById('question-number');
const scoreDisplay   = document.getElementById('score-display');
const questionText   = document.getElementById('question-text');
const choicesEl      = document.getElementById('choices');
const feedbackEl     = document.getElementById('feedback');

const resultIcon    = document.getElementById('result-icon');
const resultTitle   = document.getElementById('result-title');
const resultScore   = document.getElementById('result-score');
const resultMessage = document.getElementById('result-message');
const resultDetail  = document.getElementById('result-detail');

// ===== 画面切替 =====
function showScreen(screen) {
  [screenStart, screenQuiz, screenResult].forEach(s => s.classList.remove('active'));
  screen.classList.add('active');
}

// ===== クイズ初期化 =====
function initQuiz() {
  currentIndex = 0;
  score = 0;
  answered = false;
  results = [];
  showQuestion();
}

// ===== 問題表示 =====
function showQuestion() {
  answered = false;
  const q = quizData[currentIndex];
  const total = quizData.length;

  // プログレスバー
  progressBar.style.width = `${(currentIndex / total) * 100}%`;

  // メタ情報
  questionNumber.textContent = `問題 ${currentIndex + 1} / ${total}`;
  scoreDisplay.textContent   = `スコア: ${score}`;

  // 問題文
  questionText.textContent = q.question;

  // 選択肢
  choicesEl.innerHTML = '';
  q.choices.forEach((text, i) => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = `${['A', 'B', 'C', 'D'][i]}. ${text}`;
    btn.addEventListener('click', () => handleAnswer(i));
    choicesEl.appendChild(btn);
  });

  // フィードバック・次へボタン非表示
  feedbackEl.className = 'feedback hidden';
  feedbackEl.textContent = '';
  btnNext.classList.add('hidden');
}

// ===== 回答処理 =====
function handleAnswer(selectedIndex) {
  if (answered) return;
  answered = true;

  const q = quizData[currentIndex];
  const isCorrect = selectedIndex === q.answer;
  const buttons = choicesEl.querySelectorAll('.choice-btn');

  // 全ボタン無効化
  buttons.forEach(btn => (btn.disabled = true));

  // 正解・不正解の色付け
  buttons[selectedIndex].classList.add(isCorrect ? 'correct' : 'incorrect');
  if (!isCorrect) {
    buttons[q.answer].classList.add('reveal-correct');
  }

  // スコア更新
  if (isCorrect) score++;
  scoreDisplay.textContent = `スコア: ${score}`;

  // フィードバック表示
  feedbackEl.className = `feedback ${isCorrect ? 'correct' : 'incorrect'}`;
  feedbackEl.innerHTML = isCorrect
    ? `✅ 正解！　${q.explanation}`
    : `❌ 不正解… 正解は「${q.choices[q.answer]}」です。<br>${q.explanation}`;

  // 結果記録
  results.push({ question: q.question, isCorrect });

  // 次へボタン表示
  btnNext.classList.remove('hidden');
  btnNext.textContent = currentIndex < quizData.length - 1 ? '次の問題へ' : '結果を見る';
}

// ===== 次の問題 =====
btnNext.addEventListener('click', () => {
  currentIndex++;
  if (currentIndex < quizData.length) {
    showQuestion();
  } else {
    showResult();
  }
});

// ===== 結果表示 =====
function showResult() {
  const total = quizData.length;
  progressBar.style.width = '100%';

  // アイコン・タイトル
  const ratio = score / total;
  if (ratio === 1) {
    resultIcon.textContent = '🏆';
    resultTitle.textContent = '完璧！全問正解！';
    resultMessage.textContent = 'ラグビー博士ですね！素晴らしい結果です。';
  } else if (ratio >= 0.6) {
    resultIcon.textContent = '🏉';
    resultTitle.textContent = 'よくできました！';
    resultMessage.textContent = 'ラグビーの知識はかなりのものです。さらに上を目指しましょう！';
  } else {
    resultIcon.textContent = '📖';
    resultTitle.textContent = 'まだまだ伸びしろあり！';
    resultMessage.textContent = 'ラグビーをもっと楽しんで知識を深めていきましょう！';
  }

  resultScore.textContent = `${total}問中 ${score}問 正解`;

  // 問題別結果
  resultDetail.innerHTML = '';
  results.forEach((r, i) => {
    const item = document.createElement('div');
    item.className = 'result-item';
    item.innerHTML = `
      <span class="mark">${r.isCorrect ? '✅' : '❌'}</span>
      <span>問題${i + 1}：${r.question}</span>
    `;
    resultDetail.appendChild(item);
  });

  showScreen(screenResult);
}

// ===== イベント =====
btnStart.addEventListener('click', () => {
  showScreen(screenQuiz);
  initQuiz();
});

btnRetry.addEventListener('click', () => {
  showScreen(screenQuiz);
  initQuiz();
});
