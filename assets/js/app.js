// ── STATE ──
let currentUser = null; // {name,email,phone,isAdmin}
let appointments = [
  {ref:'HS-001',client:'Anjali Sharma',service:'Colour & Highlights',date:'Mar 28, 2026',time:'2:00 PM',stylist:'Priya',status:'upcoming',amount:1499},
  {ref:'HS-002',client:'Anjali Sharma',service:'Haircut & Style',date:'Feb 10, 2026',time:'11:00 AM',stylist:'Meera',status:'done',amount:499},
  {ref:'HS-003',client:'Anjali Sharma',service:'Facial & Skin',date:'Jan 5, 2026',time:'3:00 PM',stylist:'Anjali',status:'done',amount:899},
  {ref:'HS-004',client:'Priya Kulkarni',service:'Nail Art & Spa',date:'Mar 25, 2026',time:'4:00 PM',stylist:'Sunita',status:'upcoming',amount:399},
  {ref:'HS-005',client:'Meena Patil',service:'Bridal Package',date:'Mar 30, 2026',time:'9:00 AM',stylist:'Priya',status:'upcoming',amount:8999},
];

// ── CURSOR ──
const cur = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
document.addEventListener('mousemove', e => {
  cur.style.left = e.clientX+'px'; cur.style.top = e.clientY+'px';
  ring.style.left = e.clientX+'px'; ring.style.top = e.clientY+'px';
});
document.addEventListener('mousedown', () => { cur.style.width='14px'; cur.style.height='14px'; });
document.addEventListener('mouseup', () => { cur.style.width='10px'; cur.style.height='10px'; });

// ── PAGES ──
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const pg = document.getElementById(id);
  if(pg) { pg.classList.add('active'); window.scrollTo(0,0); }
  const foot = document.getElementById('mainFooter');
  if(foot) foot.style.display = id === 'adminPage' ? 'none' : 'flex';
}

function requireAuth(page) {
  if(!currentUser) { openModal('loginModal'); return; }
  showPage(page);
}

// ── MODAL ──
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}
function switchModal(from, to) {
  closeModal(from); openModal(to);
}

// ── AUTH ──
function loginWithEmail() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPassword').value;
  if(!email) { showToast('Please enter your email.'); return; }
  if(email === 'admin@hssalon.in' && pass === 'admin123') {
    currentUser = {name:'Admin',email,isAdmin:true};
    closeModal('loginModal'); updateNav(); showPage('adminPage');
    showToast('Welcome back, Admin ✦');
    populateAdminTable(); return;
  }
  // simulate user login
  const name = email.split('@')[0].replace(/[^a-z]/gi,' ').replace(/\b\w/g,c=>c.toUpperCase());
  currentUser = {name,email,isAdmin:false};
  closeModal('loginModal'); updateNav();
  populateDashboard();
  showPage('dashboardPage');
  showToast('Welcome back, '+name+'!');
}

function loginWithGoogle() {
  currentUser = {name:'Anjali Sharma',email:'anjali@gmail.com',isAdmin:false};
  closeModal('loginModal'); closeModal('signupModal');
  updateNav(); populateDashboard(); showPage('dashboardPage');
  showToast('Signed in with Google ✦');
}

function loginWithPhone() {
  closeModal('loginModal');
  openModal('signupModal');
  switchAuthTab('phoneSignup', document.querySelectorAll('.auth-tab')[1]);
}

function signupWithEmail() {
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  if(!name||!email) { showToast('Please fill all fields.'); return; }
  currentUser = {name,email,isAdmin:false};
  closeModal('signupModal'); updateNav();
  appointments = [];
  populateDashboard(); showPage('dashboardPage');
  showToast('Account created! Welcome, '+name+' ✦');
}

function sendOTP() {
  const phone = document.getElementById('signupPhone').value.trim();
  if(!phone) { showToast('Please enter your phone number.'); return; }
  document.getElementById('otpSection').style.display='block';
  showToast('OTP sent to '+phone+' (demo: 123456)');
}

function verifyOTP() {
  const otp = document.getElementById('otpInput').value.trim();
  const name = document.getElementById('signupNamePhone').value.trim()||'Customer';
  if(otp === '123456') {
    currentUser = {name,email:'',phone:document.getElementById('signupPhone').value,isAdmin:false};
    closeModal('signupModal'); updateNav();
    appointments = []; populateDashboard(); showPage('dashboardPage');
    showToast('Welcome to H,S, '+name+' ✦');
  } else { showToast('Invalid OTP. Try 123456 for demo.'); }
}

function logout() {
  currentUser = null; updateNav(); showPage('heroPage');
  showToast('You have been signed out.');
}

function updateNav() {
  const loginBtn = document.getElementById('loginNavBtn');
  const signupBtn = document.getElementById('signupNavBtn');
  const userBtn = document.getElementById('userMenuBtn');
  const adminBtn = document.getElementById('adminNavBtn');
  if(currentUser) {
    loginBtn.classList.add('hidden'); signupBtn.classList.add('hidden');
    userBtn.classList.remove('hidden');
    userBtn.textContent = currentUser.name.charAt(0).toUpperCase();
    if(currentUser.isAdmin) adminBtn.classList.remove('hidden');
    else adminBtn.classList.add('hidden');
  } else {
    loginBtn.classList.remove('hidden'); signupBtn.classList.remove('hidden');
    userBtn.classList.add('hidden'); adminBtn.classList.add('hidden');
  }
}

// ── DASHBOARD ──
function populateDashboard() {
  if(!currentUser) return;
  document.getElementById('dashAvatar').textContent = currentUser.name.charAt(0).toUpperCase();
  document.getElementById('dashName').textContent = currentUser.name;
  document.getElementById('dashEmail').textContent = currentUser.email||currentUser.phone||'';
  document.getElementById('dashWelcomeName').textContent = currentUser.name.split(' ')[0];
  document.getElementById('profileName').value = currentUser.name;
  document.getElementById('profileEmail').value = currentUser.email||'';
  document.getElementById('profilePhone').value = currentUser.phone||'';
  renderAppts();
}

function renderAppts() {
  const userAppts = currentUser?.isAdmin ? appointments : appointments.filter(a=>a.client.includes(currentUser?.name.split(' ')[0])||appointments.slice(0,3));
  const list = document.getElementById('apptList');
  const overview = document.getElementById('overviewAppts');
  if(!userAppts.length) {
    list.innerHTML='<div class="empty-state"><p>No appointments yet. Book your first experience!</p><button class="btn-gold" style="padding:.8rem 2rem;font-size:.68rem;" onclick="showPage(\'bookingPage\')">Book Now</button></div>';
    overview.innerHTML='';return;
  }
  const html = userAppts.slice(0,5).map(a=>`
    <div class="appt-card">
      <div>
        <div class="appt-service">${a.service}</div>
        <div class="appt-meta">
          <span>📅 ${a.date}</span>
          <span>🕐 ${a.time}</span>
          <span>💇 ${a.stylist}</span>
        </div>
      </div>
      <div style="text-align:right;display:flex;flex-direction:column;gap:.6rem;align-items:flex-end;">
        <span class="appt-badge badge-${a.status}">${a.status}</span>
        <span style="font-family:'Cormorant Garamond',serif;font-size:1.1rem;color:var(--gold);">₹${a.amount.toLocaleString()}</span>
        ${a.status==='upcoming'?`<button class="act-btn" style="font-size:.58rem;" onclick="cancelAppt('${a.ref}')">Cancel</button>`:''}
      </div>
    </div>`).join('');
  list.innerHTML = html;
  overview.innerHTML = `<div style="font-family:'Cormorant Garamond',serif;font-size:1.3rem;font-weight:300;margin-bottom:1rem;color:var(--cream);">Recent Appointments</div>`+html;
}

function cancelAppt(ref) {
  const a = appointments.find(x=>x.ref===ref);
  if(a){a.status='cancelled';renderAppts();populateAdminTable();showToast('Appointment cancelled.');}
}

function switchDashPanel(id, el) {
  document.querySelectorAll('.dash-panel').forEach(p=>p.classList.remove('active'));
  document.getElementById('panel-'+id).classList.add('active');
  document.querySelectorAll('.dash-nav a').forEach(a=>a.classList.remove('active'));
  el.classList.add('active');
}

// ── ADMIN ──
function populateAdminTable() {
  const tbody = document.getElementById('adminTbody');
  const allTbody = document.getElementById('adminAllTbody');
  const rows = appointments.map(a=>`
    <tr>
      <td>${a.client}</td>
      <td class="td-service">${a.service}</td>
      <td>${a.date}, ${a.time}</td>
      <td><span class="appt-badge badge-${a.status}">${a.status}</span></td>
      <td class="td-gold">₹${a.amount.toLocaleString()}</td>
      <td><div class="action-btns">
        ${a.status==='upcoming'?`<button class="act-btn" onclick="markDone('${a.ref}')">Done</button><button class="act-btn danger" onclick="cancelAppt('${a.ref}')">Cancel</button>`:'—'}
      </div></td>
    </tr>`).join('');
  if(tbody) tbody.innerHTML=rows;
  const allRows = appointments.map(a=>`
    <tr>
      <td class="td-gold">${a.ref}</td>
      <td>${a.client}</td>
      <td class="td-service">${a.service}</td>
      <td>${a.date}, ${a.time}</td>
      <td>${a.stylist}</td>
      <td><span class="appt-badge badge-${a.status}">${a.status}</span></td>
      <td class="td-gold">₹${a.amount.toLocaleString()}</td>
      <td><div class="action-btns">
        ${a.status==='upcoming'?`<button class="act-btn" onclick="markDone('${a.ref}')">Done</button><button class="act-btn danger" onclick="cancelAppt('${a.ref}')">Cancel</button>`:'—'}
      </div></td>
    </tr>`).join('');
  if(allTbody) allTbody.innerHTML=allRows;
}

function markDone(ref) {
  const a = appointments.find(x=>x.ref===ref);
  if(a){a.status='done';populateAdminTable();showToast('Marked as completed.');}
}

function filterTable(input) {
  const val = input.value.toLowerCase();
  document.querySelectorAll('#adminTbody tr').forEach(row=>{
    row.style.display = row.textContent.toLowerCase().includes(val)?'':'none';
  });
}

function switchAdminPanel(id, el) {
  document.querySelectorAll('.admin-panel').forEach(p=>p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('.admin-nav a').forEach(a=>a.classList.remove('active'));
  el.classList.add('active');
}

// ── BOOKING ──
function selectTime(el) {
  document.querySelectorAll('.time-chip').forEach(c=>c.classList.remove('selected'));
  el.classList.add('selected');
}

function updateTotal() {
  const sel = document.getElementById('bkService');
  const val = sel.value;
  const tp = document.getElementById('totalPrice');
  if(val) tp.textContent = '₹' + parseInt(val).toLocaleString();
  else tp.textContent = 'Select a service';
}

function submitBooking() {
  const svc = document.getElementById('bkService').value;
  const date = document.getElementById('bkDate').value;
  const time = document.querySelector('.time-chip.selected');
  if(!svc){showToast('Please select a service.');return;}
  if(!date){showToast('Please pick a date.');return;}
  if(!time){showToast('Please choose a time slot.');return;}
  const ref = 'HS-'+(Math.floor(Math.random()*900)+100);
  const svcName = document.getElementById('bkService').options[document.getElementById('bkService').selectedIndex].text.split('—')[0].trim();
  appointments.push({
    ref, client:currentUser?.name||'Guest',
    service:svcName,
    date:new Date(date).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}),
    time:time.textContent, stylist:'No Preference',
    status:'upcoming', amount:parseInt(svc)
  });
  document.getElementById('bookFormCard').style.display='none';
  document.getElementById('bookingSuccess').classList.add('show');
  document.getElementById('bookingRef').textContent='REF: '+ref;
  showToast('Appointment booked! '+ref);
  populateAdminTable();
}

// ── AUTH TABS ──
function switchAuthTab(panelId, el) {
  document.querySelectorAll('.auth-panel').forEach(p=>p.classList.remove('active'));
  document.getElementById(panelId).classList.add('active');
  if(el) { document.querySelectorAll('.auth-tab').forEach(t=>t.classList.remove('active')); el.classList.add('active'); }
}

// ── TOAST ──
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(()=>t.classList.remove('show'), 3200);
}

// ── INIT ──
document.getElementById('bkDate').min = new Date().toISOString().split('T')[0];
document.getElementById('adminDate').textContent = new Date().toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
populateAdminTable();

// CLOSE MODAL ON OVERLAY CLICK
document.querySelectorAll('.modal-overlay').forEach(o=>{
  o.addEventListener('click', e => { if(e.target===o) o.classList.remove('open'); });
});

