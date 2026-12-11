const KEY = "flashcards";

const defaultCards = [
  { question: "What does HTML stand for?", answer: "HyperText Markup Language" },
  { question: "What is CSS used for?", answer: "Styling web pages" },
  { question: "Which keyword declares a constant in JavaScript?", answer: "const" }
];

const $ = id => document.getElementById(id);

let cards = loadCards();
let index = 0;
let showingAnswer = false;
let editIndex = null;

function loadCards() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) return saved;
  } catch (e) {}
  return [...defaultCards];
}

function saveCards() {
  try {
    localStorage.setItem(KEY, JSON.stringify(cards));
  } catch (e) {}
}

function render() {
  const card = cards[index];
  const empty = !card;

  $("counter").textContent = empty ? "No cards" : `Card ${index + 1} of ${cards.length}`;
  $("side").textContent = showingAnswer ? "Answer" : "Question";
  $("text").textContent = empty
    ? "Add your first flashcard below."
    : showingAnswer ? card.answer : card.question;
  $("show").textContent = showingAnswer ? "Show Question" : "Show Answer";
  $("card").classList.toggle("back", showingAnswer);

  $("show").disabled = $("edit").disabled = $("delete").disabled = empty;
  $("prev").disabled = $("next").disabled = cards.length < 2;
}

function move(step) {
  index = (index + step + cards.length) % cards.length;
  showingAnswer = false;
  render();
}

function resetForm() {
  editIndex = null;
  $("form").reset();
  $("formTitle").textContent = "Add Flashcard";
  $("save").textContent = "Add Card";
  $("cancel").hidden = true;
}

$("show").onclick = () => {
  showingAnswer = !showingAnswer;
  render();
};

$("prev").onclick = () => move(-1);
$("next").onclick = () => move(1);
$("cancel").onclick = resetForm;

$("edit").onclick = () => {
  editIndex = index;
  $("question").value = cards[index].question;
  $("answer").value = cards[index].answer;
  $("formTitle").textContent = `Edit Card ${index + 1}`;
  $("save").textContent = "Save Changes";
  $("cancel").hidden = false;
  $("question").focus();
};

$("delete").onclick = () => {
  if (!confirm("Delete this card?")) return;
  cards.splice(index, 1);
  index = Math.max(0, Math.min(index, cards.length - 1));
  showingAnswer = false;
  resetForm();
  saveCards();
  render();
};

$("form").onsubmit = event => {
  event.preventDefault();
  const question = $("question").value.trim();
  const answer = $("answer").value.trim();
  if (!question || !answer) return;

  if (editIndex === null) {
    cards.push({ question, answer });
    index = cards.length - 1;
  } else {
    cards[editIndex] = { question, answer };
    index = editIndex;
  }

  showingAnswer = false;
  resetForm();
  saveCards();
  render();
};

render();
