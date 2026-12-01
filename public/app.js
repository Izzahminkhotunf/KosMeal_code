const $ = s => document.querySelector(s);
let authMode = 'register', currentUser = null, menus = [], schedules = [], budgets = [], activePage = 'dashboard';
const money = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
const today = () => new Date().toISOString().slice(0,10);
const weekDate = () => today();
async function api(url, options={}) {
  const res = await fetch(url, { headers: {'Content-Type':'application/json'}, ...options });
  const data = await res.json().catch(()=>({message:'Respons server tidak valid.'}));
  if (!res.ok) throw new Error(data.message || 'Terjadi kesalahan.');
  return data;
}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
function authScreen(mode){
  authMode=mode; $('#nameWrap').classList.toggle('hidden',mode==='login');
  $('#authEyebrow').textContent=mode==='login'?'MASUK KE AKUN':'MULAI DARI SINI';
  $('#authTitle').textContent=mode==='login'?'Selamat datang kembali':'Buat akun KosMeal';
  $('#authSubtitle').textContent=mode==='login'?'Masuk untuk melanjutkan rencana makanmu.':'Kelola menu, jadwal, dan anggaran mingguanmu.';
  $('#authSubmit').textContent=mode==='login'?'Masuk ke KosMeal':'Buat akun';
  $('#authSwitch').innerHTML=mode==='login'?'Belum punya akun? <a href="#" id="switchAuth">Daftar di sini</a>':'Sudah punya akun? <a href="#" id="switchAuth">Masuk di sini</a>';
  $('#switchAuth').onclick=e=>{e.preventDefault();authScreen(authMode==='login'?'register':'login')};
  $('#authMessage').textContent='';
}
$('#authForm').addEventListener('submit',async e=>{
  e.preventDefault();$('#authMessage').textContent='';
  const body={name:$('#name').value,email:$('#email').value,password:$('#password').value};
  try{await api('/api/auth/'+authMode,{method:'POST',body:JSON.stringify(body)});await boot()}catch(err){$('#authMessage').textContent=err.message}
});
$('#logout').onclick=async()=>{try{await api('/api/auth/logout',{method:'POST'});currentUser=null;$('#appView').classList.add('hidden');$('#authView').classList.remove('hidden');authScreen('login')}catch(e){toast(e.message)}};
async function boot(){
  try{currentUser=await api('/api/auth/me');$('#authView').classList.add('hidden');$('#appView').classList.remove('hidden');$('#userName').textContent=currentUser.name;await loadData();renderPage('dashboard')}
  catch(e){$('#appView').classList.add('hidden');$('#authView').classList.remove('hidden');authScreen('register')}
}
async function loadData(){[menus,schedules,budgets]=await Promise.all([api('/api/menus'),api('/api/schedules'),api('/api/budgets')])}
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>renderPage(b.dataset.page));
function renderPage(page){
  activePage=page;document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  ({dashboard:renderDashboard,menus:renderMenus,schedules:renderSchedules,budget:renderBudget}[page]||renderDashboard)();
}
async function renderDashboard(){
  await loadData();const data=await api('/api/dashboard?weekStart='+weekDate());
  const pct=data.budget?Math.min(100,Math.max(0,data.estimatedCost/data.budget*100)):0;
  $('#pageContent').innerHTML=`
  <div class="page-head"><div><div class="eyebrow">RINGKASAN MINGGUAN</div><h2>Ringkasan anggaran mingguan</h2><p>Pantau anggaran dan jadwal makanmu dalam satu tempat.</p></div><label style="margin:0">Minggu mulai<input id="dashWeek" type="date" value="${weekDate()}"></label></div>
  <div class="cards"><div class="card"><small>ANGGARAN MINGGU INI</small><div class="metric">${money(data.budget)}</div><small>Batas pengeluaran yang ditentukan</small></div><div class="card"><small>ESTIMASI BIAYA MAKAN</small><div class="metric">${money(data.estimatedCost)}</div><small>Dari jadwal makan tersimpan</small></div><div class="card pink-card"><small>SISA ANGGARAN</small><div class="metric">${money(data.remaining)}</div><small>Anggaran yang masih tersedia</small></div></div>
  <div class="panel"><h3>Anggaran yang terencana</h3><div class="progress"><span style="width:${pct}%"></span></div><small class="muted">${pct.toFixed(0)}% dari anggaran telah terencana</small></div>
  <div class="two-col"><div class="panel"><h3>Jadwal makan minggu ini</h3>${schedules.length?`<div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Menu makanan</th><th>Waktu</th><th>Biaya</th></tr></thead><tbody>${schedules.slice(0,6).map(s=>`<tr><td>${s.date}</td><td>${s.menu?.name||'Menu dihapus'}</td><td>${s.mealTime}</td><td>${money(s.menu?.cost)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Belum ada jadwal makan.</div>'}</div><div class="panel"><h3>Waktu makan terencana</h3><div class="metric">${schedules.length} <small class="muted">jadwal</small></div><p class="muted">Menu tersimpan: ${menus.length}</p><button class="primary" onclick="renderPage('schedules')">Susun jadwal makan</button></div></div>`;
  $('#dashWeek').onchange=renderDashboard;
}
function renderMenus(){
  $('#pageContent').innerHTML=`<div class="page-head"><div><div class="eyebrow">PILIHAN MAKANAN</div><h2>Menu makanan</h2><p>Kelola pilihan menu makanan yang tersedia.</p></div><button class="primary" onclick="menuModal()">+ Tambah menu</button></div>
  <div class="toolbar"><input id="searchMenu" placeholder="Cari nama makanan..."><select id="filterType"><option value="">Semua jenis</option><option>Masak</option><option>Beli</option></select><select id="sortMenu"><option value="name">Urutkan nama</option><option value="cost">Biaya terendah</option></select></div>
  <div class="panel"><h3>Daftar menu</h3><div id="menuTable"></div></div>`;
  $('#searchMenu').oninput=drawMenuTable;$('#filterType').onchange=drawMenuTable;$('#sortMenu').onchange=drawMenuTable;drawMenuTable();
}
function drawMenuTable(){
  let list=[...menus],q=$('#searchMenu').value.toLowerCase(),type=$('#filterType').value;
  list=list.filter(m=>m.name.toLowerCase().includes(q)&&(!type||m.type===type));
  list.sort((a,b)=>$('#sortMenu').value==='cost'?a.cost-b.cost:a.name.localeCompare(b.name));
  $('#menuTable').innerHTML=list.length?`<div class="table-wrap"><table><thead><tr><th>Nama makanan</th><th>Jenis</th><th>Biaya</th><th>Waktu</th><th>Aksi</th></tr></thead><tbody>${list.map(m=>`<tr><td><b>${esc(m.name)}</b></td><td><span class="tag ${m.type==='Beli'?'beli':''}">${m.type}</span></td><td>${money(m.cost)}</td><td>${m.duration} menit</td><td><button class="action" onclick="menuModal(${m.id})">Ubah</button><button class="action danger" onclick="deleteMenu(${m.id})">Hapus</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty"><b>Belum ada menu makanan</b>Tambahkan menu untuk mulai menyusun jadwal.<br><br><button class="primary" onclick="menuModal()">+ Tambah menu</button></div>';
}
function menuModal(id){
  const m=menus.find(x=>x.id===id);
  showModal(`<h3>${m?'Ubah menu':'Tambah menu'}</h3><p class="muted">Isi informasi menu makanan.</p><form id="menuForm"><label>Nama makanan<input name="name" required value="${m?esc(m.name):''}" placeholder="Contoh: Nasi telur dan sayur"></label><label>Jenis menu<select name="type"><option ${m?.type==='Masak'?'selected':''}>Masak</option><option ${m?.type==='Beli'?'selected':''}>Beli</option></select></label><div class="form-grid"><label>Biaya (Rp)<input name="cost" type="number" min="0" required value="${m?.cost??''}" placeholder="10000"></label><label>Waktu (menit)<input name="duration" type="number" min="0" required value="${m?.duration??30}"></label></div><div class="modal-actions"><button type="button" class="secondary" onclick="hideModal()">Batal</button><button class="primary">${m?'Simpan perubahan':'Simpan menu'}</button></div></form>`);
  $('#menuForm').onsubmit=async e=>{e.preventDefault();const body=Object.fromEntries(new FormData(e.target));try{await api('/api/menus'+(m?'/'+m.id:''),{method:m?'PUT':'POST',body:JSON.stringify(body)});hideModal();await loadData();renderMenus();toast('Menu berhasil disimpan.')}catch(err){toast(err.message)}};
}
async function deleteMenu(id){if(!confirm('Hapus menu ini? Jadwal yang menggunakan menu ini juga akan dihapus.'))return;try{await api('/api/menus/'+id,{method:'DELETE'});await loadData();renderMenus();toast('Menu berhasil dihapus.')}catch(e){toast(e.message)}}
function renderSchedules(){
  const days=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  $('#pageContent').innerHTML=`<div class="page-head"><div><div class="eyebrow">RENCANA MINGGUAN</div><h2>Jadwal makan</h2><p>Susun menu pagi, siang, dan malam untuk setiap hari.</p></div><button class="primary" onclick="scheduleModal()">+ Tambah jadwal</button></div>
  <div class="panel"><h3>Jadwal tersimpan</h3>${schedules.length?`<div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Waktu makan</th><th>Menu</th><th>Estimasi biaya</th><th>Aksi</th></tr></thead><tbody>${schedules.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(s=>`<tr><td>${s.date}</td><td>${s.mealTime}</td><td>${s.menu?.name||'-'}</td><td>${money(s.menu?.cost)}</td><td><button class="action danger" onclick="deleteSchedule(${s.id})">Hapus</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty"><b>Belum ada jadwal makan</b>Tambahkan jadwal dan pilih menu makanan yang sudah tersedia.<br><br><button class="primary" onclick="scheduleModal()">+ Tambah jadwal</button></div>'}</div>`;
}
function scheduleModal(){
  if(!menus.length){toast('Tambahkan menu makanan terlebih dahulu.');return}
  showModal(`<h3>Tambah jadwal makan</h3><form id="scheduleForm"><label>Tanggal<input name="date" type="date" required value="${today()}"></label><label>Waktu makan<select name="mealTime"><option>Pagi</option><option>Siang</option><option>Malam</option></select></label><label>Menu makanan<select name="menuId">${menus.map(m=>`<option value="${m.id}">${esc(m.name)} — ${money(m.cost)}</option>`).join('')}</select></label><div class="modal-actions"><button type="button" class="secondary" onclick="hideModal()">Batal</button><button class="primary">Simpan jadwal</button></div></form>`);
  $('#scheduleForm').onsubmit=async e=>{e.preventDefault();try{await api('/api/schedules',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});hideModal();await loadData();renderSchedules();toast('Jadwal berhasil disimpan.')}catch(err){toast(err.message)}};
}
async function deleteSchedule(id){if(!confirm('Hapus jadwal ini?'))return;try{await api('/api/schedules/'+id,{method:'DELETE'});await loadData();renderSchedules();toast('Jadwal dihapus.')}catch(e){toast(e.message)}}
function renderBudget(){
  const b=budgets.find(x=>x.weekStart===weekDate()),spent=schedules.filter(s=>s.date>=weekDate()&&s.date<=addDays(weekDate(),6)).reduce((sum,s)=>sum+(s.menu?.cost||0),0),amount=b?.amount||0;
  $('#pageContent').innerHTML=`<div class="page-head"><div><div class="eyebrow">KELOLA KEUANGAN</div><h2>Anggaran mingguan</h2><p>Atur batas biaya makan dan pantau pengeluaran.</p></div></div><div class="two-col"><div class="panel"><h3>Atur anggaran</h3><form id="budgetForm"><label>Minggu mulai<input type="date" name="weekStart" value="${weekDate()}" required></label><label>Nominal anggaran (Rp)<input type="number" name="amount" min="0" value="${amount}" placeholder="300000" required></label><p class="muted">Anggaran dapat diperbarui kapan saja.</p><button class="primary full">Simpan anggaran</button></form></div><div class="panel"><h3>Ringkasan minggu ini</h3><small class="muted">Anggaran</small><div class="metric">${money(amount)}</div><hr style="border:0;border-top:1px solid var(--line)"><small class="muted">Estimasi biaya</small><div class="metric">${money(spent)}</div><hr style="border:0;border-top:1px solid var(--line)"><small class="muted">Sisa anggaran</small><div class="metric" style="color:var(--green)">${money(amount-spent)}</div><div class="progress"><span style="width:${amount?Math.min(100,spent/amount*100):0}%"></span></div><small class="muted">${amount?Math.round(spent/amount*100):0}% dari anggaran terencana</small></div></div>`;
  $('#budgetForm').onsubmit=async e=>{e.preventDefault();try{await api('/api/budgets',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});await loadData();renderBudget();toast('Anggaran berhasil disimpan.')}catch(err){toast(err.message)}};
}
function addDays(date,days){const d=new Date(date+'T00:00:00');d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showModal(html){$('#modalContent').innerHTML=html;$('#modal').classList.remove('hidden')}
function hideModal(){$('#modal').classList.add('hidden')}
$('#closeModal').onclick=hideModal;$('#modal').onclick=e=>{if(e.target.id==='modal')hideModal()};
authScreen('register');boot();
