import React, { useState, useRef, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Sun,
  Moon,
  ExternalLink,
  LogOut,
  Settings,
  ArrowLeft,
  X,
  Plus,
  FolderKanban,
  CheckSquare,
  Shield,
  Lock,
  ArrowRight,
  User,
  HelpCircle,
  Command,
  Menu,
  WifiOff,
  AlertTriangle,
} from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { AdminButton, AdminModal } from "@/components/admin";

export function TeamTopbar({
  clients = [],
  tasks = [],
  currentUser,
  syncStatus,
  onOpenQuickAdd,
  onToggleSidebar,
  onOpenShortcuts,
  onLogout,
}) {
  const navigate = useNavigate();
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);

  useBodyScrollLock(mobileSearchOpen, 639);

  const profileMenuRef = useRef(null);
  const searchContainerRef = useRef(null);
  const mobileInputRef = useRef(null);
  const desktopInputRef = useRef(null);

  // Keyboard shortcut listener ('/' to focus search, 'Escape' to dismiss)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileSearchOpen(false);
        setProfileOpen(false);
        return;
      }

      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable ||
          e.target.getAttribute?.("role") === "textbox");

      if (isInput) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      if (e.key === "/") {
        e.preventDefault();
        if (typeof window !== "undefined" && window.innerWidth < 640) {
          setMobileSearchOpen(true);
          setTimeout(() => mobileInputRef.current?.focus(), 80);
        } else {
          desktopInputRef.current?.focus();
          setSearchOpen(true);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close dropdowns on outside click or scroll
  useEffect(() => {
    const handlePointerDown = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target)
      ) {
        setSearchOpen(false);
      }
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target)
      ) {
        setProfileOpen(false);
      }
    };

    const handleScroll = (e) => {
      if (searchContainerRef.current && searchContainerRef.current.contains(e.target)) return;
      if (profileMenuRef.current && profileMenuRef.current.contains(e.target)) return;
      setSearchOpen(false);
      setProfileOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, []);

  // Filtered & ranked live results
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { clients: [], tasks: [], totalClients: 0, totalTasks: 0, flatItems: [] };

    const scoreClient = (c) => {
      const name = (c.fullName || "").toLowerCase();
      const phone = (c.phone || "").toLowerCase();
      const nie = (c.nieOrPassport || "").toLowerCase();
      const exp = (c.expedienteNumber || "").toLowerCase();
      if (name === q || nie === q || exp === q) return 3;
      if (name.startsWith(q) || phone.startsWith(q) || nie.startsWith(q)) return 2;
      return 1;
    };

    const allMatchingClients = (clients || [])
      .filter((c) => {
        if (!c) return false;
        const name = (c.fullName || "").toLowerCase();
        const phone = (c.phone || "").toLowerCase();
        const email = (c.email || "").toLowerCase();
        const program = (c.program || "").toLowerCase();
        const nie = (c.nieOrPassport || "").toLowerCase();
        const exp = (c.expedienteNumber || "").toLowerCase();
        return (
          name.includes(q) ||
          phone.includes(q) ||
          email.includes(q) ||
          program.includes(q) ||
          nie.includes(q) ||
          exp.includes(q)
        );
      })
      .sort((a, b) => scoreClient(b) - scoreClient(a));

    const scoreTask = (t) => {
      const title = (t.title || "").toLowerCase();
      if (title === q) return 3;
      if (title.startsWith(q)) return 2;
      return 1;
    };

    const allMatchingTasks = (tasks || [])
      .filter((t) => {
        if (!t) return false;
        const title = (t.title || "").toLowerCase();
        const desc = (t.description || "").toLowerCase();
        const cName = (t.clientName || "").toLowerCase();
        return title.includes(q) || desc.includes(q) || cName.includes(q);
      })
      .sort((a, b) => scoreTask(b) - scoreTask(a));

    const topClients = allMatchingClients.slice(0, 5);
    const topTasks = allMatchingTasks.slice(0, 5);
    const flatItems = [
      ...topClients.map((c) => ({ kind: "client", item: c })),
      ...topTasks.map((t) => ({ kind: "task", item: t })),
    ];

    return {
      clients: topClients,
      tasks: topTasks,
      totalClients: allMatchingClients.length,
      totalTasks: allMatchingTasks.length,
      flatItems,
    };
  }, [searchQuery, clients, tasks]);

  useEffect(() => {
    setHighlightedIdx(-1);
  }, [searchQuery]);

  const handleSelectClient = (client) => {
    const qSnapshot = searchQuery.trim();
    setSearchOpen(false);
    setMobileSearchOpen(false);
    navigate(
      `/team/files?clientId=${encodeURIComponent(client.id)}${qSnapshot ? `&fromQ=${encodeURIComponent(qSnapshot)}` : ""}`
    );
  };

  const handleSelectTask = (task) => {
    const qSnapshot = searchQuery.trim();
    setSearchOpen(false);
    setMobileSearchOpen(false);
    const base =
      task && (task.isReminder || task.assignedToId === "reminder")
        ? "/team/reminders"
        : "/team/tasks";
    navigate(
      `${base}?taskId=${encodeURIComponent(task.id)}${qSnapshot ? `&fromQ=${encodeURIComponent(qSnapshot)}` : ""}`
    );
  };

  const handleSearchKeyDown = (e) => {
    const total = searchResults.flatItems.length;
    if (e.key === "ArrowDown" && total > 0) {
      e.preventDefault();
      setSearchOpen(true);
      setHighlightedIdx((prev) => (prev + 1) % total);
      return;
    }
    if (e.key === "ArrowUp" && total > 0) {
      e.preventDefault();
      setSearchOpen(true);
      setHighlightedIdx((prev) => (prev <= 0 ? total - 1 : prev - 1));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const q = searchQuery.trim();
      if (!q) return;
      if (highlightedIdx >= 0 && searchResults.flatItems[highlightedIdx]) {
        const chosen = searchResults.flatItems[highlightedIdx];
        if (chosen.kind === "client") handleSelectClient(chosen.item);
        else handleSelectTask(chosen.item);
        return;
      }
      if (searchResults.clients.length > 0) {
        if (searchResults.totalClients === 1 && searchResults.totalTasks === 0) {
          handleSelectClient(searchResults.clients[0]);
        } else {
          setSearchOpen(false);
          setMobileSearchOpen(false);
          navigate(`/team/files?q=${encodeURIComponent(q)}`);
        }
        return;
      }
      if (searchResults.tasks.length > 0) {
        const firstTask = searchResults.tasks[0];
        if (searchResults.totalTasks === 1) {
          handleSelectTask(firstTask);
        } else {
          setSearchOpen(false);
          setMobileSearchOpen(false);
          navigate(`/team/tasks?q=${encodeURIComponent(q)}`);
        }
        return;
      }
      setSearchOpen(false);
      setMobileSearchOpen(false);
      navigate(`/team/files?q=${encodeURIComponent(q)}`);
    }
  };

  const renderResultsList = () => {
    const totalCount =
      searchResults.clients.length + searchResults.tasks.length;

    if (totalCount === 0) {
      return (
        <div className="p-4 text-center text-xs text-[#5F6368] dark:text-[#94ADC7]">
          No matching files or tasks found for{" "}
          <strong>"{searchQuery}"</strong>
        </div>
      );
    }

    return (
      <div className="divide-y divide-[#F0F4F9] dark:divide-[#213D5D]">
        {/* Clients / Opened Files */}
        {searchResults.clients.length > 0 && (
          <div className="p-2">
            <div className="flex items-center justify-between px-2.5 py-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5F6368] dark:text-[#94ADC7]">
                Opened Files ({searchResults.totalClients})
              </span>
              {searchResults.totalClients > 5 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setMobileSearchOpen(false);
                    navigate(`/team/files?q=${encodeURIComponent(searchQuery.trim())}`);
                  }}
                  className="text-[10px] font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline cursor-pointer"
                >
                  View all {searchResults.totalClients}
                </button>
              )}
            </div>
            {searchResults.clients.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectClient(c)}
                className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between transition-colors cursor-pointer group ${
                  highlightedIdx === idx
                    ? "bg-[#E8F0FE] dark:bg-[#0E4B82]/60"
                    : "hover:bg-[#F0F4F9] dark:hover:bg-[#0B1C2F]"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FolderKanban className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8] shrink-0" />
                  <div className="min-w-0">
                    <span className="font-medium text-xs text-[#202124] dark:text-[#E8F0F8] block truncate">
                      {c.fullName}
                    </span>
                    <span className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] block truncate">
                      {[c.phone, c.program].filter(Boolean).join(" • ")}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-medium bg-[#E8F0FE] text-[#1967D2] dark:bg-[#0E4B82] dark:text-[#C2E7FF] shrink-0 ml-2">
                  File
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Tasks */}
        {searchResults.tasks.length > 0 && (
          <div className="p-2">
            <div className="flex items-center justify-between px-2.5 py-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5F6368] dark:text-[#94ADC7]">
                Tasks ({searchResults.totalTasks})
              </span>
              {searchResults.totalTasks > 5 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setMobileSearchOpen(false);
                    navigate(`/team/tasks?q=${encodeURIComponent(searchQuery.trim())}`);
                  }}
                  className="text-[10px] font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline cursor-pointer"
                >
                  View all {searchResults.totalTasks}
                </button>
              )}
            </div>
            {searchResults.tasks.map((t, tIdx) => {
              const flatIdx = searchResults.clients.length + tIdx;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTask(t)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between transition-colors cursor-pointer group ${
                    highlightedIdx === flatIdx
                      ? "bg-[#E8F0FE] dark:bg-[#0E4B82]/60"
                      : "hover:bg-[#F0F4F9] dark:hover:bg-[#0B1C2F]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckSquare className="w-4 h-4 text-[#1E8E3E] dark:text-[#81C995] shrink-0" />
                    <div className="min-w-0">
                      <span className="font-medium text-xs text-[#202124] dark:text-[#E8F0F8] block truncate">
                        {t.title}
                      </span>
                      <span className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] block truncate">
                        {t.clientName ? `Case: ${t.clientName}` : "General Task"}
                      </span>
                    </div>
                  </div>
                  {t.priority === "urgent" && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-[#FCE8E6] text-[#D93025] dark:bg-[#3C1E1E] dark:text-[#F28B82] shrink-0 ml-2">
                      Urgent
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 w-full z-50 bg-[#F0F4F9] dark:bg-[#081726] border-0 shadow-none px-3 sm:pr-6 flex items-center justify-between gap-2 sm:gap-4 transition-colors duration-150 select-none"
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
        height: "calc(4rem + env(safe-area-inset-top, 0px))",
      }}
    >
      {/* ── Left: Hamburger Toggle & Brand ── */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="w-10 h-10 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#94ADC7] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer active:scale-95"
          title="Main menu"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link
          to="/team/files"
          className="flex items-center gap-2 transition-opacity hover:opacity-90 select-none py-1"
          title="CrossWorld Team"
        >
          <img
            src={isDark ? "/images/logofooterdark.svg" : "/images/logofooter.svg"}
            alt="CrossWorld"
            className="h-7 sm:h-8 w-auto object-contain shrink-0"
          />

          <div className="flex items-baseline">
            <span className="font-gsc font-medium text-[17px] sm:text-[18px] tracking-[-0.02em] text-[#5F6368] dark:text-[#94ADC7] ml-1.5 hidden xs:inline">
              Team
            </span>
          </div>
        </Link>
      </div>

      {/* ── Center: Search Pill Bar (Desktop >= sm) ── */}
      <div
        ref={searchContainerRef}
        className="hidden sm:flex flex-1 max-w-xl mx-3 lg:mx-8 relative"
      >
        <div className="relative w-full">
          <div className="flex items-center w-full h-10 px-4 rounded-full bg-[#E9EEF6] dark:bg-[#162C46] text-[#202124] dark:text-[#E8F0F8] border-0 focus-within:bg-white dark:focus-within:bg-[#081726] focus-within:ring-2 focus-within:ring-[#1A73E8]/30 dark:focus-within:ring-[#8AB4F8]/40 focus-within:shadow-md transition-all duration-150">
            <Search className="w-4 h-4 text-[#5F6368] dark:text-[#94ADC7] shrink-0 mr-2.5" />
            <input
              ref={desktopInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search clients, phone numbers, tasks... (/)"
              className="w-full bg-transparent border-none outline-none text-xs sm:text-[13px] text-[#202124] dark:text-[#E8F0F8] placeholder-[#5F6368] dark:placeholder-[#94ADC7] font-normal shadow-none focus:shadow-none focus:ring-0"
              style={{
                backgroundColor: "transparent",
                borderColor: "transparent",
                boxShadow: "none",
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-xs text-[#5F6368] dark:text-[#94ADC7] hover:text-[#202124] dark:hover:text-white px-1.5 py-0.5 rounded cursor-pointer"
                title="Clear query"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Desktop Live Search Dropdown */}
        {searchOpen && searchQuery.trim() && (
          <div className="absolute top-full left-0 right-0 mt-2 z-50 rounded-lg bg-white dark:bg-[#162C46] shadow-2xl border-0 overflow-hidden max-h-[75vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150 font-gsc">
            {renderResultsList()}
          </div>
        )}
      </div>

      {/* ── Mobile Search Overlay (< sm) ── */}
      {mobileSearchOpen && (
        <div
          className="sm:hidden absolute inset-0 z-50 bg-[#F5F6F8] dark:bg-[#081726] px-2.5 flex items-center gap-2 animate-in fade-in duration-150"
          style={{
            paddingTop: "env(safe-area-inset-top, 0px)",
            height: "calc(4rem + env(safe-area-inset-top, 0px))",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen(false);
              setSearchQuery("");
            }}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B7280] dark:text-[#94ADC7] hover:bg-black/5 dark:hover:bg-white/10 shrink-0 cursor-pointer"
            aria-label="Back / Close search"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center w-full h-10 px-3 rounded-full bg-white dark:bg-[#162C46] text-[#111827] dark:text-[#E8F0F8] border-0 shadow-sm">
              <Search className="w-4 h-4 text-[#6B7280] dark:text-[#94ADC7] shrink-0 mr-2" />
              <input
                ref={mobileInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search files, tasks..."
                className="w-full bg-transparent border-none outline-none text-[13px] text-[#111827] dark:text-[#E8F0F8] placeholder-[#9CA3AF] dark:placeholder-[#94ADC7] shadow-none focus:shadow-none focus:ring-0"
                style={{
                  backgroundColor: "transparent",
                  borderColor: "transparent",
                  boxShadow: "none",
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="p-1 text-[#5F6368] dark:text-[#94ADC7] shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Search Results Overlay Dropdown */}
      {mobileSearchOpen && searchQuery.trim() && (
        <div
          className="sm:hidden fixed inset-x-0 bottom-0 z-40 bg-black/40 backdrop-blur-[2px] p-2.5 animate-in fade-in duration-150 font-gsc"
          style={{ top: "calc(4rem + env(safe-area-inset-top, 0px))" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileSearchOpen(false);
            }
          }}
        >
          <div className="max-h-[80vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#081726] shadow-2xl border-0 overflow-hidden">
            {renderResultsList()}
          </div>
        </div>
      )}

      {/* ── Right Controls: Sync Notice, Mobile Search, Quick Add, Theme, External & Profile ── */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {syncStatus?.state === "offline" && (
          <span
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#E8F0FE] dark:bg-[#0E4B82] text-[#1967D2] dark:text-[#C2E7FF] text-[11px] font-semibold"
            title={syncStatus.lastError || "Offline — changes saved locally"}
          >
            <WifiOff className="w-3.5 h-3.5" />
            <span className="hidden md:inline">
              {syncStatus.pendingCount > 0 ? `Offline (${syncStatus.pendingCount})` : "Offline"}
            </span>
          </span>
        )}
        {(syncStatus?.state === "error" || syncStatus?.state === "permission_denied") && (
          <span
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FEF7E0] dark:bg-[#3B3014] text-[#B06000] dark:text-[#FDD663] text-[11px] font-semibold"
            title={syncStatus.lastError || "Sync error"}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Sync</span>
          </span>
        )}
        {/* Mobile Search Button Trigger */}
        <button
          type="button"
          onClick={() => {
            setMobileSearchOpen(true);
            setTimeout(() => mobileInputRef.current?.focus(), 80);
          }}
          className="sm:hidden w-9 h-9 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#94ADC7] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          title="Search"
          aria-label="Search"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Help & Documentation (Heuristic 10) */}
        <button
          type="button"
          onClick={() => (onOpenShortcuts ? onOpenShortcuts() : setHelpModalOpen(true))}
          className="w-9 h-9 rounded-full hidden sm:flex items-center justify-center text-[#6B7280] dark:text-[#94ADC7] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          title="Help & Keyboard Shortcuts (?)"
          aria-label="Open workspace help and keyboard shortcuts"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Quick Add Clickable Icon (No Container) */}
        <button
          type="button"
          onClick={onOpenQuickAdd}
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#94ADC7] hover:text-[#202124] dark:hover:text-[#E8F0F8] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer border-0 bg-transparent shadow-none"
          title="Quick Add"
          aria-label="Quick Add"
        >
          <Plus className="w-5 h-5" />
        </button>

        {/* Theme Switcher (Sun / Moon) */}
        <button
          type="button"
          onClick={() => setAdminTheme(isDark ? "zinc" : "dark")}
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B7280] dark:text-[#94ADC7] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          title={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
          aria-label="Toggle theme"
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-[#6B7280]" />
          )}
        </button>

        {/* View Site link */}
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-9 h-9 rounded-full hidden sm:flex items-center justify-center text-[#5F6368] dark:text-[#94ADC7] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          title="Open crossworldspain.com in new tab"
          aria-label="Open website in new tab"
        >
          <ExternalLink className="w-4 h-4" />
        </Link>

        {/* Google Account Profile Avatar & Dropdown */}
        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full ${currentUser?.color || "bg-[#1A73E8]"} hover:opacity-90 text-white flex items-center justify-center font-medium text-xs sm:text-sm tracking-wider uppercase transition-transform active:scale-95 ml-1 cursor-pointer ring-2 ring-white dark:ring-[#081726]`}
            title={`Account: ${currentUser?.name || "User"}`}
            aria-label="User account menu"
          >
            {currentUser?.avatar || String(currentUser?.name || "U").slice(0, 1)}
          </button>

          {/* Profile Dropdown Menu */}
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-lg bg-white dark:bg-[#162C46] border-0 shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150 font-gsc">
              <div className="flex items-center gap-3 p-2.5 rounded-lg bg-[#F8FAFD] dark:bg-[#081726] mb-2 border-0">
                <div
                  className={`w-10 h-10 rounded-full ${currentUser?.color || "bg-[#1A73E8]"} text-white flex items-center justify-center font-medium text-sm shrink-0 uppercase`}
                >
                  {currentUser?.avatar || String(currentUser?.name || "U").slice(0, 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-gsc font-medium text-xs text-[#202124] dark:text-[#E8F0F8] truncate">
                    {currentUser?.name || "Team Member"}
                  </div>
                  {currentUser?.email && (
                    <div className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] truncate mt-0.5 font-mono">
                      {currentUser.email}
                    </div>
                  )}
                  <div className="inline-block mt-1 px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[#E8F0FE] dark:bg-[#0E4B82] text-[#1A73E8] dark:text-[#8AB4F8] uppercase tracking-wider">
                    {currentUser?.isAdmin ? "Administrator" : currentUser?.role || "Team Member"}
                  </div>
                </div>
              </div>

              <div className="space-y-0.5 text-xs">
                <Link
                  to="/team/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#202124] dark:text-[#E8F0F8] hover:bg-[#F1F3F4] dark:hover:bg-[#213D5D] transition-colors"
                >
                  <Settings className="w-4 h-4 text-[#5F6368] dark:text-[#94ADC7]" />
                  <span>
                    {currentUser?.isAdmin ? "Manage Team Accounts & Settings" : "Account & App Info"}
                  </span>
                </Link>

                <Link
                  to="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#202124] dark:text-[#E8F0F8] hover:bg-[#F1F3F4] dark:hover:bg-[#213D5D] transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-[#5F6368] dark:text-[#94ADC7]" />
                  <span>Visit crossworldspain.com</span>
                </Link>

                <div className="my-1 pt-1 border-t-0">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#D93025] dark:text-[#F28B82] hover:bg-[#FCE8E6] dark:hover:bg-[#3C1E1E] transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Sign out of Workspace</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Help & Keyboard Shortcuts Modal (AdminModal) */}
      <AdminModal
        open={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
        title="Workspace Guide & Shortcuts"
        description="Quick reference for CrossWorld Legal Operations Portal"
      >
        <div className="space-y-4 font-gsc text-xs text-[#374151] dark:text-[#B9CBE0]">
          {/* Keyboard Shortcuts */}
          <div>
            <h4 className="font-semibold text-xs text-[#111827] dark:text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Command className="w-3.5 h-3.5" />
              <span>Keyboard Shortcuts</span>
            </h4>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#F8FAFD] dark:bg-[#081726]">
                <span>Focus Global Search</span>
                <kbd className="px-2 py-0.5 rounded bg-white dark:bg-[#162C46] border border-[#E5E7EB] dark:border-[#213D5D] font-mono text-[11px] font-semibold text-[#111827] dark:text-white shadow-xs">
                  /
                </kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#F8FAFD] dark:bg-[#081726]">
                <span>Close Modals / Dismiss Search</span>
                <kbd className="px-2 py-0.5 rounded bg-white dark:bg-[#162C46] border border-[#E5E7EB] dark:border-[#213D5D] font-mono text-[11px] font-semibold text-[#111827] dark:text-white shadow-xs">
                  Esc
                </kbd>
              </div>
            </div>
          </div>

          {/* Legal Procedural Stages */}
          <div>
            <h4 className="font-semibold text-xs text-[#111827] dark:text-white uppercase tracking-wider mb-2">
              Extranjería Procedural Stages
            </h4>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <div className="p-2 rounded-lg bg-[#F8FAFD] dark:bg-[#081726] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                <span><strong className="text-[#111827] dark:text-white">En trámite</strong> (Under review)</span>
              </div>
              <div className="p-2 rounded-lg bg-[#F8FAFD] dark:bg-[#081726] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                <span><strong className="text-[#111827] dark:text-white">Requerido</strong> (Subsanación)</span>
              </div>
              <div className="p-2 rounded-lg bg-[#F8FAFD] dark:bg-[#081726] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span><strong className="text-[#111827] dark:text-white">Favorable</strong> (Approved)</span>
              </div>
              <div className="p-2 rounded-lg bg-[#F8FAFD] dark:bg-[#081726] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
                <span><strong className="text-[#111827] dark:text-white">Toma de Huellas</strong> (TIE card)</span>
              </div>
            </div>
          </div>

          {/* Plazos & Instant Undo */}
          <div className="p-3 rounded-xl bg-[#F8FAFD] dark:bg-[#081726] border border-[#DADCE0]/40 dark:border-[#213D5D]/40 text-[11px] space-y-1">
            <p className="font-semibold text-[#111827] dark:text-white">
              Instant Task Toggle & Undo
            </p>
            <p className="text-[#6B7280] dark:text-[#94ADC7] leading-relaxed">
              Checking off a task or reminder marks it completed immediately. A 5-second popup allows you to undo the action instantly with one tap.
            </p>
          </div>
        </div>
      </AdminModal>
    </header>
  );
}

