'use strict';
// One owner for shell actions across old/new content scripts; business handlers remain unchanged.
(() => {
    const sidebar=document.getElementById('staff-sidebar'),toggle=document.getElementById('staff-menu-toggle'),backdrop=document.getElementById('staff-sidebar-backdrop');
    const close=()=>{sidebar?.classList.remove('is-open');if(backdrop)backdrop.hidden=true;toggle?.setAttribute('aria-expanded','false');};
    toggle?.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();const open=!sidebar.classList.contains('is-open');sidebar.classList.toggle('is-open',open);if(backdrop)backdrop.hidden=!open;toggle.setAttribute('aria-expanded',String(open));},true);
    backdrop?.addEventListener('click',close);
    sidebar?.addEventListener('click',event=>{if(event.target.closest('a'))close();});
    document.addEventListener('keydown',event=>{if(event.key==='Escape')close();});
    matchMedia('(min-width:901px)').addEventListener('change',close);
    document.getElementById('staff-logout')?.addEventListener('click',async event=>{
        event.preventDefault();event.stopImmediatePropagation();const button=event.currentTarget;if(button.disabled)return;button.disabled=true;
        try{await P.api(source.reception?.logoutApi || 'api/auth.php?action=logout',{method:'POST'});location.assign(P.url('trang-chu'));}
        catch(error){notify(error.message || 'Không thể đăng xuất.');button.disabled=false;}
    },true);
})();
