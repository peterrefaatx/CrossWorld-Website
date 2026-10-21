import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Calendar,
  TrendingUp,
  Filter,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

/**
 * Formats a Date object into YYYY-MM-DD
 */
function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Formats a Date object into YYYY-MM
 */
function toMonthKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function AdminLeadsChart({ submissions = [], loading = false }) {
  const { isDark } = useAdminTheme();

  // Range options: "7d" | "30d" | "3m" | "monthly" | "custom"
  const [range, setRange] = useState("30d");

  // Custom date range state (default: past 30 days)
  const defaultEndDate = toDateKey(new Date());
  const defaultStartDate = toDateKey(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  );
  const [customStart, setCustomStart] = useState(defaultStartDate);
  const [customEnd, setCustomEnd] = useState(defaultEndDate);

  // Active metric toggle ("all" | "new" | "done")
  const [activeMetric, setActiveMetric] = useState("all");

  // Parse and normalize all submission timestamps
  const parsedSubmissions = useMemo(() => {
    return submissions.map((s) => {
      const raw = s.created_at || s.created_date || s.createdAt || s.date;
      const parsedDate = raw ? new Date(raw) : new Date();
      const validDate = isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
      return {
        ...s,
        _date: validDate,
        _dateKey: toDateKey(validDate),
        _monthKey: toMonthKey(validDate),
        _isNew: s.status === "new" || !s.status,
        _isDone: s.status === "done",
      };
    });
  }, [submissions]);

  // Generate chart data points based on selected range
  const { chartData, periodSummary } = useMemo(() => {
    const now = new Date();
    let startDate;
    let endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    let isMonthlyGroup = false;

    if (range === "7d") {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    } else if (range === "30d") {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
    } else if (range === "3m") {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 89);
    } else if (range === "monthly") {
      isMonthlyGroup = true;
      startDate = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    } else if (range === "custom") {
      startDate = customStart ? new Date(customStart + "T00:00:00") : new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
      endDate = customEnd ? new Date(customEnd + "T23:59:59") : now;
      if (startDate > endDate) {
        const tmp = startDate;
        startDate = endDate;
        endDate = tmp;
      }
      // If custom span is longer than 120 days, group by month
      const daysDiff = Math.round((endDate - startDate) / (1000 * 60 * 60 * 24));
      if (daysDiff > 120) {
        isMonthlyGroup = true;
      }
    }

    if (isMonthlyGroup) {
      // Monthly aggregation
      const months = [];
      const curr = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
      const endLimit = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

      while (curr <= endLimit) {
        months.push(toMonthKey(curr));
        curr.setMonth(curr.getMonth() + 1);
      }

      const map = {};
      months.forEach((m) => {
        map[m] = { total: 0, newCount: 0, doneCount: 0 };
      });

      parsedSubmissions.forEach((s) => {
        if (s._date >= startDate && s._date <= endDate) {
          const mKey = s._monthKey;
          if (map[mKey]) {
            map[mKey].total += 1;
            if (s._isNew) map[mKey].newCount += 1;
            if (s._isDone) map[mKey].doneCount += 1;
          }
        }
      });

      const data = months.map((mKey) => {
        const [y, m] = mKey.split("-");
        const dateObj = new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1);
        const label = dateObj.toLocaleDateString("en-GB", {
          month: "short",
          year: "numeric",
        });
        const stats = map[mKey];
        return {
          key: mKey,
          label,
          fullDate: label,
          total: stats.total,
          newCount: stats.newCount,
          doneCount: stats.doneCount,
          displayValue:
            activeMetric === "new"
              ? stats.newCount
              : activeMetric === "done"
              ? stats.doneCount
              : stats.total,
        };
      });

      const totalInPeriod = data.reduce((acc, d) => acc + d.total, 0);
      const totalNewInPeriod = data.reduce((acc, d) => acc + d.newCount, 0);
      const totalDoneInPeriod = data.reduce((acc, d) => acc + d.doneCount, 0);
      const peakVal = Math.max(...data.map((d) => d.total), 0);

      return {
        chartData: data,
        periodSummary: {
          total: totalInPeriod,
          newCount: totalNewInPeriod,
          doneCount: totalDoneInPeriod,
          avgPerUnit: months.length ? (totalInPeriod / months.length).toFixed(1) : "0",
          unitLabel: "month",
          peakVal,
        },
      };
    } else {
      // Daily aggregation
      const days = [];
      const curr = new Date(startDate);
      curr.setHours(0, 0, 0, 0);
      const endLimit = new Date(endDate);
      endLimit.setHours(23, 59, 59, 999);

      while (curr <= endLimit) {
        days.push(toDateKey(curr));
        curr.setDate(curr.getDate() + 1);
      }

      const map = {};
      days.forEach((d) => {
        map[d] = { total: 0, newCount: 0, doneCount: 0 };
      });

      parsedSubmissions.forEach((s) => {
        if (s._date >= startDate && s._date <= endDate) {
          const dKey = s._dateKey;
          if (map[dKey]) {
            map[dKey].total += 1;
            if (s._isNew) map[dKey].newCount += 1;
            if (s._isDone) map[dKey].doneCount += 1;
          }
        }
      });

      const data = days.map((dKey) => {
        const [y, m, d] = dKey.split("-");
        const dateObj = new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10));
        // Short label for X-axis (e.g. "21 Oct")
        const label = dateObj.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
        });
        // Full label for Tooltip (e.g. "Tuesday, 21 October 2026")
        const fullDate = dateObj.toLocaleDateString("en-GB", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
        });
        const stats = map[dKey];
        return {
          key: dKey,
          label,
          fullDate,
          total: stats.total,
          newCount: stats.newCount,
          doneCount: stats.doneCount,
          displayValue:
            activeMetric === "new"
              ? stats.newCount
              : activeMetric === "done"
              ? stats.doneCount
              : stats.total,
        };
      });

      const totalInPeriod = data.reduce((acc, d) => acc + d.total, 0);
      const totalNewInPeriod = data.reduce((acc, d) => acc + d.newCount, 0);
      const totalDoneInPeriod = data.reduce((acc, d) => acc + d.doneCount, 0);
      const peakVal = Math.max(...data.map((d) => d.total), 0);

      return {
        chartData: data,
        periodSummary: {
          total: totalInPeriod,
          newCount: totalNewInPeriod,
          doneCount: totalDoneInPeriod,
          avgPerUnit: days.length ? (totalInPeriod / days.length).toFixed(1) : "0",
          unitLabel: "day",
          peakVal,
        },
      };
    }
  }, [parsedSubmissions, range, customStart, customEnd, activeMetric]);

  // Custom Google-style Tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-white dark:bg-[#202124] border border-[#DADCE0] dark:border-[#3C4043] rounded-lg shadow-xl p-3 text-xs font-gsc min-w-[170px] pointer-events-none select-none animate-in fade-in zoom-in-95 duration-100">
          <div className="text-[11px] font-medium text-[#5F6368] dark:text-[#9AA0A6] border-b border-[#F0F4F9] dark:border-[#2D2E30] pb-1.5 mb-2">
            {dataPoint.fullDate}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-[#202124] dark:text-[#E8EAED] font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1A73E8]" />
                Total Leads:
              </span>
              <span className="font-mono font-semibold text-[#1A73E8] dark:text-[#8AB4F8]">
                {dataPoint.total}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                New Inquiries:
              </span>
              <span className="font-mono">{dataPoint.newCount}</span>
            </div>

            <div className="flex items-center justify-between gap-3 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Done:
              </span>
              <span className="font-mono">{dataPoint.doneCount}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-[#1E1F20] rounded-lg border-0 shadow-none overflow-hidden font-gsc transition-colors">
      {/* ── Header: Title & Time Range Controls ── */}
      <div className="p-4 sm:p-5 border-b border-[#F0F4F9] dark:border-[#282A2C] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#C2E7FF] flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-medium text-[#202124] dark:text-[#E8EAED] tracking-tight">
              Leads Performance &amp; Ingestion Trends
            </h2>
            <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
              Client inquiry volume, response progression, and acquisition rhythm
            </p>
          </div>
        </div>

        {/* Range Selector Pills (Google Search Console segmented control) */}
        <div className="flex items-center p-1 rounded-xl bg-[#E1E8F5] dark:bg-[#252729] max-w-full overflow-x-auto no-scrollbar flex-nowrap shrink-0">
          {[
            { id: "7d", label: "7 Days" },
            { id: "30d", label: "30 Days (Daily)" },
            { id: "3m", label: "3 Months" },
            { id: "monthly", label: "Monthly" },
            { id: "custom", label: "Custom Dates" },
          ].map((tab) => {
            const active = range === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRange(tab.id)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-white dark:bg-[#004A77] text-[#1A73E8] dark:text-[#C2E7FF] shadow-none font-semibold"
                    : "text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Custom Date Pickers Drawer (when 'custom' is selected) ── */}
      {range === "custom" && (
        <div className="px-4 sm:px-5 py-3 bg-[#F8FAFD] dark:bg-[#252729] border-b border-[#F0F4F9] dark:border-[#282A2C] flex flex-wrap items-center gap-3 animate-in fade-in duration-150 text-xs">
          <div className="flex items-center gap-1.5 text-[#5F6368] dark:text-[#9AA0A6] font-medium shrink-0">
            <Calendar className="w-3.5 h-3.5" />
            <span>Date Range:</span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1E1F20] border border-[#DADCE0] dark:border-[#3C4043] text-xs text-[#202124] dark:text-[#E8EAED] outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8]"
            />
            <span className="text-[#5F6368] dark:text-[#9AA0A6]">&rarr;</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1E1F20] border border-[#DADCE0] dark:border-[#3C4043] text-xs text-[#202124] dark:text-[#E8EAED] outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8]"
            />
          </div>

          <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] ml-auto">
            {chartData.length} data points
          </span>
        </div>
      )}

      {/* ── GSC Metric Tabs (Interactive Filter Pills) ── */}
      <div className="p-4 sm:p-5 pb-2 border-b border-[#F0F4F9] dark:border-[#282A2C] grid grid-cols-3 gap-2.5 sm:gap-4">
        {/* Metric 1: Total Inquiries */}
        <button
          type="button"
          onClick={() => setActiveMetric("all")}
          className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            activeMetric === "all"
              ? "bg-[#E8F0FE]/60 dark:bg-[#004A77]/20 border-[#1A73E8] dark:border-[#8AB4F8] ring-1 ring-[#1A73E8]/20"
              : "bg-white dark:bg-[#1E1F20] border-[#DADCE0] dark:border-[#3C4043] hover:bg-[#F8FAFD] dark:hover:bg-[#252729]"
          }`}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#5F6368] dark:text-[#9AA0A6]">
            <span className="w-3 h-0.5 rounded-full bg-[#1A73E8] dark:bg-[#8AB4F8]" />
            <span className="truncate">Total Inquiries</span>
          </div>
          <div className="text-lg sm:text-2xl font-semibold text-[#1A73E8] dark:text-[#8AB4F8] mt-1 font-mono">
            {periodSummary.total}
          </div>
          <div className="text-[10px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 hidden xs:block">
            {periodSummary.avgPerUnit} avg / {periodSummary.unitLabel}
          </div>
        </button>

        {/* Metric 2: New Leads */}
        <button
          type="button"
          onClick={() => setActiveMetric("new")}
          className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            activeMetric === "new"
              ? "bg-amber-50/70 dark:bg-amber-950/20 border-amber-500 ring-1 ring-amber-500/20"
              : "bg-white dark:bg-[#1E1F20] border-[#DADCE0] dark:border-[#3C4043] hover:bg-[#F8FAFD] dark:hover:bg-[#252729]"
          }`}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#5F6368] dark:text-[#9AA0A6]">
            <span className="w-3 h-0.5 rounded-full bg-amber-500" />
            <span className="truncate">New Leads</span>
          </div>
          <div className="text-lg sm:text-2xl font-semibold text-amber-600 dark:text-amber-400 mt-1 font-mono">
            {periodSummary.newCount}
          </div>
          <div className="text-[10px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 hidden xs:block">
            Awaiting action
          </div>
        </button>

        {/* Metric 3: Done / Resolved */}
        <button
          type="button"
          onClick={() => setActiveMetric("done")}
          className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            activeMetric === "done"
              ? "bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-500 ring-1 ring-emerald-500/20"
              : "bg-white dark:bg-[#1E1F20] border-[#DADCE0] dark:border-[#3C4043] hover:bg-[#F8FAFD] dark:hover:bg-[#252729]"
          }`}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#5F6368] dark:text-[#9AA0A6]">
            <span className="w-3 h-0.5 rounded-full bg-emerald-500" />
            <span className="truncate">Completed</span>
          </div>
          <div className="text-lg sm:text-2xl font-semibold text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
            {periodSummary.doneCount}
          </div>
          <div className="text-[10px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 hidden xs:block">
            Successfully closed
          </div>
        </button>
      </div>

      {/* ── Chart Area ── */}
      <div className="p-3 sm:p-5 pt-4">
        {loading ? (
          <div className="h-64 sm:h-72 w-full flex items-center justify-center text-xs text-[#5F6368] dark:text-[#9AA0A6]">
            <div className="w-5 h-5 border-2 border-[#1A73E8] border-t-transparent rounded-full animate-spin mr-2" />
            <span>Loading performance graph...</span>
          </div>
        ) : (
          <div className="h-60 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  {/* Google Blue Gradient */}
                  <linearGradient id="leadsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={
                        activeMetric === "new"
                          ? "#F59E0B"
                          : activeMetric === "done"
                          ? "#10B981"
                          : "#1A73E8"
                      }
                      stopOpacity={isDark ? 0.35 : 0.22}
                    />
                    <stop
                      offset="95%"
                      stopColor={
                        activeMetric === "new"
                          ? "#F59E0B"
                          : activeMetric === "done"
                          ? "#10B981"
                          : "#1A73E8"
                      }
                      stopOpacity={0.0}
                    />
                  </linearGradient>
                </defs>

                {/* Subtle Grid Lines */}
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? "#282A2C" : "#F0F4F9"}
                />

                {/* X Axis */}
                <XAxis
                  dataKey="label"
                  stroke={isDark ? "#5F6368" : "#9AA0A6"}
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: isDark ? "#282A2C" : "#DADCE0" }}
                  interval="preserveStartEnd"
                  minTickGap={24}
                />

                {/* Y Axis */}
                <YAxis
                  allowDecimals={false}
                  stroke={isDark ? "#5F6368" : "#9AA0A6"}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, "auto"]}
                />

                {/* Custom Tooltip */}
                <Tooltip content={<CustomTooltip />} />

                {/* Main Area & Line */}
                <Area
                  type="monotone"
                  dataKey="displayValue"
                  stroke={
                    activeMetric === "new"
                      ? "#D97706"
                      : activeMetric === "done"
                      ? "#059669"
                      : isDark
                      ? "#8AB4F8"
                      : "#1A73E8"
                  }
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#leadsGradient)"
                  activeDot={{
                    r: 5,
                    fill:
                      activeMetric === "new"
                        ? "#D97706"
                        : activeMetric === "done"
                        ? "#059669"
                        : "#1A73E8",
                    stroke: isDark ? "#1E1F20" : "#FFFFFF",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Footer Info Strip */}
        <div className="mt-3 pt-2 border-t border-[#F0F4F9] dark:border-[#282A2C] flex items-center justify-between text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Updated live from CrossWorld website client forms</span>
          </span>
          <span className="font-mono">
            Peak: <strong>{periodSummary.peakVal}</strong> leads / {periodSummary.unitLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
export default AdminLeadsChart;
