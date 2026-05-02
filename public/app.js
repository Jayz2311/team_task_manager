const apiBase = "/api";
let currentUser = null;
let token = localStorage.getItem("team_task_token");
let authMode = "login";

const root = document.getElementById("root");
const nav = document.getElementById("nav");

const api = async (path, options = {}) => {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${apiBase}${path}`, { ...options, headers });
  return response.json().then((data) => {
    if (!response.ok) throw new Error(data.error || "Request failed");
    return data;
  });
};

const setSession = (userToken, userData) => {
  token = userToken;
  currentUser = userData;
  localStorage.setItem("team_task_token", userToken);
  localStorage.setItem("team_task_user", JSON.stringify(userData));
  renderApp();
};

const logout = () => {
  token = null;
  currentUser = null;
  localStorage.removeItem("team_task_token");
  localStorage.removeItem("team_task_user");
  renderApp();
};

const loadSession = () => {
  const saved = localStorage.getItem("team_task_user");
  if (token && saved) {
    currentUser = JSON.parse(saved);
  }
};

const showToast = (message) => {
  root.innerHTML = `<div class="container"><div class="toast">${message}</div></div>`;
};

const renderNav = () => {
  if (!currentUser) {
    nav.innerHTML = "";
    return;
  }
  nav.innerHTML = `
    <span>Logged in as <strong>${currentUser.name}</strong> (${currentUser.role})</span>
    <button class="secondary nav-button" id="logoutBtn">Logout</button>
  `;
  document.getElementById("logoutBtn").onclick = logout;
};

const renderLogin = () => {
  nav.innerHTML = "";
  root.innerHTML = `
    <div class="container">
      <div class="card">
        <div style="display:flex; gap:1rem; margin-bottom:1rem;">
          <button id="loginTab" class="secondary" style="flex:1;">Sign In</button>
          <button id="signupTab" class="secondary" style="flex:1;">Sign Up</button>
        </div>
        <div id="authForm"></div>
      </div>
    </div>
  `;

  const renderAuthForm = () => {
    const authForm = document.getElementById("authForm");
    if (authMode === "login") {
      authForm.innerHTML = `
        <h2>Login</h2>
        <form id="loginForm">
          <label>Email<input type="email" name="email" required></label>
          <label>Password<input type="password" name="password" required></label>
          <button class="primary" type="submit">Login</button>
        </form>
      `;
    } else {
      authForm.innerHTML = `
        <h2>Signup</h2>
        <form id="signupForm">
          <label>Name<input type="text" name="name" required></label>
          <label>Email<input type="email" name="email" required></label>
          <label>Password<input type="password" name="password" required></label>
          <button class="primary" type="submit">Signup</button>
        </form>
      `;
    }

    if (authMode === "login") {
      document.getElementById("loginForm").onsubmit = async (event) => {
        event.preventDefault();
        const form = event.target;
        try {
          const data = await api("/auth/login", {
            method: "POST",
            body: JSON.stringify({
              email: form.email.value,
              password: form.password.value,
            }),
          });
          setSession(data.token, data.user);
        } catch (error) {
          showToast(error.message);
        }
      };
    } else {
      document.getElementById("signupForm").onsubmit = async (event) => {
        event.preventDefault();
        const form = event.target;
        try {
          const data = await api("/auth/signup", {
            method: "POST",
            body: JSON.stringify({
              name: form.name.value,
              email: form.email.value,
              password: form.password.value,
            }),
          });
          setSession(data.token, data.user);
        } catch (error) {
          showToast(error.message);
        }
      };
    }
  };

  const updateTabs = () => {
    document
      .getElementById("loginTab")
      .classList.toggle("primary", authMode === "login");
    document
      .getElementById("loginTab")
      .classList.toggle("secondary", authMode !== "login");
    document
      .getElementById("signupTab")
      .classList.toggle("primary", authMode === "signup");
    document
      .getElementById("signupTab")
      .classList.toggle("secondary", authMode !== "signup");
  };

  document.getElementById("loginTab").onclick = () => {
    authMode = "login";
    updateTabs();
    renderAuthForm();
  };

  document.getElementById("signupTab").onclick = () => {
    authMode = "signup";
    updateTabs();
    renderAuthForm();
  };

  updateTabs();
  renderAuthForm();
};

const renderDashboard = async () => {
  renderNav();
  try {
    const [projects, dashboard] = await Promise.all([
      api("/projects"),
      api("/dashboard"),
    ]);

    root.innerHTML = `
      <div class="container">
        <div class="grid grid-3">
          <div class="card">
            <h3>Total Tasks</h3>
            <p>${dashboard.totalTasks}</p>
          </div>
          <div class="card">
            <h3>Tasks by Status</h3>
            <p>Todo: ${dashboard.statusCounts.Todo || 0}</p>
            <p>In Progress: ${dashboard.statusCounts["In Progress"] || 0}</p>
            <p>Done: ${dashboard.statusCounts.Done || 0}</p>
          </div>
          <div class="card">
            <h3>Overdue</h3>
            <p class="status-overdue">${dashboard.overdueCount}</p>
          </div>
        </div>

        ${
          currentUser.role === "Admin"
            ? `
          <div class="card">
            <h2>Create Project</h2>
            <form id="createProjectForm">
              <label>Project Name<input name="name" required></label>
              <label>Description<textarea name="description" rows="3" required></textarea></label>
              <label>Due Date<input type="date" name="dueDate"></label>
              <button class="primary" type="submit">Create Project</button>
            </form>
          </div>
        `
            : ""
        }

        <div class="card">
          <h2>Projects</h2>
          ${
            projects.length
              ? projects
                  .map(
                    (project) => `
            <div class="card">
              <h3>${project.name}</h3>
              <p>${project.description}</p>
              <p><strong>Due:</strong> ${project.dueDate || "N/A"}</p>
              <p><strong>Owner:</strong> ${project.owner?.name}</p>
              <button class="secondary" data-project-id="${project.id}">View Tasks</button>
            </div>
          `,
                  )
                  .join("")
              : "<p>No projects yet.</p>"
          }
        </div>
      </div>
    `;

    document.querySelectorAll("[data-project-id]").forEach((button) => {
      button.onclick = () => renderProjectDetail(button.dataset.projectId);
    });

    const projectForm = document.getElementById("createProjectForm");
    if (projectForm) {
      projectForm.onsubmit = async (event) => {
        event.preventDefault();
        const form = event.target;
        try {
          await api("/projects", {
            method: "POST",
            body: JSON.stringify({
              name: form.name.value,
              description: form.description.value,
              dueDate: form.dueDate.value || null,
            }),
          });
          renderDashboard();
        } catch (error) {
          showToast(error.message);
        }
      };
    }
  } catch (error) {
    showToast(error.message);
  }
};

const renderProjectDetail = async (projectId) => {
  renderNav();
  try {
    const tasks = await api(`/projects/${projectId}/tasks`);
    root.innerHTML = `
      <div class="container">
        <button class="secondary" id="backBtn">Back to dashboard</button>
        <div class="card">
          <h2>Tasks</h2>
          ${
            tasks.length
              ? tasks
                  .map(
                    (task) => `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <h3>${task.title}</h3>
                <span class="status-pill status-${task.status}">${task.status}</span>
              </div>
              <p>${task.description}</p>
              <p><strong>Assignee:</strong> ${task.assignee?.name || "Unassigned"}</p>
              <p><strong>Due:</strong> ${task.dueDate || "N/A"}</p>
              <form class="task-status-form" data-task-id="${task.id}">
                <label>Update status
                  <select name="status">
                    <option value="Todo" ${task.status === "Todo" ? "selected" : ""}>Todo</option>
                    <option value="In Progress" ${task.status === "In Progress" ? "selected" : ""}>In Progress</option>
                    <option value="Done" ${task.status === "Done" ? "selected" : ""}>Done</option>
                  </select>
                </label>
                <button class="primary" type="submit">Save</button>
              </form>
            </div>
          `,
                  )
                  .join("")
              : "<p>No tasks found.</p>"
          }
        </div>

        ${
          currentUser.role === "Admin"
            ? `
        <div class="card">
          <h2>New Task</h2>
          <form id="createTaskForm">
            <label>Title<input name="title" required></label>
            <label>Description<textarea name="description" rows="3" required></textarea></label>
            <label>Due Date<input type="date" name="dueDate"></label>
            <label>Assignee Email<input name="assigneeEmail" placeholder="user@example.com"></label>
            <button class="primary" type="submit">Create Task</button>
          </form>
        </div>
        <div class="card">
          <h2>Add Team Member</h2>
          <form id="addMemberForm">
            <label>Member Email<input name="email" type="email" required></label>
            <button class="primary" type="submit">Add Member</button>
          </form>
        </div>
        `
            : ""
        }
      </div>
    `;

    document.getElementById("backBtn").onclick = renderDashboard;

    document.querySelectorAll(".task-status-form").forEach((form) => {
      form.onsubmit = async (event) => {
        event.preventDefault();
        const taskId = form.dataset.taskId;
        const status = form.status.value;
        try {
          await api(`/tasks/${taskId}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
          });
          renderProjectDetail(projectId);
        } catch (error) {
          showToast(error.message);
        }
      };
    });

    const createTaskForm = document.getElementById("createTaskForm");
    if (createTaskForm) {
      createTaskForm.onsubmit = async (event) => {
        event.preventDefault();
        const form = event.target;
        try {
          await api(`/projects/${projectId}/tasks`, {
            method: "POST",
            body: JSON.stringify({
              title: form.title.value,
              description: form.description.value,
              dueDate: form.dueDate.value || null,
              assigneeEmail: form.assigneeEmail.value || null,
            }),
          });
          renderProjectDetail(projectId);
        } catch (error) {
          showToast(error.message);
        }
      };
    }

    const addMemberForm = document.getElementById("addMemberForm");
    if (addMemberForm) {
      addMemberForm.onsubmit = async (event) => {
        event.preventDefault();
        try {
          await api(`/projects/${projectId}/team`, {
            method: "POST",
            body: JSON.stringify({ email: event.target.email.value }),
          });
          showToast("Member added successfully");
        } catch (error) {
          showToast(error.message);
        }
      };
    }
  } catch (error) {
    showToast(error.message);
  }
};

const renderApp = () => {
  if (!token) {
    renderLogin();
    return;
  }
  renderDashboard();
};

loadSession();
renderApp();
