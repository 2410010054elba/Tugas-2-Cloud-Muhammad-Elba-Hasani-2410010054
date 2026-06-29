const form = document.getElementById('todo-form');
const input = document.getElementById('task-input');
const list = document.getElementById('todo-list');
const statusMsg = document.getElementById('status-msg');

async function fetchTodos() {
  try {
    const res = await fetch('/api/todos');
    const todos = await res.json();
    renderTodos(todos);
    statusMsg.textContent = `Terhubung ke server & database ✅ (${todos.length} tugas)`;
  } catch (err) {
    statusMsg.textContent = 'Gagal terhubung ke server ❌';
  }
}

function renderTodos(todos) {
  list.innerHTML = '';
  todos.forEach((todo) => {
    const li = document.createElement('li');
    if (todo.is_done) li.classList.add('done');

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = todo.task;
    span.addEventListener('click', () => toggleDone(todo));

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Hapus';
    delBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.appendChild(span);
    li.appendChild(delBtn);
    list.appendChild(li);
  });
}

async function toggleDone(todo) {
  await fetch(`/api/todos/${todo.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ is_done: !todo.is_done }),
  });
  fetchTodos();
}

async function deleteTodo(id) {
  await fetch(`/api/todos/${id}`, { method: 'DELETE' });
  fetchTodos();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const task = input.value.trim();
  if (!task) return;

  await fetch('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task }),
  });

  input.value = '';
  fetchTodos();
});

fetchTodos();
