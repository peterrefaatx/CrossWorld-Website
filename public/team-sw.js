// CrossWorld Tasks Service Worker (Push Notifications & App Badging)
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Receive Push Notification from Apple APNs / Google FCM
self.addEventListener('push', (event) => {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch {
      data = { title: 'CrossWorld Tasks', body: event.data.text() };
    }
  }

  const title = data.title || 'CrossWorld Tasks';
  const taskId = data.data?.taskId;
  const stableTag = data.tag || (taskId ? `cw_task_${taskId}` : 'cw_task_general');
  const options = {
    body: data.body || 'You have an updated task in your workspace.',
    icon: data.icon || '/team-manifest-192x192.png',
    badge: data.badge || '/team-manifest-192x192.png',
    tag: stableTag,
    renotify: Boolean(data.tag || taskId),
    vibrate: [200, 100, 200],
    data: data.data || { url: '/team/tasks' },
    requireInteraction: false,
    actions: [{ action: 'open', title: 'View Task' }],
  };

  event.waitUntil(
    (async () => {
      if ('setAppBadge' in self.navigator && typeof data.badgeCount === 'number' && data.badgeCount > 0) {
        self.navigator.setAppBadge(data.badgeCount).catch(() => {});
      }
      await self.registration.showNotification(title, options);
      const windowClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of windowClients) {
        if (client.url.includes('/team') && 'postMessage' in client) {
          client.postMessage({ type: 'TEAM_PUSH_RECEIVED', data: options.data });
        }
      }
    })()
  );
});

// Handle User Tap on Notification Banner — restrict navigation strictly to same-origin relative paths
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawUrl = event.notification.data?.url;
  const targetUrl =
    typeof rawUrl === 'string' && rawUrl.startsWith('/') && !rawUrl.startsWith('//')
      ? rawUrl
      : '/team/tasks';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes('/team') && 'focus' in client) {
          if ('postMessage' in client) {
            client.postMessage({
              type: 'TEAM_NOTIFICATION_CLICKED',
              url: targetUrl,
              data: event.notification.data || {},
            });
          }
          if ('navigate' in client) {
            client.navigate(targetUrl).catch(() => {});
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
