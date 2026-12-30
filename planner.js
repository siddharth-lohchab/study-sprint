export function makeTask(title, subject, minutes, id) {
  const cleanTitle = String(title).trim();
  const cleanSubject = String(subject).trim();
  const duration = Number(minutes);
  if (!cleanTitle || cleanTitle.length > 100 || !cleanSubject || cleanSubject.length > 40 ||
      !Number.isInteger(duration) || duration < 5 || duration > 480) {
    throw new RangeError('Enter a task, subject and 5–480 whole minutes.');
  }
  return { id, title: cleanTitle, subject: cleanSubject, minutes: duration, done: false };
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
