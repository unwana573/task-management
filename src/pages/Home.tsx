import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut, Plus } from "lucide-react";
import { toast } from "sonner";
import TaskList from "@/components/TaskList";
import AddTaskDialog from "@/components/AddTaskDialog";

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: number;
}

const Home = () => {
  const [user, setUser] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    if (!currentUser) {
      navigate("/signin");
      return;
    }
    setUser(currentUser);

    // Load tasks for this user
    const userTasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.email}`) || "[]");
    setTasks(userTasks);
  }, [navigate]);

  const saveTasks = (updatedTasks: Task[]) => {
    if (user) {
      localStorage.setItem(`tasks_${user.email}`, JSON.stringify(updatedTasks));
      setTasks(updatedTasks);
    }
  };

  const handleAddTask = (title: string, description: string) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      description,
      completed: false,
      createdAt: Date.now(),
    };
    const updatedTasks = [...tasks, newTask];
    saveTasks(updatedTasks);
    toast.success("Task added successfully!");
    setIsAddDialogOpen(false);
  };

  const handleToggleComplete = (id: string) => {
    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks(updatedTasks);
    const task = updatedTasks.find(t => t.id === id);
    toast.success(task?.completed ? "Task completed!" : "Task marked as incomplete");
  };

  const handleEditTask = (id: string, title: string, description: string) => {
    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, title, description } : task
    );
    saveTasks(updatedTasks);
    toast.success("Task updated successfully!");
  };

  const handleDeleteTask = (id: string) => {
    const updatedTasks = tasks.filter((task) => task.id !== id);
    saveTasks(updatedTasks);
    toast.success("Task deleted successfully!");
  };

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    toast.success("Logged out successfully");
    navigate("/signin");
  };

  if (!user) return null;

  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My Tasks</h1>
            <p className="text-sm text-muted-foreground">Welcome back, {user.name}!</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold">
                {tasks.length === 0 ? "No tasks yet" : `${tasks.length} total tasks`}
              </h2>
              {tasks.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  {completedCount} completed, {tasks.length - completedCount} remaining
                </p>
              )}
            </div>
            <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Add Task
            </Button>
          </div>

          <TaskList
            tasks={tasks}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
          />
        </div>
      </main>

      <AddTaskDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddTask}
      />
    </div>
  );
};

export default Home;
