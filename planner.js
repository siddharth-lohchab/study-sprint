export function validDueDate(value) {
  if (!value) return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function makeTask(title, subject, minutes, id, dueDate = '') {
  const cleanTitle = String(title).trim();
  const cleanSubject = String(subject).trim();
  const duration = Number(minutes);
  if (!cleanTitle || cleanTitle.length > 100 || !cleanSubject || cleanSubject.length > 40 ||
      !Number.isInteger(duration) || duration < 5 || duration > 480) {
    throw new RangeError('Enter a task, subject and 5–480 whole minutes.');
  }
  if (!validDueDate(dueDate)) throw new RangeError('Enter a valid due date.');
  return { id, title: cleanTitle, subject: cleanSubject, minutes: duration, done: false, ...(dueDate ? { dueDate } : {}) };
}
export function summarize(tasks) {
  const completed = tasks.filter(task => task.done).length;
  const remainingMinutes = tasks.filter(task => !task.done).reduce((sum, task) => sum + task.minutes, 0);
  return { completed, total: tasks.length, percent: tasks.length ? Math.round(completed / tasks.length * 100) : 0, remainingMinutes };
}
export function filterTasks(tasks, filter) {
  if (filter === 'active') return tasks.filter(task => !task.done);
  if (filter === 'done') return tasks.filter(task => task.done);
  return [...tasks];
}
export function formatTime(seconds) {
  const safe = Math.max(0, Math.ceil(seconds));
  return String(Math.floor(safe / 60)).padStart(2, '0') + ':' + String(safe % 60).padStart(2, '0');
}

export function updateTask(task, title, subject, minutes, dueDate = '') {
  return { ...makeTask(title, subject, minutes, task.id, dueDate), done: task.done };
}

export function summarizeSubjects(tasks) {
  const groups = new Map();
  for (const task of tasks) {
    const subject = task.subject.trim();
    const key = subject.toLocaleLowerCase();
    if (!groups.has(key)) groups.set(key, { subject, total: 0, completed: 0, remainingMinutes: 0 });
    const group = groups.get(key);
    group.total++;
    if (task.done) group.completed++;
    else group.remainingMinutes += task.minutes;
  }
  return [...groups.values()].sort((a, b) => b.remainingMinutes - a.remainingMinutes || a.subject.localeCompare(b.subject));
}
