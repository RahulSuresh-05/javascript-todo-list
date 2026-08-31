"use strict";


/* ==========================================
   APPLICATION STATE
========================================== */

let tasks = [];

let currentFilter = "all";


const STORAGE_KEY = "taskflow_tasks";


/* ==========================================
   DOM ELEMENTS
========================================== */

const taskForm =
    document.getElementById("taskForm");

const taskInput =
    document.getElementById("taskInput");

const taskList =
    document.getElementById("taskList");

const emptyState =
    document.getElementById("emptyState");

const totalTasks =
    document.getElementById("totalTasks");

const activeTasks =
    document.getElementById("activeTasks");

const completedTasks =
    document.getElementById("completedTasks");

const clearCompleted =
    document.getElementById("clearCompleted");

const statusMessage =
    document.getElementById("statusMessage");

const themeToggle =
    document.getElementById("themeToggle");

const filterButtons =
    document.querySelectorAll(".filter-button");


/* ==========================================
   LOCAL STORAGE
========================================== */

function loadTasks() {

    try {

        const savedTasks =
            localStorage.getItem(STORAGE_KEY);


        if (savedTasks) {

            const parsedTasks =
                JSON.parse(savedTasks);


            if (Array.isArray(parsedTasks)) {

                tasks = parsedTasks;

            }

        }

    } catch (error) {

        console.error(
            "Unable to load tasks:",
            error
        );

        tasks = [];

    }

}


/* ==========================================
   SAVE TASKS
========================================== */

function saveTasks() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tasks)
    );

}


/* ==========================================
   CREATE UNIQUE ID
========================================== */

function createTaskId() {

    return Date.now().toString()
        + Math.random()
            .toString(16)
            .slice(2);

}


/* ==========================================
   CREATE TASK
========================================== */

function addTask(taskText) {

    const cleanText =
        taskText.trim();


    if (!cleanText) {

        showStatus(
            "Please enter a task."
        );

        return;

    }


    const newTask = {

        id: createTaskId(),

        text: cleanText,

        completed: false,

        createdAt:
            new Date().toISOString()

    };


    tasks.push(newTask);


    saveTasks();

    renderTasks();

    updateSummary();


    taskInput.value = "";

    taskInput.focus();


    showStatus(
        "Task added successfully."
    );

}


/* ==========================================
   READ / RENDER TASKS
========================================== */

function renderTasks() {

    taskList.innerHTML = "";


    const filteredTasks =
        getFilteredTasks();


    if (filteredTasks.length === 0) {

        emptyState.hidden = false;

    } else {

        emptyState.hidden = true;

    }


    filteredTasks.forEach(
        function (task) {

            const taskElement =
                createTaskElement(task);


            taskList.appendChild(
                taskElement
            );

        }
    );

}


/* ==========================================
   FILTER TASKS
========================================== */

function getFilteredTasks() {

    if (currentFilter === "active") {

        return tasks.filter(
            function (task) {

                return !task.completed;

            }
        );

    }


    if (currentFilter === "completed") {

        return tasks.filter(
            function (task) {

                return task.completed;

            }
        );

    }


    return tasks;

}


/* ==========================================
   CREATE DYNAMIC DOM ELEMENT
========================================== */

function createTaskElement(task) {

    const listItem =
        document.createElement("li");


    listItem.className =
        "task-item";


    listItem.dataset.taskId =
        task.id;


    if (task.completed) {

        listItem.classList.add(
            "completed"
        );

    }


    /* CHECKBOX */

    const checkbox =
        document.createElement("input");


    checkbox.type = "checkbox";

    checkbox.className =
        "task-checkbox";

    checkbox.checked =
        task.completed;

    checkbox.setAttribute(
        "aria-label",
        `Mark ${task.text} as ${task.completed ? "active" : "completed"}`
    );

    checkbox.dataset.action =
        "toggle";


    /* CONTENT */

    const content =
        document.createElement("div");


    content.className =
        "task-content";


    const text =
        document.createElement("span");


    text.className =
        "task-text";


    text.textContent =
        task.text;


    const date =
        document.createElement("small");


    date.className =
        "task-date";


    date.textContent =
        formatDate(task.createdAt);


    content.appendChild(text);

    content.appendChild(date);


    /* CONTROLS */

    const controls =
        document.createElement("div");


    controls.className =
        "task-controls";


    const editButton =
        document.createElement("button");


    editButton.type = "button";

    editButton.className =
        "task-control edit-button";

    editButton.textContent =
        "Edit";

    editButton.dataset.action =
        "edit";

    editButton.setAttribute(
        "aria-label",
        `Edit task: ${task.text}`
    );


    const deleteButton =
        document.createElement("button");


    deleteButton.type = "button";

    deleteButton.className =
        "task-control delete-button";

    deleteButton.textContent =
        "Delete";

    deleteButton.dataset.action =
        "delete";

    deleteButton.setAttribute(
        "aria-label",
        `Delete task: ${task.text}`
    );


    controls.appendChild(
        editButton
    );

    controls.appendChild(
        deleteButton
    );


    /* APPEND EVERYTHING */

    listItem.appendChild(
        checkbox
    );

    listItem.appendChild(
        content
    );

    listItem.appendChild(
        controls
    );


    return listItem;

}


/* ==========================================
   UPDATE TASK
========================================== */

function updateTask(
    taskId,
    newText
) {

    const cleanText =
        newText.trim();


    if (!cleanText) {

        showStatus(
            "Task cannot be empty."
        );

        return;

    }


    const task =
        tasks.find(
            function (item) {

                return item.id === taskId;

            }
        );


    if (!task) {

        return;

    }


    task.text =
        cleanText;


    saveTasks();

    renderTasks();


    showStatus(
        "Task updated successfully."
    );

}


/* ==========================================
   TOGGLE TASK COMPLETION
========================================== */

function toggleTask(taskId) {

    const task =
        tasks.find(
            function (item) {

                return item.id === taskId;

            }
        );


    if (!task) {

        return;

    }


    task.completed =
        !task.completed;


    saveTasks();

    renderTasks();

    updateSummary();


    if (task.completed) {

        showStatus(
            "Task marked as completed."
        );

    } else {

        showStatus(
            "Task marked as active."
        );

    }

}


/* ==========================================
   DELETE TASK
========================================== */

function deleteTask(taskId) {

    const taskIndex =
        tasks.findIndex(
            function (item) {

                return item.id === taskId;

            }
        );


    if (taskIndex === -1) {

        return;

    }


    tasks.splice(
        taskIndex,
        1
    );


    saveTasks();

    renderTasks();

    updateSummary();


    showStatus(
        "Task deleted successfully."
    );

}


/* ==========================================
   CLEAR COMPLETED
========================================== */

function removeCompletedTasks() {

    const completedCount =
        tasks.filter(
            function (task) {

                return task.completed;

            }
        ).length;


    if (completedCount === 0) {

        showStatus(
            "There are no completed tasks to clear."
        );

        return;

    }


    tasks =
        tasks.filter(
            function (task) {

                return !task.completed;

            }
        );


    saveTasks();

    renderTasks();

    updateSummary();


    showStatus(
        `${completedCount} completed task(s) cleared.`
    );

}


/* ==========================================
   SUMMARY
========================================== */

function updateSummary() {

    const total =
        tasks.length;


    const completed =
        tasks.filter(
            function (task) {

                return task.completed;

            }
        ).length;


    const active =
        total - completed;


    totalTasks.textContent =
        total;


    activeTasks.textContent =
        active;


    completedTasks.textContent =
        completed;

}


/* ==========================================
   FORMAT DATE
========================================== */

function formatDate(dateString) {

    const date =
        new Date(dateString);


    if (Number.isNaN(date.getTime())) {

        return "Recently added";

    }


    return `Added ${date.toLocaleDateString(
        undefined,
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    )}`;

}


/* ==========================================
   STATUS MESSAGE
========================================== */

function showStatus(message) {

    statusMessage.textContent =
        message;


    window.clearTimeout(
        showStatus.timeout
    );


    showStatus.timeout =
        window.setTimeout(
            function () {

                statusMessage.textContent =
                    "";

            },
            3000
        );

}


/* ==========================================
   EVENT: ADD TASK
========================================== */

taskForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        addTask(
            taskInput.value
        );

    }
);


/* ==========================================
   EVENT DELEGATION
   TASK LIST
========================================== */

taskList.addEventListener(
    "click",
    function (event) {

        const actionButton =
            event.target.closest(
                "[data-action]"
            );


        if (!actionButton) {

            return;

        }


        const taskItem =
            actionButton.closest(
                ".task-item"
            );


        if (!taskItem) {

            return;

        }


        const taskId =
            taskItem.dataset.taskId;


        const action =
            actionButton.dataset.action;


        /* DELETE */

        if (action === "delete") {

            deleteTask(taskId);

            return;

        }


        /* EDIT */

        if (action === "edit") {

            startEditing(
                taskItem,
                taskId
            );

        }

    }
);


/* ==========================================
   EVENT DELEGATION
   CHECKBOX
========================================== */

taskList.addEventListener(
    "change",
    function (event) {

        if (
            !event.target.matches(
                '[data-action="toggle"]'
            )
        ) {

            return;

        }


        const taskItem =
            event.target.closest(
                ".task-item"
            );


        if (!taskItem) {

            return;

        }


        const taskId =
            taskItem.dataset.taskId;


        toggleTask(taskId);

    }
);


/* ==========================================
   EDIT TASK
========================================== */

function startEditing(
    taskItem,
    taskId
) {

    const task =
        tasks.find(
            function (item) {

                return item.id === taskId;

            }
        );


    if (!task) {

        return;

    }


    const content =
        taskItem.querySelector(
            ".task-content"
        );


    const oldText =
        task.text;


    const input =
        document.createElement("input");


    input.type = "text";

    input.className =
        "edit-input";

    input.value =
        oldText;

    input.maxLength =
        150;

    input.setAttribute(
        "aria-label",
        `Edit task: ${oldText}`
    );


    content.innerHTML = "";

    content.appendChild(input);


    input.focus();

    input.select();


    function finishEditing() {

        const newText =
            input.value.trim();


        if (!newText) {

            input.value =
                oldText;

            input.focus();

            showStatus(
                "Task cannot be empty."
            );

            return;

        }


        updateTask(
            taskId,
            newText
        );

    }


    input.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Enter"
            ) {

                event.preventDefault();

                finishEditing();

            }


            if (
                event.key === "Escape"
            ) {

                renderTasks();

                showStatus(
                    "Edit cancelled."
                );

            }

        }
    );


    input.addEventListener(
        "blur",
        finishEditing
    );

}


/* ==========================================
   FILTER BUTTONS
========================================== */

filterButtons.forEach(
    function (button) {

        button.addEventListener(
            "click",
            function () {

                currentFilter =
                    button.dataset.filter;


                filterButtons.forEach(
                    function (item) {

                        const isActive =
                            item === button;


                        item.classList.toggle(
                            "active",
                            isActive
                        );


                        item.setAttribute(
                            "aria-pressed",
                            String(isActive)
                        );

                    }
                );


                renderTasks();

            }
        );

    }
);


/* ==========================================
   CLEAR COMPLETED BUTTON
========================================== */

clearCompleted.addEventListener(
    "click",
    removeCompletedTasks
);


/* ==========================================
   DARK MODE
========================================== */

function updateThemeButton() {

    const darkMode =
        document.documentElement
            .getAttribute("data-theme")
        === "dark";


    if (darkMode) {

        themeToggle.textContent =
            "☀️";

        themeToggle.setAttribute(
            "aria-label",
            "Switch to light mode"
        );

        themeToggle.setAttribute(
            "aria-pressed",
            "true"
        );

    } else {

        themeToggle.textContent =
            "🌙";

        themeToggle.setAttribute(
            "aria-label",
            "Switch to dark mode"
        );

        themeToggle.setAttribute(
            "aria-pressed",
            "false"
        );

    }

}


const savedTheme =
    localStorage.getItem(
        "taskflow_theme"
    );


if (savedTheme === "dark") {

    document.documentElement
        .setAttribute(
            "data-theme",
            "dark"
        );

}


updateThemeButton();


themeToggle.addEventListener(
    "click",
    function () {

        const darkMode =
            document.documentElement
                .getAttribute("data-theme")
            === "dark";


        if (darkMode) {

            document.documentElement
                .removeAttribute(
                    "data-theme"
                );

            localStorage.setItem(
                "taskflow_theme",
                "light"
            );

        } else {

            document.documentElement
                .setAttribute(
                    "data-theme",
                    "dark"
                );

            localStorage.setItem(
                "taskflow_theme",
                "dark"
            );

        }


        updateThemeButton();

    }
);


/* ==========================================
   INITIALIZE APPLICATION
========================================== */

loadTasks();

renderTasks();

updateSummary();