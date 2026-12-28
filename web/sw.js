self.addEventListener("push", e => { const m = e.data.json();
  e.waitUntil(registration.showNotification(m.title, { body: m.body, data: m.url })); });
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil(clients.openWindow(e.notification.data)); });
