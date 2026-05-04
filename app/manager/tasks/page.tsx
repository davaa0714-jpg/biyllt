"use client";

import { useEffect, useMemo, useState } from "react";
import { ManagerShell } from "../_components/manager-shell";
import { getUnreadNotificationCount } from "@/app/_lib/notifications";
import { supabase } from "@/lib/supabase";

type TaskStatus = "Эхэлсэн" | "Зассан" | "Эсхийг" | "Дууссан";
type TaskFilter = "all" | "in_progress" | "pending" | "completed";

type WorkAssignment = {
  id: number;
  task_code: string;
  title: string;
  description?: string;
  created_by: number;
  assigned_to: number;
  due_date: string;
  status: string;
};

type TaskItem = {
  id: string;
  title: string;
  status: TaskStatus;
  due: string;
  description: string;
};

const filterLabels: Record<TaskFilter, string> = {
  all: "Бүгд",
  in_progress: "Хийгдэж буй",
  pending: "Хүлээгдэж буй",
  completed: "Дууссан",
};

function getStatusClasses(status: TaskStatus) {
  if (status === "Дууссан") return "bg-emerald-100 text-emerald-700";
  if (status === "Зассан") return "bg-sky-100 text-sky-700";
  if (status === "Эсхийг") return "bg-amber-100 text-amber-700";
  return "bg-blue-100 text-blue-700";
}

function mapStatus(status: string): TaskStatus {
  if (status === "completed") return "Дууссан";
  if (status === "in_progress") return "Зассан";
  if (status === "blocked") return "Эсхийг";
  return "Эхэлсэн";
}

export default function ManagerTasksPage() {
  const [userId, setUserId] = useState<number>(0);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [assignments, setAssignments] = useState<WorkAssignment[]>([]);
  const [employees, setEmployees] = useState<{ id: number; name: string }[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [activeFilter, setActiveFilter] = useState<TaskFilter>("all");
  const [taskData, setTaskData] = useState({ title: "", description: "", assignedTo: "", dueDate: "" });

  useEffect(() => {
    fetchCurrentUserId();
  }, []);

  useEffect(() => {
    if (!userId) return;
    getUnreadNotificationCount(userId).then(setNotificationCount);
    fetchAssignments();
    fetchEmployees();
  }, [userId]);

  const fetchCurrentUserId = async () => {
    const { data } = await supabase.from("users").select("id").order("id", { ascending: true }).limit(1);
    const id = Number(data?.[0]?.id || 1);
    setUserId(id);
  };

  const fetchAssignments = async () => {
    const { data } = await supabase
      .from("tasks")
      .select("id, task_code, title, description, created_by, assigned_to, due_date, status")
      .eq("created_by", userId)
      .order("created_at", { ascending: false });

    const rows = (data || []) as WorkAssignment[];
    setAssignments(rows);
    if (rows.length > 0) setSelectedId(rows[0].task_code);
  };

  const fetchEmployees = async () => {
    const { data } = await supabase.from("users").select("id,name").order("name");
    const filtered = (data || []).filter((u: any) => String(u.name || "").includes("Ажилтан"));
    setEmployees(filtered as { id: number; name: string }[]);
  };

  const handleCreateTask = async () => {
    if (!taskData.title.trim() || !taskData.assignedTo || !taskData.dueDate) return;

    const assignedToId = Number(taskData.assignedTo);
    const safeStatus = "new";
    const { error } = await supabase.from("tasks").insert({
      task_code: `AS-${Date.now().toString().slice(-6)}`,
      title: taskData.title,
      description: taskData.description,
      created_by: userId,
      assigned_to: assignedToId,
      due_date: `${taskData.dueDate}T09:00:00Z`,
      status: safeStatus,
      priority: "medium",
    });

    if (error) {
      alert(`Алдаа: ${error.message}`);
      return;
    }

    await fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: assignedToId,
        title: "Шинэ даалгавар",
        message: `Менежер танд шинэ даалгавар өглөө: ${taskData.title}`,
        type: "task",
        link: "/employee/tasks",
      }),
    });

    setTaskData({ title: "", description: "", assignedTo: "", dueDate: "" });
    setShowTaskForm(false);
    fetchAssignments();
  };

  const list: TaskItem[] = useMemo(() => {
    const mapped = assignments.map((a) => ({
      id: a.task_code,
      title: a.title,
      status: (a.status === "completed" ? "Дууссан" : a.status === "in_progress" ? "Зассан" : a.status === "pending" ? "Эсхийг" : "Эхэлсэн") as TaskStatus,
      due: String(a.due_date || ""),
      description: a.description || "",
    }));

    if (activeFilter === "in_progress") return mapped.filter((t) => t.status === "Эхэлсэн" || t.status === "Зассан");
    if (activeFilter === "pending") return mapped.filter((t) => t.status === "Эсхийг");
    if (activeFilter === "completed") return mapped.filter((t) => t.status === "Дууссан");
    return mapped;
  }, [assignments, activeFilter]);

  const selected = list.find((i) => i.id === selectedId) || list[0];

  return (
    <ManagerShell currentPath="/manager/tasks" kicker="Tasks" title="Менежерийн даалгавар" description="Даалгавар үүсгэж, ажилтан руу илгээнэ." notifications={notificationCount} userId={userId}>
      <section className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
        <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-slate-950">{list.length} даалгавар</h2>
            <button onClick={() => setShowTaskForm(true)} className="rounded-full bg-blue-600 text-white px-4 py-2 text-sm">Шинэ даалгавар</button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {(Object.keys(filterLabels) as TaskFilter[]).map((k) => (
              <button key={k} onClick={() => setActiveFilter(k)} className="rounded-full border px-3 py-1 text-xs">{filterLabels[k]}</button>
            ))}
          </div>
          <div className="mt-4 space-y-2">
            {list.map((t) => (
              <button key={t.id} onClick={() => setSelectedId(t.id)} className="w-full rounded-xl border p-3 text-left">
                <div className="flex justify-between"><span>{t.title}</span><span className={`rounded-full px-2 py-1 text-xs ${getStatusClasses(t.status)}`}>{t.status}</span></div>
              </button>
            ))}
          </div>
        </article>
        <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm">
          {selected ? <><h3 className="text-xl font-semibold">{selected.title}</h3><p className="mt-2 text-sm text-slate-600">{selected.description}</p><p className="mt-2 text-xs text-slate-500">{selected.due}</p></> : <p>Сонгоно уу</p>}
        </article>
      </section>

      {showTaskForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-xl">
            <h3 className="text-xl font-semibold mb-4">Шинэ даалгавар</h3>
            <div className="space-y-3">
              <input value={taskData.title} onChange={(e) => setTaskData((s) => ({ ...s, title: e.target.value }))} placeholder="Гарчиг" className="w-full border rounded p-2" />
              <textarea value={taskData.description} onChange={(e) => setTaskData((s) => ({ ...s, description: e.target.value }))} placeholder="Тайлбар" className="w-full border rounded p-2" />
              <select value={taskData.assignedTo} onChange={(e) => setTaskData((s) => ({ ...s, assignedTo: e.target.value }))} className="w-full border rounded p-2">
                <option value="">Ажилтан сонгох</option>
                {employees.map((e) => <option key={e.id} value={String(e.id)}>{e.name}</option>)}
              </select>
              <input type="date" value={taskData.dueDate} onChange={(e) => setTaskData((s) => ({ ...s, dueDate: e.target.value }))} className="w-full border rounded p-2" />
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={handleCreateTask} className="bg-emerald-600 text-white px-4 py-2 rounded">Үүсгээд илгээх</button>
              <button onClick={() => setShowTaskForm(false)} className="border px-4 py-2 rounded">Цуцлах</button>
            </div>
          </div>
        </div>
      )}
    </ManagerShell>
  );
}



