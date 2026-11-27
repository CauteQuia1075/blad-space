// Claves para guardar datos en el navegador
const STORAGE_KEYS = {
  transactions: "blad_space_transactions",
  tasks: "blad_space_tasks",
};

// Estado inicial cargado desde localStorage
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEYS.transactions)) || [];
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks)) || [];
let currentTaskFilter = "all";

// Referencias al DOM
const dateBadge = document.getElementById("current-date");
const balanceTotalEl = document.getElementById("balance-total");
const incomeTotalEl = document.getElementById("income-total");
const expenseTotalEl = document.getElementById("expense-total");
const tasksPendingEl = document.getElementById("tasks-pending");

const financeForm = document.getElementById("finance-form");
const txDescInput = document.getElementById("tx-desc");
const txAmountInput = document.getElementById("tx-amount");
const txTypeSelect = document.getElementById("tx-type");
const txListEl = document.getElementById("tx-list");

const taskForm = document.getElementById("task-form");
const taskTitleInput = document.getElementById("task-title");
const taskPrioritySelect = document.getElementById("task-priority");
const taskListEl = document.getElementById("task-list");
const filterButtons = document.querySelectorAll(".filter-btn");

// Utilidades
function formatMoney(value) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function saveData() {
  localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
}

// Mostrar fecha actual
function renderDate() {
  const today = new Date();
  dateBadge.textContent = today.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

// --- MÓDULO DE FINANZAS ---
function renderFinances() {
  let income = 0;
  let expense = 0;

  transactions.forEach((tx) => {
    if (tx.type === "income") income += tx.amount;
    else expense += tx.amount;
  });

  const balance = income - expense;

  balanceTotalEl.textContent = formatMoney(balance);
  balanceTotalEl.className = `stat-value ${balance < 0 ? "negative" : ""}`;
  incomeTotalEl.textContent = formatMoney(income);
  expenseTotalEl.textContent = formatMoney(expense);

  if (transactions.length === 0) {
    txListEl.innerHTML = `<li class="empty-state">Aún no hay movimientos registrados.</li>`;
    return;
  }

  txListEl.innerHTML = transactions
    .map(
      (tx) => `
      <li class="list-item">
        <div class="item-text">
          <span class="item-title">${escapeHtml(tx.desc)}</span>
          <span class="item-meta">${tx.date}</span>
        </div>
        <div class="item-actions">
          <span class="tx-amount ${tx.type === "income" ? "positive" : "negative"}">
            ${tx.type === "income" ? "+" : "-"}${formatMoney(tx.amount)}
          </span>
          <button class="delete-btn" onclick="deleteTransaction(${tx.id})" title="Eliminar">✕</button>
        </div>
      </li>
    `
    )
    .join("");
}

financeForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const desc = txDescInput.value.trim();
  const amount = parseFloat(txAmountInput.value);
  const type = txTypeSelect.value;

  if (!desc || isNaN(amount) || amount <= 0) return;

  transactions.unshift({
    id: Date.now(),
    desc,
    amount,
    type,
    date: new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "short" }),
  });

  saveData();
  renderFinances();
  financeForm.reset();
  txDescInput.focus();
});

window.deleteTransaction = function (id) {
  transactions = transactions.filter((tx) => tx.id !== id);
  saveData();
  renderFinances();
};

// --- MÓDULO DE TAREAS ---
function renderTasks() {
  const pendingCount = tasks.filter((t) => !t.done).length;
  tasksPendingEl.textContent = pendingCount;

  const filteredTasks = tasks.filter((task) => {
    if (currentTaskFilter === "pending") return !task.done;
    if (currentTaskFilter === "done") return task.done;
    return true;
  });

  if (filteredTasks.length === 0) {
    taskListEl.innerHTML = `<li class="empty-state">No hay tareas en esta vista.</li>`;
    return;
  }

  taskListEl.innerHTML = filteredTasks
    .map(
      (task) => `
      <li class="list-item ${task.done ? "task-done" : ""}">
        <div class="item-main">
          <input
            type="checkbox"
            class="task-checkbox"
            ${task.done ? "checked" : ""}
            onchange="toggleTask(${task.id})"
          />
          <div class="item-text">
            <span class="item-title">${escapeHtml(task.title)}</span>
          </div>
        </div>
        <div class="item-actions">
          <span class="badge badge-${task.priority}">${task.priority}</span>
          <button class="delete-btn" onclick="deleteTask(${task.id})" title="Eliminar">✕</button>
        </div>
      </li>
    `
    )
    .join("");
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = taskTitleInput.value.trim();
  const priority = taskPrioritySelect.value;

  if (!title) return;

  tasks.unshift({
    id: Date.now(),
    title,
    priority,
    done: false,
  });

  saveData();
  renderTasks();
  taskForm.reset();
  taskTitleInput.focus();
});

window.toggleTask = function (id) {
  tasks = tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
  saveData();
  renderTasks();
};

window.deleteTask = function (id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveData();
  renderTasks();
};

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentTaskFilter = btn.dataset.filter;
    renderTasks();
  });
});

// Inicializar aplicación
renderDate();
renderFinances();
renderTasks();