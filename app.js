const defaults = [
  { id: 1, subject: "소프트웨어 설계", question: "UML에서 시스템의 정적 구조를 나타내는 다이어그램은?", choices: "클래스 다이어그램", answer: "클래스 다이어그램", difficulty: "중", date: "오늘, 오전 10:24" },
  { id: 2, subject: "데이터베이스 구축", question: "트랜잭션의 원자성을 보장하는 속성은?", choices: "Atomicity", answer: "Atomicity (원자성)", difficulty: "하", date: "오늘, 오전 9:42" },
  { id: 3, subject: "소프트웨어 개발", question: "화이트박스 테스트 기법 중 기초 경로 검사는?", choices: "McCabe 순환 복잡도", answer: "McCabe의 순환 복잡도를 이용한 기초 경로 검사", difficulty: "상", date: "어제, 오후 4:18" },
  { id: 4, subject: "정보 시스템 구축", question: "네트워크 계층에서 최적 경로를 결정하는 프로토콜은?", choices: "라우팅 프로토콜", answer: "라우팅 프로토콜 (OSPF, RIP 등)", difficulty: "중", date: "어제, 오전 11:05" }
];

let questions = JSON.parse(localStorage.getItem("wrongNoteQuestions") || "null") || defaults;
let reviewIndex = 0;
let reviewCount = Number(localStorage.getItem("wrongNoteReviewCount") || 17);

const $ = (selector) => document.querySelector(selector);
const list = $("#question-list");

function save() {
  localStorage.setItem("wrongNoteQuestions", JSON.stringify(questions));
}

function subjectCode(subject) {
  return { "소프트웨어 설계": "설", "데이터베이스 구축": "DB", "소프트웨어 개발": "개", "정보 시스템 구축": "시" }[subject] || "오";
}

function difficultyClass(level) {
  return level === "하" ? "low" : level === "상" ? "high" : "mid";
}

function render() {
  const term = $("#search").value.trim();
  const category = $("#category-filter").value;
  const filtered = questions.filter((q) =>
    (category === "all" || q.subject === category) &&
    (!term || q.question.includes(term) || q.subject.includes(term))
  );

  list.innerHTML = filtered.length ? filtered.map((q) => `
    <article class="question-row">
      <div class="subject-icon">${subjectCode(q.subject)}</div>
      <div class="question-info">
        <strong>${escapeHtml(q.question)}</strong>
        <span>${escapeHtml(q.subject)} · ${escapeHtml(q.date)}</span>
      </div>
      <span class="difficulty ${difficultyClass(q.difficulty)}">${q.difficulty}</span>
      <button class="more-btn" aria-label="문제 메뉴" data-id="${q.id}">•••</button>
    </article>
  `).join("") : `<div style="height:220px;display:grid;place-items:center;color:#9aa3af;font-size:11px;">검색 결과가 없습니다.</div>`;

  $("#weekly-count").textContent = String(questions.length + 8);
  updateReview();
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function updateReview() {
  const remaining = Math.max(0, 25 - reviewCount);
  const percent = Math.round((reviewCount / 25) * 100);
  $("#completed-count").textContent = reviewCount;
  $("#remaining-count").textContent = remaining;
  $("#ring-value").textContent = `${percent}%`;
  $("#review-ring").style.setProperty("--value", percent);
  $("#review-count").textContent = String(reviewCount + 11);
}

function setDate() {
  const now = new Date();
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  $("#today-date").textContent = `${now.getFullYear()}년 ${now.getMonth()+1}월 ${now.getDate()}일 (${days[now.getDay()]})`;
}

$("#open-add").addEventListener("click", () => $("#add-dialog").showModal());
$("#close-add").addEventListener("click", () => $("#add-dialog").close());
$("#cancel-add").addEventListener("click", () => $("#add-dialog").close());

$("#add-form").addEventListener("submit", (event) => {
  event.preventDefault();
  questions.unshift({
    id: Date.now(),
    subject: $("#subject-input").value,
    question: $("#question-input").value.trim(),
    choices: $("#choices-input").value.trim(),
    answer: $("#answer-input").value.trim() || "정답 메모가 없습니다.",
    difficulty: $("#difficulty-input").value,
    date: "방금 전"
  });
  save();
  event.currentTarget.reset();
  $("#difficulty-input").value = "중";
  $("#add-dialog").close();
  render();
});

$("#search").addEventListener("input", render);
$("#category-filter").addEventListener("change", render);
$("#view-all").addEventListener("click", () => {
  $("#category-filter").value = "all";
  $("#search").value = "";
  render();
  document.querySelector('[data-view="list"]').click();
});

document.querySelectorAll(".nav-item").forEach((item) => item.addEventListener("click", () => {
  document.querySelectorAll(".nav-item").forEach((nav) => nav.classList.remove("active"));
  item.classList.add("active");
  const view = item.dataset.view;
  $("#page-title").textContent = view === "dashboard" ? "대시보드" : view === "list" ? "오답 목록" : "복습하기";
  if (view === "review") $("#review-dialog").showModal();
}));

$("#start-review").addEventListener("click", () => {
  if (!questions.length) return;
  reviewIndex = 0;
  showReview();
});

function showReview() {
  const q = questions[reviewIndex % questions.length];
  $("#review-subject").textContent = q.subject;
  $("#review-question").textContent = q.question;
  $("#review-answer").textContent = q.answer;
  $("#review-answer").classList.remove("show");
  $("#review-progress-bar").style.width = `${((reviewIndex + 1) / questions.length) * 100}%`;
  $("#review-dialog").showModal();
}

$("#review-question").addEventListener("click", () => $("#review-answer").classList.toggle("show"));
$("#close-review").addEventListener("click", () => $("#review-dialog").close());
$("#mastered-btn").addEventListener("click", () => {
  reviewCount = Math.min(25, reviewCount + 1);
  localStorage.setItem("wrongNoteReviewCount", String(reviewCount));
  updateReview();
  reviewIndex++;
  if (reviewIndex >= questions.length) {
    $("#review-dialog").close();
  } else showReview();
});
$("#retry-btn").addEventListener("click", () => {
  $("#review-answer").classList.toggle("show");
});

setDate();
render();
