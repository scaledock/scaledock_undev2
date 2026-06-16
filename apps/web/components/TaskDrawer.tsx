import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc/client";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./ui/sheet";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Loader2, Plus, X, MessageSquare, CheckSquare, Clock, AlertCircle } from "lucide-react";
import { Badge } from "./ui/badge";

export function TaskDrawer({ task, isOpen, onClose, refetchTasks }: { task: any, isOpen: boolean, onClose: () => void, refetchTasks: () => void }) {
  const utils = trpc.useUtils();
  
  // Local state for instant updates before saving
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [priority, setPriority] = useState(task.priority);
  const [status, setStatus] = useState(task.status);
  const [dueDate, setDueDate] = useState(task.due_date ? new Date(task.due_date).toISOString().split('T')[0] : "");
  const [recurrence, setRecurrence] = useState(task.recurrence || "none");
  
  const [checklist, setChecklist] = useState<any[]>(task.checklist || []);
  const [newChecklistItem, setNewChecklistItem] = useState("");
  
  const [newComment, setNewComment] = useState("");

  const updateDetails = trpc.tasks.updateDetails.useMutation({
    onSuccess: () => {
      refetchTasks();
    }
  });

  const { data: comments, refetch: refetchComments } = trpc.tasks.getComments.useQuery({ taskId: task.id }, { enabled: isOpen });
  const addComment = trpc.tasks.addComment.useMutation({
    onSuccess: () => {
      setNewComment("");
      refetchComments();
    }
  });

  const { data: teamMembers } = trpc.projects.getTeamMembers.useQuery(undefined, { enabled: isOpen });
  const updateAssignees = trpc.tasks.updateAssignees.useMutation({
    onSuccess: () => refetchTasks()
  });

  // Handle Debounced Save for Details
  useEffect(() => {
    const timer = setTimeout(() => {
      if (title !== task.title || description !== task.description || priority !== task.priority || status !== task.status || dueDate !== (task.due_date ? new Date(task.due_date).toISOString().split('T')[0] : "") || recurrence !== (task.recurrence || "none")) {
        updateDetails.mutate({
          taskId: task.id,
          title,
          description,
          priority,
          status,
          dueDate: dueDate || null,
          recurrence
        });
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [title, description, priority, status, dueDate, recurrence]);

  // Handle Checklist save
  const saveChecklist = (newList: any[]) => {
    setChecklist(newList);
    updateDetails.mutate({ taskId: task.id, checklist: newList });
  };

  const handleAddChecklist = () => {
    if (!newChecklistItem.trim()) return;
    saveChecklist([...checklist, { id: Math.random().toString(36).substr(2, 9), title: newChecklistItem, completed: false }]);
    setNewChecklistItem("");
  };

  const toggleChecklist = (id: string) => {
    saveChecklist(checklist.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  const deleteChecklist = (id: string) => {
    saveChecklist(checklist.filter(item => item.id !== id));
  };

  const handleAssigneeToggle = (userId: string) => {
    const currentIds = task.assignees?.map((a: any) => a.id) || [];
    const newIds = currentIds.includes(userId) 
      ? currentIds.filter((id: string) => id !== userId)
      : [...currentIds, userId];
    
    updateAssignees.mutate({ taskId: task.id, userIds: newIds });
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto bg-slate-50 p-0 sm:p-0">
        <div className="bg-white border-b border-slate-200 p-6 pr-12 sticky top-0 z-10">
          <Input 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            className="text-2xl font-bold border-none shadow-none px-0 focus-visible:ring-0" 
          />
          <div className="flex flex-wrap items-center gap-4 mt-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 w-16">Status</span>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-8 w-32 bg-slate-50 border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="To Do">To Do</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="In Review">In Review</SelectItem>
                  <SelectItem value="Done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 w-14">Priority</span>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger className="h-8 w-32 bg-slate-50 border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 w-16">Recurrence</span>
              <Select value={recurrence} onValueChange={setRecurrence}>
                <SelectTrigger className="h-8 w-32 bg-slate-50 border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-8">
          
          {/* Description */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-slate-400" />
              Description
            </h3>
            <Textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a more detailed description..."
              className="min-h-[100px] bg-white resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-8">
            {/* Due Date */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400" />
                Due Date
              </h3>
              <Input 
                type="date" 
                value={dueDate} 
                onChange={(e) => setDueDate(e.target.value)}
                className="bg-white w-full"
              />
            </div>

            {/* Assignees */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-slate-400" />
                Assignees
              </h3>
              <div className="flex flex-wrap gap-2">
                {teamMembers?.map(member => {
                  const isAssigned = task.assignees?.some((a: any) => a.id === member.id);
                  return (
                    <Badge 
                      key={member.id}
                      onClick={() => handleAssigneeToggle(member.id)}
                      variant={isAssigned ? "default" : "outline"}
                      className={`cursor-pointer ${isAssigned ? 'bg-brand-blue hover:bg-brand-blue/90' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                    >
                      {member.name}
                    </Badge>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Checklist */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-slate-400" />
              Checklist
            </h3>
            <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
              {checklist.map(item => (
                <div key={item.id} className="flex items-center gap-3 group">
                  <input 
                    type="checkbox" 
                    checked={item.completed} 
                    onChange={() => toggleChecklist(item.id)}
                    className="w-4 h-4 rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
                  />
                  <span className={`text-sm flex-1 ${item.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                    {item.title}
                  </span>
                  <button onClick={() => deleteChecklist(item.id)} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <div className="flex gap-2 pt-2 border-t border-slate-100 mt-2">
                <Input 
                  value={newChecklistItem}
                  onChange={(e) => setNewChecklistItem(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddChecklist()}
                  placeholder="Add an item..."
                  className="h-8 text-sm"
                />
                <Button size="sm" onClick={handleAddChecklist} className="bg-slate-100 text-slate-700 hover:bg-slate-200">
                  Add
                </Button>
              </div>
            </div>
          </div>

          {/* Comments */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-slate-400" />
              Activity & Comments
            </h3>
            <div className="space-y-4 mb-4">
              {comments?.map(comment => (
                <div key={comment.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0 flex items-center justify-center text-xs font-bold text-slate-600">
                    {comment.user.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-semibold text-sm text-slate-800">{comment.user.name}</span>
                      <span className="text-xs text-slate-400">{comment.created_at ? new Date(comment.created_at).toLocaleString() : ''}</span>
                    </div>
                    <div className="bg-white border border-slate-200 p-3 rounded-lg rounded-tl-none mt-1 text-sm text-slate-700">
                      {comment.content}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Textarea 
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="bg-white min-h-[80px]"
              />
            </div>
            <div className="flex justify-end">
              <Button 
                onClick={() => addComment.mutate({ taskId: task.id, content: newComment })}
                disabled={!newComment.trim() || addComment.isPending}
                className="bg-brand-blue"
              >
                {addComment.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Comment"}
              </Button>
            </div>
          </div>

        </div>
      </SheetContent>
    </Sheet>
  );
}
