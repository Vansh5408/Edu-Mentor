import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching';
import { clientsClaim } from 'workbox-core';
import { NavigationRoute, registerRoute } from 'workbox-routing';

precacheAndRoute(self.__WB_MANIFEST || []);

cleanupOutdatedCaches();
self.skipWaiting();
clientsClaim();

try {
  const navigationHandler = createHandlerBoundToURL('/index.html');
  const navigationRoute = new NavigationRoute(navigationHandler, {
    denylist: [/^\/api\//]
  });
  registerRoute(navigationRoute);
} catch (err) {
  console.warn('[Service Worker] Navigation fallback registration skipped:', err);
}


self.addEventListener('push', (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();
    const options = {
      body: data.body || 'You have a new notification from EduMentor.',
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      vibrate: [100, 50, 100],
      data: {
        url: data.url || '/'
      }
    };

    event.waitUntil(
      self.registration.showNotification(data.title || 'EduMentor', options)
    );
  } catch (err) {
    console.error('Error handling push event', err);
  }
});


self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        
        if (client.url === targetUrl && 'focus' in client) {
          return client.focus();
        }
      }
      
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});


self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-offline-data') {
    
    
    console.log('[Service Worker] Background sync triggered: ', event.tag);
  }
});
