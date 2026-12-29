const defaultTasks = [
  { id: 1, text: "Finaliser la documentation fonctionnelle", priority: "haute", date: "2026-12-30", done: true },
  { id: 2, text: "Exporter le planning Google Sheets en PDF", priority: "moyenne", date: "2026-12-31", done: false },
  { id: 3, text: "Déployer TaskFlow sur Netlify", priority: "haute", date: "2026-12-31", done: false },
  { id: 4, text: "Préparer le fichier LIENS_PROJET.txt", priority: "basse", date: "2027-01-02", done: false }
];

const defaultHabits = [
  { id: 1, text: "Réviser Git & GitHub (30 min)", streak: 5, done: true },
  { id: 2, text: "Avancer sur le projet S3", streak: 3, done: false },
  { id: 3, text: "Boire 2L d'eau", streak: 7, done: true }
];

let tasks = JSON.parse(localStorage.getItem("tf_tasks")) || defaultTasks;
let habits = JSON.parse(localStorage.getItem("tf_habits")) || defaultHabits;
let focusSessions = Number(localStorage.getItem("tf_sessions")) || 0;
let currentFilter = "all";
let searchQuery = "";

document.getElementById("todayDate").textContent = new Date().toLocaleDateString("fr-FR", {
  weekday: "short", day: "numeric", month: "long"
});

const themeToggle = document.getElementById("themeToggle");
if (localStorage.getItem("tf_theme") === "dark") {
  document.body.classList.add("dark");
  themeToggle.textContent = "Mode clair";
}
themeToggle.onclick = () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "Mode clair" : "Mode sombre";
  localStorage.setItem("tf_theme", isDark ? "dark" : "light");
};

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".view-section").forEach(v => v.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("view-" + btn.dataset.view).classList.add("active");
  });
});

function saveData() {
  localStorage.setItem("tf_tasks", JSON.stringify(tasks));
  localStorage.setItem("tf_habits", JSON.stringify(habits));
  localStorage.setItem("tf_sessions", String(focusSessions));
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const todo = total - done;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const habitsDone = habits.filter(h => h.done).length;

  document.getElementById("totalTasks").textContent = total;
  document.getElementById("doneTasks").textContent = done;
  document.getElementById("todoTasks").textContent = todo;
  document.getElementById("habitsRatio").textContent = `${habitsDone}/${habits.length}`;
  document.getElementById("progressText").textContent = `${pct}%`;
  document.getElementById("progressFill").style.width = `${pct}%`;
  document.getElementById("navTaskBadge").textContent = todo;
  document.getElementById("navHabitBadge").textContent = `${habitsDone}/${habits.length}`;
  document.getElementById("sessionsCount").textContent = focusSessions;
}

function buildTaskItem(task) {
  const li = document.createElement("li");
  li.className = "item" + (task.done ? " done" : "");
  const labelMap = { haute: "Haute", moyenne: "Moyenne", basse: "Basse" };
  const dateHtml = task.date ? `<span class="date-tag">Échéance : ${task.date}</span>` : "";
  li.innerHTML = `
    <div class="item-left">
      <span class="check-circle">✓</span>
      <div>
        <div class="item-title">${task.text}</div>
        <div class="meta">
          <span class="badge ${task.priority}">${labelMap[task.priority]}</span>
          ${dateHtml}
        </div>
      </div>
    </div>
    <button class="delete-btn" title="Supprimer">✕</button>
  `;
  li.querySelector(".item-left").onclick = () => {
    task.done = !task.done;
    saveData();
    renderAll();
  };
  li.querySelector(".delete-btn").onclick = () => {
    tasks = tasks.filter(t => t.id !== task.id);
    saveData();
    renderAll();
  };
  return li;
}

function buildHabitItem(habit) {
  const li = document.createElement("li");
  li.className = "item" + (habit.done ? " done" : "");
  li.innerHTML = `
    <div class="item-left">
      <span class="check-circle">✓</span>
      <div>
        <div class="item-title">${habit.text}</div>
        <div class="meta">
          <span class="badge streak">Série : ${habit.streak} j</span>
        </div>
      </div>
    </div>
    <button class="delete-btn" title="Supprimer">✕</button>
  `;
  li.querySelector(".item-left").onclick = () => {
    habit.done = !habit.done;
    habit.streak = habit.done ? habit.streak + 1 : Math.max(0, habit.streak - 1);
    saveData();
    renderAll();
  };
  li.querySelector(".delete-btn").onclick = () => {
    habits = habits.filter(h => h.id !== habit.id);
    saveData();
    renderAll();
  };
  return li;
}

function renderAll() {
  const filtered = tasks.filter(t => {
    const matchFilter =
      currentFilter === "all" ||
      (currentFilter === "todo" && !t.done) ||
      (currentFilter === "done" && t.done);
    const matchSearch = t.text.toLowerCase().includes(searchQuery.toLowerCase());
    return matchFilter && matchSearch;
  });

  [document.getElementById("taskList"), document.getElementById("dashboardTaskList")].forEach(list => {
    list.innerHTML = "";
    if (!filtered.length) {
      list.innerHTML = '<li class="empty-msg">Aucune tâche trouvée.</li>';
      return;
    }
    filtered.forEach(t => list.appendChild(buildTaskItem(t)));
  });

  [document.getElementById("habitList"), document.getElementById("dashboardHabitList")].forEach(list => {
    list.innerHTML = "";
    if (!habits.length) {
      list.innerHTML = '<li class="empty-msg">Ajoutez votre première habitude.</li>';
      return;
    }
    habits.forEach(h => list.appendChild(buildHabitItem(h)));
  });

  updateStats();
}

document.getElementById("taskForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("taskInput");
  const text = input.value.trim();
  if (!text) return;
  tasks.unshift({
    id: Date.now(),
    text,
    priority: document.getElementById("priorityInput").value,
    date: document.getElementById("dateInput").value,
    done: false
  });
  input.value = "";
  saveData();
  renderAll();
});

document.getElementById("habitForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("habitInput");
  const text = input.value.trim();
  if (!text) return;
  habits.push({ id: Date.now(), text, streak: 0, done: false });
  input.value = "";
  saveData();
  renderAll();
});

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    document.querySelectorAll(".filter-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.filter === currentFilter);
    });
    renderAll();
  });
});

document.getElementById("searchInput").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderAll();
});

let timerSeconds = 25 * 60;
let timerInterval = null;
const timerDisplay = document.getElementById("timerDisplay");

function updateTimerUI() {
  const m = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const s = String(timerSeconds % 60).padStart(2, "0");
  timerDisplay.textContent = `${m}:${s}`;
}

document.getElementById("startTimerBtn").onclick = () => {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (timerSeconds > 0) {
      timerSeconds--;
      updateTimerUI();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      focusSessions++;
      saveData();
      updateStats();
      alert("Session Focus terminée !");
      timerSeconds = 25 * 60;
      updateTimerUI();
    }
  }, 1000);
};

document.getElementById("pauseTimerBtn").onclick = () => {
  clearInterval(timerInterval);
  timerInterval = null;
};

document.getElementById("resetTimerBtn").onclick = () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timerSeconds = 25 * 60;
  updateTimerUI();
};

renderAll();