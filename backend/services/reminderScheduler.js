import { database } from '../db/database.js';
import { sendTeamPushNotification } from '../config/webPush.js';
import TeamTaskModel from '../models/TeamTask.js';

const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;

/**
 * Checks all tasks in database for pending reminders that have exceeded the 12-hour window
 */
export async function checkAndSendDueReminders() {
  try {
    const tasks = await database.team.getTasks();
    if (!Array.isArray(tasks) || tasks.length === 0) return;

    const now = Date.now();

    for (const task of tasks) {
      if (!task || !task.id) continue;

      // 1. Must be a reminder task
      const isReminder = Boolean(
        task.isReminder ||
        task.type === 'reminder' ||
        task.assignedToId === 'reminder'
      );
      if (!isReminder) continue;

      // 2. Stop immediately if task is already completed
      if (task.status === 'done') continue;

      // 3. Determine time of last reminder (or creation time if never reminded)
      const lastTime = task.lastRemindedAt
        ? new Date(task.lastRemindedAt).getTime()
        : task.createdAt
        ? new Date(task.createdAt).getTime()
        : 0;

      // 4. Check if 12 hours have passed
      if (now - lastTime >= TWELVE_HOURS_MS) {
        const target = task.remindTarget || task.assignedToId || 'all';
        const clientPrefix = task.clientName ? `[${task.clientName}] ` : '';

        console.log(`⏰ [Reminder Scheduler] Sending 12h reminder for: "${task.title}" to "${target}"`);

        // Send Push Notification
        await sendTeamPushNotification({
          targetUserId: target,
          title: '⏰ 12-Hour Reminder',
          body: `${clientPrefix}${task.title} • Pending completion`,
          url: '/team/tasks',
          tag: `reminder_12h_${task.id}`,
          data: { taskId: task.id, clientId: task.clientId, isReminder: true },
        }).catch((e) => console.warn('Push error on 12h reminder:', e.message));

        // Update lastRemindedAt timestamp so it will fire again in 12 hours
        const updatedTimestamp = new Date(now).toISOString();
        const updatedTask = {
          ...task,
          lastRemindedAt: updatedTimestamp,
        };

        await database.team.saveTask(updatedTask);
      }
    }
  } catch (err) {
    console.warn('⚠️ Error in checkAndSendDueReminders:', err.message);
  }
}

/**
 * Starts the recurring 12-hour reminder background job
 */
export function startReminderScheduler() {
  console.log('⏰ Starting Team 12-Hour Reminder Scheduler (checks every 5 minutes)...');

  // Initial check 10 seconds after server boot
  setTimeout(() => {
    checkAndSendDueReminders().catch(() => {});
  }, 10000);

  // Check every 5 minutes for due 12-hour reminders
  const intervalId = setInterval(() => {
    checkAndSendDueReminders().catch(() => {});
  }, 5 * 60 * 1000);

  return intervalId;
}
