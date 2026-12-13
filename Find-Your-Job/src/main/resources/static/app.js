
const $ = id => document.getElementById(id);

let user = null, jobs = [];
let mode = 'login';

async function api(url, opt = {}) {
    let r = await fetch(url, {
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        ...opt
    });

    let t = await r.text(), d = {};

    try {
        d = t ? JSON.parse(t) : {};
    } catch {
        d = { message: t };
    }

    if (!r.ok) throw Error(d.message || `Error ${r.status}`);
    return d;
}

function msg(id, t, ok = false) {
    $(id).textContent = t;
    $(id).className = ok ? 'msg ok' : 'msg';
}

function setMode(m) {
    mode = m;

    $('loginTab').classList.toggle('active', m === 'login');
    $('registerTab').classList.toggle('active', m === 'register');
    $('nameWrap').classList.toggle('hide', m === 'login');
    $('authName').required = m === 'register';

    $('authTitle').textContent =
        m === 'login' ? 'Welcome back' : 'Create your account';

    $('authSubtitle').textContent =
        m === 'login'
            ? 'Log in to continue your job search.'
            : 'Join Find Your Job and explore new opportunities.';

    $('authSubmit').textContent =
        m === 'login' ? 'Log in →' : 'Create account →';

    msg('authMessage', '');
}

$('loginTab').onclick = () => setMode('login');
$('registerTab').onclick = () => setMode('register');

$('authForm').onsubmit = async e => {
    e.preventDefault();

    let body = {
        email: $('authEmail').value.trim(),
        password: $('authPassword').value
    };

    try {
        if (mode === 'register') {
            body.name = $('authName').value.trim();

            await api('/api/auth/register', {
                method: 'POST',
                body: JSON.stringify(body)
            });

            setMode('login');
            msg('authMessage', 'Account created! Please log in.', true);
            $('authPassword').value = '';
            return;
        }

        user = await api('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify(body)
        });

        showApp();

    } catch (x) {
        msg('authMessage', x.message);
    }
};

async function check() {
    try {
        user = await api('/api/auth/me');
        showApp();
    } catch {
        $('authView').classList.remove('hide');
    }
}

function showApp() {
    $('authView').classList.add('hide');
    $('appView').classList.remove('hide');

    $('welcomeName').textContent = 'Hi, ' + user.name;

    $('adminNav').classList.toggle('hide', user.role !== 'ADMIN');
    $('adminSection').classList.toggle('hide', user.role !== 'ADMIN');

    loadJobs();

    if (user.role === 'ADMIN') refresh();
}

$('logoutBtn').onclick = async () => {
    try {
        await api('/api/auth/logout', { method: 'POST' });
    } catch {}

    user = null;

    $('appView').classList.add('hide');
    $('authView').classList.remove('hide');
    $('authForm').reset();

    setMode('login');
};

$('adminNav').onclick = () =>
    $('adminSection').scrollIntoView({ behavior: 'smooth' });

async function loadJobs() {
    try {
        jobs = await api('/api/jobs');

        $('availableJobs').textContent = jobs.length;
        $('jobCountLabel').textContent = jobs.length + ' jobs available';

        renderJobs(jobs);

    } catch (e) {
        $('jobList').textContent = e.message;
    }
}

function renderJobs(items) {
    let root = $('jobList');
    root.innerHTML = '';

    if (!items.length) {
        root.innerHTML =
            '<div class="empty">No jobs found. Please check again soon.</div>';
        return;
    }

    items.forEach(j => {
        let card = document.createElement('article');
        card.className = 'job';

        let initial = document.createElement('div');
        initial.className = 'initial';
        initial.textContent = (j.company || 'J')[0].toUpperCase();

        let title = document.createElement('h3');
        title.textContent = j.title;

        let company = document.createElement('p');
        company.textContent = j.company;

        let tags = document.createElement('div');
        tags.className = 'tags';

        [j.location, j.jobType, j.salary || 'Salary not disclosed']
            .forEach(v => {
                let s = document.createElement('span');
                s.textContent = v;
                tags.append(s);
            });

        let desc = document.createElement('p');
        desc.textContent =
            j.description || 'Explore this opportunity and apply today.';

        let btn = document.createElement('button');
        btn.className = 'btn blue';
        btn.textContent = 'Apply now →';
        btn.onclick = () => apply(j);

        card.append(initial, title, company, tags, desc, btn);
        root.append(card);
    });
}

// Corrected Apply Function
async function apply(j) {
    let n = prompt(
        'Applying for ' + j.title + ' at ' + j.company +
        '\nEnter your full name:'
    );

    if (!n) return;

    let e = prompt('Enter your email address:');
    if (!e) return;

    try {
        let d = await api('/api/applications/job/' + j.id, {
            method: 'POST',
            body: JSON.stringify({
                applicantName: n.trim(),
                applicantEmail: e.trim()
            })
        });

        alert(d.message);

    } catch (x) {
        alert(x.message);
    }
}

function search() {
    let q = $('searchInput').value.toLowerCase().trim();

    renderJobs(
        jobs.filter(j =>
            (j.title + ' ' + j.company + ' ' + j.location)
                .toLowerCase()
                .includes(q)
        )
    );
}

$('searchBtn').onclick = search;
$('searchInput').oninput = search;

$('jobForm').onsubmit = async e => {
    e.preventDefault();

    let id = $('editJobId').value;

    let data = {
        title: $('jobTitle').value.trim(),
        company: $('company').value.trim(),
        location: $('location').value.trim(),
        jobType: $('jobType').value,
        salary: $('salary').value.trim(),
        description: $('description').value.trim()
    };

    try {
        await api(id ? '/api/jobs/' + id : '/api/jobs', {
            method: id ? 'PUT' : 'POST',
            body: JSON.stringify(data)
        });

        $('jobForm').reset();
        $('editJobId').value = '';
        $('jobFormTitle').textContent = 'Add a new job';
        $('cancelEditBtn').classList.add('hide');

        msg('adminMessage', id ? 'Job updated.' : 'Job published.', true);

        await refresh();

    } catch (x) {
        msg('adminMessage', x.message);
    }
};

$('cancelEditBtn').onclick = () => {
    $('jobForm').reset();
    $('editJobId').value = '';
    $('jobFormTitle').textContent = 'Add a new job';
    $('cancelEditBtn').classList.add('hide');
};

async function refresh() {
    if (user?.role !== 'ADMIN') return;

    $('refreshBtn').disabled = true;

    try {
        await Promise.all([
            loadAdminJobs(),
            loadApplications(),
            loadJobs()
        ]);
    } catch (x) {
        msg('adminMessage', x.message);
    } finally {
        $('refreshBtn').disabled = false;
    }
}

$('refreshBtn').onclick = refresh;

async function loadAdminJobs() {
    let data = await api('/api/jobs');

    $('adminJobCount').textContent = data.length;

    let root = $('adminJobList');
    root.innerHTML = '';

    if (!data.length) {
        root.innerHTML = '<p class="empty">No jobs published yet.</p>';
        return;
    }

    data.forEach(j => {
        let row = document.createElement('div');
        row.className = 'admin-row';

        let info = document.createElement('div');
        info.innerHTML = '<strong></strong><small></small>';

        info.querySelector('strong').textContent = j.title;
        info.querySelector('small').textContent =
            j.company + ' · ' + j.location;

        let actions = document.createElement('div');

        let edit = document.createElement('button');
        edit.textContent = 'Edit';
        edit.onclick = () => editJob(j);

        let del = document.createElement('button');
        del.textContent = 'Delete';
        del.className = 'del';
        del.onclick = () => deleteJob(j.id);

        actions.append(edit, del);
        row.append(info, actions);
        root.append(row);
    });
}

function editJob(j) {
    $('editJobId').value = j.id;
    $('jobTitle').value = j.title;
    $('company').value = j.company;
    $('location').value = j.location;
    $('jobType').value = j.jobType;
    $('salary').value = j.salary || '';
    $('description').value = j.description || '';

    $('jobFormTitle').textContent = 'Edit job';
    $('cancelEditBtn').classList.remove('hide');

    $('jobForm').scrollIntoView({ behavior: 'smooth' });
}

async function deleteJob(id) {
    if (!confirm('Delete this job?')) return;

    try {
        await api('/api/jobs/' + id, { method: 'DELETE' });
        await refresh();

    } catch (x) {
        msg('adminMessage', x.message);
    }
}

async function loadApplications() {
    let data = await api('/api/applications');

    $('applicationCount').textContent = data.length;

    let root = $('applicationsList');
    root.innerHTML = '';

    if (!data.length) {
        root.innerHTML = '<p class="empty">No applications received yet.</p>';
        return;
    }

    data.slice().reverse().forEach(a => {
        let row = document.createElement('div');
        row.className = 'application-row';

        let info = document.createElement('div');
        info.innerHTML = '<strong></strong><small></small>';

        info.querySelector('strong').textContent = a.applicantName;
        info.querySelector('small').textContent =
            a.applicantEmail + ' · ' + a.jobTitle + ' at ' + a.company;

        let date = document.createElement('span');
        date.textContent = a.appliedAt
            ? new Date(a.appliedAt).toLocaleDateString()
            : '';

        row.append(info, date);
        root.append(row);
    });
}

check();
