import { makeTask, summarize, filterTasks, formatTime, updateTask, summarizeSubjects } from './planner.js';
const $ = id => document.getElementById(id);
const key = 'studysprint.tasks.v1';
let tasks = [];
try {
  const stored = JSON.parse(localStorage.getItem(key) || '[]');
  if (Array.isArray(stored)) tasks = stored.filter(t => t && typeof t.id === 'string' &&
    typeof t.title === 'string' && typeof t.subject === 'string' && Number.isInteger(t.minutes) &&
    t.minutes >= 5 && t.minutes <= 480 && typeof t.done === 'boolean');
} catch { /* Start with an empty planner if saved data is unavailable. */ }
let filter = 'all';
let editingId = null;
function endEdit() {
  editingId = null; $('task-form').reset();
  $('submit-task').textContent = '+ Add task'; $('cancel-edit').hidden = true;
  $('title').setCustomValidity('');
}
function editTask(task) {
  editingId = task.id; $('title').value = task.title; $('subject').value = task.subject;
  $('minutes').value = task.minutes; $('due-date').value = task.dueDate || '';
  $('submit-task').textContent = 'Save changes'; $('cancel-edit').hidden = false; $('title').focus();
}
$('cancel-edit').addEventListener('click', endEdit);
function persist() {
  try { localStorage.setItem(key, JSON.stringify(tasks)); }
  catch { $('timer-status').textContent = 'Browser storage is unavailable. Changes will last for this visit.'; }
}
function render() {
  const list = $('task-list');
  list.replaceChildren();
  const visible = filterTasks(tasks, filter);
  if (!visible.length) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = tasks.length ? 'No tasks match this filter.' : 'Add your first study task above.';
    list.append(empty);
  }
  for (const task of visible) {
    const row = document.createElement('li');
    row.className = 'task-row' + (task.done ? ' done' : '');
    const check = document.createElement('input');
    check.type = 'checkbox'; check.checked = task.done;
    check.setAttribute('aria-label', 'Mark ' + task.title + ' complete');
    check.addEventListener('change', () => { task.done = check.checked; persist(); render(); });
    const copy = document.createElement('div'); copy.className = 'task-copy';
    const title = document.createElement('strong'); title.textContent = task.title;
    const detail = document.createElement('small'); detail.textContent = task.subject + ' · ' + task.minutes + ' min' + (task.dueDate ? ' · Due ' + task.dueDate : '');
    copy.append(title, detail);
    const remove = document.createElement('button'); remove.className = 'remove'; remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + task.title);
    remove.addEventListener('click', () => { tasks = tasks.filter(t => t.id !== task.id); if (editingId === task.id) endEdit(); persist(); render(); });
    const edit = document.createElement('button'); edit.className = 'remove'; edit.textContent = 'Edit';
    edit.setAttribute('aria-label', 'Edit ' + task.title);
    edit.addEventListener('click', () => editTask(task));
    row.append(check, copy, edit, remove); list.append(row);
  }
  const subjects = $('subject-list');
  subjects.replaceChildren();
  const breakdown = summarizeSubjects(tasks);
  if (!breakdown.length) {
    const empty = document.createElement('li'); empty.className = 'muted';
    empty.textContent = 'Add tasks to see your subject breakdown.'; subjects.append(empty);
  }
  for (const group of breakdown) {
    const item = document.createElement('li'); item.className = 'subject-row';
    const label = document.createElement('strong'); label.textContent = group.subject;
    const detail = document.createElement('small');
    detail.textContent = group.completed + '/' + group.total + ' complete · ' + group.remainingMinutes + ' min left';
    item.append(label, detail); subjects.append(item);
  }
  const stats = summarize(tasks);
  $('count').textContent = stats.total + ' tasks';
  $('percent').textContent = stats.percent + '%';
  $('progress').value = stats.percent;
  $('remaining').textContent = stats.completed + ' of ' + stats.total + ' complete · ' + stats.remainingMinutes + ' min remaining';
}
$('task-form').addEventListener('submit', event => {
  event.preventDefault();
  try {
    const values = [$('title').value, $('subject').value, $('minutes').value];
    if (editingId !== null) {
      const index = tasks.findIndex(t => t.id === editingId);
      if (index < 0) throw new Error('Task no longer exists.');
      tasks[index] = updateTask(tasks[index], ...values, $('due-date').value);
    } else {
      tasks.push(makeTask(...values, crypto.randomUUID(), $('due-date').value));
    }
    persist(); endEdit(); render(); $('title').focus();
  } catch (error) { $('title').setCustomValidity(error.message); $('title').reportValidity(); }
});
$('title').addEventListener('input', () => $('title').setCustomValidity(''));
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  render();
}));
let seconds = 1500, deadline = null, interval = null;
function drawClock() { $('clock').textContent = formatTime(seconds); }
function stopClock() {
  if (interval !== null) clearInterval(interval);
  interval = null; deadline = null;
}
$('toggle').addEventListener('click', () => {
  if (deadline !== null) {
    seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    stopClock(); $('toggle').textContent = 'Resume'; $('timer-status').textContent = 'Session paused.'; drawClock(); return;
  }
  if (!seconds) seconds = 1500;
  deadline = Date.now() + seconds * 1000;
  $('toggle').textContent = 'Pause'; $('timer-status').textContent = 'Focus session in progress.';
  interval = setInterval(() => {
    seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)); drawClock();
    if (!seconds) { stopClock(); $('toggle').textContent = 'Start'; $('timer-status').textContent = 'Session complete. Take a break.'; }
  }, 250);
});
$('reset').addEventListener('click', () => {
  stopClock(); seconds = 1500; drawClock(); $('toggle').textContent = 'Start';
  $('timer-status').textContent = 'Ready for a 25-minute session.';
});
render(); drawClock();
