// js to do list app mini

const form = document.querySelector("#form");
form.onsubmit = function (e) {
  e.preventDefault();
};
const input = document.querySelector("#todo-input");
const add = document.querySelector("#submit");
const taskList = document.querySelector("#task-list");

const tasks = JSON.parse(localStorage.getItem("tasks")) ?? [];

function escapeHTML(html) {
  const div = document.createElement("div");
  div.innerText = html;
  return div.innerHTML;
}

console.log(escapeHTML("<h1>hi</h1>"));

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

function saveLocalStorages() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function isDuplicates(title, excludedIndex = -1) {
  const check = tasks.some(
    (task, index) => task.title === title && excludedIndex !== index
  );
  return check;
}

render();

add.onclick = function () {
  // check duplicates
  const checkDuplicates = isDuplicates(input.value.trim());
  if (checkDuplicates) {
    return alert("List already exists");
  }

  if (input.value.trim()) {
    const result = {};
    result.title = input.value.trim();
    result.completed = false;
    tasks.push(result);
  }

  render();

  // clear input
  input.value = "";

  saveLocalStorages();
};

taskList.onclick = function (e) {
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

      tasks[index].title = edit;
      render();
      saveLocalStorages();
    } else {
      alert("Please write something!");
    }
  } else if (e.target.closest(".done")) {
    tasks[index].completed = !tasks[index].completed;
    render();
    saveLocalStorages();
  } else if (e.target.closest(".delete")) {
    const del = confirm(`Delete "${tasks[index].title}"?`);

    if (del) {
      tasks.splice(index, 1);
      render();
      saveLocalStorages();
    }
  }
};
