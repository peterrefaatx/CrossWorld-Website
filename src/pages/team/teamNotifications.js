import { getApiUrl, getTeamAuthToken } from "./teamStore";

/**
 * Utility to convert URL-safe base64 string to Uint8Array for VAPID key
 */
function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/**
 * Checks if the current browser and device support Web Push & Service Workers
 */
export function isPushNotificationSupported() {
  if (typeof window === "undefined") return false;
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

/**
 * Returns current permission state
 */
export function getNotificationPermissionState() {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission; // 'default' | 'granted' | 'denied'
}

let swRegistrationPromise = null;

/**
 * Registers the dedicated team service worker (/team-sw.js)
 */
export async function getTeamServiceWorkerRegistration() {
  if (!isPushNotificationSupported()) return null;

  if (!swRegistrationPromise) {
    swRegistrationPromise = navigator.serviceWorker
      .register("/team-sw.js")
      .then((reg) => {
        return reg;
      })
      .catch((err) => {
        console.warn("ServiceWorker registration failed:", err.message);
        swRegistrationPromise = null;
        return null;
      });
  }

  return swRegistrationPromise;
}

/**
 * Prompts user for notification permission and registers push subscription on backend
 */
export async function enablePushNotifications(userId) {
  if (!isPushNotificationSupported()) {
    return {
      success: false,
      error:
        "Push notifications are not supported in this browser. If on iPhone, please tap Share -> Add to Home Screen first.",
    };
  }

  try {
    // 1. Request user permission
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      return {
        success: false,
        error:
          permission === "denied"
            ? "Notification permission was blocked. Please enable it in your browser / device settings."
            : "Notification permission was not granted.",
      };
    }

    // 2. Ensure Service Worker is registered
    const registration = await getTeamServiceWorkerRegistration();
    if (!registration) {
      return { success: false, error: "Failed to initialize Service Worker." };
    }

    // Wait until service worker is active
    await navigator.serviceWorker.ready;

    // 3. Fetch VAPID Public Key from backend
    const apiUrl = getApiUrl();
    const token = getTeamAuthToken();
    const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
    const keyRes = await fetch(`${apiUrl}/v1/team/notifications/vapid-public-key`, {
      headers: authHeaders,
    });
    const keyData = await keyRes.json();
    if (!keyRes.ok || !keyData.success || !keyData.publicKey) {
      throw new Error(keyData?.error || "Could not retrieve VAPID public key from server");
    }

    // 4. Subscribe to Push Manager
    const convertedVapidKey = urlBase64ToUint8Array(keyData.publicKey);
    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedVapidKey,
      });
    }

    // 5. Send subscription to MongoDB Atlas backend
    const subRes = await fetch(`${apiUrl}/v1/team/notifications/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify({
        subscription,
        userId: userId || "all",
      }),
    });

    const subData = await subRes.json();
    if (!subRes.ok || !subData.success) {
      throw new Error(subData.error || "Failed to register subscription on backend");
    }

    localStorage.setItem("cw_team_push_enabled", "true");

    return { success: true, subscription };
  } catch (err) {
    console.error("Enable push error:", err);
    return { success: false, error: err.message };
  }
}

/**
 * Unsubscribes current device from push notifications
 */
export async function disablePushNotifications() {
  if (!isPushNotificationSupported()) return { success: true };

  try {
    const registration = await getTeamServiceWorkerRegistration();
    if (registration) {
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const apiUrl = getApiUrl();
        const token = getTeamAuthToken();
        fetch(`${apiUrl}/v1/team/notifications/unsubscribe`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        }).catch(() => {});

        await subscription.unsubscribe();
      }
    }
    localStorage.setItem("cw_team_push_enabled", "false");
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Sends a test push notification to verify the phone receives the alert
 */
export async function sendTestNotification(userId) {
  try {
    const apiUrl = getApiUrl();
    const token = getTeamAuthToken();
    const res = await fetch(`${apiUrl}/v1/team/notifications/test`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ userId: userId || "all" }),
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Sets or clears the App Icon Badge (Dot / Number on mobile home screen)
 */
export function syncAppBadge(count) {
  if (typeof window === "undefined") return;

  if ("setAppBadge" in navigator) {
    if (typeof count === "number" && count > 0) {
      navigator.setAppBadge(count).catch(() => {});
    } else {
      navigator.clearAppBadge().catch(() => {});
    }
  }
}

export function clearAppBadge() {
  if (typeof window === "undefined") return;
  if ("clearAppBadge" in navigator) {
    navigator.clearAppBadge().catch(() => {});
  }
}
