import assert from 'node:assert/strict';
import test from 'node:test';
import { activityNames, createActivityStore, localDate, parseMinutes, totalMinutes } from '../src/activities.ts';

function memoryStorage() {
  const data = new Map();
  return {
    async getItem(key) { return data.get(key) ?? null; },
    async setItem(key, value) { data.set(key, value); },
  };
}

function activity(id, name, duration) {
  return { id, name, duration, date: '2026-11-27' };
}

test('requires a complete positive duration and handles decimal keyboards', () => {
  for (const value of ['', ' ', '0', '-1', 'NaN', 'Infinity', '2 hours', '1.2.3', '.', '0x14']) {
    assert.equal(parseMinutes(value), null, value);
  }
  for (const [input, expected] of [[' 30 ', 30], ['.5', 0.5], ['1,25', 1.25], ['1.', 1]]) {
    assert.equal(parseMinutes(input), expected);
  }
});

test('formats the local calendar date at the start and end of a day', () => {
  for (const hour of [0, 23]) assert.equal(localDate(new Date(2026, 0, 3, hour, 59)), '2026-01-03');
});

test('starts empty and retains all five activities across queued saves and reopening', async () => {
  const storage = memoryStorage();
  const store = createActivityStore(storage);
  assert.deepEqual(await store.list(), []);
  const records = activityNames.map((name, i) => activity(String(i), name, [30, 45, 40, 60, 20][i]));
  await Promise.all(records.map(record => store.save(record)));
  const restored = await createActivityStore(storage).list();
  assert.deepEqual(restored, records.toReversed());
  assert.equal(totalMinutes(restored), 195);
  assert.equal(totalMinutes([]), 0);
});

test('totals fractional minutes without displaying binary rounding noise', () => {
  assert.equal(totalMinutes([activity('1', 'Yoga', 0.1), activity('2', 'Cycling', 0.2)]), 0.3);
});

test('a failed write preserves earlier records and permits retry', async () => {
  const storage = memoryStorage();
  const store = createActivityStore(storage);
  const first = activity('1', 'Yoga', 15);
  const second = activity('2', 'Walking', 5);
  await store.save(first);
  const write = storage.setItem;
  storage.setItem = async () => { throw Error('Disk full'); };
  await assert.rejects(store.save(second));
  assert.deepEqual(await store.list(), [first]);
  storage.setItem = write;
  await store.save(second);
  assert.deepEqual(await store.list(), [second, first]);
});

test('unreadable history is preserved when a save is attempted', async () => {
  for (const raw of ['broken JSON', '{}', '[{}]']) {
    let writes = 0;
    const store = createActivityStore({
      async getItem() { return raw; },
      async setItem() { writes++; },
    });
    await assert.rejects(store.save(activity('1', 'Walking', 30)), /JSON|Unreadable|Unexpected/i);
    assert.equal(writes, 0);
  }
});
