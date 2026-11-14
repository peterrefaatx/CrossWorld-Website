import React, { useState } from "react";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  FolderKanban,
  CheckSquare,
  CalendarDays,
  Users,
  Plus,
  Share2,
  X,
  UserCheck,
  ChevronDown,
} from "lucide-react";
import { useTeamData } from "./teamStore";
import SEO from "@/components/SEO";

export default function TeamLayout() {
  const { files, tasks, teamMembers, currentUser, store } = useTeamData();
  const location = useLocation();
  const navigate = useNavigate();

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [newType, setNewType] = useState("file"); // 'file' or 'task'

  // New File Form State
  const [fileForm, setFileForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    nationality: "Egyptian",
    passportOrNie: "",
    procedureType: "nomadas_digitales",
    authority: "UGE_CE",
    assignedLawyerId: "tm_1",
  });

  // New Task Form State
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    fileId: "",
    assignedToId: "tm_1",
    priority: "high",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
  });

  // Urgent and pending badges
  const pendingTasksCount = tasks.filter((t) => t.status !== "done").length;
  const urgentTasksCount = tasks.filter(
    (t) => t.status !== "done" && t.priority === "urgent"
  ).length;

  const handleCreateFile = (e) => {
    e.preventDefault();
    if (!fileForm.fullName.trim()) return;

    const procedureNames = {
      nomadas_digitales: { en: "Digital Nomad Visa", ar: "إقامة الرحل الرقميين" },
      arraigo_sociolaboral: { en: "Arraigo Sociolaboral", ar: "أرايجو عمالي" },
      arraigo_socioformativo: { en: "Arraigo Socioformativo", ar: "أرايجو تدريبي" },
      no_lucrativa: { en: "Non-Lucrative Residency", ar: "إقامة غير ربحية" },
      estudio: { en: "Student Stay (FP)", ar: "إقامة دراسة" },
      pareja_hecho: { en: "Pareja de Hecho", ar: "باريكا دي إيتشو" },
    };

    const authorityNames = {
      UGE_CE: "UGE Madrid (Grandes Empresas)",
      EXTRANJERIA_MADRID: "Oficina de Extranjería Madrid",
      CONSULATE: "Consulado General de España",
    };

    store.addFile({
      client: {
        fullName: fileForm.fullName,
        phone: fileForm.phone || "+34600000000",
        email: fileForm.email,
        nationality: fileForm.nationality,
        passportOrNie: fileForm.passportOrNie || "En trámite",
      },
      procedure: {
        type: fileForm.procedureType,
        typeName: procedureNames[fileForm.procedureType]?.en || "Immigration Case",
        typeNameAr: procedureNames[fileForm.procedureType]?.ar || "ملف هجرة",
        authority: fileForm.authority,
        authorityName: authorityNames[fileForm.authority] || "Extranjería",
        expedienteNumber: `28/${Math.floor(100000 + Math.random() * 900000)}/26`,
        submissionDate: new Date().toISOString().split("T")[0],
      },
      stage: "collecting_docs",
      assignedLawyerId: fileForm.assignedLawyerId,
      documents: [],
      notes: [
        {
          id: `n_${Date.now()}`,
          author: currentUser.name,
          text: "Opened file initialized via CrossWorld Mobile App.",
          date: new Date().toISOString().replace("T", " ").slice(0, 16),
        },
      ],
    });

    setQuickAddOpen(false);
    setFileForm({
      fullName: "",
      phone: "",
      email: "",
      nationality: "Egyptian",
      passportOrNie: "",
      procedureType: "nomadas_digitales",
      authority: "UGE_CE",
      assignedLawyerId: currentUser.id,
    });
    navigate("/team/files");
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;

    const linkedFile = files.find((f) => f.id === taskForm.fileId);

    store.addTask({
      title: taskForm.title,
      description: taskForm.description,
      fileId: taskForm.fileId || undefined,
      clientName: linkedFile ? linkedFile.client.fullName : undefined,
      assignedToId: taskForm.assignedToId,
      priority: taskForm.priority,
      dueDate: taskForm.dueDate,
      status: "todo",
      checklist: [],
    });

    setQuickAddOpen(false);
    setTaskForm({
      title: "",
      description: "",
      fileId: "",
      assignedToId: currentUser.id,
      priority: "high",
      dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
    });
    navigate("/team/tasks");
  };

  return (
    <div className="min-h-screen bg-[#070d14] text-slate-100 font-sans antialiased flex flex-col selection:bg-[#F15F22] selection:text-white pb-24">
      <SEO
        title="CrossWorld Team Portal | Cases & Tasks"
        description="Internal operations portal for CrossWorld legal team to track client expedientes and assignments."
        noindex={true}
      />

      {/* Top Mobile Bar */}
      <header className="sticky top-0 z-30 bg-[#070d14]/90 backdrop-blur-xl border-b border-white/10 px-4 py-3 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)]">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F15F22] to-[#c74510] flex items-center justify-center shadow-lg shadow-[#F15F22]/20">
              <img
                src="/images/logo-official-brand.png"
                alt="CW"
                className="w-6 h-6 object-contain brightness-0 invert"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold tracking-tight text-base text-white">CrossWorld</span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded-full bg-[#F15F22]/20 text-[#F15F22] border border-[#F15F22]/30">
                  Team
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Madrid Immigration Operations</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Add Button */}
            <button
              onClick={() => setQuickAddOpen(true)}
              className="w-9 h-9 rounded-full bg-[#F15F22] hover:bg-[#d94f18] text-white flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
              aria-label="Create New"
            >
              <Plus className="w-5 h-5" />
            </button>

            {/* Team Member Switcher */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-1.5 pl-2 pr-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs font-medium text-slate-200 active:scale-95 transition-all cursor-pointer"
              >
                <div
                  className={`w-6 h-6 rounded-full ${currentUser.color} flex items-center justify-center text-[10px] font-bold text-white shadow-sm`}
                >
                  {currentUser.avatar}
                </div>
                <span className="max-w-[80px] truncate">{currentUser.name.split(" ")[0]}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#0c1522] border border-white/15 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-3 py-1.5">
                    Switch Team Member
                  </p>
                  {teamMembers.map((member) => (
                    <button
                      key={member.id}
                      onClick={() => {
                        store.setCurrentUser(member);
                        setUserMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                        currentUser.id === member.id
                          ? "bg-[#F15F22]/15 text-[#F15F22] font-semibold"
                          : "text-slate-300 hover:bg-white/5"
                      }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full ${member.color} flex items-center justify-center text-[10px] font-bold text-white`}
                      >
                        {member.avatar}
                      </div>
                      <div className="flex-1 truncate">
                        <div className="truncate">{member.name}</div>
                        <div className="text-[10px] text-slate-400">{member.role}</div>
                      </div>
                      {currentUser.id === member.id && <UserCheck className="w-4 h-4 text-[#F15F22]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Screen Outlet */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4">
        <Outlet />
      </main>

      {/* Bottom iOS Native Blur Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#070d14]/92 backdrop-blur-2xl border-t border-white/10 pb-[env(safe-area-inset-bottom,0.5rem)]">
        <div className="max-w-md mx-auto grid grid-cols-4 items-center px-3 py-1.5">
          <NavLink
            to="/team/files"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 gap-1 rounded-xl transition-all ${
                isActive
                  ? "text-[#F15F22] font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`
            }
          >
            <div className="relative">
              <FolderKanban className="w-5 h-5" />
              {files.length > 0 && (
                <span className="absolute -top-1 -right-2 px-1 min-w-[14px] h-[14px] rounded-full bg-slate-700 text-white text-[9px] font-bold flex items-center justify-center">
                  {files.length}
                </span>
              )}
            </div>
            <span className="text-[10px] tracking-tight">Opened Files</span>
          </NavLink>

          <NavLink
            to="/team/tasks"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 gap-1 rounded-xl transition-all ${
                isActive
                  ? "text-[#F15F22] font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`
            }
          >
            <div className="relative">
              <CheckSquare className="w-5 h-5" />
              {pendingTasksCount > 0 && (
                <span
                  className={`absolute -top-1 -right-2 px-1 min-w-[14px] h-[14px] rounded-full text-white text-[9px] font-bold flex items-center justify-center ${
                    urgentTasksCount > 0 ? "bg-red-500 animate-pulse" : "bg-[#F15F22]"
                  }`}
                >
                  {pendingTasksCount}
                </span>
              )}
            </div>
            <span className="text-[10px] tracking-tight">Tasks</span>
          </NavLink>

          <NavLink
            to="/team/calendar"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 gap-1 rounded-xl transition-all ${
                isActive
                  ? "text-[#F15F22] font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`
            }
          >
            <div className="relative">
              <CalendarDays className="w-5 h-5" />
              {urgentTasksCount > 0 && (
                <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-red-500" />
              )}
            </div>
            <span className="text-[10px] tracking-tight">Deadlines</span>
          </NavLink>

          <NavLink
            to="/team/settings"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 gap-1 rounded-xl transition-all ${
                isActive
                  ? "text-[#F15F22] font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`
            }
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">Team Info</span>
          </NavLink>
        </div>
      </nav>

      {/* Quick Add Modal */}
      {quickAddOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full sm:max-w-lg bg-[#0c1522] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 bg-slate-800/60 p-1 rounded-xl border border-white/5">
                <button
                  onClick={() => setNewType("file")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    newType === "file"
                      ? "bg-[#F15F22] text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  📁 Opened File
                </button>
                <button
                  onClick={() => setNewType("task")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    newType === "task"
                      ? "bg-[#F15F22] text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  ✅ Team Task
                </button>
              </div>

              <button
                onClick={() => setQuickAddOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body */}
            <div className="p-5 overflow-y-auto flex-1">
              {newType === "file" ? (
                <form onSubmit={handleCreateFile} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Client Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mina Kamal Aziz"
                      value={fileForm.fullName}
                      onChange={(e) => setFileForm({ ...fileForm, fullName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Phone (WhatsApp)
                      </label>
                      <input
                        type="tel"
                        placeholder="+346XXXXXXXX"
                        value={fileForm.phone}
                        onChange={(e) => setFileForm({ ...fileForm, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Nationality
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Egyptian, Brazilian"
                        value={fileForm.nationality}
                        onChange={(e) => setFileForm({ ...fileForm, nationality: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Passport / NIE
                      </label>
                      <input
                        type="text"
                        placeholder="Passport or NIE"
                        value={fileForm.passportOrNie}
                        onChange={(e) => setFileForm({ ...fileForm, passportOrNie: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Filing Authority
                      </label>
                      <select
                        value={fileForm.authority}
                        onChange={(e) => setFileForm({ ...fileForm, authority: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                      >
                        <option value="UGE_CE">UGE Madrid</option>
                        <option value="EXTRANJERIA_MADRID">Extranjería Madrid</option>
                        <option value="CONSULATE">Consulate</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Procedure Type
                    </label>
                    <select
                      value={fileForm.procedureType}
                      onChange={(e) => setFileForm({ ...fileForm, procedureType: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                    >
                      <option value="nomadas_digitales">Digital Nomad Visa (3 Years)</option>
                      <option value="arraigo_sociolaboral">Arraigo Sociolaboral</option>
                      <option value="arraigo_socioformativo">Arraigo Socioformativo</option>
                      <option value="no_lucrativa">Non-Lucrative Residency</option>
                      <option value="estudio">Student Stay (FP / Master)</option>
                      <option value="pareja_hecho">Pareja de Hecho</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Assigned Lawyer / Lead
                    </label>
                    <select
                      value={fileForm.assignedLawyerId}
                      onChange={(e) => setFileForm({ ...fileForm, assignedLawyerId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                    >
                      {teamMembers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="pt-3">
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#F15F22] hover:bg-[#d94f18] text-white font-semibold text-sm shadow-lg shadow-[#F15F22]/25 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      Open Client Expediente
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleCreateTask} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Task Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Submit alegaciones for Requerimiento"
                      value={taskForm.title}
                      onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Link to Client File (Optional)
                    </label>
                    <select
                      value={taskForm.fileId}
                      onChange={(e) => setTaskForm({ ...taskForm, fileId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                    >
                      <option value="">-- No linked file (Internal task) --</option>
                      {files.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.client.fullName} ({f.procedure.typeName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Assign To
                      </label>
                      <select
                        value={taskForm.assignedToId}
                        onChange={(e) => setTaskForm({ ...taskForm, assignedToId: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                      >
                        {teamMembers.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Priority
                      </label>
                      <select
                        value={taskForm.priority}
                        onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                      >
                        <option value="urgent">🔴 Urgent</option>
                        <option value="high">🟡 High</option>
                        <option value="normal">🔵 Normal</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={taskForm.dueDate}
                      onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Description & Notes
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Instructions, requirements or links..."
                      value={taskForm.description}
                      onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                    />
                  </div>

                  <div className="pt-3">
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#F15F22] hover:bg-[#d94f18] text-white font-semibold text-sm shadow-lg shadow-[#F15F22]/25 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      Assign Task
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

