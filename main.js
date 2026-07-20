// js to do list app mini

const form = document.querySelector("#form");
const input = document.querySelector("#todo-input");
const add = document.querySelector("#submit-form");
const taskList = document.querySelector("#task-list");
const API_URL = "http://localhost:3000/tasks";
let tasks = [];

async function fetchTasks() {
  const response = await fetch(API_URL);
  tasks = await response.json();
  render();
}

async function postTask(task) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });
  const data = await response.json();
  tasks.push(data);
  render();
}

async function patchTask(url, dataObj) {
  const response = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dataObj),
  });
}

async function deleteTask(url) {
  const response = await fetch(url, {
    method: "DELETE",
  });
}

function escapeHTML(html) {
  const div = document.createElement("div");
  div.innerText = html;
  return div.innerHTML;
}

function render() {
  if (tasks.length === 0) {
    taskList.innerHTML = `<li class="empty-message">No task available.</li>`;
  } else {
    const taskItem = tasks
      .map(
        (task, index) =>
          `<li class="task-item ${
            task.completed ? "completed" : ""
          }" data-index="${index}">
                    <span class="task-title">${escapeHTML(task.title)}</span>
                    <div class="task-action">
                        <button class="task-btn edit">Edit</button>
                        <button class="task-btn done">${
                          task.completed ? "Mark as undone" : "Mark as done"
                        }</button>
                        <button class="task-btn delete">Delete</button>
                    </div>
                </li>`
      )
      .join("");

    taskList.innerHTML = taskItem;
  }
}

function isDuplicates(title, excludedIndex = -1) {
  const check = tasks.some(
    (task, index) => task.title === title && excludedIndex !== index
  );
  return check;
}

form.onsubmit = async function (e) {
  e.preventDefault();

  const checkDuplicates = isDuplicates(input.value.trim());

  if (checkDuplicates) {
    return alert("List already exists");
  }

  if (input.value.trim()) {
    const result = {};
    result.title = input.value.trim();
    result.completed = false;
    await postTask(result);
  }

  // clear input
  input.value = "";
};

taskList.onclick = async function (e) {
  const item = e.target.closest(".task-item");
  if (!item) return;
  const index = +item.dataset.index;

  if (e.target.closest(".edit")) {
    let edit = prompt("Edit to do list", tasks[index].title);

    // kiểm tra xem người dùng có edit hay chưa
    if (edit.trim()) {
      // kiểm tra trùng lặp
      const checkDuplicates = isDuplicates(edit.trim(), index);
      if (checkDuplicates) {
        return alert("List already exists");
      }

      tasks[index].title = edit.trim();
      render();
      await patchTask(`${API_URL}/${tasks[index].id}`, {
        title: `${edit.trim()}`,
      });
    } else {
      alert("Please write something!");
    }
  } else if (e.target.closest(".done")) {
    const result = !tasks[index].completed;
    tasks[index].completed = result;
    await patchTask(`${API_URL}/${tasks[index].id}`, {
      completed: result,
    });
    render();
  } else if (e.target.closest(".delete")) {
    const del = confirm(`Delete "${tasks[index].title}"?`);

    if (del) {
      await deleteTask(`${API_URL}/${tasks[index].id}`);
      tasks.splice(index, 1);
      render();
    }
  }
};

fetchTasks();
