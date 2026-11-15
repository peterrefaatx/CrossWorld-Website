// CrossWorld Tasks Service Worker (Push Notifications & App Badging)
self.addEventListener('install', (event) => {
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
    } catch (e) {
      data = { title: 'CrossWorld Tasks', body: event.data.text() };
    }
  }

  const title = data.title || 'CrossWorld Tasks';
  const options = {
    body: data.body || 'You have an updated task in your workspace.',
    icon: data.icon || '/team-manifest-192x192.png',
    badge: data.badge || '/team-manifest-192x192.png',
    tag: data.tag || `cw_task_${Date.now()}`,
    vibrate: [200, 100, 200],
    data: data.data || { url: '/team/tasks' },
    requireInteraction: false,
    actions: [
      { action: 'open', title: 'View Task' },
    ],
  };

  // Update App Icon Badge (shows red dot / count on mobile home screen)
  if ('setAppBadge' in self.navigator) {
    const count = typeof data.badgeCount === 'number' ? data.badgeCount : 1;
    self.navigator.setAppBadge(count).catch(() => {});
  }

  event.waitUntil(self.registration.showNotification(title, options));
});

// Handle User Tap on the Mobile Notification Banner
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  // Clear or decrement the App Icon Badge
  if ('clearAppBadge' in self.navigator) {
    self.navigator.clearAppBadge().catch(() => {});
  }

  const targetUrl = event.notification.data?.url || '/team/tasks';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Focus existing tab if open
      for (const client of windowClients) {
        if (client.url.includes('/team') && 'focus' in client) {
          if ('navigate' in client) {
            client.navigate(targetUrl);
          }
          return client.focus();
        }
      }
      // Otherwise open a new window
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

