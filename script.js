(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
    document.documentElement.classList.add('js-ready');
  }

  /* 1. Dark / Light Theme Toggle */
  var themeToggle = document.getElementById('theme-toggle');
  var root = document.documentElement;

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      var isDark = theme === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );
      var label = themeToggle.querySelector('.theme-label');
      if (label) {
        label.textContent = isDark ? 'Light' : 'Dark';
      }
    }
  }

  applyTheme(root.getAttribute('data-theme') || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {
        // Ignore storage errors
      }
    });
  }

  /* 2. Typing Effect for Course Title */
  var typedEl = document.getElementById('typed-title');

  if (typedEl) {
    var fullText = typedEl.getAttribute('data-text') || typedEl.textContent.trim();

    if (prefersReducedMotion) {
      typedEl.textContent = fullText;
    } else {
      typedEl.textContent = '';
      var index = 0;

      function typeNextChar() {
        if (index < fullText.length) {
          typedEl.textContent += fullText.charAt(index);
          index += 1;
          window.setTimeout(typeNextChar, 38);
        }
      }

      window.setTimeout(typeNextChar, 220);
    }
  }

  /* 3. Smooth Scrolling for Anchor Links */
  var anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
      var targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;
      var target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    });
  });

  /* 4. Reveal Bio Data Rows on Scroll */
  var revealRows = document.querySelectorAll('.reveal-row');

  if (revealRows.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealRows.forEach(function (row) {
        row.classList.add('is-visible');
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var row = entry.target;
              var delayIndex = Number(row.getAttribute('data-reveal-index') || 0);
              row.style.transitionDelay = delayIndex * 50 + 'ms';
              row.classList.add('is-visible');
              obs.unobserve(row);
            }
          });
        },
        {
          threshold: 0.1,
          rootMargin: '0px 0px -24px 0px'
        }
      );

      revealRows.forEach(function (row, idx) {
        row.setAttribute('data-reveal-index', String(idx));
        observer.observe(row);
      });
    }
  }

  /* 5. Scroll Progress Bar & Active Nav Highlight */
  var progressBar = document.getElementById('scroll-progress');
  var navLinks = document.querySelectorAll('.nav-link[data-nav]');
  var bioSection = document.getElementById('bio-data');

  function updateScrollState() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = pct + '%';
    }

    if (bioSection && navLinks.length > 0) {
      var bioTop = bioSection.getBoundingClientRect().top;
      var activeId = bioTop <= window.innerHeight * 0.4 ? 'bio-data' : 'hero';
      navLinks.forEach(function (item) {
        item.classList.toggle('is-active', item.getAttribute('data-nav') === activeId);
      });
    }
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  /* 6. Toast Helper */
  var toastEl = document.getElementById('status-toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.hidden = true;
    }, 2200);
  }

  /* 7. Copy to Clipboard Buttons */
  var copyButtons = document.querySelectorAll('.copy-btn[data-copy]');
  copyButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy');
      if (!value) return;

      function markCopied() {
        var textSpan = btn.querySelector('.copy-text');
        btn.classList.add('is-copied');
        if (textSpan) textSpan.textContent = 'Copied';
        showToast('Copied to clipboard');
        window.setTimeout(function () {
          btn.classList.remove('is-copied');
          if (textSpan) textSpan.textContent = 'Copy';
        }, 1800);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(markCopied).catch(function () {
          fallbackCopy(value, markCopied);
        });
      } else {
        fallbackCopy(value, markCopied);
      }
    });
  });

  function fallbackCopy(text, onDone) {
    var input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
      onDone();
    } catch (e) {
      // Ignore copy failure
    }
    document.body.removeChild(input);
  }

  /* 8. Print Profile Button */
  var printBtn = document.getElementById('print-profile-btn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  /* 9. Resume Viewer Modal (View Resume -> Download Resume / Back to Profile) */
  var viewResumeBtn = document.getElementById('view-resume-btn');
  var resumeModal = document.getElementById('resume-modal');
  var resumeIframe = document.getElementById('resume-iframe');
  var backToProfileBtn = document.getElementById('back-to-profile-btn');
  var downloadResumeBtn = document.getElementById('download-resume-btn');
  var closeTriggers = document.querySelectorAll('[data-close-resume]');

  function openResumeModal(event) {
    if (!resumeModal || !resumeIframe) return;
    if (event) event.preventDefault();

    if (!resumeIframe.getAttribute('src')) {
      resumeIframe.setAttribute('src', 'resume.pdf#view=FitH');
    }
    resumeModal.hidden = false;
    document.body.classList.add('modal-open');
    if (backToProfileBtn) {
      backToProfileBtn.focus();
    }
  }

  function closeResumeModal() {
    if (!resumeModal) return;
    resumeModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (viewResumeBtn) {
      viewResumeBtn.focus();
    }
  }

  if (viewResumeBtn && resumeModal) {
    viewResumeBtn.addEventListener('click', openResumeModal);
  }

  closeTriggers.forEach(function (el) {
    el.addEventListener('click', closeResumeModal);
  });

  if (downloadResumeBtn) {
    downloadResumeBtn.addEventListener('click', function (event) {
      if (window.fetch && window.Blob && window.URL) {
        event.preventDefault();
        fetch('resume.pdf')
          .then(function (res) {
            if (!res.ok) throw new Error('Download failed');
            return res.blob();
          })
          .then(function (blob) {
            var blobUrl = URL.createObjectURL(blob);
            var tempLink = document.createElement('a');
            tempLink.href = blobUrl;
            tempLink.download = 'Abhishek_Hadapad_Resume.pdf';
            document.body.appendChild(tempLink);
            tempLink.click();
            document.body.removeChild(tempLink);
            window.setTimeout(function () {
              URL.revokeObjectURL(blobUrl);
            }, 1000);
            showToast('Downloading resume...');
          })
          .catch(function () {
            window.location.href = 'resume.pdf';
          });
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && resumeModal && !resumeModal.hidden) {
      closeResumeModal();
    }
  });
})();
