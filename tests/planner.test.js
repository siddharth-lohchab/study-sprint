import test from 'node:test';
import assert from 'node:assert/strict';
import { makeTask, summarize, filterTasks, formatTime } from '../planner.js';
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
