document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Hero entrance
    const heroContent = document.getElementById('hero-content');
    const heroBadge = document.querySelector('.hero-badge');

    function revealHero() {
        if (heroContent) {
            heroContent.style.opacity = '1';
            heroContent.style.transform = 'translateY(0)';
            heroContent.style.transition = 'all 1.2s cubic-bezier(0.165, 0.84, 0.44, 1)';
        }
        if (heroBadge) {
            heroBadge.style.opacity = '1';
            heroBadge.style.transition = 'opacity 1s ease 0.5s';
        }
    }

    if (prefersReducedMotion) {
        revealHero();
    } else {
        setTimeout(revealHero, 300);
    }

    // Parallax on hero
    const hero = document.querySelector('.hero');
    let ticking = false;

    if (hero && !prefersReducedMotion) {
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const scrolled = window.pageYOffset;
                    if (scrolled < window.innerHeight) {
                        hero.style.transform = `translateY(${scrolled * 0.4}px)`;
                        hero.style.opacity = String(1 - (scrolled / window.innerHeight) * 0.6);
                    }
                    ticking = false;
                });
                ticking = true;
            }
        });

        hero.addEventListener('mousemove', (e) => {
            if (!heroContent) return;
            const xPercent = (e.clientX / window.innerWidth - 0.5) * 15;
            const yPercent = (e.clientY / window.innerHeight - 0.5) * 15;
            heroContent.style.transform = `translate(${xPercent}px, ${yPercent}px)`;
        });

        hero.addEventListener('mouseleave', () => {
            if (heroContent) heroContent.style.transform = 'translate(0, 0)';
        });
    }

    // Scroll reveal
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -60px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            entry.target.style.opacity = '1';

            if (entry.target.classList.contains('policy-card') ||
                entry.target.classList.contains('stat-card')) {
                entry.target.style.transform = 'translateY(0)';
            } else if (entry.target.classList.contains('member-card')) {
                entry.target.style.transform = 'scale(1)';
            }

            observer.unobserve(entry.target);
        });
    }, observerOptions);

    document.querySelectorAll('.scroll-reveal').forEach((el, index) => {
        if (!prefersReducedMotion) {
            el.style.transitionDelay = `${(index % 4) * 0.1}s`;
        }
        el.style.transition = 'all 0.8s cubic-bezier(0.165, 0.84, 0.44, 1)';
        observer.observe(el);
    });

    // Animated counters
    const statNumbers = document.querySelectorAll('.stat-number');
    let countersStarted = false;

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting || countersStarted) return;
            countersStarted = true;

            statNumbers.forEach(num => {
                const target = parseInt(num.dataset.target, 10);
                if (prefersReducedMotion) {
                    num.textContent = target;
                    return;
                }

                const duration = 2000;
                const start = performance.now();

                function updateCounter(now) {
                    const elapsed = now - start;
                    const progress = Math.min(elapsed / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    num.textContent = Math.round(target * eased);

                    if (progress < 1) {
                        requestAnimationFrame(updateCounter);
                    }
                }

                requestAnimationFrame(updateCounter);
            });

            counterObserver.disconnect();
        });
    }, { threshold: 0.5 });

    const statsSection = document.getElementById('stats');
    if (statsSection) counterObserver.observe(statsSection);

    // Smooth scroll with navbar offset
    const navbar = document.getElementById('navbar');
    const navHeight = () => navbar ? navbar.offsetHeight : 0;

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            e.preventDefault();
            const target = document.querySelector(href);
            if (!target) return;

            const top = target.getBoundingClientRect().top + window.pageYOffset - navHeight();
            window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    });

    // Scroll spy for nav links
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    function updateActiveNav() {
        const scrollPos = window.scrollY + navHeight() + 100;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            }
        });
    }

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();

    // Navbar scroll effect
    if (navbar) {
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
        }, { passive: true });
    }

    // Back to top
    const backToTop = document.getElementById('back-to-top');

    if (backToTop) {
        window.addEventListener('scroll', () => {
            const show = window.scrollY > 500;
            backToTop.classList.toggle('visible', show);
            backToTop.hidden = !show;
        }, { passive: true });

        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    // Mobile nav toggle
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('active');
            navToggle.classList.toggle('active', isOpen);
            navToggle.setAttribute('aria-expanded', String(isOpen));
            navToggle.setAttribute('aria-label', isOpen ? 'ปิดเมนู' : 'เปิดเมนู');
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.setAttribute('aria-label', 'เปิดเมนู');
            });
        });

        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
                navToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // 3D card tilt (desktop only)
    if (!prefersReducedMotion && window.matchMedia('(min-width: 769px)').matches) {
        document.querySelectorAll('.policy-card, .member-card').forEach(card => {
            card.addEventListener('mousemove', function (e) {
                const rect = this.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const rotateX = (y - rect.height / 2) / 15;
                const rotateY = (rect.width / 2 - x) / 15;
                this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
            });

            card.addEventListener('mouseleave', function () {
                this.style.transform = '';
            });
        });
    }

    // Hero particles
    if (hero && !prefersReducedMotion) {
        const fragment = document.createDocumentFragment();
        for (let i = 0; i < 12; i++) {
            const particle = document.createElement('div');
            const size = Math.random() * 50 + 15;
            particle.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                background: radial-gradient(circle, rgba(255,215,0,${Math.random() * 0.2 + 0.05}) 0%, transparent 70%);
                border-radius: 50%;
                pointer-events: none;
                animation: float ${Math.random() * 15 + 12}s infinite ease-in-out ${Math.random() * 5}s;
                z-index: 1;
            `;
            fragment.appendChild(particle);
        }
        hero.appendChild(fragment);

        if (!document.getElementById('particle-keyframes')) {
            const style = document.createElement('style');
            style.id = 'particle-keyframes';
            style.textContent = `
                @keyframes float {
                    0%, 100% { transform: translate(0, 0); }
                    50% { transform: translate(15px, -30px); }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // CTA ripple
    document.querySelectorAll('.cta-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            if (prefersReducedMotion) return;

            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);

            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${e.clientX - rect.left - size / 2}px;
                top: ${e.clientY - rect.top - size / 2}px;
                background: rgba(255,255,255,0.4);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;

            this.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });

    if (!document.getElementById('ripple-keyframes')) {
        const rippleStyle = document.createElement('style');
        rippleStyle.id = 'ripple-keyframes';
        rippleStyle.textContent = `@keyframes ripple { to { transform: scale(4); opacity: 0; } }`;
        document.head.appendChild(rippleStyle);
    }

    // Section title animation
    document.querySelectorAll('.section-title').forEach(title => {
        const titleObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    if (!prefersReducedMotion) {
                        entry.target.style.animation = 'fadeInUp 1s ease-out forwards';
                    }
                    titleObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        title.style.opacity = '0';
        titleObserver.observe(title);
    });
});
