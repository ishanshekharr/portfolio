/**
 * Ishan Shekhar - Portfolio Website
 * Vanilla JavaScript implementation
 */

(function() {
  'use strict';

  // ==========================================================================
  // API CONFIGURATION
  // ==========================================================================

  /**
   * API base URL configuration.
   * - Development: http://localhost:3000 (backend runs locally)
   * - Production: Update to your Render URL (e.g., https://your-app.onrender.com)
   * Only change this value when deploying.
   */
  const API_BASE = 'https://portfolio-2c85.onrender.com';

  // ==========================================================================
  // DATA CONFIGURATION
  // ==========================================================================

  const PROJECTS = [
    {
      id: 'breakout-game',
      title: 'Breakout Game',
      icon: '🎮',
      language: 'HTML/CSS/JS',
      description: 'Classic Breakout game built from scratch with canvas, featuring score tracking, levels, and particle effects.',
      tech: ['JavaScript', 'Canvas API', 'Game Loop', 'Physics'],
      github: 'https://github.com/ishanshekharr/breakout-game',
      live: 'https://ishanshekharr.github.io/breakout-game/',
      details: [
        { label: 'Features', value: 'Score system, lives, increasing difficulty, sound effects' },
        { label: 'Tech', value: 'Vanilla JS, Canvas API, requestAnimationFrame' },
        { label: 'Status', value: 'Completed - Deployed on GitHub Pages' }
      ]
    }
  ];

  const SKILLS = {
    languages: [
      { name: 'C', level: 85, label: 'Proficient' },
      { name: 'Java', level: 75, label: 'Intermediate' },
      { name: 'Python', level: 60, label: 'Learning' },
      { name: 'HTML/CSS', level: 80, label: 'Proficient' },
      { name: 'JavaScript', level: 70, label: 'Intermediate' }
    ],
    web: [
      { name: 'Responsive Design', level: 75, label: 'Intermediate' },
      { name: 'DOM Manipulation', level: 70, label: 'Intermediate' },
      { name: 'Git & GitHub', level: 65, label: 'Intermediate' },
      { name: 'CLI Tools', level: 60, label: 'Learning' }
    ],
    tools: [
      { name: 'VS Code', level: 85, label: 'Proficient' },
      { name: 'Linux Terminal', level: 70, label: 'Intermediate' },
      { name: 'Git', level: 65, label: 'Intermediate' },
      { name: 'Figma (Basics)', level: 40, label: 'Beginner' }
    ],
    learning: [
      { name: 'Data Structures', level: 55, label: 'In Progress' },
      { name: 'Algorithms', level: 50, label: 'In Progress' },
      { name: 'Object-Oriented Design', level: 45, label: 'In Progress' },
      { name: 'Web APIs', level: 40, label: 'Starting' }
    ]
  };

  const EDUCATION = [
    {
      level: 'B.Tech Computer Science & Engineering',
      institution: 'Jawaharlal Nehru University, New Delhi',
      period: '2026–2030',
      status: 'Current',
      details: [
        'First Year Student',
        'Focus: Data Structures, Algorithms, Systems Programming',
        'Active in coding clubs and competitive programming'
      ]
    },
    {
      level: 'CBSE Class XII',
      institution: 'Senior Secondary Certificate Examination',
      period: '2026',
      score: '86%',
      status: 'Completed',
      details: [
        'Science Stream: Physics, Chemistry, Mathematics, Computer Science',
        'Computer Science: C++ Programming, Data Structures, Boolean Algebra'
      ]
    },
    {
      level: 'ICSE Class X',
      institution: 'Indian Certificate of Secondary Education',
      period: '2024',
      score: '95%',
      status: 'Completed',
      details: [
        'Subjects: English, Hindi, Mathematics, Science, Computer Applications',
        'Computer Applications: Java Programming, OOP Concepts'
      ]
    }
  ];

  const JOURNEY = [
    {
      date: 'Aug 2026',
      title: 'Started CSE Journey',
      description: 'Began first year of Computer Science & Engineering. First program: "Hello, World!" in C.'
    },
    {
      date: 'Sep 2026',
      title: 'C Programming Fundamentals',
      description: 'Completed 25+ programs covering loops, arrays, functions, and basic data structures.'
    },
    {
      date: 'Oct 2026',
      title: 'Java & OOP',
      description: 'Started learning Java. Built programs for factorial, Fibonacci, and string manipulation.'
    },
    {
      date: 'Nov 2026',
      title: 'Web Development',
      description: 'Built first website with HTML, CSS, and JavaScript. Created interactive Breakout game.'
    },
    {
      date: 'Dec 2026',
      title: 'DSA Focus',
      description: 'Currently deep-diving into Data Structures & Algorithms. Solving problems daily on LeetCode.'
    }
  ];

  // ==========================================================================
  // UTILITY FUNCTIONS
  // ==========================================================================

  /**
   * Debounce function to limit execution frequency
   */
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Check if element is in viewport
   */
  function isInViewport(element, threshold = 0.1) {
    const rect = element.getBoundingClientRect();
    const windowHeight = window.innerHeight || document.documentElement.clientHeight;
    return (
      rect.top >= 0 &&
      rect.bottom <= windowHeight &&
      rect.top <= windowHeight * (1 - threshold)
    );
  }

  /**
   * Safely get element by ID
   */
  function $(id) {
    return document.getElementById(id);
  }

  // ==========================================================================
  // TYPING EFFECT
  // ==========================================================================

  const TypingEffect = {
    element: null,
    text: '',
    index: 0,
    isDeleting: false,
    speed: 80,
    pauseTime: 2000,
    deleteSpeed: 40,

    phrases: [
      'Ishan Shekhar',
      'CSE Student',
      'Problem Solver',
      'Code Enthusiast',
      'Always Learning'
    ],

    init() {
      this.element = document.querySelector('.typed-text');
      if (!this.element) return;

      // Check for reduced motion preference
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.element.textContent = this.phrases[0];
        return;
      }

      this.type();
    },

    type() {
      const currentPhrase = this.phrases[Math.floor(this.index / 2) % this.phrases.length];

      if (this.isDeleting) {
        this.element.textContent = currentPhrase.substring(0, this.text.length - 1);
        this.text = this.element.textContent;
        if (this.text === '') {
          this.isDeleting = false;
          this.index++;
          setTimeout(() => this.type(), 300);
        } else {
          setTimeout(() => this.type(), this.deleteSpeed);
        }
      } else {
        this.element.textContent = currentPhrase.substring(0, this.text.length + 1);
        this.text = this.element.textContent;
        if (this.text === currentPhrase) {
          this.isDeleting = true;
          setTimeout(() => this.type(), this.pauseTime);
        } else {
          setTimeout(() => this.type(), this.speed);
        }
      }
    }
  };

  // ==========================================================================
  // PROJECTS RENDERER
  // ==========================================================================

  const ProjectsRenderer = {
    container: null,

    init() {
      this.container = document.querySelector('.projects-grid');
      if (!this.container) return;

      this.render();
      this.attachEventListeners();
    },

    render() {
      this.container.innerHTML = `
        ${PROJECTS.map(project => `
          <article class="project-card" data-project-id="${project.id}" role="listitem">
            <div class="project-preview-banner" aria-hidden="true">
              <div class="preview-dot red"></div>
              <div class="preview-dot yellow"></div>
              <div class="preview-dot green"></div>
              <span class="preview-url">ishanshekharr.github.io/${project.id}</span>
            </div>
            <div class="project-content">
              <div class="project-header">
                <div class="project-title-row">
                  <span class="project-icon" aria-hidden="true">${project.icon}</span>
                  <h3 class="project-title">${project.title}</h3>
                  <span class="project-language">${project.language}</span>
                </div>
                <button class="project-expand" aria-expanded="false" aria-controls="details-${project.id}" aria-label="Toggle project details">
                  ▼
                </button>
              </div>
              <p class="project-description">${project.description}</p>
              <div class="project-tech" role="list" aria-label="Technologies used">
                ${project.tech.map(tech => `<span class="tech-tag" role="listitem">${tech}</span>`).join('')}
              </div>
              <div class="project-details" id="details-${project.id}" role="region" aria-label="Project details">
                ${project.details.map(detail => `
                  <div class="project-detail-item">
                    <span class="detail-label">${detail.label}:</span>
                    <span class="detail-value">${detail.value}</span>
                  </div>
                `).join('')}
              </div>
              <div class="project-links">
                <a href="${project.github}" target="_blank" rel="noopener noreferrer" class="project-link">
                  View Code ↗
                </a>
                ${project.live ? `<a href="${project.live}" target="_blank" rel="noopener noreferrer" class="project-link">
                  Live Demo ↗
                </a>` : ''}
              </div>
            </div>
          </article>
        `).join('')}
        <div class="project-placeholder-compact" role="listitem" aria-label="Upcoming projects">
          <span class="placeholder-icon-compact" aria-hidden="true">⚡</span>
          <div class="placeholder-text-compact">
            <h3 class="placeholder-title-compact">More Projects Coming Soon...</h3>
            <p class="placeholder-desc-compact">Currently developing new algorithms, systems tools, and web applications.</p>
          </div>
        </div>
      `;
    },

    attachEventListeners() {
      this.container.addEventListener('click', (e) => {
        const expandBtn = e.target.closest('.project-expand');
        if (!expandBtn) return;

        const card = expandBtn.closest('.project-card');
        const details = card.querySelector('.project-details');
        const isExpanded = expandBtn.getAttribute('aria-expanded') === 'true';

        expandBtn.setAttribute('aria-expanded', !isExpanded);
        details.classList.toggle('visible', !isExpanded);
        card.classList.toggle('expanded', !isExpanded);
      });
    }
  };

  // ==========================================================================
  // SKILLS RENDERER
  // ==========================================================================

  const SkillsRenderer = {
    init() {
      Object.entries(SKILLS).forEach(([category, skills]) => {
        const container = document.querySelector(`[data-category="${category}"] .skills-list`);
        if (!container) return;

        container.innerHTML = skills.map(skill => `
          <div class="skill-item" data-skill="${skill.name}" style="--skill-width: ${skill.level}%">
            <div class="skill-info">
              <span class="skill-name">${skill.name}</span>
              <span class="skill-level">${skill.label}</span>
            </div>
            <div class="skill-bar" role="progressbar" aria-valuenow="${skill.level}" aria-valuemin="0" aria-valuemax="100" aria-label="${skill.name}: ${skill.label}"></div>
          </div>
        `).join('');
      });
    }
  };

  // ==========================================================================
  // EDUCATION RENDERER
  // ==========================================================================

  const EducationRenderer = {
    init() {
      const container = document.querySelector('.education-container');
      if (!container) return;

      container.innerHTML = EDUCATION.map((edu, index) => `
        <article class="education-card" style="transition-delay: ${index * 100}ms" role="listitem">
          <div class="education-header">
            <div class="education-main">
              <h3 class="education-level">${edu.level}</h3>
              <p class="education-institution">${edu.institution}</p>
            </div>
            <div class="education-meta">
              <span class="education-period">${edu.period}</span>
              ${edu.score ? `<span class="education-score">${edu.score}</span>` : ''}
              <span class="education-status ${edu.status.toLowerCase()}">${edu.status}</span>
            </div>
          </div>
          <ul class="education-details" role="list" aria-label="${edu.level} details">
            ${edu.details.map(detail => `<li class="education-detail">${detail}</li>`).join('')}
          </ul>
        </article>
      `).join('');
    }
  };

  // ==========================================================================
  // JOURNEY RENDERER
  // ==========================================================================

  const JourneyRenderer = {
    init() {
      const container = document.querySelector('.journey-timeline');
      if (!container) return;

      container.innerHTML = JOURNEY.map((item, index) => `
        <div class="timeline-item" style="transition-delay: ${index * 100}ms">
          <div class="timeline-marker" aria-hidden="true"></div>
          <div class="timeline-content">
            <span class="timeline-date">${item.date}</span>
            <h3 class="timeline-title">${item.title}</h3>
            <p class="timeline-description">${item.description}</p>
          </div>
        </div>
      `).join('');
    }
  };

  // ==========================================================================
  // SCROLL ANIMATIONS
  // ==========================================================================

  const ScrollAnimations = {
    observer: null,

    init() {
      // Check for reduced motion
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.showAll();
        return;
      }

      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');

            // Animate skill bars
            if (entry.target.classList.contains('skills-category')) {
              this.animateSkillBars(entry.target);
            }
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      });

      // Observe all sections
      document.querySelectorAll('.section').forEach(section => {
        this.observer.observe(section);
      });

      // Observe skill categories
      document.querySelectorAll('.skills-category').forEach(category => {
        this.observer.observe(category);
      });

      // Observe timeline items
      document.querySelectorAll('.timeline-item').forEach(item => {
        this.observer.observe(item);
      });

      // Observe education cards
      document.querySelectorAll('.education-card').forEach(card => {
        this.observer.observe(card);
      });

      // Observe hero elements for entrance animations
      document.querySelectorAll('.hero-terminal-line, .hero-title, .hero-subtitle, .hero-links, .hero-social').forEach(el => {
        this.observer.observe(el);
      });
    },

    animateSkillBars(category) {
      const skillItems = category.querySelectorAll('.skill-item');
      skillItems.forEach((item, index) => {
        setTimeout(() => {
          item.classList.add('visible');
        }, index * 150);
      });
    },

    showAll() {
      document.querySelectorAll('.section, .skill-item, .timeline-item').forEach(el => {
        el.classList.add('visible');
      });
    }
  };

  // ==========================================================================
  // BACKGROUND CANVAS
  // ==========================================================================

  const BackgroundCanvas = {
    canvas: null,
    ctx: null,
    particles: [],
    animationId: null,

    init() {
      this.canvas = $('bg-canvas');
      if (!this.canvas) return;

      // Skip if reduced motion
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      this.ctx = this.canvas.getContext('2d');
      this.resize();
      this.createParticles();
      this.animate();

      window.addEventListener('resize', debounce(() => {
        this.resize();
        this.createParticles();
      }, 250));
    },

    resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    },

    createParticles() {
      this.particles = [];
      const count = Math.floor((this.canvas.width * this.canvas.height) / 25000);

      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: Math.random() * this.canvas.width,
          y: Math.random() * this.canvas.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          size: Math.random() * 2 + 0.5,
          opacity: Math.random() * 0.5 + 0.1
        });
      }
    },

    animate() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      this.particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around edges
        if (p.x < 0) p.x = this.canvas.width;
        if (p.x > this.canvas.width) p.x = 0;
        if (p.y < 0) p.y = this.canvas.height;
        if (p.y > this.canvas.height) p.y = 0;

        // Draw particle
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(0, 255, 170, ${p.opacity})`;
        this.ctx.fill();
      });

      // Draw connections
      for (let i = 0; i < this.particles.length; i++) {
        for (let j = i + 1; j < this.particles.length; j++) {
          const dx = this.particles[i].x - this.particles[j].x;
          const dy = this.particles[i].y - this.particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 150) {
            this.ctx.beginPath();
            this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
            this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
            this.ctx.strokeStyle = `rgba(0, 255, 170, ${0.05 * (1 - dist / 150)})`;
            this.ctx.lineWidth = 0.5;
            this.ctx.stroke();
          }
        }
      }

      this.animationId = requestAnimationFrame(() => this.animate());
    },

    destroy() {
      if (this.animationId) {
        cancelAnimationFrame(this.animationId);
      }
    }
  };

  // ==========================================================================
  // CONTACT FORM
  // ==========================================================================

  const ContactForm = {
    form: null,
    statusEl: null,
    submitBtn: null,

    init() {
      this.form = $('contact-form');
      this.statusEl = $('form-status');
      if (!this.form) return;

      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    },

    async handleSubmit(e) {
      e.preventDefault();

      this.submitBtn = this.form.querySelector('.form-submit');
      this.submitBtn.disabled = true;
      this.submitBtn.classList.add('loading');
      this.clearFieldErrors();

      const formData = new FormData(this.form);
      const payload = {
        name: formData.get('name') || '',
        email: formData.get('email') || '',
        subject: formData.get('subject') || '',
        message: formData.get('message') || '',
        website: formData.get('website') || '', // honeypot
      };

      try {
        const response = await fetch(`${API_BASE}/api/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok && data.success) {
          this.showStatus('Your message has been received! Thank you for reaching out.', 'success');
          this.form.reset();
        } else if (response.status === 400 && data.errors) {
          this.handleValidationErrors(data.errors);
        } else if (response.status === 429) {
          this.showStatus('Too many requests. Please wait a moment and try again.', 'error');
        } else {
          this.showStatus(data.message || 'Something went wrong. Please try again later.', 'error');
        }
      } catch (error) {
        console.error('[ContactForm] Network error:', error);
        this.showStatus('Network error. Please check your connection and try again.', 'error');
      } finally {
        this.submitBtn.disabled = false;
        this.submitBtn.classList.remove('loading');
      }
    },

    handleValidationErrors(errors) {
      // Show first error as main status
      const firstError = errors[0];
      this.showStatus(firstError.message, 'error');

      // Attach error messages to individual fields
      errors.forEach(err => {
        const input = this.form.querySelector(`[name="${err.field}"]`);
        if (input) {
          input.classList.add('input-error');
          input.setAttribute('aria-invalid', 'true');
          input.setAttribute('aria-describedby', `${err.field}-error`);

          // Create or update error message element
          let errorEl = document.getElementById(`${err.field}-error`);
          if (!errorEl) {
            errorEl = document.createElement('span');
            errorEl.id = `${err.field}-error`;
            errorEl.className = 'field-error';
            errorEl.setAttribute('role', 'alert');
            input.parentNode.appendChild(errorEl);
          }
          errorEl.textContent = err.message;
        }
      });
    },

    clearFieldErrors() {
      this.form.querySelectorAll('.input-error').forEach(input => {
        input.classList.remove('input-error');
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      });
      this.form.querySelectorAll('.field-error').forEach(el => el.remove());
    },

    showStatus(message, type) {
      this.statusEl.textContent = message;
      this.statusEl.className = `form-status ${type}`;

      setTimeout(() => {
        this.statusEl.textContent = '';
        this.statusEl.className = 'form-status';
      }, 5000);
    }
  };

  // ==========================================================================
  // NAVIGATION
  // ==========================================================================

  const Navigation = {
    init() {
      // Smooth scroll for anchor links
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
          e.preventDefault();
          const target = document.querySelector(anchor.getAttribute('href'));
          if (target) {
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
              top: offsetPosition,
              behavior: 'smooth'
            });
          }
        });
      });

      // Update active link on scroll
      window.addEventListener('scroll', debounce(() => {
        this.updateActiveLink();
      }, 100));
    },

    updateActiveLink() {
      const sections = document.querySelectorAll('.section');
      const scrollPos = window.scrollY + 100;

      sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');

        if (scrollPos >= top && scrollPos < top + height) {
          document.querySelectorAll('.hero-link').forEach(link => {
            link.style.opacity = link.getAttribute('href') === `#${id}` ? '1' : '0.7';
          });
        }
      });
    },

    // Add hover highlight to navigation links
    initHoverHighlights() {
      const navLinks = document.querySelectorAll('.hero-link, .nav-link');

      navLinks.forEach(link => {
        link.addEventListener('mouseenter', () => {
          link.style.transition = 'color 0.2s ease, border-color 0.2s ease';
        });

        link.addEventListener('mouseleave', () => {
          link.style.transition = 'color 0.3s ease-out';
        });
      });
    }
  };

  // ==========================================================================
  // TERMINAL WINDOW ANIMATION
  // ==========================================================================

  function animateTerminalWindow() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const terminalWindow = document.querySelector('.terminal-window');
    if (!terminalWindow) return;

    const terminalLines = terminalWindow.querySelectorAll('.terminal-line');

    if (prefersReducedMotion) {
      terminalWindow.classList.add('visible');
      terminalLines.forEach(line => line.classList.add('visible'));
      return;
    }

    // Animate window entrance
    setTimeout(() => {
      terminalWindow.classList.add('visible');
    }, 800);

    // Animate lines with stagger
    terminalLines.forEach((line, index) => {
      setTimeout(() => {
        line.classList.add('visible');
      }, 1000 + index * 120);
    });
  }

  // ==========================================================================
  // INITIALIZATION
  // ==========================================================================

  function init() {
    TypingEffect.init();
    ProjectsRenderer.init();
    SkillsRenderer.init();
    EducationRenderer.init();
    JourneyRenderer.init();
    ScrollAnimations.init();
    BackgroundCanvas.init();
    ContactForm.init();
    Navigation.init();
    Navigation.initHoverHighlights();

    // Page-load entrance animation for hero elements
    const heroElements = document.querySelectorAll(
      '.hero-terminal-line, .hero-title, .hero-subtitle, .hero-links, .hero-social'
    );
    heroElements.forEach((el, index) => {
      el.classList.add('reveal');
      el.style.animationDelay = `${index * 0.15}s`;
      el.style.animationFillMode = 'both';

      // Check for reduced motion
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setTimeout(() => {
          el.classList.add('visible');
        }, index * 150);
      } else {
        el.classList.add('visible');
      }
    });

    // Animate terminal window and its lines
    animateTerminalWindow();

    // Show hero section immediately
    setTimeout(() => {
      const hero = document.querySelector('.hero');
      if (hero) hero.classList.add('visible');
    }, 100);
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    BackgroundCanvas.destroy();
  });

})();