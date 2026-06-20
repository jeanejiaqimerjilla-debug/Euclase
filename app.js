// app.js

// ── LOCALSTORAGE HELPERS ──
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function load(key, fallback) {
    try {
        const v = localStorage.getItem(key);
        return v !== null ? JSON.parse(v) : fallback;
    } catch { return fallback; }
}

// ── STATE ──
let allOpportunities = [...OPPORTUNITIES];
let savedIds         = load('savedIds', []);
let appliedIds       = load('appliedIds', []);
let profile          = load('profile', {});
let selectedInterests = load('interests', []);

// ADDED: Admin credentials list — add/remove users here
// Format: { username: 'name', password: 'pass', role: 'Admin' or 'Teacher' }
const ADMIN_USERS = [
    { username: 'admin',   password: 'beacon2026', role: 'Admin'   },
    { username: 'teacher', password: 'faculty101', role: 'Teacher'  },
    { username: 'counsel', password: 'guide2026',  role: 'Counselor'}
];

// ADDED: tracks who is currently logged into admin, null if nobody
let currentAdminUser = null;

// ── CLOCK ──
function updateClock() {
    const now = new Date();
    document.getElementById('clock-date').textContent =
        now.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' });
    document.getElementById('clock-time').textContent =
        now.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', second:'2-digit' });
}
updateClock();
setInterval(updateClock, 1000);

// ── PAGE NAVIGATION ──
function showPage(id, evt) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(id + '-page').classList.add('active');
    if (evt && evt.currentTarget) evt.currentTarget.classList.add('active');

    if (id === 'feed')    renderFeed();
    if (id === 'action')  renderActionCenter();
    if (id === 'profile') loadProfile();
    if (id === 'admin')   renderAdminPage();
}

// ADDED: intercepts admin tab click — shows login gate if not logged in
function checkAdminAccess(evt) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.getElementById('admin-page').classList.add('active');
    if (evt && evt.currentTarget) evt.currentTarget.classList.add('active');
    renderAdminPage();
}

// ADDED: decides what to show on the admin page based on login state
function renderAdminPage() {
    const gate    = document.getElementById('admin-login-gate');
    const content = document.getElementById('admin-portal-content');
    if (currentAdminUser) {
        gate.style.display    = 'none';
        content.style.display = 'block';
        document.getElementById('admin-logged-in-user').textContent =
            `${currentAdminUser.role}: ${currentAdminUser.username}`;
        renderAdminManage();
        renderAdminPending();
    } else {
        gate.style.display    = 'block';
        content.style.display = 'none';
    }
}

// ADDED: checks username + password against ADMIN_USERS list
function attemptAdminLogin() {
    const username = document.getElementById('admin-username-input').value.trim().toLowerCase();
    const password = document.getElementById('admin-password-input').value;
    const errorEl  = document.getElementById('admin-login-error');

    const match = ADMIN_USERS.find(u => u.username === username && u.password === password);
    if (match) {
        currentAdminUser = match;
        document.getElementById('admin-username-input').value = '';
        document.getElementById('admin-password-input').value = '';
        errorEl.style.opacity = '0';
        renderAdminPage();
    } else {
        errorEl.style.opacity = '1';
        document.getElementById('admin-password-input').value = '';
    }
}

// ADDED: support pressing Enter on the password field to log in
document.getElementById('admin-password-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') attemptAdminLogin();
});

// ADDED: clears the admin session and returns to login gate
function adminLogout() {
    currentAdminUser = null;
    renderAdminPage();
}

// ADDED: renders the full live opportunity table with Edit / Delete / Toggle Verified
function renderAdminManage() {
    const el = document.getElementById('admin-manage-list');
    if (allOpportunities.length === 0) {
        el.innerHTML = '<div class="empty-state">No opportunities in the feed yet.</div>';
        return;
    }
    el.innerHTML = `
        <table class="manage-table">
            <thead>
                <tr>
                    <th>Title</th>
                    <th>Org</th>
                    <th>Type</th>
                    <th>Deadline</th>
                    <th>Verified</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${allOpportunities.map((o, i) => `
                    <tr>
                        <td>${o.title}</td>
                        <td style="color:#64748b;">${o.org}</td>
                        <td style="color:#64748b;">${o.type}</td>
                        <td style="color:#fbbf24;">${o.deadline || '—'}</td>
                        <td>
                            ${o.verified
                                ? '<span class="verified-badge">✓ Verified</span>'
                                : '<span style="color:#475569;font-size:0.68rem;">Unverified</span>'}
                        </td>
                        <td>
                            <div style="display:flex;gap:6px;">
                                <button class="btn btn-sm" onclick="openEditModal(${i})">✏️ Edit</button>
                                <button class="btn btn-sm" onclick="toggleVerified(${i})">
                                    ${o.verified ? '✕ Unverify' : '✓ Verify'}
                                </button>
                                <button class="btn btn-red btn-sm" onclick="deleteOpportunity(${i})">🗑 Delete</button>
                            </div>
                        </td>
                    </tr>`).join('')}
            </tbody>
        </table>`;
}

// ADDED: toggles the verified badge on any live opportunity
function toggleVerified(i) {
    allOpportunities[i].verified = !allOpportunities[i].verified;
    saveCustomOpps();
    renderAdminManage();
    renderFeed();
}

// ADDED: permanently removes an opportunity from the live feed
function deleteOpportunity(i) {
    if (confirm(`Delete "${allOpportunities[i].title}" from the feed?`)) {
        allOpportunities.splice(i, 1);
        saveCustomOpps();
        renderAdminManage();
        renderFeed();
    }
}

// ADDED: opens the edit modal and pre-fills fields with existing data
function openEditModal(i) {
    const o = allOpportunities[i];
    document.getElementById('edit-opp-id').value   = i;
    document.getElementById('edit-title').value    = o.title;
    document.getElementById('edit-org').value      = o.org;
    document.getElementById('edit-type').value     = o.type;
    document.getElementById('edit-deadline').value = o.deadline || '';
    document.getElementById('edit-desc').value     = o.description;
    document.getElementById('edit-url').value      = o.applyUrl || '';
    document.getElementById('edit-verified').checked = o.verified;
    document.getElementById('edit-modal').style.display = 'flex';
}

// ADDED: saves edits from the modal back into allOpportunities
function saveEdit() {
    const i = parseInt(document.getElementById('edit-opp-id').value);
    allOpportunities[i] = {
        ...allOpportunities[i],
        title:       document.getElementById('edit-title').value.trim(),
        org:         document.getElementById('edit-org').value.trim(),
        type:        document.getElementById('edit-type').value,
        deadline:    document.getElementById('edit-deadline').value,
        description: document.getElementById('edit-desc').value.trim(),
        applyUrl:    document.getElementById('edit-url').value.trim(),
        verified:    document.getElementById('edit-verified').checked,
    };
    saveCustomOpps();
    closeEditModal();
    renderAdminManage();
    renderFeed();
}

function closeEditModal() {
    document.getElementById('edit-modal').style.display = 'none';
}

// ADDED: saves only admin-added/edited opportunities to localStorage
// (base OPPORTUNITIES from data.js don't need saving, but edits to them do)
function saveCustomOpps() {
    save('allOpps', allOpportunities);
}

// ── OPPORTUNITY FEED ──
function daysUntil(dateStr) {
    if (!dateStr) return null;
    const today = new Date(); today.setHours(0,0,0,0);
    const due   = new Date(dateStr + 'T00:00:00');
    return Math.round((due - today) / 86400000);
}

function deadlineLabel(dateStr) {
    const d = daysUntil(dateStr);
    if (d === null) return '';
    if (d < 0)   return { text: 'Closed',     cls: 'overdue' };
    if (d === 0) return { text: 'Due today!', cls: 'urgent'  };
    if (d <= 7)  return { text: `${d}d left`, cls: 'urgent'  };
    if (d <= 14) return { text: `${d}d left`, cls: 'soon'    };
    return { text: `${d}d left`, cls: '' };
}

function renderFeed() {
    const search    = document.getElementById('feed-search').value.toLowerCase();
    const typeF     = document.getElementById('feed-type').value;
    const tagF      = document.getElementById('feed-tag').value;
    const verifiedF = document.getElementById('feed-verified').checked;
    const matchF    = document.getElementById('feed-match').checked;
    const grid      = document.getElementById('opportunities-grid');

    let list = allOpportunities.filter(o => {
        const days = daysUntil(o.deadline);
        if (days !== null && days < 0) return false;
        if (typeF && o.type !== typeF) return false;
        if (tagF  && !o.tags.includes(tagF)) return false;
        if (verifiedF && !o.verified) return false;
        if (matchF && selectedInterests.length > 0 &&
            !o.tags.some(t => selectedInterests.includes(t))) return false;
        if (search && !o.title.toLowerCase().includes(search) &&
            !o.org.toLowerCase().includes(search) &&
            !o.description.toLowerCase().includes(search)) return false;
        return true;
    });

    grid.innerHTML = '';
    if (list.length === 0) {
        grid.innerHTML = '<div class="empty-state" style="color:#475569;padding:40px;">No opportunities match your filters.</div>';
        return;
    }

    list.forEach(o => {
        const dl        = deadlineLabel(o.deadline);
        const isSaved   = savedIds.includes(o.id);
        const isApplied = appliedIds.includes(o.id);
        const card = document.createElement('div');
        card.className = 'opp-card';
        card.innerHTML = `
            <div class="opp-card-top">
                <div>
                    <div class="opp-title">${o.title}</div>
                    <div class="opp-org">${o.org} · ${o.type}</div>
                </div>
                ${o.verified ? '<span class="verified-badge">✓ Verified</span>' : ''}
            </div>
            <div class="opp-desc">${o.description}</div>
            <div class="opp-tags">${(o.tags||[]).map(t=>`<span class="opp-tag">${t}</span>`).join('')}</div>
            <div class="opp-deadline">Deadline: <span class="${dl.cls||''}">${dl.text||o.deadline}</span></div>
            <div class="opp-actions">
                ${o.applyUrl
                    ? `<a href="${o.applyUrl}" target="_blank" class="btn btn-green btn-sm">🚀 Apply Now</a>`
                    : o.contact
                    ? `<span style="font-size:0.68rem;color:#64748b;">✉ ${o.contact}</span>`
                    : ''}
                <button class="btn btn-sm ${isSaved ? 'btn-red' : ''}" onclick="toggleSave(${o.id})">
                    ${isSaved ? '🔖 Saved' : '+ Save'}
                </button>
                ${isApplied
                    ? '<span class="applied-badge">✅ Applied</span>'
                    : `<button class="btn btn-sm" onclick="markApplied(${o.id})">✓ Mark Applied</button>`}
            </div>`;
        grid.appendChild(card);
    });
}

function toggleSave(id) {
    const idx = savedIds.indexOf(id);
    if (idx === -1) savedIds.push(id);
    else savedIds.splice(idx, 1);
    save('savedIds', savedIds);
    renderFeed();
}

function markApplied(id) {
    if (!appliedIds.includes(id)) { appliedIds.push(id); save('appliedIds', appliedIds); }
    if (!savedIds.includes(id))   { savedIds.push(id);   save('savedIds', savedIds); }
    renderFeed();
}

// ── ACTION CENTER ──
function renderActionCenter() {
    const savedEl = document.getElementById('saved-list');
    const saved   = allOpportunities.filter(o => savedIds.includes(o.id));
    savedEl.innerHTML = saved.length === 0
        ? '<div class="empty-state">No saved opportunities yet.</div>'
        : saved.map(o => {
            const dl = deadlineLabel(o.deadline);
            return `<div class="saved-opp-item">
                <div class="soi-title">${o.title}</div>
                <div style="font-size:0.68rem;color:#64748b;">${o.org}</div>
                ${dl ? `<div class="deadline-warning ${dl.cls}">⏰ ${dl.text}</div>` : ''}
                <div style="display:flex;gap:6px;margin-top:4px;">
                    ${o.applyUrl ? `<a href="${o.applyUrl}" target="_blank" class="btn btn-green btn-sm">Apply</a>` : ''}
                    <button class="btn btn-sm btn-red" onclick="toggleSave(${o.id});renderActionCenter()">Remove</button>
                </div>
            </div>`;
        }).join('');

    const appliedEl = document.getElementById('applied-list');
    const applied   = allOpportunities.filter(o => appliedIds.includes(o.id));
    appliedEl.innerHTML = applied.length === 0
        ? '<div class="empty-state">No applications tracked yet.</div>'
        : applied.map(o => `
            <div class="saved-opp-item">
                <div class="soi-title">✅ ${o.title}</div>
                <div style="font-size:0.68rem;color:#64748b;">${o.org} · ${o.type}</div>
            </div>`).join('');

    document.getElementById('ac-total-hours').textContent = load('totalHours', 0).toFixed(1);

    const alertsEl = document.getElementById('alerts-list');
    const alerts   = saved.filter(o => { const d = daysUntil(o.deadline); return d !== null && d >= 0 && d <= 14; });
    alertsEl.innerHTML = alerts.length === 0
        ? '<div class="empty-state">No upcoming deadlines in the next 14 days.</div>'
        : alerts.map(o => {
            const dl = deadlineLabel(o.deadline);
            return `<div class="saved-opp-item">
                <div class="soi-title">🔔 ${o.title}</div>
                <div class="deadline-warning ${dl.cls}">Deadline: ${dl.text}</div>
            </div>`;
        }).join('');
}

// ── PROFILE ──
function buildInterestTags(containerId, selectedArr, onToggle) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    ALL_TAGS.forEach(tag => {
        const btn = document.createElement('button');
        btn.className = 'tag-chip' + (selectedArr.includes(tag) ? ' selected' : '');
        btn.textContent = tag;
        btn.onclick = () => { onToggle(tag); buildInterestTags(containerId, selectedArr, onToggle); };
        container.appendChild(btn);
    });
}

function loadProfile() {
    profile = load('profile', {});
    selectedInterests = load('interests', []);
    document.getElementById('profile-fname').value  = profile.fname  || '';
    document.getElementById('profile-lname').value  = profile.lname  || '';
    document.getElementById('profile-grade').value  = profile.grade  || '';
    document.getElementById('profile-school').value = profile.school || '';
    document.getElementById('profile-gpa').value    = profile.gpa    || '';
    document.getElementById('profile-bio').value    = profile.bio    || '';
    const name  = [profile.fname, profile.lname].filter(Boolean).join(' ') || 'Your Name';
    const grade = [profile.grade, profile.school].filter(Boolean).join(' · ') || 'Grade · School';
    document.getElementById('profile-display-name').textContent  = name;
    document.getElementById('profile-display-grade').textContent = grade;
    buildInterestTags('interest-tags', selectedInterests, tag => {
        const i = selectedInterests.indexOf(tag);
        if (i === -1) selectedInterests.push(tag);
        else selectedInterests.splice(i, 1);
    });
}

function saveProfile() {
    profile = {
        fname:  document.getElementById('profile-fname').value.trim(),
        lname:  document.getElementById('profile-lname').value.trim(),
        grade:  document.getElementById('profile-grade').value,
        school: document.getElementById('profile-school').value.trim(),
        gpa:    document.getElementById('profile-gpa').value.trim(),
        bio:    document.getElementById('profile-bio').value.trim(),
    };
    save('profile', profile);
    save('interests', selectedInterests);
    const name  = [profile.fname, profile.lname].filter(Boolean).join(' ') || 'Your Name';
    const grade = [profile.grade, profile.school].filter(Boolean).join(' · ') || 'Grade · School';
    document.getElementById('profile-display-name').textContent  = name;
    document.getElementById('profile-display-grade').textContent = grade;
    const saved = document.getElementById('profile-saved');
    saved.style.opacity = '1';
    setTimeout(() => saved.style.opacity = '0', 2000);
}

// ── ADMIN PORTAL ──
let pendingOpps       = load('pendingOpps', []);
let adminSelectedTags = [];

function renderAdminPending() {
    buildInterestTags('admin-tags', adminSelectedTags, tag => {
        const i = adminSelectedTags.indexOf(tag);
        if (i === -1) adminSelectedTags.push(tag);
        else adminSelectedTags.splice(i, 1);
    });
    const el = document.getElementById('admin-pending-list');
    if (pendingOpps.length === 0) {
        el.innerHTML = '<div class="empty-state">No pending submissions.</div>';
        return;
    }
    el.innerHTML = pendingOpps.map((o, i) => `
        <div class="admin-card">
            <h4>${o.title} <span style="color:#64748b;font-size:0.62rem;">(${o.type})</span></h4>
            <div style="font-size:0.68rem;color:#64748b;margin-bottom:4px;">${o.org} · Deadline: ${o.deadline||'N/A'}</div>
            <div style="font-size:0.72rem;color:#94a3b8;">${o.description}</div>
            <div class="admin-card-actions">
                <button class="btn btn-green btn-sm" onclick="adminApprove(${i})">✓ Approve & Publish</button>
                <button class="btn btn-red btn-sm"   onclick="adminReject(${i})">✕ Reject</button>
            </div>
        </div>`).join('');
}

function adminSubmit() {
    const title = document.getElementById('admin-title').value.trim();
    const org   = document.getElementById('admin-org').value.trim();
    if (!title || !org) { alert('Title and Organization are required.'); return; }
    const opp = {
        id:          Date.now(),
        title, org,
        type:        document.getElementById('admin-type').value,
        deadline:    document.getElementById('admin-deadline').value,
        description: document.getElementById('admin-desc').value.trim(),
        applyUrl:    document.getElementById('admin-url').value.trim(),
        contact:     document.getElementById('admin-contact').value.trim(),
        tags:        [...adminSelectedTags],
        verified:    document.getElementById('admin-verified').checked,
        pending:     true
    };
    pendingOpps.push(opp);
    save('pendingOpps', pendingOpps);
    ['admin-title','admin-org','admin-deadline','admin-desc','admin-url','admin-contact']
        .forEach(id => document.getElementById(id).value = '');
    document.getElementById('admin-verified').checked = false;
    adminSelectedTags = [];
    renderAdminPending();
    alert('Submitted for review!');
}

function adminApprove(i) {
    const opp = { ...pendingOpps[i] };
    delete opp.pending;
    allOpportunities.push(opp);
    pendingOpps.splice(i, 1);
    save('pendingOpps', pendingOpps);
    saveCustomOpps();
    renderAdminPending();
    renderAdminManage();
    alert(`"${opp.title}" published to the feed!`);
}

function adminReject(i) {
    if (confirm(`Reject "${pendingOpps[i].title}"?`)) {
        pendingOpps.splice(i, 1);
        save('pendingOpps', pendingOpps);
        renderAdminPending();
    }
}

// ── FEED TAG FILTER POPULATE ──
function populateFeedTags() {
    const sel = document.getElementById('feed-tag');
    ALL_TAGS.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t; opt.textContent = t;
        sel.appendChild(opt);
    });
}

// ── TRACKER: CLASSES ──
let classes = load('classes', []);
function renderClasses() {
    const ul = document.getElementById('class-list');
    ul.innerHTML = '';
    classes.forEach((name, i) => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="li-text">${name}</span><button class="delete-btn" onclick="deleteClass(${i})">✕</button>`;
        ul.appendChild(li);
    });
}
function addClass() {
    const input = document.getElementById('class-input');
    if (input.value.trim()) { classes.push(input.value.trim()); save('classes', classes); renderClasses(); input.value = ''; }
}
function deleteClass(i) { classes.splice(i,1); save('classes',classes); renderClasses(); }

// ── TRACKER: ASSIGNMENTS ──
let todos = load('todos', []);
function renderTodos() {
    const ul = document.getElementById('todo-list');
    ul.innerHTML = '';
    todos.forEach((item, i) => {
        const li = document.createElement('li');
        if (item.done) li.classList.add('done');
        let dueTag = '';
        if (item.due) {
            const d   = daysUntil(item.due);
            const cls = d < 0 ? 'overdue' : d <= 2 ? 'soon' : '';
            const lbl = d < 0 ? `${Math.abs(d)}d overdue` : d === 0 ? 'Today' : `${d}d left`;
            dueTag = `<span class="due-tag ${cls}">${lbl}</span>`;
        }
        li.innerHTML = `<span class="li-text" onclick="toggleTodo(${i})">${item.text} ${dueTag}</span><button class="delete-btn" onclick="deleteTodo(${i})">✕</button>`;
        ul.appendChild(li);
    });
}
function addTodo() {
    const t = document.getElementById('todo-input');
    const d = document.getElementById('todo-due');
    if (t.value.trim()) {
        todos.push({ text: t.value.trim(), due: d.value || '', done: false });
        save('todos', todos); renderTodos(); t.value = ''; d.value = '';
    }
}
function toggleTodo(i) { todos[i].done = !todos[i].done; save('todos',todos); renderTodos(); }
function deleteTodo(i) { todos.splice(i,1); save('todos',todos); renderTodos(); }

// ── TRACKER: VOLUNTEER HOURS ──
let totalVolunteerHours = load('totalHours', 0);
let volunteerHistory    = load('volunteerHistory', []);

function updateHoursDisplay() {
    document.getElementById('total-hours').textContent = totalVolunteerHours.toFixed(1);
}

function LogHours() {
    const h = parseFloat(document.getElementById('hours-input').value);
    if (!isNaN(h) && h > 0) {
        totalVolunteerHours += h;
        save('totalHours', totalVolunteerHours);
        updateHoursDisplay();
        volunteerHistory.push({
            hours: h,
            organizer:   document.getElementById('organizer-input').value.trim()   || '—',
            supervisor:  document.getElementById('supervisor-input').value.trim()  || '—',
            description: document.getElementById('description-input').value.trim() || '—',
            timestamp: new Date().toLocaleString('en-US', {
                weekday:'short', month:'short', day:'numeric',
                year:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit'
            })
        });
        save('volunteerHistory', volunteerHistory);
        ['hours-input','organizer-input','supervisor-input','description-input']
            .forEach(id => document.getElementById(id).value = '');
    } else { alert("Enter a number greater than 0."); }
}

function openHistory() {
    document.getElementById('history-modal').style.display = 'flex';
    document.getElementById('modal-total').textContent = totalVolunteerHours.toFixed(1);
    const list = document.getElementById('history-list');
    list.innerHTML = '';
    if (volunteerHistory.length === 0) { list.innerHTML = '<div class="empty-state">No entries yet.</div>'; return; }
    [...volunteerHistory].reverse().forEach(e => {
        const div = document.createElement('div');
        div.className = 'history-entry';
        div.innerHTML = `
            <div class="entry-hours">⏱ ${e.hours} hr${e.hours !== 1 ? 's' : ''}</div>
            <div><span class="entry-label">Organizer</span><br>${e.organizer}</div>
            <div><span class="entry-label">Supervisor</span><br>${e.supervisor}</div>
            <div><span class="entry-label">Description</span><br>${e.description}</div>
            <div class="entry-timestamp">Logged: ${e.timestamp}</div>`;
        list.appendChild(div);
    });
}
function closeHistory() { document.getElementById('history-modal').style.display = 'none'; }

// ── COUNTDOWNS ──
let countdowns = load('countdowns', []);
function renderCountdowns() {
    const el = document.getElementById('countdown-list');
    el.innerHTML = '';
    if (countdowns.length === 0) { el.innerHTML = '<div class="empty-state" style="padding:6px 0;">No countdowns yet.</div>'; return; }
    countdowns.forEach((item, i) => {
        const d   = daysUntil(item.date);
        const lbl = d === null ? '' : d < 0 ? 'Passed' : d === 0 ? 'Today!' : `${d}d`;
        const div = document.createElement('div');
        div.className = 'countdown-item';
        div.innerHTML = `<span style="flex:1">${item.label}</span><span class="cd-days ${d <= 3 ? 'urgent' : ''}">${lbl}</span><button class="delete-btn" onclick="deleteCountdown(${i})">✕</button>`;
        el.appendChild(div);
    });
}
function addCountdown() {
    const l = document.getElementById('cd-label-input').value.trim();
    const d = document.getElementById('cd-date-input').value;
    if (l && d) {
        countdowns.push({ label: l, date: d });
        save('countdowns', countdowns);
        renderCountdowns();
        document.getElementById('cd-label-input').value = '';
        document.getElementById('cd-date-input').value  = '';
    }
}
function deleteCountdown(i) { countdowns.splice(i,1); save('countdowns',countdowns); renderCountdowns(); }
setInterval(renderCountdowns, 60000);

// ── NOTES ──
const notesArea  = document.getElementById('notes-area');
const notesSaved = document.getElementById('notes-saved');
let noteTimer    = null;
notesArea.value  = load('notes', '');
notesArea.addEventListener('input', () => {
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
        save('notes', notesArea.value);
        notesSaved.style.opacity = '1';
        setTimeout(() => notesSaved.style.opacity = '0', 1500);
    }, 600);
});

// ── TIMER ──
let timerSec = 0, timerInt = null;
function timerTick() {
    timerSec++;
    const h = String(Math.floor(timerSec/3600)).padStart(2,'0');
    const m = String(Math.floor((timerSec%3600)/60)).padStart(2,'0');
    const s = String(timerSec%60).padStart(2,'0');
    document.getElementById('timer-display').textContent = `${h}:${m}:${s}`;
}
function timerStart() { if (!timerInt) timerInt = setInterval(timerTick, 1000); }
function timerPause() { clearInterval(timerInt); timerInt = null; }
function timerReset() { timerPause(); timerSec = 0; document.getElementById('timer-display').textContent = '00:00:00'; }

// ── ENTER KEY SUPPORT ──
['class-input','todo-input','hours-input','cd-label-input'].forEach(id => {
    document.getElementById(id)?.addEventListener('keydown', e => {
        if (e.key !== 'Enter') return;
        if (id === 'class-input')    addClass();
        if (id === 'todo-input')     addTodo();
        if (id === 'hours-input')    LogHours();
        if (id === 'cd-label-input') addCountdown();
    });
});

// ADDED: load any previously saved edits to opportunities from localStorage
// so admin edits persist across page refreshes
const savedAllOpps = load('allOpps', null);
if (savedAllOpps) {
    allOpportunities = savedAllOpps;
} else {
    const customOpps = load('customOpps', []);
    allOpportunities = [...OPPORTUNITIES, ...customOpps];
}

// ── INIT ──
populateFeedTags();
renderFeed();
renderClasses();
renderTodos();
renderCountdowns();
updateHoursDisplay();
loadProfile();