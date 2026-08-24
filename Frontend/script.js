const API_URL = "http://localhost:5000/tasks";

let tasks = [];

let editingTaskId = null;


// ========================================
// GET ALL TASKS
// ========================================

async function loadTasks() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load tasks");
        }

        tasks = await response.json();

        displayTasks();

    } catch (error) {

        console.error(error);

        document.getElementById("taskList").innerHTML = `
            <p class="empty">
                Could not connect to the backend.
            </p>
        `;
    }
}


// ========================================
// DISPLAY TASKS
// ========================================

function displayTasks() {

    const taskList = document.getElementById("taskList");

    const filter = document.getElementById("filter").value;

    let filteredTasks = tasks;


    if (filter === "pending") {

        filteredTasks = tasks.filter(task => !task.completed);

    }

    if (filter === "completed") {

        filteredTasks = tasks.filter(task => task.completed);

    }


    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <p class="empty">
                No tasks found.
            </p>
        `;

    } else {

        taskList.innerHTML = filteredTasks.map(task => `

            <div class="task ${task.completed ? "completed" : ""}">

                <input
                    type="checkbox"
                    class="task-checkbox"
                    ${task.completed ? "checked" : ""}
                    onchange="toggleTask(${task.id})"
                >

                <div class="task-info">

                    <div class="task-title">
                        ${escapeHTML(task.title)}
                    </div>

                    <div class="task-description">
                        ${escapeHTML(task.description || "")}
                    </div>

                </div>

                <div class="actions">

                    <button
                        class="action-btn edit-btn"
                        onclick="editTask(${task.id})"
                    >
                        Edit
                    </button>

                    <button
                        class="action-btn delete-btn"
                        onclick="deleteTask(${task.id})"
                    >
                        Delete
                    </button>

                </div>

            </div>

        `).join("");

    }


    updateStats();
}


// ========================================
// UPDATE STATISTICS
// ========================================

function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;


    document.getElementById("totalTasks").textContent = total;

    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("completedTasks").textContent = completed;
}


// ========================================
// OPEN ADD MODAL
// ========================================

function openAddModal() {

    editingTaskId = null;

    document.getElementById("modalTitle").textContent = "Add Task";

    document.getElementById("title").value = "";

    document.getElementById("description").value = "";

    document.getElementById("modal").style.display = "flex";
}


// ========================================
// CLOSE MODAL
// ========================================

function closeModal() {

    document.getElementById("modal").style.display = "none";
}


// ========================================
// ADD / UPDATE TASK
// ========================================

document
    .getElementById("taskForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();


        const title =
            document.getElementById("title").value.trim();

        const description =
            document.getElementById("description").value.trim();


        if (!title) {

            alert("Please enter a task title.");

            return;
        }


        try {

            if (editingTaskId === null) {

                // CREATE TASK

                const response = await fetch(API_URL, {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        title: title,
                        description: description
                    })

                });


                if (!response.ok) {
                    throw new Error("Failed to create task");
                }

            } else {

                // UPDATE TASK

                const existingTask =
                    tasks.find(task => task.id === editingTaskId);


                const response = await fetch(
                    `${API_URL}/${editingTaskId}`,
                    {

                        method: "PUT",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({

                            title: title,

                            description: description,

                            completed: existingTask.completed

                        })

                    }
                );


                if (!response.ok) {
                    throw new Error("Failed to update task");
                }

            }


            closeModal();

            await loadTasks();


        } catch (error) {

            console.error(error);

            alert("Something went wrong.");

        }

    });


// ========================================
// EDIT TASK
// ========================================

function editTask(id) {

    const task = tasks.find(
        task => task.id === id
    );


    if (!task) return;


    editingTaskId = id;


    document.getElementById("modalTitle").textContent =
        "Edit Task";


    document.getElementById("title").value =
        task.title;


    document.getElementById("description").value =
        task.description || "";


    document.getElementById("modal").style.display =
        "flex";
}


// ========================================
// TOGGLE COMPLETED
// ========================================

async function toggleTask(id) {

    const task = tasks.find(
        task => task.id === id
    );


    if (!task) return;


    try {

        const response = await fetch(
            `${API_URL}/${id}`,
            {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    title: task.title,

                    description: task.description,

                    completed: !task.completed

                })

            }
        );


        if (!response.ok) {
            throw new Error("Failed to update task");
        }


        await loadTasks();


    } catch (error) {

        console.error(error);

        alert("Could not update task.");

    }
}


// ========================================
// DELETE TASK
// ========================================

async function deleteTask(id) {

    const confirmDelete =
        confirm("Are you sure you want to delete this task?");


    if (!confirmDelete) {
        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/${id}`,
            {
                method: "DELETE"
            }
        );


        if (!response.ok) {
            throw new Error("Failed to delete task");
        }


        await loadTasks();


    } catch (error) {

        console.error(error);

        alert("Could not delete task.");

    }
}


// ========================================
// SECURITY HELPER
// ========================================

function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}


// ========================================
// START APPLICATION
// ========================================

loadTasks();