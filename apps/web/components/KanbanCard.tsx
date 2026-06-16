import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Clock, GripHorizontal, CheckSquare } from "lucide-react";

export function KanbanCard({ task, onClick, isOverlay }: { task: any, onClick?: () => void, isOverlay?: boolean }) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging && !isOverlay) {
    return (
      <div 
        ref={setNodeRef}
        style={style}
        className="h-24 w-full bg-slate-200/50 border-2 border-slate-300 border-dashed rounded-lg"
      />
    );
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-50 text-red-700 border-red-200';
      case 'Low': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default: return 'bg-orange-50 text-orange-700 border-orange-200'; // Medium
    }
  };

  const completedChecklist = task.checklist?.filter((c: any) => c.completed)?.length || 0;
  const totalChecklist = task.checklist?.length || 0;

  return (
    <Card 
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      className={`p-3 cursor-pointer hover:shadow-md hover:border-brand-blue/40 transition-all bg-white relative group ${isOverlay ? 'shadow-xl scale-105 rotate-2 cursor-grabbing' : ''}`}
    >
      <div 
        {...attributes} 
        {...listeners} 
        className="absolute top-2 right-2 p-1 text-slate-300 hover:text-slate-500 rounded cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <GripHorizontal className="w-4 h-4" />
      </div>

      <div className="flex gap-2 mb-2 pr-6">
        <Badge variant="outline" className={`text-[10px] uppercase font-bold tracking-wider py-0 px-1.5 ${getPriorityColor(task.priority)}`}>
          {task.priority}
        </Badge>
      </div>

      <h4 className="font-semibold text-sm text-slate-800 leading-tight mb-3">
        {task.title}
      </h4>

      <div className="flex items-center justify-between text-xs text-slate-500 mt-auto pt-2 border-t border-slate-100">
        <div className="flex items-center gap-3">
          {totalChecklist > 0 && (
            <div className={`flex items-center gap-1 font-medium ${completedChecklist === totalChecklist ? 'text-emerald-600' : ''}`}>
              <CheckSquare className="w-3.5 h-3.5" />
              {completedChecklist}/{totalChecklist}
            </div>
          )}
          {task.due_date && (
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </div>
          )}
        </div>

        {/* Assignees avatars */}
        <div className="flex -space-x-1.5">
          {task.assignees?.map((assignee: any) => (
            <div key={assignee.id} className="w-6 h-6 rounded-full bg-brand-blue text-white flex items-center justify-center text-[9px] font-bold ring-2 ring-white" title={assignee.name}>
              {assignee.name.substring(0, 2).toUpperCase()}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
