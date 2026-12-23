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

const christmasHero = document.querySelector('.home-hero-christmas');
const storefrontHeader = document.querySelector('#header');
if (christmasHero && storefrontHeader) {
    const syncHeroHeader = () => storefrontHeader.classList.toggle(
        'past-christmas-hero', christmasHero.getBoundingClientRect().bottom <= storefrontHeader.offsetHeight
    );
    syncHeroHeader();
    window.addEventListener('scroll', syncHeroHeader, { passive: true });
    window.addEventListener('resize', syncHeroHeader);
}

const featuredProducts = document.querySelector('[data-featured-products]:has(.featured-lane)');
if (featuredProducts) {
    const viewport = featuredProducts.querySelector('.featured-viewport');
    const track = featuredProducts.querySelector('.featured-track');
    const lane = featuredProducts.querySelector('.featured-lane');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const copy = lane.cloneNode(true);
    copy.classList.add('featured-copy');
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('a').forEach(link => { link.tabIndex = -1; });
    track.append(copy);

    function updateMotion() {
        viewport.classList.toggle('has-marquee', !reduceMotion.matches);
    }

    updateMotion();
    reduceMotion.addEventListener('change', updateMotion);
}
