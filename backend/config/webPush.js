import { setVapidDetails, sendNotification } from 'web-push';
import TeamPushSubscription from '../models/TeamPushSubscription.js';

// Default VAPID details with environment variable fallback
const VAPID_PUBLIC_KEY =
  process.env.VAPID_PUBLIC_KEY ||
  'BD2ZrI9p3ghohZMIY05d1BW630xh5fY_CoyYCEuy7AQvvx3myzjpZXVbtQR9ibvAtyG4PuqrGR6l85wezktuK4E';

const VAPID_PRIVATE_KEY =
  process.env.VAPID_PRIVATE_KEY ||
  'uuGVf_l-8GHLmnTL6aCAlRORAOnNwkFKZjzdnn273oQ';

const VAPID_SUBJECT =
  process.env.VAPID_SUBJECT ||
  'mailto:info@crossworldspain.com';

try {
  setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
} catch (err) {
  console.warn('⚠️ Web Push VAPID configuration error:', err.message);
}

export const getVapidPublicKey = () => VAPID_PUBLIC_KEY;

/**
 * Sends a Web Push Notification to devices associated with targetUserId(s)
 * If targetUserId is 'reminder', 'all', null, or empty, sends to all subscribed team devices.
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
  try {
    let query = {};
    if (targetUserId && targetUserId !== 'all' && targetUserId !== 'reminder') {
      query = { userId: targetUserId };
    }

    const subscriptions = await TeamPushSubscription.find(query).lean();
    if (!subscriptions || subscriptions.length === 0) {
      return { success: true, sent: 0, reason: 'No subscriptions found' };
    }

    const payload = JSON.stringify({
      title,
      body,
      icon: '/team-manifest-192x192.png',
      badge: '/team-manifest-192x192.png',
      tag: tag || `task_${Date.now()}`,
      badgeCount: typeof badgeCount === 'number' ? badgeCount : 1,
      data: {
        url: url || '/team/tasks',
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
        // HTTP 404 or 410 means the subscription is no longer valid or unsubscribed
        if (err.statusCode === 404 || err.statusCode === 410) {
          await TeamPushSubscription.deleteOne({ endpoint: sub.endpoint }).catch(() => {});
        }
        return { success: false, endpoint: sub.endpoint, error: err.message };
      }
    });

    const results = await Promise.allSettled(sendPromises);
    const sentCount = results.filter(
      (r) => r.status === 'fulfilled' && r.value.success
    ).length;

    return { success: true, sent: sentCount, total: subscriptions.length };
  } catch (error) {
    console.error('Error sending team push notification:', error.message);
    return { success: false, error: error.message };
  }
}
