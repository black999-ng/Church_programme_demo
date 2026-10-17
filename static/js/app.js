// Poll events.json every 15 seconds to keep the page up to date
const POLL_INTERVAL = 15000;
// Configurable window (minutes) for considering an event "In Progress"
// Can be overridden by setting `window.IN_PROGRESS_WINDOW_MIN` before this script runs.
const IN_PROGRESS_WINDOW_MIN = (typeof window !== 'undefined' && window.IN_PROGRESS_WINDOW_MIN) ? Number(window.IN_PROGRESS_WINDOW_MIN) : 20;
// Threshold (minutes) before start to mark an event as "soon"
const SOON_THRESHOLD_MIN = (typeof window !== 'undefined' && window.SOON_THRESHOLD_MIN) ? Number(window.SOON_THRESHOLD_MIN) : 15;

function format12Hour(date) {
  let hours = date.getHours();
  let minutes = date.getMinutes();
  let ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  let minutesStr = minutes < 10 ? '0' + minutes : minutes;
  return `${hours}:${minutesStr} ${ampm}`;
}

function updateCountdown(timerElement, targetDate, nextDate) {
  const now = new Date().getTime();
  const target = new Date(targetDate).getTime();
  const next = nextDate ? new Date(nextDate).getTime() : null;
  const card = timerElement.closest('.card');

  let state = 'upcoming';
  if (now < target) {
    state = 'upcoming';
  } else if (next && now < next) {
    state = 'inprogress';
  } else if (next && now >= next) {
    state = 'ended';
  } else if (!next && now >= target) {
    state = 'ended';
  }

  applyCardState(card, state);

  if (state === 'ended') {
    timerElement.innerHTML = '<span class="text-slate-500">Event Ended</span>';
    return false;
  }
  if (state === 'inprogress') {
    timerElement.innerHTML = '<span class="text-green-600">In Progress</span>';
    return true;
  }

  // Countdown
  const distance = target - now;
  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);
  let countdown = '';
  if (days > 0) countdown += `${days}d `;
  if (hours > 0 || days > 0) countdown += `${hours}h `;
  countdown += `${minutes}m ${seconds}s`;
  // Show target time in 12-hour format
  const targetDateObj = new Date(targetDate);
  countdown += ` <span class='text-xs text-slate-400'>(${format12Hour(targetDateObj)})</span>`;
  timerElement.innerHTML = countdown;
  return true;
}

function applyCardState(card, state) {
  if (!card) return;
  card.classList.remove('state-ended', 'state-inprogress', 'state-soon');
  // clear any inline styling that may have been applied previously
  switch (state) {
    case 'ended':
      card.classList.add('state-ended');
      card.setAttribute('aria-label', 'Event ended');
      break;
    case 'inprogress':
      card.classList.add('state-inprogress');
      card.setAttribute('aria-label', 'Event in progress');
      break;
    case 'soon':
      card.classList.add('state-soon');
      card.setAttribute('aria-label', 'Event starting soon');
      break;
    default:
      card.removeAttribute('aria-label');
  }
}

function initCountdowns() {
  // Collect all event times
  const timers = Array.from(document.querySelectorAll('.countdown-timer'));
  const times = timers.map(timer => timer.dataset.target);
  timers.forEach((timer, idx) => {
    const targetDate = timer.dataset.target;
    const nextDate = times[idx + 1] || null;
    updateCountdown(timer, targetDate, nextDate);
    const timerId = setInterval(() => {
      const shouldContinue = updateCountdown(timer, targetDate, nextDate);
      if (!shouldContinue) {
        clearInterval(timerId);
      }
    }, 1000);
    timer.dataset.timerId = timerId;
  });
}

async function fetchEvents() {
  try {
    const res = await fetch('/events.json');
    if (!res.ok) return;
    const events = await res.json();
    
    // Clear existing intervals
    document.querySelectorAll('.countdown-timer').forEach(timer => {
      if (timer.dataset.timerId) {
        clearInterval(parseInt(timer.dataset.timerId));
      }
    });
    
    // Reinitialize countdowns with fresh data
    initCountdowns();
    scheduleNotifications(events);
  } catch (e) {
    console.error('Failed to fetch events', e);
  }
}

let notified = new Set();

function scheduleNotifications(events) {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default') {
    Notification.requestPermission();
  }

  const now = new Date();
  events.forEach(ev => {
    if (!ev.time) return;
    const t = new Date(ev.time);
    const diff = t - now;
    // If event is 0-6 minutes away, notify once for 5 minutes out
    if (diff > 0 && diff <= 6 * 60 * 1000) {
      // If it's roughly 5 minutes (plus/minus), show notification
      const minutes = Math.round(diff / 60000);
      if (minutes === 5 && !notified.has(ev.time + ev.event)) {
        if (Notification.permission === 'granted') {
          new Notification('Upcoming: ' + ev.event, { body: ev.time + '\n' + ev.details });
        }
        notified.add(ev.time + ev.event);
      }
    }
  });
}

// Accessible modal logic
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalDetails = document.getElementById('modal-details');
const modalImage = document.getElementById('modal-image');
const modalTime = document.getElementById('modal-time');
const modalClose = document.getElementById('modal-close');

let lastFocused = null;

// --- Modal Animation Logic ---
let modalOriginBtn = null;
const modalDialog = document.querySelector('.modal-dialog');

function getButtonCenter(btn) {
  const rect = btn.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2
  };
}

function getModalCenter() {
  const rect = modalDialog.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2
  };
}

function animateModalIn(fromBtn) {
  // Get centers
  const btnCenter = getButtonCenter(fromBtn);
  const modalCenter = getModalCenter();
  // Calculate offset
  const dx = btnCenter.x - modalCenter.x;
  const dy = btnCenter.y - modalCenter.y;
  // Set initial transform
  modalDialog.classList.add('modal-animate');
  modalDialog.style.transform = `scale(0.7) translate(${dx}px, ${dy}px)`;
  modalDialog.style.opacity = '0';
  // Force reflow
  void modalDialog.offsetWidth;
  // Animate to center
  modalDialog.classList.add('modal-visible');
  modalDialog.classList.remove('modal-hidden');
  modalDialog.style.transform = 'scale(1) translate(0,0)';
  modalDialog.style.opacity = '1';
}

function animateModalOut(toBtn, onDone) {
  const btnCenter = getButtonCenter(toBtn);
  const modalCenter = getModalCenter();
  const dx = btnCenter.x - modalCenter.x;
  const dy = btnCenter.y - modalCenter.y;
  // Animate to button
  modalDialog.style.transform = `scale(0.7) translate(${dx}px, ${dy}px)`;
  modalDialog.style.opacity = '0';
  modalDialog.classList.remove('modal-visible');
  modalDialog.classList.add('modal-hidden');
  setTimeout(() => {
    modalDialog.classList.remove('modal-animate');
    if (onDone) onDone();
  }, 350);
}

// Patch openModal/closeModal to animate
function openModal(title, time, details, moreDetails, imageSrc, originBtn) {
  lastFocused = document.activeElement;
  modalTitle.textContent = title;
  modalTime.textContent = time;
  modalDetails.innerHTML = details || '<p>No details available.</p>';
  modalImage.src = imageSrc || modalImage.src;
  // Show more details in the padded area
  const modalMoreDetails = document.getElementById('modal-more-details');
  if (modalMoreDetails) {
    modalMoreDetails.innerHTML = moreDetails ? moreDetails : '';
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  modalDialog.classList.add('modal-hidden');
  modalOriginBtn = originBtn;
  // Wait for modal to be visible, then animate
  setTimeout(() => animateModalIn(originBtn), 10);
  modalClose.focus();
  trapFocus(modal);
}

function closeModal() {
  if (modalOriginBtn) {
    animateModalOut(modalOriginBtn, () => {
      modal.classList.remove('flex');
      modal.classList.add('hidden');
      releaseFocus();
      if (lastFocused) lastFocused.focus();
    });
  } else {
    modal.classList.remove('flex');
    modal.classList.add('hidden');
    releaseFocus();
    if (lastFocused) lastFocused.focus();
  }
}

// Wire up modal close controls (overlay click, close button, Escape key)
if (modalClose) {
  modalClose.addEventListener('click', closeModal);
}
if (modal) {
  modal.addEventListener('click', (e) => {
    // close when clicking on overlay (but not when clicking inside dialog)
    if (e.target === modal) closeModal();
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    // close if modal is visible
    if (modal && modal.classList.contains('flex')) closeModal();
  }
});

// Map all Details buttons and assign unique IDs
const detailBtns = Array.from(document.querySelectorAll('.open-details'));
detailBtns.forEach((btn, idx) => {
  btn.dataset.btnId = 'details-btn-' + idx;
  btn.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    const title = card.querySelector('h3').textContent;
    const time = card.querySelector('time').textContent;
    fetch('/events.json').then(r=>r.json()).then(events=>{
      const dt = events.find(ev=>ev.time===card.dataset.time);
      const details = dt ? dt.details : 'No details available';
      const moreDetails = dt ? dt.more_details : '';
      openModal(title, time, details, moreDetails, null, btn);
    });
  });
});

// Initialize countdowns and start polling
initCountdowns();
fetchEvents();
setInterval(fetchEvents, POLL_INTERVAL);
