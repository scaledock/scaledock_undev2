"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Plus, LayoutGrid, List as ListIcon, CheckSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useUserRole } from "@/hooks/use-user-role";
import { KanbanColumn } from "@/components/KanbanColumn";
import { KanbanCard } from "@/components/KanbanCard";
import { TaskDrawer } from "@/components/TaskDrawer";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TaskFormDialog } from "@/components/TaskFormDialog";

const COLUMNS = ["To Do", "In Progress", "In Review", "Done"];

export default function TasksPage() {
  const [view, setView] = useState("board");
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState<any[]>([]);
  const [activeTask, setActiveTask] = useState<any | null>(null);
  
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedTaskForDrawer, setSelectedTaskForDrawer] = useState<any>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const { data: fetchedTasks, refetch, isLoading } = trpc.tasks.list.useQuery({
    filters: { search }
  });

  const updateTaskPosition = trpc.tasks.updatePosition.useMutation({
    onSuccess: () => refetch()
  });

  useEffect(() => {
    if (fetchedTasks) setTasks(fetchedTasks);
  }, [fetchedTasks]);

  const { role } = useUserRole();
  const isTeamMember = role === "team_member";

  const filteredTasks = tasks.filter(t => 
    t.title.toLowerCase().includes(search.toLowerCase()) || 
    (t.description && t.description.toLowerCase().includes(search.toLowerCase()))
  );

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

    const activeId = active.id as string;
    const overId = over.id as string;

    const isActiveTask = active.data.current?.type === "Task";
    const isOverTask = over.data.current?.type === "Task";
    const isOverColumn = over.data.current?.type === "Column";

    if (isActiveTask && (isOverTask || isOverColumn)) {
      const activeTaskIndex = tasks.findIndex(t => t.id === activeId);
      const activeTaskObj = tasks[activeTaskIndex];
      const previousTaskObj = fetchedTasks?.find((t: any) => t.id === activeId);
      
      const overIndex = isOverTask ? tasks.findIndex(t => t.id === overId) : tasks.filter(t => t.status === overId).length;
      
      // Calculate sort order
      const newStatusTasks = tasks.filter(t => t.status === activeTaskObj.status);
      const targetIndex = newStatusTasks.findIndex(t => t.id === activeId);
      
      let newSortOrder = 1000;
      if (newStatusTasks.length > 1) {
        if (targetIndex === 0) {
          newSortOrder = newStatusTasks[1].sort_order - 500;
        } else if (targetIndex === newStatusTasks.length - 1) {
          newSortOrder = newStatusTasks[targetIndex - 1].sort_order + 500;
        } else {
          newSortOrder = (newStatusTasks[targetIndex - 1].sort_order + newStatusTasks[targetIndex + 1].sort_order) / 2;
        }
      }

      if (previousTaskObj && (previousTaskObj.status !== activeTaskObj.status || previousTaskObj.sort_order !== newSortOrder)) {
        updateTaskPosition.mutate({
          taskId: activeId,
          status: activeTaskObj.status,
          sort_order: newSortOrder
        });
      }
    }
  };

  const openDrawer = (task: any) => {
    setSelectedTaskForDrawer(task);
    setIsDrawerOpen(true);
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6 h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Tasks</h2>
        <div className="flex items-center space-x-2">
          {!isTeamMember && (
            <Button onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add Task
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-4 mb-4">
        <div className="flex-1 max-w-sm">
          <Input 
            placeholder="Search tasks..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex items-center rounded-md border p-1 bg-muted/20">
          <Button 
            variant={view === "board" ? "secondary" : "ghost"} 
            size="sm" 
            onClick={() => setView("board")}
            className="h-7 px-2"
          >
            <LayoutGrid className="h-4 w-4 mr-2" /> Board
          </Button>
          <Button 
            variant={view === "list" ? "secondary" : "ghost"} 
            size="sm" 
            onClick={() => setView("list")}
            className="h-7 px-2"
          >
            <ListIcon className="h-4 w-4 mr-2" /> List
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-muted-foreground flex-1 flex items-center justify-center">Loading tasks...</div>
      ) : (
        <div className="flex-1 overflow-hidden">
          {view === "board" ? (
            <div className="flex h-full gap-4 px-1 w-full overflow-x-auto items-start pb-4">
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
                    onCreateTask={() => {}}
                    onTaskClick={openDrawer}
                  />
                ))}
                <DragOverlay>
                  {activeTask ? <KanbanCard task={activeTask} isOverlay /> : null}
                </DragOverlay>
              </DndContext>
            </div>
          ) : (
            <div className="rounded-md border p-4 bg-card h-full overflow-y-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                  <tr>
                    <th className="px-6 py-3 font-medium">Task</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Priority</th>
                    <th className="px-6 py-3 font-medium">Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map(task => (
                    <tr key={task.id} className="border-b last:border-b-0 hover:bg-muted/50 cursor-pointer" onClick={() => openDrawer(task)}>
                      <td className="px-6 py-4 font-medium">{task.title}</td>
                      <td className="px-6 py-4">{task.status}</td>
                      <td className="px-6 py-4">{task.priority}</td>
                      <td className="px-6 py-4">{task.due_date ? new Date(task.due_date).toLocaleDateString() : '-'}</td>
                    </tr>
                  ))}
                  {filteredTasks.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                        No tasks found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {isDrawerOpen && selectedTaskForDrawer && (
        <TaskDrawer 
          task={selectedTaskForDrawer} 
          isOpen={isDrawerOpen} 
          onClose={() => setIsDrawerOpen(false)} 
          refetchTasks={refetch}
        />
      )}

      {isCreateModalOpen && (
        <TaskFormDialog
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          refetchTasks={refetch}
        />
      )}
    </div>
  );
}
