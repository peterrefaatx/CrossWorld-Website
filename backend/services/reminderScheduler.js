import { database } from '../db/database.js';
import { sendTeamPushNotification } from '../config/webPush.js';
import TeamTaskModel from '../models/TeamTask.js';

/**
 * Checks all tasks in database for pending reminders that have exceeded their custom interval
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

      // 4. Check if custom interval hours have passed (default 12 hours)
      const intervalHours = Math.max(1, Number(task.reminderIntervalHours) || 12);
      const intervalMs = intervalHours * 60 * 60 * 1000;

      if (now - lastTime >= intervalMs) {
        const target = task.remindTarget || task.assignedToId || 'all';
        const clientPrefix = task.clientName ? `[${task.clientName}] ` : '';

        console.log(`⏰ [Reminder Scheduler] Sending ${intervalHours}h reminder for: "${task.title}" to "${target}"`);

        // Send Push Notification
        await sendTeamPushNotification({
          targetUserId: target,
          title: `⏰ Reminder (Every ${intervalHours}h)`,
          body: `${clientPrefix}${task.title} • Pending completion`,
          url: '/team/tasks',
          tag: `reminder_${task.id}`,
          data: { taskId: task.id, clientId: task.clientId, isReminder: true },
        }).catch((e) => console.warn('Push error on reminder:', e.message));

        // Update lastRemindedAt timestamp so it will fire again after intervalHours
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
