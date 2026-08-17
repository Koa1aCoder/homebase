import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { format } from "date-fns";
import Greeting from "@/components/home/Greeting";
import QuickActions from "@/components/home/QuickActions";
import ScheduleCard from "@/components/home/ScheduleCard";
import ChoresCard from "@/components/home/ChoresCard";
import TasksCard from "@/components/home/TasksCard";
import PointsCard from "@/components/home/PointsCard";
import GoalCard from "@/components/home/GoalCard";
import NotificationsCard from "@/components/home/NotificationsCard";
import Loading from "@/components/homebase/Loading";

export default function Home() {
  const today = format(new Date(), "yyyy-MM-dd");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [members, setMembers] = useState([]);
  const [chores, setChores] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [goal, setGoal] = useState(null);

  const load = async () => {
    const [me, mem, ch, tk, ev, nt, gl] = await Promise.all([
      base44.auth.me(),
      base44.entities.FamilyMember.list(),
      base44.entities.Chore.list("-created_date", 50),
      base44.entities.Task.filter({ completed: false }, "due_date", 5),
      base44.entities.FamilyEvent.filter({ date: today }, "start_time"),
      base44.entities.Notification.list("-created_date", 4),
      base44.entities.FamilyGoal.filter({ active: true }, "-created_date", 1),
    ]);
    setUser(me);
    setMembers(mem);
    setChores(ch.filter((c) => !c.due_date || c.due_date <= today).slice(0, 6));
    setTasks(tk);
    setEvents(ev);
    setNotifications(nt);
    setGoal(gl[0] || null);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const completeChore = async (chore) => {
    setChores((prev) => prev.map((c) => (c.id === chore.id ? { ...c, status: "awaiting_approval" } : c)));
    await base44.entities.Chore.update(chore.id, { status: "awaiting_approval" });
  };

  const toggleTask = async (task) => {
    setTasks((prev) => prev.filter((t) => t.id !== task.id));
    await base44.entities.Task.update(task.id, { completed: true });
  };

  if (loading) return <Loading />;

  return (
    <div>
      <Greeting name={user?.full_name?.split(" ")[0]} />
      <QuickActions />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <ScheduleCard events={events} members={members} />
          <ChoresCard chores={chores} members={members} onComplete={completeChore} />
          <TasksCard tasks={tasks} onToggle={toggleTask} />
        </div>
        <div className="space-y-5">
          <GoalCard goal={goal} />
          <PointsCard members={members} />
          <NotificationsCard notifications={notifications} />
        </div>
      </div>
    </div>
  );
}