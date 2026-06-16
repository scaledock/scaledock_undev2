"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc/client";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Search, Filter, Loader2, ArrowLeft, Settings, CheckCircle2, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { CheckSquare } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem
} from "@/components/ui/dropdown-menu";
import { DndContext, DragOverlay, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors, DragStartEvent, DragOverEvent, DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { KanbanColumn } from "@/components/KanbanColumn";
import { KanbanCard } from "@/components/KanbanCard";
import { TaskDrawer } from "@/components/TaskDrawer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

const COLUMNS = ["To Do", "In Progress", "In Review", "Done"];

export default function ProjectBoardPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  
  const { data: project, isLoading: isLoadingProject } = trpc.projects.list.useQuery(undefined, {
    select: (projects) => projects.find(p => p.id === projectId)
  });
  
  const { data: fetchedTasks, isLoading: isLoadingTasks, refetch } = trpc.tasks.listByProject.useQuery({ projectId });
  const utils = trpc.useUtils();
  const updatePosition = trpc.tasks.updatePosition.useMutation({
    onMutate: async (newPos) => {
      await utils.tasks.listByProject.cancel({ projectId });
      const previousTasks = utils.tasks.listByProject.getData({ projectId });
      
      utils.tasks.listByProject.setData({ projectId }, (old) => {
        if (!old) return old;
        return old.map(t => t.id === newPos.taskId ? { ...t, status: newPos.status, sort_order: newPos.sort_order } : t);
      });
      return { previousTasks };
    },
    onError: (err, newPos, context) => {
      if (context?.previousTasks) {
        utils.tasks.listByProject.setData({ projectId }, context.previousTasks);
      }
    },
    onSettled: () => {
      utils.tasks.listByProject.invalidate({ projectId });
    }
  });

  const updateProjectMutation = trpc.projects.update.useMutation({
    onSuccess: () => {
      setIsProjectSettingsOpen(false);
      utils.projects.list.invalidate();
    }
  });
  const createTask = trpc.tasks.create.useMutation({
    onSuccess: (newTask) => {
      refetch();
      if (newTask) {
        setSelectedTaskForDrawer(newTask);
        setIsDrawerOpen(true);
      }
    }
  });

  const [tasks, setTasks] = useState<any[]>([]);
  const [activeTask, setActiveTask] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedTaskForDrawer, setSelectedTaskForDrawer] = useState<any | null>(null);

  // New task modal state
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskStatus, setNewTaskStatus] = useState("To Do");

  const [filterAssignee, setFilterAssignee] = useState<string | null>(null);

  // Project Settings Modal state
  const [isProjectSettingsOpen, setIsProjectSettingsOpen] = useState(false);
  const [settingsFormData, setSettingsFormData] = useState({ name: "", status: "", startDate: "", dueDate: "" });

  // Get unique assignees for filter
  const uniqueAssignees = Array.from(new Map(
    tasks.flatMap(t => t.assignees || []).map((a: any) => [a.user_id, a])
  ).values());

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesAssignee = filterAssignee ? t.assignees?.some((a: any) => a.user_id === filterAssignee) : true;
    return matchesSearch && matchesAssignee;
  });

  const openProjectSettings = () => {
    if (project) {
      setSettingsFormData({
        name: project.name || "",
        status: project.status || "Active",
        startDate: project.start_date ? new Date(project.start_date).toISOString().split("T")[0] : "",
        dueDate: project.due_date ? new Date(project.due_date).toISOString().split("T")[0] : "",
      });
      setIsProjectSettingsOpen(true);
    }
  };

  const handleSaveSettings = () => {
    updateProjectMutation.mutate({
      id: projectId,
      name: settingsFormData.name,
      status: settingsFormData.status,
      startDate: settingsFormData.startDate || undefined,
      dueDate: settingsFormData.dueDate || undefined,
    });
  };

  useEffect(() => {
    if (fetchedTasks) {
      setTasks(fetchedTasks);
    }
  }, [fetchedTasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find(t => t.id === active.id);
    setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === "Task";
    const isOverTask = over.data.current?.type === "Task";
    const isOverColumn = over.data.current?.type === "Column";

    if (!isActiveTask) return;

    // Dropping a Task over another Task
    if (isActiveTask && isOverTask) {
      setTasks(prev => {
        const activeIndex = prev.findIndex(t => t.id === activeId);
        const overIndex = prev.findIndex(t => t.id === overId);

        if (prev[activeIndex].status !== prev[overIndex].status) {
          const newTasks = [...prev];
          newTasks[activeIndex].status = prev[overIndex].status;
          return arrayMove(newTasks, activeIndex, overIndex);
        }

        return arrayMove(prev, activeIndex, overIndex);
      });
    }

    // Dropping a Task over an empty Column area
    if (isActiveTask && isOverColumn) {
      setTasks(prev => {
        const activeIndex = prev.findIndex(t => t.id === activeId);
        const newTasks = [...prev];
        newTasks[activeIndex].status = overId;
        return arrayMove(newTasks, activeIndex, activeIndex);
      });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const task = tasks.find(t => t.id === activeId);
    
    if (task) {
      // Re-calculate sort_orders for the column the task was dropped into
      const columnTasks = tasks.filter(t => t.status === task.status);
      const droppedIndex = columnTasks.findIndex(t => t.id === activeId);
      
      // Calculate new sort_order based on surrounding tasks
      let newSortOrder = task.sort_order;
      if (columnTasks.length === 1) {
        newSortOrder = 1000;
      } else if (droppedIndex === 0) {
        newSortOrder = columnTasks[1].sort_order - 1000;
      } else if (droppedIndex === columnTasks.length - 1) {
        newSortOrder = columnTasks[droppedIndex - 1].sort_order + 1000;
      } else {
        newSortOrder = (columnTasks[droppedIndex - 1].sort_order + columnTasks[droppedIndex + 1].sort_order) / 2;
      }

      // Optimistically update
      setTasks(prev => prev.map(t => t.id === activeId ? { ...t, sort_order: newSortOrder } : t));

      // Persist to DB
      updatePosition.mutate({
        taskId: activeId as string,
        status: task.status,
        sort_order: newSortOrder
      });
    }
  };

  const handleCreateTask = (status: string) => {
    setNewTaskStatus(status);
    setNewTaskTitle("");
    setIsNewTaskModalOpen(true);
  };

  const submitNewTask = () => {
    if (newTaskTitle.trim()) {
      createTask.mutate({ projectId, title: newTaskTitle, status: newTaskStatus });
      setIsNewTaskModalOpen(false);
    }
  };

  const openDrawer = (task: any) => {
    setSelectedTaskForDrawer(task);
    setIsDrawerOpen(true);
  };

  if (isLoadingProject || isLoadingTasks) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div className="flex items-center gap-4">
          <Link 
            href="/projects"
            className="w-10 h-10 rounded-full bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-slate-50 hover:bg-slate-50 dark:hover:bg-[#1E293B] transition-colors shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">{project?.name || "Kanban Board"}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{project?.clientName}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              className="pl-9 w-64 bg-white dark:bg-[#0F172A]" 
              placeholder="Search tasks..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-white dark:bg-[#0F172A] relative">
                <Filter className="w-4 h-4" />
                Filter
                {filterAssignee && (
                  <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-brand-blue rounded-full border-2 border-white dark:border-[#0F172A]" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Filter by Assignee</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={filterAssignee === null}
                onCheckedChange={() => setFilterAssignee(null)}
              >
                All Team Members
              </DropdownMenuCheckboxItem>
              {uniqueAssignees.map((assignee: any) => (
                <DropdownMenuCheckboxItem
                  key={assignee.user_id}
                  checked={filterAssignee === assignee.user_id}
                  onCheckedChange={() => setFilterAssignee(assignee.user_id)}
                >
                  {assignee.name}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" size="icon" className="bg-white dark:bg-[#0F172A]" onClick={openProjectSettings}>
            <Settings className="w-4 h-4 text-slate-500" />
          </Button>

          <Button className="bg-brand-blue hover:bg-brand-blue/90 gap-2" onClick={() => handleCreateTask("To Do")}>
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 pb-4 min-h-0">
        {fetchedTasks?.length === 0 ? (
          <div className="pt-20">
            <EmptyState
              icon={CheckSquare}
              heading="No tasks here"
              subtext="Break down your project into actionable tasks."
              buttonText="Create Task"
              onButtonClick={() => handleCreateTask("To Do")}
            />
          </div>
        ) : (
          <div className="flex h-full gap-4 px-1 w-full overflow-x-auto items-start">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
            >
              {COLUMNS.map(columnId => (
                <KanbanColumn 
                  key={columnId} 
                  column={columnId} 
                  tasks={filteredTasks.filter(t => t.status === columnId)}
                  onCreateTask={() => handleCreateTask(columnId)}
                  onTaskClick={openDrawer}
                />
              ))}

              <DragOverlay>
                {activeTask ? <KanbanCard task={activeTask} isOverlay /> : null}
              </DragOverlay>
            </DndContext>
          </div>
        )}
      </div>

      {isDrawerOpen && selectedTaskForDrawer && (
        <TaskDrawer 
          task={selectedTaskForDrawer} 
          isOpen={isDrawerOpen} 
          onClose={() => setIsDrawerOpen(false)} 
          refetchTasks={refetch}
        />
      )}

      <Dialog open={isNewTaskModalOpen} onOpenChange={setIsNewTaskModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
            <DialogDescription>
              Add a new task to {newTaskStatus}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Task Title</Label>
              <Input
                id="title"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="e.g. Design homepage..."
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    submitNewTask();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsNewTaskModalOpen(false)}>Cancel</Button>
            <Button 
              onClick={submitNewTask} 
              className="bg-brand-blue hover:bg-brand-blue/90" 
              disabled={!newTaskTitle.trim()}
            >
              Create Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isProjectSettingsOpen} onOpenChange={setIsProjectSettingsOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Project Settings</DialogTitle>
            <DialogDescription>
              Update project details or mark it as completed.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Project Name</Label>
              <Input
                id="edit-name"
                value={settingsFormData.name}
                onChange={(e) => setSettingsFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Project name"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-startDate">Start Date</Label>
                <Input
                  id="edit-startDate"
                  type="date"
                  value={settingsFormData.startDate}
                  onChange={(e) => setSettingsFormData(prev => ({ ...prev, startDate: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-dueDate">Due Date</Label>
                <Input
                  id="edit-dueDate"
                  type="date"
                  value={settingsFormData.dueDate}
                  onChange={(e) => setSettingsFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t mt-2">
              <Label>Project Status</Label>
              <div className="flex gap-2">
                <Button 
                  type="button"
                  variant={settingsFormData.status === "Active" ? "default" : "outline"}
                  className={settingsFormData.status === "Active" ? "bg-emerald-600 hover:bg-emerald-700" : ""}
                  onClick={() => setSettingsFormData(prev => ({ ...prev, status: "Active" }))}
                >
                  Active
                </Button>
                <Button 
                  type="button"
                  variant={settingsFormData.status === "Completed" ? "default" : "outline"}
                  className={settingsFormData.status === "Completed" ? "bg-brand-blue hover:bg-brand-blue/90" : ""}
                  onClick={() => setSettingsFormData(prev => ({ ...prev, status: "Completed" }))}
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Completed
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsProjectSettingsOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleSaveSettings} 
              className="bg-slate-900 text-white" 
              disabled={updateProjectMutation.isPending}
            >
              {updateProjectMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
