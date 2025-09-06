export async function getAllNotifications() {
  const response = await fetch("/api/notification");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.notifications;
}

export async function countUnreadNotifications() {
  const response = await fetch("/api/notification/count");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.notifications;
}

export async function markNotificationAsRead(notificationId: string) {
  const response = await fetch("/api/notification", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ notificationId }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function markNotificationAllAsRead() {
  const response = await fetch("/api/notification", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}
