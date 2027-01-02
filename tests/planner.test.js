import test from 'node:test';
import assert from 'node:assert/strict';
import { makeTask, summarize, filterTasks, formatTime, validDueDate, updateTask, summarizeSubjects } from '../planner.js';
test('task creation trims labels and validates duration', () => {
  assert.deepEqual(makeTask(' Read ', ' ML ', '25', 'a'), {id:'a',title:'Read',subject:'ML',minutes:25,done:false});
  for (const args of [['','ML',25],['Read','',25],['Read','ML',4],['Read','ML',481],['Read','ML',5.5]]) {
    assert.throws(() => makeTask(...args, 'a'), RangeError);
  }
});
test('progress handles empty and mixed task lists', () => {
  assert.deepEqual(summarize([]), {completed:0,total:0,percent:0,remainingMinutes:0});
  assert.deepEqual(summarize([{done:true,minutes:10},{done:false,minutes:25}]),
    {completed:1,total:2,percent:50,remainingMinutes:25});
});
test('filters preserve original tasks', () => {
  const tasks = [{done:true},{done:false}];
  assert.equal(filterTasks(tasks,'done').length,1);
  assert.equal(filterTasks(tasks,'active')[0].done,false);
  assert.notEqual(filterTasks(tasks,'all'),tasks);
});
test('timer formats boundary values', () => {
  assert.equal(formatTime(1500),'25:00');
  assert.equal(formatTime(59.2),'01:00');
  assert.equal(formatTime(-2),'00:00');
});

test('optional due dates validate calendar days', () => {
  assert.equal(validDueDate(''), true);
  assert.equal(validDueDate('2028-02-29'), true);
  assert.equal(validDueDate('2027-02-29'), false);
  assert.equal(validDueDate('2026-13-01'), false);
  assert.equal(makeTask('Read','ML',25,'a','2027-01-02').dueDate, '2027-01-02');
  assert.throws(() => makeTask('Read','ML',25,'a','2027-02-30'), RangeError);
});

test('editing preserves identity and completion and can clear due date', () => {
  const original = { ...makeTask('Read','ML',25,'a','2027-01-02'), done:true };
  const edited = updateTask(original,'Review','Math',30);
  assert.deepEqual(edited, {id:'a',title:'Review',subject:'Math',minutes:30,done:true});
  assert.equal(original.dueDate,'2027-01-02');
  assert.throws(() => updateTask(original,'','Math',30), RangeError);
});

test('subject breakdown combines case variants and counts remaining minutes', () => {
  const tasks = [
    {subject:'Math', minutes:25, done:false},
    {subject:' math ', minutes:10, done:true},
    {subject:'Physics', minutes:40, done:false}
  ];
  assert.deepEqual(summarizeSubjects([]), []);
  assert.deepEqual(summarizeSubjects(tasks), [
    {subject:'Physics',total:1,completed:0,remainingMinutes:40},
    {subject:'Math',total:2,completed:1,remainingMinutes:25}
  ]);
});
