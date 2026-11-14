import React from "react";
import {
  Share2,
  Smartphone,
  Users,
  Shield,
  RotateCcw,
  Sparkles,
  CheckCircle,
} from "lucide-react";
import { useTeamData } from "./teamStore";

export default function TeamSettings() {
  const { teamMembers, currentUser, store } = useTeamData();

  const handleResetData = () => {
    if (confirm("Reset team data to default sample files & tasks?")) {
      localStorage.removeItem("cw_team_files_v1");
      localStorage.removeItem("cw_team_tasks_v1");
      window.location.reload();
    }
  };

  return (
    <div className="space-y-5">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <span>Team & App Info</span>
        </h1>
        <p className="text-xs text-slate-400">iOS Installation guide & CrossWorld directory</p>
      </div>

      {/* iOS "Add to Home Screen" Instructions Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-[#162a42] to-[#0c1522] border border-[#F15F22]/30 shadow-xl space-y-3.5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F15F22] text-white flex items-center justify-center shadow-lg shadow-[#F15F22]/30">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">How to Install on iPhone / iPad</h2>
            <p className="text-xs text-slate-300">Run as a standalone native app</p>
          </div>
        </div>

        <div className="space-y-2 text-xs text-slate-300 pt-1">
          <div className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              1
            </span>
            <p>
              Open this page in <strong>Safari</strong> on your iPhone.
            </p>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              2
            </span>
            <p>
              Tap the <strong>Share</strong> button at the bottom of Safari (
              <Share2 className="w-3.5 h-3.5 inline text-[#F15F22]" />).
            </p>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              3
            </span>
            <p>
              Scroll down and tap <strong>"Add to Home Screen"</strong> (إضافة إلى الشاشة الرئيسية).
            </p>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              4
            </span>
            <p>
              The <strong>CrossWorld</strong> app icon will appear directly on your home screen and
              open full-screen without Safari browser bars!
            </p>
          </div>
        </div>
      </div>

      {/* CrossWorld Legal Roster */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-3">
        <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
          <Users className="w-4 h-4 text-[#F15F22]" />
          <span>Team Roster ({teamMembers.length})</span>
        </h3>

        <div className="space-y-2">
          {teamMembers.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-white/5 text-xs"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-full ${member.color} flex items-center justify-center text-xs font-bold text-white shadow-sm`}
                >
                  {member.avatar}
                </div>
                <div>
                  <div className="font-bold text-white flex items-center gap-2">
                    <span>{member.name}</span>
                    {currentUser.id === member.id && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#F15F22]/20 text-[#F15F22] font-semibold border border-[#F15F22]/30">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400">{member.role}</div>
                </div>
              </div>

              {currentUser.id !== member.id && (
                <button
                  onClick={() => store.setCurrentUser(member)}
                  className="px-2.5 py-1 rounded-lg bg-slate-700/80 hover:bg-slate-700 text-white text-[11px] font-medium transition-colors cursor-pointer"
                >
                  Switch
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Data Management */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-3 text-xs">
        <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
          <Shield className="w-4 h-4 text-slate-400" />
          <span>Storage & Offline Data</span>
        </h3>
        <p className="text-slate-400 leading-relaxed">
          All client files, tasks, and notes are securely cached on your device for instant offline
          access and fast mobile loading.
        </p>

        <button
          onClick={handleResetData}
          className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 border border-white/5 active:scale-95 transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Sample Expedientes & Tasks</span>
        </button>
      </div>
    </div>
  );
}

