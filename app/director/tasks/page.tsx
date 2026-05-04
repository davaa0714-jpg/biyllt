"use client";

import { useMemo, useState, useEffect } from "react";
import { DirectorShell } from "../_components/director-shell";
import { supabase, Task } from "@/lib/supabase";
import { getUnreadNotificationCount, createNotification } from "@/app/_lib/notifications";

type TaskStatus = "Р­С…СЌР»СЃСЌРЅ" | "Р—Р°СЃСЃР°РЅ" | "Р­СЃС…РёР№Рі" | "Р”СѓСѓСЃСЃР°РЅ";
type TaskFilter = "all" | "in_progress" | "pending" | "completed";

type TaskItem = {
  id: string;
  title: string;
  status: TaskStatus;
  due: string;
  owner: string;
  assignedBy: string;
  description: string;
};

const directorTasks: TaskItem[] = [
  {
    id: "D-201",
    title: "РЎС‚СЂР°С‚РµРіРёР№РЅ С‚У©Р»У©РІР»У©РіУ©У©Рі С…ТЇР»СЌСЌРЅ Р·У©РІС€У©У©СЂУ©С…",
    status: "Р­С…СЌР»СЃСЌРЅ",
    due: "2026-04-21",
    owner: "Р”РёСЂРµРєС‚РѕСЂ Р­РЅС…",
    assignedBy: "Р“ТЇР№С†СЌС‚РіСЌС… Р·Р°С…РёСЂР°Р»",
    description: "РљРѕРјРїР°РЅРёР№РЅ СЃС‚СЂР°С‚РµРіРёР№РЅ С‚У©Р»У©РІР»У©РіУ©У©Рі С…ТЇР»СЌСЌРЅ Р·У©РІС€У©У©СЂС‡, Р°Р»Р±Р°РЅ С‘СЃРЅС‹ Р±Р°С‚Р°Р»РіР°Р° РѕР»РіРѕС….",
  },
  {
    id: "D-202",
    title: "РўУ©СЃР»РёР№РЅ РіТЇР№С†СЌС‚РіСЌР»РёР№РЅ С‚Р°Р№Р»Р°РЅРі Р±Р°С‚Р»Р°С…",
    status: "Р—Р°СЃСЃР°РЅ",
    due: "2026-04-18",
    owner: "Р”РёСЂРµРєС‚РѕСЂ Р­РЅС…",
    assignedBy: "РњРµРЅРµР¶РµСЂ РўСЌРјТЇТЇР¶РёРЅ",
    description: "РЎР°СЂС‹РЅ С‚У©СЃР»РёР№РЅ РіТЇР№С†СЌС‚РіСЌР»РёР№РЅ С‚Р°Р№Р»Р°РЅРі С…СЏРЅР°Р¶, Р±Р°С‚Р»Р°С… СЌСЃСЌС…РёР№Рі С€РёР№РґРІСЌСЂР»СЌС….",
  },
  {
    id: "D-203",
    title: "РЎС‚СЂР°С‚РµРіРёР№РЅ С…СѓСЂР°Р» С‚РѕРІР»РѕС…",
    status: "Р­СЃС…РёР№Рі",
    due: "2026-04-20",
    owner: "Р”РёСЂРµРєС‚РѕСЂ Р­РЅС…",
    assignedBy: "Р‘Р°РіРёР№РЅ Р°С…Р»Р°РіС‡ РќРѕРјРёРЅ",
    description: "РЈРґРёСЂРґР°С… Р·У©РІР»У©Р»РёР№РЅ СЃС‚СЂР°С‚РµРіРёР№РЅ С…СѓСЂР»С‹Рі С‚РѕРІР»РѕР¶, Р±СЌР»С‚РіСЌР» С…Р°РЅРіР°С….",
  },
  {
    id: "D-204",
    title: "РўТЇРЅС€Р»СЌР»РёР№РЅ СЃР°РЅР°Р»С‹РЅ СЃСѓРґР°Р»РіР°Р° С…РёР№С…",
    status: "Р”СѓСѓСЃСЃР°РЅ",
    due: "2026-04-19",
    owner: "Р”РёСЂРµРєС‚РѕСЂ Р­РЅС…",
    assignedBy: "РҐУ©РіР¶Р»РёР№РЅ Р°Р»Р±Р°",
    description: "РЁРёРЅСЌ С‚ТЇРЅС€Р»СЌР»РёР№РЅ Р±РѕР»РѕРјР¶СѓСѓРґС‹РЅ СЌСЂС… Р·ТЇР№РЅ Р±РѕР»РѕРЅ СЌРґРёР№РЅ Р·Р°СЃРіРёР№РЅ ТЇСЂ У©РіУ©У©Р¶РёР№Рі РґТЇРіРЅСЌС….",
  },
];

const filterLabels: Record<TaskFilter, string> = {
  all: "Р‘ТЇРіРґ",
  in_progress: "РҐРёР№РіРґСЌР¶ Р±СѓР№",
  pending: "РҐТЇР»СЌСЌРіРґСЌР¶ Р±СѓР№",
  completed: "Р”СѓСѓСЃСЃР°РЅ",
};

function getStatusClasses(status: TaskStatus) {
  if (status === "Р”СѓСѓСЃСЃР°РЅ") return "bg-emerald-100 text-emerald-700";
  if (status === "Р—Р°СЃСЃР°РЅ") return "bg-sky-100 text-sky-700";
  if (status === "Р­СЃС…РёР№Рі") return "bg-amber-100 text-amber-700";
  return "bg-blue-100 text-blue-700";
}

function TaskDetailCard({ task }: { task: TaskItem }) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{task.id}</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-950">{task.title}</h3>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(task.status)}`}>
          {task.status}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-xs text-slate-400 uppercase tracking-[0.24em]">РҐСѓРіР°С†Р°Р°</p>
          <p className="mt-2 font-medium text-slate-950">{task.due}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-xs text-slate-400 uppercase tracking-[0.24em]">РҐР°СЂРёСѓС†Р°РіС‡</p>
          <p className="mt-2 font-medium text-slate-950">{task.owner}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-xs text-slate-400 uppercase tracking-[0.24em]">Р”Р°Р°Р»РіР°СЃР°РЅ</p>
          <p className="mt-2 font-medium text-slate-950">{task.assignedBy}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4 md:col-span-2">
          <p className="text-xs text-slate-400 uppercase tracking-[0.24em]">РўР°Р№Р»Р±Р°СЂ</p>
          <p className="mt-2 font-medium leading-7 text-slate-950">{task.description}</p>
        </div>
      </div>
    </div>
  );
}

export default function DirectorTasksPage() {
  const [selectedId, setSelectedId] = useState(directorTasks[0].id);
  const [activeFilter, setActiveFilter] = useState<TaskFilter>("all");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    dueDate: ''
  });
  const [notificationCount, setNotificationCount] = useState(0);
  const userId = 1; // TODO: Get from auth context

  // Manager-СѓСѓРґС‹РЅ Р¶Р°РіСЃР°Р°Р»С‚
  const [managers, setManagers] = useState<{ id: string | number; name: string; department_id?: number }[]>([
    { id: "manager1", name: "РњРµРЅРµР¶РµСЂ Р‘Р°С‚", department_id: 3 },
    { id: "manager2", name: "РњРµРЅРµР¶РµСЂ РўСЌРјТЇТЇР¶РёРЅ", department_id: 3 },
    { id: "manager3", name: "РњРµРЅРµР¶РµСЂ РЎР°СЂР°РЅ", department_id: 4 },
    { id: "manager4", name: "РњРµРЅРµР¶РµСЂ Р‘Р°СЏСЂ", department_id: 4 },
    { id: "manager5", name: "РњРµРЅРµР¶РµСЂ РћСЋСѓРЅ", department_id: 4 },
  ]);

  // Database-СЌСЌСЃ Р±ТЇСЂС‚РіСЌР»С‚СЌР№ РјРµРЅРµР¶РµСЂТЇТЇРґРёР№Рі Р°РІР°С…
  useEffect(() => {
    fetchManagers();
  }, []);

  const fetchManagers = async () => {
    try {
      console.log('Director Tasks - РњРµРЅРµР¶РµСЂТЇТЇРґРёР№Рі Р°РІР°С… РѕСЂРѕР»РґР»РѕРіРѕ...');
      
      // Fetch all users (role column doesn't exist, filter manually if needed)
      const { data, error } = await supabase
        .from('users')
        .select('id, name, department_id')
        .order('name');

      if (error) {
        console.error('Director Tasks - РњРµРЅРµР¶РµСЂТЇТЇРґРёР№Рі Р°РІР°С…Р°Рґ Р°Р»РґР°Р° РіР°СЂР»Р°Р°:', error?.message || error);
        return;
      }
      
      console.log('Director Tasks - РђРјР¶РёР»С‚С‚Р°Р№ Р°РІСЃР°РЅ РјРµРЅРµР¶РµСЂТЇТЇРґ:', data);
      setManagers(data || []);
    } catch (error) {
      console.error('Director Tasks - РњРµРЅРµР¶РµСЂТЇТЇРґРёР№Рі Р°РІР°С…Р°Рґ Р°Р»РґР°Р° РіР°СЂР»Р°Р°:', error instanceof Error ? error.message : error);
    }
  };

  // Database-СЌСЌСЃ tasks-РёР№Рі Р°РІР°С…
  useEffect(() => {
    fetchTasks();
  }, []);

  // Fetch notification count
  useEffect(() => {
    getUnreadNotificationCount(userId).then(setNotificationCount);
  }, [userId]);

  const fetchTasks = async () => {
    try {
      console.log('Director Tasks - Р”Р°Р°Р»РіР°РІСЂСѓСѓРґС‹Рі Р°РІР°С… РѕСЂРѕР»РґР»РѕРіРѕ...');
      
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Director Tasks - Р”Р°Р°Р»РіР°РІСЂСѓСѓРґС‹Рі Р°РІР°С…Р°Рґ Р°Р»РґР°Р° РіР°СЂР»Р°Р°:', error);
        return;
      }
      
      console.log('Director Tasks - РђРјР¶РёР»С‚С‚Р°Р№ Р°РІСЃР°РЅ РґР°Р°Р»РіР°РІСЂСѓСѓРґ:', data);
      setTasks(data || []);
    } catch (error) {
      console.error('Director Tasks - Р”Р°Р°Р»РіР°РІСЂСѓСѓРґС‹Рі Р°РІР°С…Р°Рґ Р°Р»РґР°Р° РіР°СЂР»Р°Р°:', error);
    }
  };

  const handleCreateTask = async () => {
    if (!taskData.title.trim()) {
      alert('Р”Р°Р°Р»РіР°РІСЂС‹РЅ РіР°СЂС‡РёРі РѕСЂСѓСѓР»РЅР° СѓСѓ!');
      return;
    }

    try {
      console.log('Director Tasks - Р”Р°Р°Р»РіР°РІР°СЂ С…Р°РґРіР°Р»Р°С… РѕСЂРѕР»РґР»РѕРіРѕ...', taskData);
      console.log('Supabase URL:', (process.env as any).NEXT_PUBLIC_SUPABASE_URL);
      
      const insertData = {
        task_id: `task_${Date.now()}`,
        title: taskData.title,
        description: taskData.description,
        assigned_to: taskData.assignedTo,
        due_date: taskData.dueDate,
        status: 'Р­С…СЌР»СЃСЌРЅ',
        created_by: 1 // Director ID
      };
      
      console.log('Insert data:', insertData);
      
      const { data, error } = await supabase
        .from('tasks')
        .insert(insertData);

      console.log('Insert result:', { data, error });

      if (error) {
        console.error('Director Tasks - Р”Р°Р°Р»РіР°РІР°СЂ С…Р°РґРіР°Р»Р°С…Р°Рґ Р°Р»РґР°Р° РіР°СЂР»Р°Р°:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        alert('Р”Р°Р°Р»РіР°РІР°СЂ С…Р°РґРіР°Р»Р°С…Р°Рґ Р°Р»РґР°Р° РіР°СЂР»Р°Р°: ' + JSON.stringify(error));
        return;
      }
      
      console.log('Director Tasks - Р”Р°Р°Р»РіР°РІР°СЂ Р°РјР¶РёР»С‚С‚Р°Р№ С…Р°РґРіР°Р»Р°РіРґР»Р°Р°:', data);
      
      // Send notification to the assigned manager
      if (taskData.assignedTo) {
        const assignedManager = managers.find(m => String(m.id) === taskData.assignedTo);
        if (assignedManager) {
          await createNotification(
            Number(assignedManager.id),
            'РЁРёРЅСЌ РґР°Р°Р»РіР°РІР°СЂ',
            `Р”РёСЂРµРєС‚РѕСЂ С‚Р°РЅРґ С€РёРЅСЌ РґР°Р°Р»РіР°РІР°СЂ У©РіР»У©У©: ${taskData.title}`,
            'task',
            '/director/tasks'
          );
        }
      }
      
      alert('Р”Р°Р°Р»РіР°РІР°СЂ Р°РјР¶РёР»С‚С‚Р°Р№ ТЇТЇСЃРіСЌРіРґР»СЌСЌ!');
      
      setTaskData({ title: '', description: '', assignedTo: '', dueDate: '' });
      setShowTaskForm(false);
      fetchTasks();
      
    } catch (error) {
      console.error('Director Tasks - Р”Р°Р°Р»РіР°РІР°СЂ ТЇТЇСЃРіСЌС…СЌРґ Р°Р»РґР°Р° РіР°СЂР»Р°Р°:', error);
      console.error('Catch error details:', JSON.stringify(error, null, 2));
      alert('Р”Р°Р°Р»РіР°РІР°СЂ ТЇТЇСЃРіСЌС…СЌРґ Р°Р»РґР°Р° РіР°СЂР»Р°Р°!');
    }
  };

  const filteredTasks = useMemo(() => {
    // Database-СЌСЌСЃ Р°РІСЃР°РЅ tasks-РёР№Рі display С…РёР№С…
    const displayTasks = tasks.map((task: Task) => ({
      id: task.task_id,
      title: task.title,
      status: (task.status === 'Р­С…СЌР»СЃСЌРЅ' ? 'Р­С…СЌР»СЃСЌРЅ' : 
              task.status === 'Р—Р°СЃСЃР°РЅ' ? 'Р—Р°СЃСЃР°РЅ' : 
              task.status === 'Р­СЃС…РёР№Рі' ? 'Р­СЃС…РёР№Рі' : 'Р”СѓСѓСЃСЃР°РЅ') as TaskStatus,
      due: task.due_date || 'РўРѕРґРѕСЂС…РѕР№РіТЇР№',
      owner: 'Р”РёСЂРµРєС‚РѕСЂ Р­РЅС…',
      assignedBy: String(task.assigned_to) || 'РўРѕРґРѕСЂС…РѕР№РіТЇР№',
      description: task.description || 'РўР°Р№Р»Р±Р°СЂ Р±Р°Р№С…РіТЇР№'
    }));

    if (activeFilter === "in_progress") {
      return displayTasks.filter((task) => task.status === "Р­С…СЌР»СЃСЌРЅ" || task.status === "Р—Р°СЃСЃР°РЅ");
    }
    if (activeFilter === "pending") {
      return displayTasks.filter((task) => task.status === "Р­СЃС…РёР№Рі");
    }
    if (activeFilter === "completed") {
      return displayTasks.filter((task) => task.status === "Р”СѓСѓСЃСЃР°РЅ");
    }
    return displayTasks;
  }, [activeFilter, tasks]);

  const selectedItem = filteredTasks.find((item) => item.id === selectedId) ?? filteredTasks[0];

  return (
    <DirectorShell
      currentPath="/director/tasks"
      kicker="Tasks"
      title="Р”РёСЂРµРєС‚РѕСЂС‹РЅ РґР°Р°Р»РіР°РІСЂСѓСѓРґ"
      description="РЎС‚СЂР°С‚РµРіРёР№РЅ С‡СѓС…Р°Р» РґР°Р°Р»РіР°РІСЂСѓСѓРґС‹Рі С…СЏРЅР°Р¶, СЃС‚Р°С‚СѓСЃС‹Рі С€РёРЅСЌС‡РёР»Р¶, Р±Р°РіРёР№РЅ Р°Р¶РёР»С‚РЅСѓСѓРґР°Рґ СѓРґРёСЂРґР°РјР¶ У©РіРЅУ©."
      stats={[
        { label: "РќРёР№С‚ РґР°Р°Р»РіР°РІР°СЂ", value: String(tasks.length) },
        { label: "РРґСЌРІС…С‚СЌР№", value: String(tasks.filter(t => t.status === 'Р­С…СЌР»СЃСЌРЅ' || t.status === 'Р—Р°СЃСЃР°РЅ').length) },
        { label: "РҐТЇР»СЌСЌРіРґСЌР¶ Р±СѓР№", value: String(tasks.filter(t => t.status === 'Р­СЃС…РёР№Рі').length) },
      ]}
      notifications={notificationCount}
      userId={userId}
      noteText="РЁТЇТЇР»С‚ТЇТЇСЂ Р°С€РёРіР»Р°Р°Рґ РёРґСЌРІС…С‚СЌР№ Р±РѕР»РѕРЅ С…ТЇР»СЌСЌРіРґСЌР¶ Р±СѓР№ РґР°Р°Р»РіР°РІСЂСѓСѓРґР°Р° С‚ТЇСЂТЇТЇР»Р¶ С…Р°СЂР°Р°СЂР°Р№."
    >
      <section className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
        <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Р–Р°РіСЃР°Р°Р»С‚</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">{filteredTasks.length} РґР°Р°Р»РіР°РІР°СЂ</h2>
            </div>
            <button
              onClick={() => setShowTaskForm(true)}
              className="rounded-full bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              РЁРёРЅСЌ РґР°Р°Р»РіР°РІР°СЂ
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {(Object.keys(filterLabels) as TaskFilter[]).map((filterKey) => (
              <button
                key={filterKey}
                type="button"
                onClick={() => {
                  setActiveFilter(filterKey);
                  setSelectedId(filteredTasks.length > 0 ? filteredTasks[0].id : directorTasks[0].id);
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  activeFilter === filterKey
                    ? "bg-slate-950 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {filterLabels[filterKey]}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            {filteredTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => setSelectedId(task.id)}
                className={`w-full rounded-[24px] border p-4 text-left transition ${
                  selectedId === task.id
                    ? "border-slate-950 bg-slate-950 text-white shadow-lg"
                    : "border-slate-200 bg-white text-slate-950 hover:border-slate-300"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex-1">
                    <p className={`text-xs uppercase tracking-[0.24em] ${selectedId === task.id ? "text-slate-300" : "text-slate-400"}`}>
                      {task.id}
                    </p>
                    <h3 className="mt-2 text-sm font-semibold leading-snug">{task.title}</h3>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold whitespace-nowrap ${
                    selectedId === task.id ? "bg-white/15 text-white" : getStatusClasses(task.status)
                  }`}>
                    {task.status}
                  </span>
                </div>

                <div className={`mt-3 space-y-1 text-xs ${selectedId === task.id ? "text-slate-200" : "text-slate-600"}`}>
                  <p>рџ“Њ {task.assignedBy}</p>
                  <p>вЏ° {task.due}</p>
                </div>
              </button>
            ))}
          </div>
        </article>

        <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Р”СЌР»РіСЌСЂСЌРЅРіТЇР№</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">{selectedItem?.title || "РЎРѕРЅРіРѕРЅРѕ СѓСѓ"}</h2>
            </div>
            {selectedItem && (
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(selectedItem.status)}`}>
                {selectedItem.status}
              </span>
            )}
          </div>

          <div className="mt-6">
            {selectedItem ? (
              <TaskDetailCard task={selectedItem} />
            ) : (
              <div className="rounded-2xl bg-slate-50 px-6 py-8 text-center text-slate-600">
                <p>Р–Р°РіСЃР°Р°Р»С‚Р°Р°СЃ РґР°Р°Р»РіР°РІР°СЂ СЃРѕРЅРіРѕРЅРѕ СѓСѓ</p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!selectedItem}
              className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Р‘РёРµР»СЌР»С‚ С…Р°СЂР°С…
            </button>
            <button
              type="button"
              className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-50"
            >
              РўСЌРјРґСЌРіР»СЌР» РЅСЌРјСЌС…
            </button>
            <button
              type="button"
              className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Р‘Р°С‚Р»Р°С…
            </button>
          </div>
        </article>
      </section>

      {/* РЁРёРЅСЌ РґР°Р°Р»РіР°РІР°СЂ ТЇТЇСЃРіСЌС… modal */}
      {showTaskForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[30px] border border-slate-200 shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">РЁРёРЅСЌ Р±ТЇСЂС‚РіСЌР»</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-950">Р”Р°Р°Р»РіР°РІР°СЂ ТЇТЇСЃРіСЌС…</h2>
                </div>
                <button
                  onClick={() => setShowTaskForm(false)}
                  className="rounded-full bg-slate-100 p-2 hover:bg-slate-200 transition-colors"
                >
                  <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Р”Р°Р°Р»РіР°РІСЂС‹РЅ РіР°СЂС‡РёРі</label>
                  <input
                    type="text"
                    value={taskData.title}
                    onChange={(e) => setTaskData({...taskData, title: e.target.value})}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Р”Р°Р°Р»РіР°РІСЂС‹РЅ РіР°СЂС‡РёРі РѕСЂСѓСѓР»РЅР° СѓСѓ"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">РўР°Р№Р»Р±Р°СЂ</label>
                  <textarea
                    value={taskData.description}
                    onChange={(e) => setTaskData({...taskData, description: e.target.value})}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows={4}
                    placeholder="Р”Р°Р°Р»РіР°РІСЂС‹РЅ С‚Р°Р»Р°Р°СЂ РґСЌР»РіСЌСЂСЌРЅРіТЇР№ С‚Р°Р№Р»Р±Р°СЂ"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">РћР»РіРѕС… РјРµРЅРµР¶РµСЂ</label>
                    <select
                      value={taskData.assignedTo}
                      onChange={(e) => setTaskData({...taskData, assignedTo: e.target.value})}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">РњРµРЅРµР¶РµСЂ СЃРѕРЅРіРѕС…</option>
                      {managers.map((manager) => (
                        <option key={manager.id} value={String(manager.id)}>
                          {manager.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Р”СѓСѓСЃР°С… С…СѓРіР°С†Р°Р°</label>
                    <input
                      type="date"
                      value={taskData.dueDate}
                      onChange={(e) => setTaskData({...taskData, dueDate: e.target.value})}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleCreateTask}
                    className="flex-1 rounded-xl bg-emerald-600 text-white px-6 py-3 font-medium hover:bg-emerald-700 transition-colors"
                  >
                    Р”Р°Р°Р»РіР°РІР°СЂ ТЇТЇСЃРіСЌС…
                  </button>
                  <button
                    onClick={() => {
                      setTaskData({ title: '', description: '', assignedTo: '', dueDate: '' });
                      setShowTaskForm(false);
                    }}
                    className="flex-1 rounded-xl bg-red-600 text-white px-6 py-3 font-medium hover:bg-red-700 transition-colors"
                  >
                    Р¦СѓС†Р»Р°С…
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DirectorShell>
  );
}

