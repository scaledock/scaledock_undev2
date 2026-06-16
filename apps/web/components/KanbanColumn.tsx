import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { KanbanCard } from "./KanbanCard";
import { Plus } from "lucide-react";

export function KanbanColumn({ column, tasks, onCreateTask, onTaskClick }: { column: string, tasks: any[], onCreateTask: () => void, onTaskClick: (task: any) => void }) {
  const { setNodeRef } = useDroppable({
    id: column,
    data: {
      type: "Column",
      column,
    },
  });

  return (
    <div className="flex flex-col bg-slate-50/80 dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 flex-1 min-w-[250px] max-w-sm shrink-0 h-fit max-h-full">
      <div className="p-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0F172A]/50 rounded-t-xl">
        <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          {column}
          <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs px-2 py-0.5 rounded-full font-semibold">
            {tasks.length}
          </span>
        </h3>
        <button 
          onClick={onCreateTask}
          className="text-slate-400 hover:text-brand-blue hover:bg-brand-blue/10 p-1 rounded transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div 
        ref={setNodeRef}
        className="flex-1 p-3 overflow-y-auto space-y-3 min-h-[100px]"
      >
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <KanbanCard key={task.id} task={task} onClick={() => onTaskClick(task)} />
          ))}
        </SortableContext>
        
        {/* Invisible drop zone at bottom */}
        {tasks.length === 0 && (
          <div className="h-full border-2 border-dashed border-transparent rounded-lg flex items-center justify-center text-slate-400 text-sm">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
}
