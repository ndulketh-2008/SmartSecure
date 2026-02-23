const deviceState = {
  lights: true,
  fan: true,
  alerts: ["Door forced", "Window broken"],
  notifications: []
};

const dom = {
  lightsStatus: document.querySelector('#lights-status .state-label'),
  lightsCard: document.querySelector('#lights-status'),
  fanStatus: document.querySelector('#fan-status .state-label'),
  fanCard: document.querySelector('#fan-status'),
  alertsList: document.querySelector('#alerts-list'),
  notificationsFeed: document.querySelector('#notification-list'),
  alertForm: document.querySelector('#alert-form'),
  alertType: document.querySelector('#alert-type'),
  lightsOffButton: document.querySelector('#lights-off-btn'),
  fanOffButton: document.querySelector('#fan-off-btn'),
  allResetButton: document.querySelector('#all-reset-btn'),
  enableNotificationsBtn: document.getElementById("enableNotificationsBtn"),
  permissionState: document.getElementById("permissionState"),
  notificationBanner: document.getElementById("notification-banner")
};

const currentTime = () =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function addFeedItem(listEl, message) {
  const item = document.createElement('li');
  item.textContent = `${message} (${currentTime()})`;
  listEl.prepend(item);
}

function pushOwnerNotification(message) {
  const formatted = `${currentTime()} - ${message}`;
  deviceState.notifications.push(formatted);
  renderNotifications();

  dom.notificationBanner.hidden = false;
  dom.notificationBanner.textContent = `Notification sent: ${message}`;
  setTimeout(() => {
    dom.notificationBanner.hidden = true;
  }, 2200);

  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("SmartSecure Alert", { body: message });
  }
}

function renderAlerts() {
  dom.alertsList.innerHTML = "";
  deviceState.alerts.forEach(alert => {
    addFeedItem(dom.alertsList, alert);
  });
}

function renderNotifications() {
  dom.notificationsFeed.innerHTML = "";
  deviceState.notifications.slice().reverse().forEach(msg => {
    const item = document.createElement("li");
    item.textContent = msg;
    dom.notificationsFeed.appendChild(item);
  });
}

function refreshStatus() {
  dom.lightsStatus.textContent = deviceState.lights ? 'ON' : 'OFF';
  dom.fanStatus.textContent = deviceState.fan ? 'ON' : 'OFF';

  dom.lightsCard.dataset.state = deviceState.lights ? 'on' : 'off';
  dom.fanCard.dataset.state = deviceState.fan ? 'on' : 'off';
}

function registerControls() {
  dom.lightsOffButton.addEventListener('click', () => {
    if (!deviceState.lights) return;
    deviceState.lights = false;
    refreshStatus();
    pushOwnerNotification('Remote command: Lights turned OFF');
  });

  dom.fanOffButton.addEventListener('click', () => {
    if (!deviceState.fan) return;
    deviceState.fan = false;
    refreshStatus();
    pushOwnerNotification('Remote command: Fan turned OFF');
  });

  dom.allResetButton.addEventListener('click', () => {
    deviceState.lights = true;
    deviceState.fan = true;
    refreshStatus();
    pushOwnerNotification('System reset: Lights and Fan restored to ON');
  });
}

function registerAlerts() {
  dom.alertForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const alertName = dom.alertType.value;
    deviceState.alerts.push(alertName);
    renderAlerts();
    pushOwnerNotification(`Security alert: ${alertName}`);
  });

  document.getElementById("add-alert").addEventListener("click", (e) => {
    e.preventDefault();
    const generatedAlert = `Unexpected motion detected (${currentTime()})`;
    deviceState.alerts.push(generatedAlert);
    renderAlerts();
    pushOwnerNotification(generatedAlert);
  });
}

function requestNotificationPermission() {
  if (!("Notification" in window)) {
    dom.permissionState.textContent = "Not supported";
    return;
  }

  if (Notification.permission === "granted") {
    dom.permissionState.textContent = "Granted";
  } else if (Notification.permission === "denied") {
    dom.permissionState.textContent = "Denied";
  } else {
    dom.permissionState.textContent = "Default";
  }
}

dom.enableNotificationsBtn.addEventListener("click", async () => {
  if (!("Notification" in window)) return;

  const result = await Notification.requestPermission();
  dom.permissionState.textContent = result;

  if (result === "granted") {
    pushOwnerNotification("Browser notifications enabled.");
  }
});

function init() {
  refreshStatus();
  registerControls();
  registerAlerts();
  renderAlerts();
  renderNotifications();
  requestNotificationPermission();
}

init();