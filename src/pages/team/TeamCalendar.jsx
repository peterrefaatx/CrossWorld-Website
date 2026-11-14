import React from "react";
import {
  CalendarDays,
  AlertTriangle,
  Clock,
  Briefcase,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";
import { useTeamData } from "./teamStore";
import { useNavigate } from "react-router-dom";

export default function TeamCalendar() {
  const { clients, tasks, currentUser } = useTeamData();
  const navigate = useNavigate();

  // User-specific filtering
  const userTasks = tasks.filter(
    (t) => currentUser?.isAdmin || t.assignedToId === currentUser?.id
  );

  // Extract all time-sensitive milestones from user's tasks
  const events = [];

  userTasks
    .filter((t) => t.status !== "done" && t.dueDate)
    .forEach((t) => {
      events.push({
        id: `task_${t.id}`,
        title: t.title,
        subtext: t.clientName ? `Client: ${t.clientName}` : "General Task",
        date: t.dueDate,
        type: t.priority === "urgent" ? "urgent_task" : "task",
        taskId: t.id,
      });
    });

  // Sort events by date ascending
  events.sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <div className="space-y-4">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <span>Upcoming Deadlines</span>
          <span className="text-sm font-semibold text-slate-400">({events.length})</span>
        </h1>
        <p className="text-xs text-slate-400">
          Due dates and follow-ups for {currentUser?.name}
        </p>
      </div>

      {/* Critical Banner if any urgent task */}
      {events.some((e) => e.type === "urgent_task") && (
        <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/30 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <h3 className="font-bold text-red-300">Urgent Deadlines Pending</h3>
            <p className="text-red-400/90 mt-0.5 leading-relaxed">
              You have urgent assignments due soon. Check priority items below.
            </p>
          </div>
        </div>
      )}

      {/* Agenda Timeline List */}
      <div className="space-y-3">
        {events.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-3xl bg-slate-900/50 border border-white/5">
            <CalendarDays className="w-10 h-10 text-slate-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-300">No upcoming deadlines</p>
            <p className="text-xs text-slate-500 mt-1">All your tasks are up to date.</p>
          </div>
        ) : (
          events.map((event) => {
            const isUrgent = event.type === "urgent_task";

            return (
              <div
                key={event.id}
                onClick={() => navigate("/team/tasks")}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  isUrgent
                    ? "bg-gradient-to-br from-red-950/20 to-slate-900 border-red-500/30 hover:border-red-500/50 shadow-lg shadow-red-950/20"
                    : "bg-gradient-to-br from-slate-900/90 to-[#0e1724]/90 border-white/10 hover:border-white/20 shadow-lg shadow-black/20"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isUrgent ? "bg-red-500/20 text-red-400" : "bg-blue-500/20 text-blue-400"
                      }`}
                    >
                      {isUrgent ? (
                        <AlertTriangle className="w-5 h-5" />
                      ) : (
                        <CalendarDays className="w-5 h-5" />
                      )}
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-white leading-tight">{event.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{event.subtext}</p>
                      <div className="flex items-center gap-2 mt-2 text-[11px] font-medium text-slate-300">
                        <Clock className="w-3.5 h-3.5 text-[#F15F22]" />
                        <span>Due: {event.date}</span>
                      </div>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-slate-500 shrink-0 mt-3" />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
