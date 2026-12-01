export const activityNames = ['Walking', 'Running', 'Cycling', 'Yoga', 'Workout'] as const;
export type ActivityName = (typeof activityNames)[number];

export type Activity = {
  id: string;
  name: ActivityName;
  duration: number;
  date: string;
};

export function parseMinutes(input: string): number | null {
  const decimal = input.trim().replace(',', '.');
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(decimal)) return null;
  const value = Number(decimal);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function localDate(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function totalMinutes(activities: Activity[]): number {
  const sum = activities.reduce((total, activity) => total + activity.duration, 0);
  return Number(sum.toPrecision(15));
}

const storageKey = '@fitlife/activities/v1';

type Storage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

function isActivity(value: unknown): value is Activity {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Partial<Activity>;
  return typeof item.id === 'string' && item.id.length > 0 &&
    activityNames.includes(item.name as ActivityName) &&
    typeof item.duration === 'number' && Number.isFinite(item.duration) && item.duration > 0 &&
    typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date);
}

export function createActivityStore(storage: Storage) {
  let pendingWrite = Promise.resolve();

  async function read(): Promise<Activity[]> {
    const raw = await storage.getItem(storageKey);
    if (raw === null) return [];
    const records: unknown = JSON.parse(raw);
    if (!Array.isArray(records) || !records.every(isActivity)) {
      throw new Error('Unreadable activity history');
    }
    return records;
  }

  return {
    async list() {
      await pendingWrite;
      return read();
    },
    save(activity: Activity) {
      const write = pendingWrite.then(async () => {
        const previous = await read();
        await storage.setItem(storageKey, JSON.stringify([activity, ...previous]));
      });
      // Let subsequent saves proceed even if this write fails.
      pendingWrite = write.catch(() => {});
      return write;
    },
  };
}
