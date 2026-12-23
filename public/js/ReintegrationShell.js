'use strict';
// One chrome owner for both presentations and existing business forms.
(() => {
 const sidebar=document.getElementById('staff-sidebar'),toggle=document.getElementById('staff-menu-toggle'),backdrop=document.getElementById('staff-sidebar-backdrop');
 const close=()=>{sidebar?.classList.remove('is-open');if(backdrop)backdrop.hidden=true;toggle?.setAttribute('aria-expanded','false');};
 toggle?.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();const desktopQuery=document.body.classList.contains('executive-page')?'(min-width:761px)':'(min-width:901px)';if(matchMedia(desktopQuery).matches){const collapsed=document.querySelector('.staff-shell')?.classList.toggle('is-collapsed');toggle.setAttribute('aria-expanded',String(!collapsed));return;}const open=sidebar.classList.toggle('is-open');if(backdrop)backdrop.hidden=!open;toggle.setAttribute('aria-expanded',String(open));},true);
 backdrop?.addEventListener('click',close);sidebar?.addEventListener('click',event=>{if(event.target.closest('a'))close();});document.addEventListener('keydown',event=>{if(event.key==='Escape')close();});
 document.getElementById('staff-logout')?.addEventListener('click',async event=>{event.preventDefault();event.stopImmediatePropagation();const button=event.currentTarget;if(button.disabled)return;button.disabled=true;try{await P.api('api/xac-thuc.php?action=dang-xuat',{method:'POST'});location.assign(P.url('dang-nhap'));}catch(error){notify(error.message);button.disabled=false;}},true);
 const clock=document.getElementById('reception-clock');
 if(clock&&!clock.textContent){const tick=()=>{clock.dateTime=new Date().toISOString();clock.textContent=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());};tick();setInterval(tick,30000);}
 // Missing data changes the state of a component, never its established layout.
 const pending=document.getElementById('admin-console');
 if(pending&&pending.id!=='giao-tra'&&!source.page.endsWith('-profile')){const message=document.createElement('p');message.setAttribute('role','status');message.className='reintegration-source-status';message.textContent='Chưa tải được nguồn dữ liệu cho màn này. Bộ lọc và bố cục được giữ nguyên; chưa có thay đổi được gửi lên hệ thống.';pending.before(message);}
})();
