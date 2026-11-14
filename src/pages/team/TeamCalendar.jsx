import React from "react";
import {
  CalendarDays,
  AlertTriangle,
  Clock,
  Building2,
  Fingerprint,
  ChevronRight,
  ShieldAlert,
  FileCheck2,
} from "lucide-react";
import { useTeamData } from "./teamStore";
import { useNavigate } from "react-router-dom";

export default function TeamCalendar() {
  const { files, tasks } = useTeamData();
  const navigate = useNavigate();

  // Extract all time-sensitive milestones from files and tasks
  const events = [];

  // 1. Files with Requerimientos (Urgent 10-day window)
  files
    .filter((f) => f.stage === "requerimiento")
    .forEach((f) => {
      events.push({
        id: `req_${f.id}`,
        title: `⚠️ Requerimiento: ${f.client.fullName}`,
        subtext: `Extranjería response deadline • Expediente ${f.procedure.expedienteNumber || ""}`,
        date: f.procedure.targetResolutionDate || "2026-11-18",
        type: "requerimiento",
        fileId: f.id,
      });
    });

  // 2. Files with target resolutions
  files
    .filter((f) => f.stage === "submitted" && f.procedure.targetResolutionDate)
    .forEach((f) => {
      events.push({
        id: `res_${f.id}`,
        title: `🏛️ UGE Expected Resolution: ${f.client.fullName}`,
        subtext: `${f.procedure.typeName} • ${f.procedure.authorityName}`,
        date: f.procedure.targetResolutionDate,
        type: "resolution",
        fileId: f.id,
      });
    });

  // 3. Favorable files awaiting TIE Card Huellas
  files
    .filter((f) => f.stage === "favorable")
    .forEach((f) => {
      events.push({
        id: `tie_${f.id}`,
        title: `🪪 TIE Cita de Huellas: ${f.client.fullName}`,
        subtext: `Appointment for fingerprinting and card issuance`,
        date: "2026-11-24",
        type: "tie",
        fileId: f.id,
      });
    });

  // 4. Time-sensitive tasks
  tasks
    .filter((t) => t.status !== "done" && t.dueDate)
    .forEach((t) => {
      events.push({
        id: `task_${t.id}`,
        title: `Task: ${t.title}`,
        subtext: t.clientName ? `Client: ${t.clientName}` : "Office Task",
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
          <span>Deadlines & Agenda</span>
          <span className="text-sm font-semibold text-slate-400">({events.length})</span>
        </h1>
        <p className="text-xs text-slate-400">
          UGE administrative silence, requerimientos & fingerprint dates
        </p>
      </div>

      {/* Critical Requerimiento Banner (if any) */}
      {events.some((e) => e.type === "requerimiento") && (
        <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/30 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <h3 className="font-bold text-red-300">Urgent Administrative Deadlines Active</h3>
            <p className="text-red-400/90 mt-0.5 leading-relaxed">
              Spanish immigration law allows strictly 10 business days to respond to formal requerimientos.
            </p>
          </div>
        </div>
      )}

      {/* Agenda Timeline List */}
      <div className="space-y-3">
        {events.map((event) => {
          const isUrgent = event.type === "requerimiento" || event.type === "urgent_task";

          return (
            <div
              key={event.id}
              onClick={() => {
                if (event.fileId) {
                  navigate("/team/files");
                } else {
                  navigate("/team/tasks");
                }
              }}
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
                      event.type === "requerimiento"
                        ? "bg-red-500/20 text-red-400"
                        : event.type === "tie"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-blue-500/20 text-blue-400"
                    }`}
                  >
                    {event.type === "requerimiento" ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : event.type === "tie" ? (
                      <Fingerprint className="w-5 h-5" />
                    ) : (
                      <CalendarDays className="w-5 h-5" />
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white leading-tight">{event.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{event.subtext}</p>
                    <div className="flex items-center gap-2 mt-2 text-[11px] font-medium text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-[#F15F22]" />
                      <span>{event.date}</span>
                    </div>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-500 shrink-0 mt-3" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

