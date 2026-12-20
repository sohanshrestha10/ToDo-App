
import { useEffect, useState } from "react";
import {
    Plus, Trash2, Edit, Check, LogOut, X
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
    const { user, logout } = useAuth();

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [dueDate, setDueDate] = useState("");

    const [editingId, setEditingId] = useState(null);

    const [editForm, setEditForm] = useState({
        title: "",
        description: "",
        dueDate: "",
    });

    // Fetch tasks
    const fetchTasks = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/tasks");
            setTasks(response.data.tasks || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load tasks."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    // Add task
    const addTask = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            const response = await api.post("/tasks", {
                title,
                description,
                dueDate: dueDate || null,
            });

            setTasks((prev) => [response.data.task, ...prev]);

            setTitle("");
            setDescription("");
            setDueDate("");

            setMessage("Task added successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to add task."
            );
        }
    };

    // Start editing
    const startEdit = (task) => {
        setEditingId(task._id);

        setEditForm({
            title: task.title,
            description: task.description || "",
            dueDate: task.dueDate
                ? new Date(task.dueDate).toISOString().split("T")[0]
                : "",
        });
    };

    // Update task
    const updateTask = async (id) => {
        setError("");

        try {
            const response = await api.patch(`/tasks/${id}`, {
                ...editForm,
                dueDate: editForm.dueDate || null,
            });

            setTasks((prev) =>
                prev.map((task) =>
                    task._id === id ? response.data.task : task
                )
            );

            setEditingId(null);
            setMessage("Task updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to update task."
            );
        }
    };

    // Toggle completion
    const toggleComplete = async (task) => {
        setError("");

        try {
            const response = await api.patch(`/tasks/${task._id}`, {
                isCompleted: !task.isCompleted,
            });

            setTasks((prev) =>
                prev.map((item) =>
                    item._id === task._id ? response.data.task : item
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to update status."
            );
        }
    };

    // Delete task
    const deleteTask = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        setError("");

        try {
            await api.delete(`/tasks/${id}`);

            // Update local state only after successful server response
            setTasks((prev) =>
                prev.filter((task) => task._id !== id)
            );

            setMessage("Task deleted successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to delete task."
            );
        }
    };

    const completedCount = tasks.filter(
        (task) => task.isCompleted
    ).length;

    return (
        <div className="dashboard">
            <header className="navbar">
                <div className="nav-brand">
                    <span className="brand-icon small">✓</span>
                    <h2>TaskFlow</h2>
                </div>

                <div className="nav-user">
                    <span>Welcome, {user?.name}</span>
                    <button className="logout-btn" onClick={logout}>
                        <LogOut size={17} />
                        Logout
                    </button>
                </div>
            </header>

            <main className="dashboard-content">
                <section className="welcome-section">
                    <div>
                        <h1>My Tasks</h1>
                        <p>Organize your work and achieve your goals.</p>
                    </div>
                </section>

                <section className="stats">
                    <div className="stat-card">
                        <span>Total Tasks</span>
                        <h2>{tasks.length}</h2>
                    </div>

                    <div className="stat-card">
                        <span>Completed</span>
                        <h2>{completedCount}</h2>
                    </div>

                    <div className="stat-card">
                        <span>Remaining</span>
                        <h2>{tasks.length - completedCount}</h2>
                    </div>
                </section>

                {error && (
                    <div className="notification error-message" role="alert">
                        {error}
                        <button onClick={() => setError("")} aria-label="Dismiss error">
                            <X size={16} />
                        </button>
                    </div>
                )}

                {message && (
                    <div className="notification success-message" role="status">
                        {message}
                        <button onClick={() => setMessage("")} aria-label="Dismiss message">
                            <X size={16} />
                        </button>
                    </div>
                )}

                <section className="task-form-section">
                    <h2>Add New Task</h2>

                    <form className="task-form" onSubmit={addTask}>
                        <input
                            type="text"
                            placeholder="Task title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />

                        <textarea
                            placeholder="Task description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />

                        <label>Due Date</label>
                        <input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                        />

                        <button type="submit">
                            <Plus size={18} />
                            Add Task
                        </button>
                    </form>
                </section>

                <section className="tasks-section">
                    <div className="section-heading">
                        <h2>Your Task List</h2>
                        <span>{tasks.length} tasks</span>
                    </div>

                    {loading ? (
                        <div className="task-grid">
                            {[1, 2, 3].map((item) => (
                                <div className="task-card skeleton" key={item}>
                                    <div className="skeleton-line"></div>
                                    <div className="skeleton-line short"></div>
                                </div>
                            ))}
                        </div>
                    ) : tasks.length === 0 ? (
                        <div className="empty-state">
                            <h3>No tasks yet!</h3>
                            <p>Add your first task using the form above.</p>
                        </div>
                    ) : (
                        <div className="task-grid">
                            {tasks.map((task) => (
                                <article className="task-card" key={task._id}>
                                    {editingId === task._id ? (
                                        <div className="edit-form">
                                            <input
                                                value={editForm.title}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        title: e.target.value,
                                                    })
                                                }
                                                required
                                                aria-label="Edit task title"
                                            />

                                            <textarea
                                                value={editForm.description}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        description: e.target.value,
                                                    })
                                                }
                                                aria-label="Edit task description"
                                            />

                                            <input
                                                type="date"
                                                value={editForm.dueDate}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        dueDate: e.target.value,
                                                    })
                                                }
                                                aria-label="Edit due date"
                                            />

                                            <button onClick={() => updateTask(task._id)}>
                                                Save Changes
                                            </button>

                                            <button
                                                className="cancel-btn"
                                                onClick={() => setEditingId(null)}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="task-card-header">
                                                <h3 className={task.isCompleted ? "completed" : ""}>
                                                    {task.title}
                                                </h3>

                                                <span className={
                                                    task.isCompleted ? "status completed-status" : "status pending"
                                                }>
                                                    {task.isCompleted ? "Completed" : "Pending"}
                                                </span>
                                            </div>

                                            <p className="task-description">
                                                {task.description || "No description provided."}
                                            </p>

                                            <p className="due-date">
                                                Due Date: {task.dueDate
                                                    ? new Date(task.dueDate).toLocaleDateString()
                                                    : "Not specified"}
                                            </p>

                                            <div className="task-actions">
                                                <button
                                                    onClick={() => toggleComplete(task)}
                                                    aria-label="Toggle task completion"
                                                    title="Mark complete or pending"
                                                >
                                                    <Check size={17} />
                                                </button>

                                                <button
                                                    onClick={() => startEdit(task)}
                                                    aria-label="Edit task"
                                                >
                                                    <Edit size={17} />
                                                </button>

                                                <button
                                                    className="delete-btn"
                                                    onClick={() => deleteTask(task._id)}
                                                    aria-label="Delete task"
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default Dashboard;
