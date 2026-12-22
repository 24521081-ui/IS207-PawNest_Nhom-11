'use strict';

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add('home-enter');
                observer.unobserve(entry.target);
            }
        }
    });

    document.querySelectorAll('.home [data-home-reveal]').forEach(element => observer.observe(element));
}
