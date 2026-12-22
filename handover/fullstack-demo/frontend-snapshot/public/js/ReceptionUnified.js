'use strict';
// Shell behavior for the real backend; no StaffDemo or browser business state.
(() => {
    const menu=document.getElementById('staff-menu-toggle'),sidebar=document.getElementById('staff-sidebar'),backdrop=document.getElementById('staff-sidebar-backdrop');
    const close=()=>{sidebar?.classList.remove('is-open');if(backdrop)backdrop.hidden=true;menu?.setAttribute('aria-expanded','false');};
    menu?.addEventListener('click',()=>{
        if(matchMedia('(min-width:761px)').matches){const collapsed=document.querySelector('.staff-shell')?.classList.toggle('is-collapsed');menu.setAttribute('aria-expanded',String(!collapsed));return;}
        const open=sidebar?.classList.toggle('is-open');if(backdrop)backdrop.hidden=!open;menu.setAttribute('aria-expanded',String(!!open));
    });
    backdrop?.addEventListener('click',close);
    sidebar?.querySelectorAll('a').forEach(link=>link.addEventListener('click',close));
    document.addEventListener('keydown',event=>{if(event.key==='Escape')close();});
    document.getElementById('staff-logout')?.addEventListener('click',async event=>{
        const button=event.currentTarget;button.disabled=true;
        try{await P.api(source.reception?.logoutApi || 'api/xac-thuc.php?action=dang-xuat',{method:'POST'});location.assign(P.url('dang-nhap'));}
        catch(error){notify(error.message);button.disabled=false;}
    });
    document.querySelector('[data-staff-profile]')?.addEventListener('click',()=>{
        const profile=source.initial?.profile || {};
        modal(`<h2>Tài khoản cá nhân</h2><p>${esc(profile.name)}</p><p>${esc(profile.email)}</p><p>${esc(source.admin?.roleTitle)}</p><p>${esc(source.reception?.branchName)}</p><button type="button" class="staff-button" id="reception-profile-close">Đóng</button>`);
        document.getElementById('reception-profile-close').onclick=closeModal;
    });
})();

(() => {
const clock=document.getElementById('reception-clock');
function tick(){if(clock)clock.textContent=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());}
tick();setInterval(tick,30000);
})();
