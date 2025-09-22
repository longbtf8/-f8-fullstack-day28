//  request
async function sendRequest(method, url) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.onload = function () {
      if (this.status >= 200 && this.status < 400) {
        try {
          const data = JSON.parse(this.responseText);
          resolve(data);
        } catch {
          reject(new Error("Invalid Json"));
        }
      } else {
        reject(new Error("HTTP " + this.status));
      }
    };
    xhr.onerror = function () {
      reject(new Error("Network error"));
    };
    xhr.send();
  });
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function sendRequestWithRetry(method, url, options = {}) {
  const { retries = 1, delay = 2000, onRetry } = options;
  const maxRetry = retries + 1;
  for (let i = 1; i < maxRetry; i++) {
    try {
      return sendRequest(method, url);
    } catch (error) {
      if (i === maxRetry) {
        throw error;
      }
      if (typeof onRetry === "function") onRetry(i, maxRetry, err);
      await sleep(delay);
    }
  }
}
//  UserLoad
const findIdUser = document.querySelector(".findIdUser");
const userIdInput = document.getElementById("userIdInput");
const boxLoading = document.querySelector(".userLoading");
const boxError = document.querySelector(".userError");
const boxResult = document.querySelector(".userResult");
boxLoading.style.display = "none";
boxError.textContent = "";
// boxResult.innerHTML = "";
// tìm user khi nhap
findIdUser.addEventListener("click", async () => {
  const userID = Number(userIdInput.value.trim());
  if (userID < 1 || userID > 10) {
    boxError.textContent = "Vui lòng nhập ID 1–10.";
    return;
  }
  boxLoading.style.display = "block";
  try {
    const data = await sendRequestWithRetry(
      "GET",
      "https://jsonplaceholder.typicode.com/users/" + userID,
      {
        retries: 1,
        delay: 2000,
        onRetry: (maxRetry, max) => {
          boxLoading.textContent = `Retry ${maxRetry}/${max}...`;
        },
      }
    );
    boxResult.innerHTML = `  <div class="result_content">
          <p>Name :${data.name}</p>
          <p>Email :${data.email}</p>
          <p>Phone :${data.phone}</p>
          <p>Website :${data.website}</p>
          <p>Company name :${data.company.name}</p>
          <p>Address:${data.address.street}</p>
        </div>`;
  } catch (err) {
    boxError.textContent = err.message;
  } finally {
    boxLoading.style.display = "none";
  }
});
// set giá trị ban đầu =0 để load sau đó tăng thêm 5
let postsOffset = 0;
const POSTS_LIMIT = 5; // Giá trị lấy ra luôn là 5
document.addEventListener("DOMContentLoaded", async () => {
  const posts = await sendRequest(
    "GET",
    "https://jsonplaceholder.typicode.com/posts?_limit=5"
  );
  renderPost(posts);
  postsOffset = posts.length;
});
const postList = document.querySelector(".post-list");
// render post ra giao diện
function renderPost(posts, { append = false } = {}) {
  const html = posts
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
  if (append) {
    postList.insertAdjacentHTML("beforeend", html);
  } else {
    postList.innerHTML = html;
  }
}
// click nút comment
postList.addEventListener("click", async (e) => {
  if (!e.target.matches(".button_post")) return;
  const post_content = e.target.closest(".post_content");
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
  try {
    const user = await sendRequest(
      "GET",
      `https://jsonplaceholder.typicode.com/users/${userId}`
    );
    author.innerHTML = `Tác Giả ${user.name} - (${user.phone})`;
    const comment = await sendRequest(
      "GET",
      `https://jsonplaceholder.typicode.com/posts/${postId}/comments`
    );
    loadComment.innerHTML = "";
    commentList.innerHTML = comment
      .map((comment) => {
        return `<p>${comment.name}</p>
    <p>${comment.email}</p>
    <p>${comment.body}</p>
     <br/>`;
      })
      .join("");
  } catch (error) {
    loadComment.textContent = "Lỗi tải bình luận";
  }
  // .then((user) => {
  //   author.innerHTML = `Tác Giả ${user.name} - (${user.phone})`;
  //   return sendRequest(
  //     "GET",
  //     `https://jsonplaceholder.typicode.com/posts/${postId}/comments`
  //   );
  // })
  // .then((comment) => {
  //   loadComment.innerHTML = "";
  //   commentList.innerHTML = comment
  //     .map((comment) => {
  //       return `<p>${comment.name}</p>
  //   <p>${comment.email}</p>
  //   <p>${comment.body}</p>
  //    <br/>`;
  //     })
  //     .join("");
  // })
  // .catch(() => {
  //   loadComment.textContent = "Lỗi tải bình luận";
  // });
});
// Phần nút xem thêm
const moreBtn = document.querySelector(".more_post_list");
let isLoadingMore = false;
const TOTAL_POSTS = 100;
function updateMoreButtonState(text, disable) {
  moreBtn.textContent = text;
  moreBtn.disabled = !!disable;
}
async function loadMorePosts() {
  if (isLoadingMore) return;
  isLoadingMore = true;
  updateMoreButtonState("Loading...", true);

  try {
    const newPost = await sendRequestWithRetry(
      "GET",
      `https://jsonplaceholder.typicode.com/posts?_start=${postsOffset}&_limit=${POSTS_LIMIT}`,
      {
        retries: 1,
        delay: 2000,
        onRetry(maxRetry, max) {
          updateMoreButtonState(`Retry ${maxRetry}/${max}`, true);
        },
      }
    );
    if (!newPost.length) {
      updateMoreButtonState("Hết Bài", true);
      return;
    }
    renderPost(newPost, { append: true });
    postsOffset += newPost.length;
    if (postsOffset >= TOTAL_POSTS) {
      updateMoreButtonState("Hết Bài", true);
    } else {
      updateMoreButtonState("Xem Thêm", false);
    }
  } catch {
    updateMoreButtonState("Thử Lại ", false);
  } finally {
    isLoadingMore = false;
  }
}
moreBtn.addEventListener("click", loadMorePosts);

// Phần todo List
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

//  hàm trả về giá trị của mỗi thẻ
function renderCounts(todos) {
  const total = todos.length;
  const done = todos.filter((t) => t.completed).length;
  const pending = total - done;

  btnAll.innerHTML = `Tất cả(${total})`;
  finished.innerHTML = `Đã Hoàn Thành(${done})`;
  unfinished.innerHTML = `Chưa Hoàn Thành (${pending})`;
}
// lọc thẻ
function filterTodos(todos, filter) {
  if (filter === "done") return todos.filter((t) => t.completed);
  if (filter === "pending") return todos.filter((t) => !t.completed);
  return todos;
}
todos.innerHTML = "";
loadTodo.innerHTML = "";
// render todo ra giao diên
async function renderTodoList(value) {
  try {
    const data = await sendRequestWithRetry(
      "GET",
      `https://jsonplaceholder.typicode.com/users/${value}/todos`,
      {
        retries: 1,
        delay: 2000,
        onRetry(maxRetry, max) {
          loadTodo.textContent = `Retry ${maxRetry}/${max}...`;
        },
      }
    );
    currentTodos = Array.isArray(data) ? data : [];
    loadTodo.innerHTML = "";

    renderTodo();
    renderCounts(currentTodos);
  } catch {
    loadTodo.innerHTML = "Lỗi";
    console.error(err);
  }
}
// lấy user rồi render ra
btnSubmit.addEventListener("click", () => {
  const value = Number(inputList.value.trim());
  if (!Number.isInteger(value) || value < 1 || value > 10) {
    console.log("Vui lòng nhập User ID 1–10.");
    return;
  }
  currentFilter = "all";
  loadTodo.innerHTML = "Loading...";
  renderTodoList(value);
  todos.classList.add("show");
});
//  hàm render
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
