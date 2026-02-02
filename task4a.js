let appData = {}; 
let activeDate = null;
let editTaskId = null;

lucide.createIcons();

function openCalendar() {
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    const date = new Date();
    const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

    for (let i = 1; i <= daysInMonth; i++) {
        const d = new Date(date.getFullYear(), date.getMonth(), i);
        const cell = document.createElement('div');
        cell.className = `date-cell ${d.getDay() === 0 ? 'sun' : ''}`;
        cell.innerText = i;
        cell.onclick = () => initWorkspace(d.toDateString());
        grid.appendChild(cell);
    }
    document.getElementById('calendarModal').classList.remove('hidden');
}

function initWorkspace(dateStr) {
    closeModal('calendarModal');
    document.getElementById('hero').style.display = 'none';
    
    if (!appData[dateStr]) {
        appData[dateStr] = [];
        const row = document.createElement('div');
        row.className = 'date-row p-8 bg-white rounded-[40px] shadow-sm border border-slate-100 animate-pop mb-10';
        row.id = `row-${dateStr}`;
        row.innerHTML = `
            <div class="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h2 class="text-3xl font-black text-slate-800">${dateStr}</h2>
                    <button onclick="triggerTaskModal('${dateStr}')" class="text-indigo-600 font-extrabold text-sm mt-2 hover:opacity-70 transition-opacity flex items-center gap-1">
                        <i data-lucide="plus-circle" class="w-4 h-4"></i> ADD NEW TASK
                    </button>
                </div>
                <div id="stars-${dateStr}" class="flex gap-2 text-slate-200">
                    <i data-lucide="star"></i><i data-lucide="star"></i><i data-lucide="star"></i>
                </div>
            </div>
            <div id="tasks-${dateStr}" class="flex flex-wrap gap-6"></div>
        `;
        document.getElementById('workspace').appendChild(row);
        lucide.createIcons();
    }
}

function triggerTaskModal(dateStr, taskId = null) {
    activeDate = dateStr;
    editTaskId = taskId;
    const modal = document.getElementById('taskModal');
    const title = document.getElementById('modalTitle');
    const subtitle = document.getElementById('modalSubtitle');

    // Always reset time to 00:00 for new tasks
    document.getElementById('taskName').value = "";
    document.getElementById('startTime').value = "00:00";
    document.getElementById('endTime').value = "00:00";

    if (taskId) {
        const task = appData[dateStr].find(t => t.id === taskId);
        title.innerText = "Edit Task Info";
        subtitle.classList.remove('hidden');
        document.getElementById('taskName').value = task.name;
        document.getElementById('startTime').value = task.start;
        document.getElementById('endTime').value = task.end;
    } else {
        title.innerText = "New Task";
        subtitle.classList.add('hidden');
    }
    modal.classList.remove('hidden');
}

function saveTask() {
    const name = document.getElementById('taskName').value;
    const start = document.getElementById('startTime').value;
    const end = document.getElementById('endTime').value;

    if (!name) return alert("Please enter a task name.");

    if (editTaskId) {
        const task = appData[activeDate].find(t => t.id === editTaskId);
        task.name = name; task.start = start; task.end = end;
        showToast("Updated Successfully! ✨");
    } else {
        appData[activeDate].push({ id: Date.now(), name, start, end, completed: false });
    }

    renderTasks(activeDate);
    closeModal('taskModal');
    editTaskId = null;
}

function renderTasks(dateStr) {
    const container = document.getElementById(`tasks-${dateStr}`);
    container.innerHTML = '';

    appData[dateStr].forEach(task => {
        const card = document.createElement('div');
        card.className = `task-box animate-pop ${task.completed ? 'completed' : ''}`;
        card.innerHTML = `
            <div class="menu-container">
                <div class="menu-dots" onclick="toggleMenu(event, ${task.id})">
                    <i data-lucide="more-vertical" class="w-5 h-5"></i>
                </div>
                <div id="menu-${task.id}" class="dropdown-menu">
                    <button onclick="triggerTaskModal('${dateStr}', ${task.id})">Rename / Edit</button>
                    <button class="del-text" onclick="deleteTask('${dateStr}', ${task.id})">Delete Task</button>
                </div>
            </div>
            <div onclick="toggleTask('${dateStr}', ${task.id})">
                <h4 class="text-xl font-extrabold pr-8 ${task.completed ? 'line-through opacity-50' : 'text-slate-800'}">${task.name}</h4>
                <div class="mt-6 flex items-center font-bold text-xs text-slate-400">
                    <i data-lucide="clock" class="w-3 h-3 mr-2"></i> ${task.start} — ${task.end}
                </div>
            </div>
        `;
        container.appendChild(card);
    });
    lucide.createIcons();
    updateStars(dateStr);
}

function toggleMenu(e, id) {
    e.stopPropagation();
    const menu = document.getElementById(`menu-${id}`);
    document.querySelectorAll('.dropdown-menu').forEach(m => {
        if (m !== menu) m.style.display = 'none';
    });
    menu.style.display = (menu.style.display === 'block') ? 'none' : 'block';
}

function deleteTask(dateStr, id) {
    appData[dateStr] = appData[dateStr].filter(t => t.id !== id);
    renderTasks(dateStr);
}

function toggleTask(dateStr, id) {
    const task = appData[dateStr].find(t => t.id === id);
    task.completed = !task.completed;
    if (task.completed) showToast("Yes... Move on! 🚀");
    renderTasks(dateStr);
}

function updateStars(dateStr) {
    const tasks = appData[dateStr];
    const done = tasks.filter(t => t.completed).length;
    const ratio = tasks.length > 0 ? (done / tasks.length) : 0;
    const stars = document.getElementById(`stars-${dateStr}`).querySelectorAll('svg');

    stars.forEach((s, i) => {
        const glow = (ratio >= 1 || (ratio >= 0.6 && i < 2) || (ratio >= 0.1 && i < 1));
        s.style.fill = glow ? "#fbbf24" : "none";
        s.style.stroke = glow ? "#fbbf24" : "#e2e8f0";
    });

    if (done === tasks.length && tasks.length > 0) {
        setTimeout(() => showToast("You did itttt! 🎉"), 300);
    }
}

function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = "fixed top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-8 py-3 rounded-full font-bold animate-pop z-[2000]";
    toast.innerText = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}

function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

// Close menus on outside click
window.onclick = () => document.querySelectorAll('.dropdown-menu').forEach(m => m.style.display = 'none');