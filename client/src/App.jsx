import { useEffect, useMemo, useState } from "react";
import {
  BookOpen, CalendarDays, Check, CheckCircle2, Circle, Clock3, Flame,
  LayoutDashboard, Plus, Sparkles, Target, Trash2, TrendingUp,
  X, Play, Pause, RotateCcw
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import api from "./api";

function App() {
  const [tab, setTab] = useState("Overview");
  const [dashboard, setDashboard] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskSubject, setTaskSubject] = useState("");
  const [sessionSubject, setSessionSubject] = useState("");
  const [sessionMinutes, setSessionMinutes] = useState("25");
  const [sessionNote, setSessionNote] = useState("");
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [timerMode, setTimerMode] = useState(25);

  const load = async () => {
    setLoading(true); setError("");
    try {
      const [d,s,t,h] = await Promise.all([
        api.get("/dashboard"), api.get("/subjects"), api.get("/tasks"), api.get("/sessions")
      ]);
      setDashboard(d.data); setSubjects(s.data); setTasks(t.data); setSessions(h.data);
      if (!sessionSubject && s.data[0]) setSessionSubject(s.data[0]._id);
      if (!taskSubject && s.data[0]) setTaskSubject(s.data[0]._id);
    } catch (e) { setError(e.response?.data?.message || "Unable to load dashboard"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds(s => {
      if (s <= 1) { setRunning(false); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [running]);

  const addSubject = async (e) => {
    e.preventDefault(); if (!subjectName.trim()) return;
    try { await api.post("/subjects", { name: subjectName }); setSubjectName(""); await load(); }
    catch (e) { setError(e.response?.data?.message || "Could not add subject"); }
  };
  const addTask = async (e) => {
    e.preventDefault(); if (!taskTitle.trim()) return;
    try { await api.post("/tasks", { title: taskTitle, subject: taskSubject || null }); setTaskTitle(""); await load(); }
    catch (e) { setError(e.response?.data?.message || "Could not add task"); }
  };
  const toggleTask = async (task) => {
    try { await api.patch(`/tasks/${task._id}`, { completed: !task.completed }); await load(); }
    catch (e) { setError(e.response?.data?.message || "Could not update task"); }
  };
  const deleteTask = async (id) => { try { await api.delete(`/tasks/${id}`); await load(); } catch(e) { setError("Could not delete task"); } };
  const deleteSubject = async (id) => { try { await api.delete(`/subjects/${id}`); await load(); } catch(e) { setError("Could not delete subject"); } };
  const saveSession = async () => {
    try {
      await api.post("/sessions", { subject: sessionSubject, durationMinutes: Number(sessionMinutes), note: sessionNote });
      setSessionNote(""); await load();
    } catch(e) { setError(e.response?.data?.message || "Could not save session"); }
  };
  const fmt = (n) => `${Math.floor(n/60).toString().padStart(2,"0")}:${(n%60).toString().padStart(2,"0")}`;
  const todayHours = ((dashboard?.todayMinutes || 0) / 60).toFixed(1);
  const weekHours = ((dashboard?.weekMinutes || 0) / 60).toFixed(1);
  const nav = [
    ["Overview", LayoutDashboard], ["Tasks", CheckCircle2],
    ["Subjects", BookOpen], ["Focus timer", Clock3]
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="logo"><span className="logo-icon"><BookOpen size={20}/></span><span>focus<span className="accent">flow</span></span></div>
      <p className="nav-label">WORKSPACE</p>
      <nav>{nav.map(([name,Icon])=><button key={name} className={`nav-item ${tab===name?"active":""}`} onClick={()=>setTab(name)}><Icon size={18}/>{name}</button>)}</nav>
      <div className="sidebar-bottom"><div className="profile"><div className="avatar">F</div><div><b>My workspace</b><small>Study space</small></div></div></div>
    </aside>

    <main className="main">
      <header className="topbar"><div><p className="eyebrow">THURSDAY · YOUR LEARNING SPACE</p><h2>{tab === "Overview" ? "Your learning space" : tab}</h2></div><div className="date-pill"><CalendarDays size={16}/>{new Date().toLocaleDateString("en",{month:"short",day:"numeric",year:"numeric"})}</div></header>
      {error && <div className="alert">{error}<button onClick={()=>setError("")}><X size={16}/></button></div>}
      {loading ? <div className="loading">Loading your workspace...</div> : <>
        {tab==="Overview" && <Overview dashboard={dashboard} tasks={tasks} subjects={subjects} sessions={sessions} onToggle={toggleTask} onGo={setTab} todayHours={todayHours} weekHours={weekHours}/>}
        {tab==="Tasks" && <section className="panel page-panel"><div className="section-head"><div><p className="eyebrow">STAY ON TRACK</p><h3>Your tasks</h3></div><span className="count">{tasks.filter(t=>!t.completed).length} remaining</span></div><form className="inline-form" onSubmit={addTask}><input placeholder="What do you need to do?" value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} required/><select value={taskSubject} onChange={e=>setTaskSubject(e.target.value)}><option value="">No subject</option>{subjects.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select><button className="primary"><Plus size={17}/> Add task</button></form><TaskList tasks={tasks} onToggle={toggleTask} onDelete={deleteTask}/></section>}
        {tab==="Subjects" && <section className="panel page-panel"><div className="section-head"><div><p className="eyebrow">ORGANIZE YOUR LEARNING</p><h3>Your subjects</h3></div></div><form className="inline-form" onSubmit={addSubject}><input placeholder="e.g. Data Structures" value={subjectName} onChange={e=>setSubjectName(e.target.value)} required/><button className="primary"><Plus size={17}/> Add subject</button></form><div className="subject-grid">{subjects.map(s=><div className="subject-card" key={s._id}><span className="subject-dot" style={{background:s.color}}/><div><b>{s.name}</b><small>Study target: {s.targetHours} hrs / week</small></div><button className="icon-btn danger" onClick={()=>deleteSubject(s._id)} title="Delete subject"><Trash2 size={17}/></button></div>)}{!subjects.length&&<Empty text="Add your first subject to get started."/>}</div></section>}
        {tab==="Focus timer" && <div className="timer-layout"><section className="panel timer-panel"><p className="eyebrow">DEEP WORK SESSION</p><h3>Focus on one thing.</h3><div className="timer-tabs"><button className={timerMode===25?"selected":""} onClick={()=>{setTimerMode(25);setSeconds(1500);setRunning(false)}}>Pomodoro · 25m</button><button className={timerMode===50?"selected":""} onClick={()=>{setTimerMode(50);setSeconds(3000);setRunning(false)}}>Deep focus · 50m</button></div><div className="timer-ring"><div><strong>{fmt(seconds)}</strong><span>{running?"STAY FOCUSED":"READY WHEN YOU ARE"}</span></div></div><div className="timer-actions"><button className="primary" onClick={()=>setRunning(!running)}>{running?<Pause size={18}/>:<Play size={18}/>} {running?"Pause":"Start focus"}</button><button className="secondary" onClick={()=>{setRunning(false);setSeconds(timerMode*60)}}><RotateCcw size={17}/> Reset</button></div></section><section className="panel session-panel"><p className="eyebrow">SAVE YOUR PROGRESS</p><h3>Log a study session</h3><label>Subject<select value={sessionSubject} onChange={e=>setSessionSubject(e.target.value)}><option value="">Choose a subject</option>{subjects.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select></label><label>Duration in minutes<input type="number" min="1" value={sessionMinutes} onChange={e=>setSessionMinutes(e.target.value)}/></label><label>Notes (optional)<textarea placeholder="What did you cover?" value={sessionNote} onChange={e=>setSessionNote(e.target.value)}/></label><button className="primary full" disabled={!sessionSubject || Number(sessionMinutes)<1} onClick={saveSession}>Save study session</button><small className="muted">Timer completion does not automatically save a session yet.</small></section></div>}
      </>}
      <footer>Built for consistency, not perfection. <Sparkles size={13}/></footer>
    </main>
  </div>;
}

function Overview({dashboard,tasks,subjects,sessions,onToggle,onGo,todayHours,weekHours}) {
  const recent = sessions.slice(0,4);
  return <div className="content-grid">
    <section className="hero-card"><div><p className="eyebrow">A LITTLE PROGRESS ADDS UP</p><h1>Build your focus.<br/><span>One session at a time.</span></h1><p>Show up, stay curious, and make today count.</p><button className="hero-button" onClick={()=>onGo("Focus timer")}>Start a focus session <span>↗</span></button></div><div className="hero-orb"><div className="orb-inner"><Target size={43}/><span>FOCUS<br/>FORWARD</span></div></div></section>
    <div className="stats-grid">
      <Stat icon={Clock3} label="STUDIED TODAY" value={`${todayHours}h`} note="Time invested today"/>
      <Stat icon={TrendingUp} label="THIS WEEK" value={`${weekHours}h`} note="Last 7 days"/>
      <Stat icon={CheckCircle2} label="TASKS DONE" value={dashboard?.completedTasks||0} note={`${dashboard?.pendingTasks||0} still to do`}/>
      <Stat icon={BookOpen} label="SUBJECTS" value={dashboard?.subjectCount||0} note="On your learning list"/>
    </div>
    <section className="panel chart-panel"><div className="section-head"><div><p className="eyebrow">YOUR CONSISTENCY</p><h3>Study activity</h3></div><span className="chart-legend"><i/> Study minutes</span></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={dashboard?.weekly||[]}><defs><linearGradient id="studyFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9a8cff" stopOpacity={0.32}/><stop offset="100%" stopColor="#9a8cff" stopOpacity={0.01}/></linearGradient></defs><CartesianGrid stroke="#292a38" vertical={false}/><XAxis dataKey="day" stroke="#77798a" tickLine={false} axisLine={false}/><YAxis stroke="#77798a" tickLine={false} axisLine={false} width={35}/><Tooltip contentStyle={{background:"#1c1d2a",border:"1px solid #333447",borderRadius:12,color:"#fff"}}/><Area type="monotone" dataKey="minutes" stroke="#a394ff" strokeWidth={3} fill="url(#studyFill)"/></AreaChart></ResponsiveContainer></div></section>
    <section className="panel tasks-panel"><div className="section-head"><div><p className="eyebrow">MAKE IT HAPPEN</p><h3>Upcoming tasks</h3></div><button className="text-btn" onClick={()=>onGo("Tasks")}>View all ↗</button></div><TaskList tasks={tasks.filter(t=>!t.completed).slice(0,5)} onToggle={onToggle}/>{!tasks.filter(t=>!t.completed).length&&<Empty text="You're all caught up. Add a task when you're ready."/>}</section>
    <section className="panel recent-panel"><div className="section-head"><div><p className="eyebrow">KEEP THE MOMENTUM</p><h3>Recent sessions</h3></div><span className="count">{sessions.length} total</span></div>{recent.length?recent.map(s=><div className="session-row" key={s._id}><span className="session-icon"><BookOpen size={16}/></span><div><b>{s.subject?.name||"Subject"}</b><small>{new Date(s.studiedAt).toLocaleDateString()} {s.note?`· ${s.note}`:""}</small></div><strong>{s.durationMinutes}m</strong></div>):<Empty text="Your study sessions will appear here."/>}</section>
  </div>;
}
function Stat({icon:Icon,label,value,note}) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><Icon size={18}/></div><strong>{value}</strong><small>{note}</small></div>; }
function TaskList({tasks,onToggle,onDelete}) {
  if (!tasks.length) return <Empty text="No tasks here yet." />;
  return <div className="task-list">{tasks.map(t=><div className={`task-row ${t.completed?"done":""}`} key={t._id}><button className="check-btn" onClick={()=>onToggle(t)}>{t.completed?<CheckCircle2 size={19}/>:<Circle size={19}/>}</button><div className="task-info"><b>{t.title}</b><small>{t.subject?.name||"General"}{t.dueDate?` · ${new Date(t.dueDate).toLocaleDateString()}`:""}</small></div><span className={`priority ${t.priority||"medium"}`}>{t.priority||"medium"}</span>{onDelete&&<button className="icon-btn" onClick={()=>onDelete(t._id)}><Trash2 size={16}/></button>}</div>)}</div>;
}
function Empty({text}) { return <div className="empty"><span><Check size={17}/></span>{text}</div>; }

export default App;
