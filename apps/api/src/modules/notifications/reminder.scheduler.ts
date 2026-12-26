import cron, { type ScheduledTask } from 'node-cron';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { StudentTask } from '../plan/plan.models.js';
import { User } from '../users/user.model.js';
import { notify } from './notification.service.js';

const day = (d: Date) => d.toISOString().slice(0, 10);

/**
 * Generates due-soon and overdue reminders (SRS NOT-01, NOT-04). Idempotent: each reminder has a
 * dedupe key, so running twice (or on several instances) never duplicates notifications.
 */
export async function runTaskReminders(
  now = new Date(),
): Promise<{ dueSoon: number; overdue: number }> {
  const horizon = new Date(now.getTime() + env.REMINDER_DAYS_AHEAD * 86_400_000);
  const tasks = await StudentTask.find({ status: 'pending', dueDate: { $ne: null, $lte: horizon } })
    .select('studentId dueDate snapshot.title')
    .lean();
  if (tasks.length === 0) return { dueSoon: 0, overdue: 0 };

  const activeStudents = new Set(
    (
      await User.find({
        _id: { $in: [...new Set(tasks.map((t) => String(t.studentId)))] },
        status: 'active',
      })
        .select('_id')
        .lean()
    ).map((u) => String(u._id)),
  );

  let dueSoon = 0;
  let overdue = 0;
  for (const t of tasks) {
    if (!t.dueDate || !activeStudents.has(String(t.studentId))) continue;
    const isOverdue = t.dueDate.getTime() < now.getTime();
    const daysLeft = Math.max(0, Math.ceil((t.dueDate.getTime() - now.getTime()) / 86_400_000));
    await notify({
      userId: t.studentId,
      type: isOverdue ? 'task_overdue' : 'task_due_soon',
      title: isOverdue ? 'Task overdue' : 'Task due soon',
      body: isOverdue
        ? `"${t.snapshot.title}" was due on ${day(t.dueDate)}.`
        : `"${t.snapshot.title}" is due ${daysLeft === 0 ? 'today' : `in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`}.`,
      link: `/plan/tasks/${String(t._id)}`,
      dedupeKey: `${isOverdue ? 'overdue' : 'due'}:${String(t._id)}:${day(t.dueDate)}`,
    });
    if (isOverdue) overdue += 1;
    else dueSoon += 1;
  }
  return { dueSoon, overdue };
}

let task: ScheduledTask | undefined;

export function startReminderScheduler(): void {
  if (!env.SCHEDULER_ENABLED || task) return;
  task = cron.schedule(
    env.REMINDER_CRON,
    async () => {
      try {
        const result = await runTaskReminders();
        logger.info(result, 'Task reminders generated');
      } catch (err) {
        logger.error({ err }, 'Task reminder job failed');
      }
    },
    { timezone: env.REMINDER_TIMEZONE, name: 'task-reminders', noOverlap: true },
  );
  logger.info({ cron: env.REMINDER_CRON, tz: env.REMINDER_TIMEZONE }, 'Reminder scheduler started');
}

export async function stopReminderScheduler(): Promise<void> {
  await task?.stop();
  task = undefined;
}
