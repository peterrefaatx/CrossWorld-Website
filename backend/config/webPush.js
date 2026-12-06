import { setVapidDetails, sendNotification } from 'web-push';
import TeamPushSubscription from '../models/TeamPushSubscription.js';

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || '';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:info@crossworldspain.com';

let vapidConfigured = false;
if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  try {
    setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    vapidConfigured = true;
  } catch (err) {
    console.warn('⚠️ Web Push VAPID configuration error:', err.message);
  }
} else {
  console.warn('⚠️ VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY not configured — Web Push notifications disabled.');
}

export const getVapidPublicKey = () => (vapidConfigured ? VAPID_PUBLIC_KEY : null);
export const isVapidConfigured = () => vapidConfigured;

/**
 * Sends a Web Push Notification to devices associated with targetUserId(s)
 */
export async function sendTeamPushNotification({
  targetUserId = 'all',
  title = 'CrossWorld Tasks',
  body = '',
  url = '/team/tasks',
  tag = 'task_notification',
  badgeCount = 1,
  data = {},
}) {
  if (!vapidConfigured) {
    return { success: false, sent: 0, reason: 'VAPID keys not configured' };
  }

  try {
    let query = {};
    if (targetUserId && targetUserId !== 'all') {
      query = { userId: String(targetUserId) };
    }

    const subscriptions = await TeamPushSubscription.find(query).lean();
    if (!subscriptions || subscriptions.length === 0) {
      return { success: true, sent: 0, reason: 'No subscriptions found' };
    }

    const safeUrl =
      typeof url === 'string' && url.startsWith('/') && !url.startsWith('//')
        ? url
        : '/team/tasks';

    const payload = JSON.stringify({
      title,
      body,
      icon: '/team-manifest-192x192.png',
      badge: '/team-manifest-192x192.png',
      tag: tag || `task_${Date.now()}`,
      badgeCount: typeof badgeCount === 'number' ? badgeCount : 1,
      data: {
        url: safeUrl,
        timestamp: Date.now(),
        ...data,
      },
    });

    const sendPromises = subscriptions.map(async (sub) => {
      try {
        await sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          payload
        );
        return { success: true, endpoint: sub.endpoint };
      } catch (err) {
        if (err.statusCode === 404 || err.statusCode === 410) {
          await TeamPushSubscription.deleteOne({ endpoint: sub.endpoint }).catch(() => {});
        }
        return { success: false, endpoint: sub.endpoint };
      }
    });

    const results = await Promise.allSettled(sendPromises);
    const sentCount = results.filter((r) => r.status === 'fulfilled' && r.value.success).length;
    return { success: true, sent: sentCount, total: subscriptions.length };
  } catch (err) {
    return { success: false, reason: 'Push dispatch failed' };
  }
}
