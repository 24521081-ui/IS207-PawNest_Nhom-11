'use strict';
// One chrome owner for both presentations and existing business forms.
(() => {
 const sidebar=document.getElementById('staff-sidebar'),toggle=document.getElementById('staff-menu-toggle'),backdrop=document.getElementById('staff-sidebar-backdrop');
 const close=()=>{sidebar?.classList.remove('is-open');if(backdrop)backdrop.hidden=true;toggle?.setAttribute('aria-expanded','false');};
 toggle?.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();if(matchMedia('(min-width:901px)').matches){const collapsed=document.querySelector('.staff-shell')?.classList.toggle('is-collapsed');toggle.setAttribute('aria-expanded',String(!collapsed));return;}const open=sidebar.classList.toggle('is-open');if(backdrop)backdrop.hidden=!open;toggle.setAttribute('aria-expanded',String(open));},true);
 backdrop?.addEventListener('click',close);sidebar?.addEventListener('click',event=>{if(event.target.closest('a'))close();});document.addEventListener('keydown',event=>{if(event.key==='Escape')close();});
 document.getElementById('staff-logout')?.addEventListener('click',async event=>{event.preventDefault();event.stopImmediatePropagation();const button=event.currentTarget;if(button.disabled)return;button.disabled=true;try{await P.api('api/xac-thuc.php?action=dang-xuat',{method:'POST'});location.assign(P.url('dang-nhap'));}catch(error){notify(error.message);button.disabled=false;}},true);
 // Missing data changes the state of a component, never its established layout.
 const pending=document.getElementById('admin-console');
 if(pending&&!source.page.endsWith('-profile')){const message=document.createElement('p');message.setAttribute('role','status');message.className='reintegration-source-status';message.textContent='Chưa tải được nguồn dữ liệu cho màn này. Bộ lọc và bố cục được giữ nguyên; chưa có thay đổi được gửi lên hệ thống.';pending.before(message);}
})();
