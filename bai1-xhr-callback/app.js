function sendRequest(method, url, callback) {
  const xhr = new XMLHttpRequest();
  xhr.open(method, url);
  xhr.onload = function () {
    if (this.status >= 200 && this.status < 400) {
      const data = JSON.parse(this.responseText);
      callback(null, data);
    } else {
      callback(new Error("HTTP " + this.status), null);
    }
  };
  xhr.onerror = function () {
    callback(new Error("Network error"), null);
  };
  xhr.send();
}
// sendRequest(
//   "GET",
//   "https://jsonplaceholder.typicode.com/users/",
//   (err, data) => {
//     if (err) {
//       return console.log("Lỗi", err.message);
//     }
//     return data;
//   }
// );
//  UserLoad
const findIdUser = document.querySelector(".findIdUser");
const userIdInput = document.getElementById("userIdInput");
const boxLoading = document.querySelector(".userLoading");
const boxError = document.querySelector(".userError");
const boxResult = document.querySelector(".userResult");
boxLoading.style.display = "none";
boxError.textContent = "";
// boxResult.innerHTML = "";

findIdUser.addEventListener("click", () => {
  const userID = Number(userIdInput.value.trim());
  if (userID < 1 || userID > 10) {
    boxError.textContent = "Vui lòng nhập ID 1–10.";
    return;
  }
  boxLoading.style.display = "block";
  sendRequest(
    "GET",
    "https://jsonplaceholder.typicode.com/users/" + userID,
    (err, data) => {
      boxLoading.style.display = "none";
      if (err) {
        return console.log("Lỗi", err.message);
      }
      boxResult.innerHTML = `  <div class="result_content">
          <p>Name :${data.name}</p>
          <p>Email :${data.email}</p>
          <p>Phone :${data.phone}</p>
          <p>Website :${data.website}</p>
          <p>Company name :${data.company.name}</p>
          <p>Address:${data.address.street}</p>
        </div>
        `;
    }
  );
});
document.addEventListener("DOMContentLoaded", () => {
  sendRequest(
    "GET",
    "https://jsonplaceholder.typicode.com/posts?_limit=5",
    (err, data) => {
      if (err) {
        return console.log("Lỗi", err.message);
      }
      renderPost(data);
    }
  );
});
const postList = document.querySelector(".post-list");
function renderPost(posts) {
  postList.innerHTML = posts
    .map((post) => {
      return `   <div class="post_content" data-post-id="${post.id}" data-user-id='${post.userId}'>
          <p>${post.title}</p>
          <p>${post.userId}</p>
          <p>
            ${post.body}
          </p>
          <button class="button_post">Comment</button>
           <div class="wrap-comment">
            <div class='load_comment'>Loading...</div>
            <div class="author"></div>
            <div class="comments-list"></div>
          </div>
        </div>
        `;
    })
    .join("");
}
postList.addEventListener("click", (e) => {
  if (!e.target.matches(".button_post")) return;
  const post_content = e.target
    .closest(".button_post")
    .closest(".post_content");
  const wrapContent = post_content.querySelector(".wrap-comment");
  const loadComment = post_content.querySelector(".load_comment");
  const author = post_content.querySelector(".author");
  const commentList = post_content.querySelector(".comments-list");
  const userId = post_content.dataset.userId;
  const postId = post_content.dataset.postId;
  wrapContent.classList.toggle("show");
  author.textContent = "";
  commentList.textContent = "";
  loadComment.innerHTML = "Loading...";
  sendRequest(
    "GET",
    `https://jsonplaceholder.typicode.com/users/${userId}`,
    (err, data) => {
      if (err) {
        wrapContent.innerHTML = "Lỗi";
      }
      loadComment.innerHTML = "";
      author.innerHTML = `Tác Giả ${data.name} - (${data.phone})`;
    }
  );
  sendRequest(
    "GET",
    `https://jsonplaceholder.typicode.com/posts/${postId}/comments`,
    (err, data) => {
      if (err) {
        wrapContent.innerHTML = "Lỗi";
      }
      commentList.innerHTML = data
        .map((comment) => {
          return `<p>${comment.name}</p>
      <p>${comment.email}</p>
      <p>${comment.body}</p>
       <br/>`;
        })
        .join("");
      // console.log(data);
    }
  );
});

const todoList = document.querySelector(".todo-list");
const inputList = document.querySelector("#todo-list");
const btnSubmit = document.querySelector(".submit");
const btnAll = document.querySelector(".all-todo");
const finished = document.querySelector(".finished");
const unfinished = document.querySelector(".unfinished");
let currentTodos = [];
let currentFilter = "all";
const todos = document.querySelector(".todos");
const loadTodo = document.querySelector(".load-todo");

function renderCounts(todos) {
  const total = todos.length;
  const done = todos.filter((t) => t.completed).length;
  const pending = total - done;

  btnAll.innerHTML = `Tất cả(${total})`;
  finished.innerHTML = `Đã Hoàn Thành(${done})`;
  unfinished.innerHTML = `Chưa Hoàn Thành (${pending})`;
}
function filterTodos(todos, filter) {
  if (filter === "done") return todos.filter((t) => t.completed);
  if (filter === "pending") return todos.filter((t) => !t.completed);
  return todos;
}
todos.innerHTML = "";
loadTodo.innerHTML = "";
function renderTodList(value) {
  sendRequest(
    "GET",
    `https://jsonplaceholder.typicode.com/users/${value}/todos`,
    (err, data) => {
      if (err) {
        todos.innerHTML = "Lỗi";
      }
      currentTodos = Array.isArray(data) ? data : [];
      loadTodo.innerHTML = "";

      renderTodo();
      renderCounts(currentTodos);
    }
  );
}
btnSubmit.addEventListener("click", () => {
  const value = Number(inputList.value.trim());
  if (!Number.isInteger(value) || value < 1 || value > 10) {
    console.log("Vui lòng nhập User ID 1–10.");
    return;
  }
  currentFilter = "all";
  loadTodo.innerHTML = "Loading...";
  renderTodList(value);
  todos.classList.add("show");
});
function renderTodo() {
  const list = filterTodos(currentTodos, currentFilter);
  if (!list.length) {
    todos.innerHTML = "<p>Không có nhiệm vụ nào</p>";
    return;
  }
  todos.innerHTML = list
    .map((todo) => {
      return ` <div class="todo-item">
            <div>${todo.title}</div>
            <button class="status  ${todo.completed ? "done" : ""}">${
        todo.completed ? "Hoàn Thành" : "Chưa Hoàn Thành"
      }</button>
          </div>`;
    })
    .join("");
}
btnAll.addEventListener("click", () => {
  currentFilter = "all";
  renderTodo();
});
finished.addEventListener("click", () => {
  currentFilter = "done";
  renderTodo();
});
unfinished.addEventListener("click", () => {
  currentFilter = "pending";
  renderTodo();
});
