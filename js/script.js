/* ==========================================================================
   Minimalist Academic Portfolio — Vanilla JavaScript
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Light / Dark Theme Toggle
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('theme-toggle');
  const rootEl = document.documentElement;

  function applyTheme(theme) {
    rootEl.setAttribute('data-theme', theme);
    if (themeToggle) {
      const nextLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      themeToggle.setAttribute('aria-label', nextLabel);
      themeToggle.setAttribute('title', nextLabel);
    }
  }

  const initialTheme = rootEl.getAttribute('data-theme') || 'light';
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const current = rootEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {
        // Ignore storage errors in restricted environments
      }
      if (!window.name || window.name.indexOf('theme:') === 0) {
        window.name = 'theme:' + next;
      }
    });
  }

  if (window.matchMedia) {
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    colorSchemeQuery.addEventListener('change', function (event) {
      try {
        if (!localStorage.getItem('theme')) {
          applyTheme(event.matches ? 'dark' : 'light');
        }
      } catch (e) {
        applyTheme(event.matches ? 'dark' : 'light');
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  function setMenuOpen(isOpen) {
    if (!mainNav || !menuToggle) return;
    mainNav.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function () {
      const isOpen = mainNav.classList.contains('open');
      setMenuOpen(!isOpen);
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Active Section Highlighting on Scroll
     ------------------------------------------------------------------------ */
  const sections = Array.from(document.querySelectorAll('.content-section[id]'));

  function setActiveNav(sectionId) {
    navLinks.forEach(function (link) {
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#')) return;
      const targetId = href.slice(1);
      link.classList.toggle('active', targetId === sectionId);
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-20% 0px -65% 0px',
        threshold: 0,
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     5. Website-Wide Client-Side Search
     ------------------------------------------------------------------------ */
  const searchToggle = document.getElementById('search-toggle');
  const searchOverlay = document.getElementById('search-overlay');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const searchClose = document.getElementById('search-close');

  let selectedIndex = -1;
  let lastFocusedEl = null;

  function normalizeText(str) {
    return (str || '').replace(/\s+/g, ' ').trim();
  }

  function buildSearchIndex() {
    const items = [];

    // Index individual publications
    document.querySelectorAll('.pub-item').forEach(function (el) {
      const titleEl = el.querySelector('.pub-title');
      const authorsEl = el.querySelector('.pub-authors');
      const venueEl = el.querySelector('.pub-venue');
      items.push({
        id: el.id || 'publications',
        section: 'Publications',
        title: normalizeText(titleEl ? titleEl.textContent : ''),
        text: normalizeText(
          (authorsEl ? authorsEl.textContent : '') + ' ' + (venueEl ? venueEl.textContent : '')
        ),
        element: el,
      });
    });

    // Index individual experience & project entries
    document.querySelectorAll('.entry').forEach(function (el) {
      const parentSection = el.closest('.content-section');
      const sectionTitle = parentSection
        ? parentSection.getAttribute('data-section-title') || 'Content'
        : 'Content';
      const titleEl = el.querySelector('.entry-title');
      const clone = el.cloneNode(true);
      const cloneTitle = clone.querySelector('.entry-title');
      if (cloneTitle) cloneTitle.remove();

      items.push({
        id: el.id || (parentSection ? parentSection.id : 'main-content'),
        section: sectionTitle,
        title: normalizeText(titleEl ? titleEl.textContent : sectionTitle),
        text: normalizeText(clone.textContent),
        element: el,
      });
    });

    // Index remaining sections that don't have granular .pub-item / .entry children
    sections.forEach(function (section) {
      if (section.querySelector('.pub-item, .entry')) return;
      const sectionTitle = section.getAttribute('data-section-title') || section.id;
      const clone = section.cloneNode(true);
      const heading = clone.querySelector('h2');
      if (heading) heading.remove();

      items.push({
        id: section.id,
        section: sectionTitle,
        title: sectionTitle,
        text: normalizeText(clone.textContent),
        element: section,
      });
    });

    return items;
  }

  const searchIndex = buildSearchIndex();

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlightMatches(text, query) {
    if (!query) return escapeHtml(text);
    const terms = query.trim().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return escapeHtml(text);

    const pattern = new RegExp('(' + terms.map(escapeRegExp).join('|') + ')', 'gi');
    return escapeHtml(text).replace(pattern, '<mark>$1</mark>');
  }

  function createSnippet(text, query, maxLen) {
    const clean = normalizeText(text);
    if (clean.length <= maxLen) return clean;

    const lower = clean.toLowerCase();
    const firstTerm = query.trim().toLowerCase().split(/\s+/)[0] || '';
    const idx = firstTerm ? lower.indexOf(firstTerm) : -1;

    if (idx === -1 || idx < 40) {
      return clean.slice(0, maxLen) + '...';
    }

    const start = Math.max(0, idx - 35);
    const end = Math.min(clean.length, start + maxLen);
    return (start > 0 ? '...' : '') + clean.slice(start, end) + (end < clean.length ? '...' : '');
  }

  function navigateToResult(item) {
    closeSearch();
    if (!item || !item.element) return;

    item.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    item.element.classList.add('target-flash');
    window.setTimeout(function () {
      item.element.classList.remove('target-flash');
    }, 1200);
  }

  function renderResults(query) {
    if (!searchResults) return;
    selectedIndex = -1;

    const trimmed = query.trim();
    if (!trimmed) {
      searchResults.innerHTML =
        '<p class="search-hint">Type a keyword (e.g., MAARS, EMSOFT, AURIX, LABCAR, NPTEL) to search across all sections.</p>';
      return;
    }

    const terms = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = searchIndex.filter(function (item) {
      const haystack = (item.section + ' ' + item.title + ' ' + item.text).toLowerCase();
      return terms.every(function (term) {
        return haystack.indexOf(term) !== -1;
      });
    });

    if (matches.length === 0) {
      searchResults.innerHTML =
        '<p class="search-empty">No matching content found for "' +
        escapeHtml(trimmed) +
        '". Try another keyword such as scheduling, HiL, ICCPS, or Python.</p>';
      return;
    }

    searchResults.innerHTML = '';
    matches.forEach(function (item, idx) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-result-item';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', 'false');
      btn.dataset.index = String(idx);

      const snippet = createSnippet(item.text, trimmed, 150);
      btn.innerHTML =
        '<span class="search-result-section">' +
        escapeHtml(item.section) +
        '</span>' +
        '<span class="search-result-title">' +
        highlightMatches(item.title, trimmed) +
        '</span>' +
        (snippet
          ? '<span class="search-result-snippet">' + highlightMatches(snippet, trimmed) + '</span>'
          : '');

      btn.addEventListener('click', function () {
        navigateToResult(item);
      });

      searchResults.appendChild(btn);
    });
  }

  function updateSelectedResult(newIndex) {
    if (!searchResults) return;
    const resultBtns = Array.from(searchResults.querySelectorAll('.search-result-item'));
    if (resultBtns.length === 0) return;

    if (newIndex < 0) newIndex = resultBtns.length - 1;
    if (newIndex >= resultBtns.length) newIndex = 0;

    selectedIndex = newIndex;
    resultBtns.forEach(function (btn, idx) {
      const isSelected = idx === selectedIndex;
      btn.classList.toggle('selected', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
      if (isSelected) {
        btn.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function openSearch() {
    if (!searchOverlay || !searchInput) return;
    lastFocusedEl = document.activeElement;
    searchOverlay.hidden = false;
    if (searchToggle) searchToggle.setAttribute('aria-expanded', 'true');
    setMenuOpen(false);
    searchInput.focus();
    searchInput.select();
  }

  function closeSearch() {
    if (!searchOverlay) return;
    searchOverlay.hidden = true;
    if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  if (searchToggle) {
    searchToggle.addEventListener('click', openSearch);
  }

  if (searchClose) {
    searchClose.addEventListener('click', closeSearch);
  }

  if (searchOverlay) {
    searchOverlay.addEventListener('click', function (event) {
      if (event.target === searchOverlay) {
        closeSearch();
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      renderResults(searchInput.value);
    });

    searchInput.addEventListener('keydown', function (event) {
      const resultBtns = searchResults
        ? Array.from(searchResults.querySelectorAll('.search-result-item'))
        : [];

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        updateSelectedResult(selectedIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        updateSelectedResult(selectedIndex - 1);
      } else if (event.key === 'Enter' && resultBtns.length > 0) {
        event.preventDefault();
        const targetBtn = selectedIndex >= 0 ? resultBtns[selectedIndex] : resultBtns[0];
        if (targetBtn) targetBtn.click();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (mediaModal && !mediaModal.hidden) {
        closeMediaModal();
      } else if (searchOverlay && !searchOverlay.hidden) {
        closeSearch();
      } else if (mainNav && mainNav.classList.contains('open')) {
        setMenuOpen(false);
      }
      return;
    }

    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearch();
    } else if (!isTyping && event.key === '/') {
      event.preventDefault();
      openSearch();
    }
  });

  /* ------------------------------------------------------------------------
     6. Inline Publication Search Filter
     ------------------------------------------------------------------------ */
  const pubSearchInput = document.getElementById('pub-search-input');
  const pubSearchClear = document.getElementById('pub-search-clear');
  const pubCount = document.getElementById('pub-count');
  const pubEmpty = document.getElementById('pub-search-empty');
  const pubGroups = Array.from(document.querySelectorAll('.pub-group'));
  const pubItems = Array.from(document.querySelectorAll('.pub-item'));

  function filterPublications(query) {
    const trimmed = query.trim();
    const terms = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
    let visibleCount = 0;

    pubItems.forEach(function (item) {
      const text = normalizeText(item.textContent).toLowerCase();
      const isMatch = terms.length === 0 || terms.every(function (t) {
        return text.indexOf(t) !== -1;
      });
      item.hidden = !isMatch;
      if (isMatch) visibleCount += 1;
    });

    pubGroups.forEach(function (group) {
      const hasVisible = Array.from(group.querySelectorAll('.pub-item')).some(function (item) {
        return !item.hidden;
      });
      group.hidden = !hasVisible;
    });

    if (pubCount) {
      pubCount.textContent =
        trimmed === ''
          ? pubItems.length + ' entries'
          : visibleCount + ' of ' + pubItems.length + ' entries';
    }
    if (pubSearchClear) {
      pubSearchClear.hidden = trimmed === '';
    }
    if (pubEmpty) {
      pubEmpty.hidden = visibleCount > 0;
    }
  }

  if (pubSearchInput && pubItems.length > 0) {
    pubSearchInput.addEventListener('input', function () {
      filterPublications(pubSearchInput.value);
    });

    if (pubSearchClear) {
      pubSearchClear.addEventListener('click', function () {
        pubSearchInput.value = '';
        filterPublications('');
        pubSearchInput.focus();
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Media Lightbox Modal (Projects, Posters & Presentations, Arka's Diary)
     ------------------------------------------------------------------------ */
  const mediaModal = document.getElementById('media-modal');
  const mediaModalKicker = document.getElementById('media-modal-kicker');
  const mediaModalTitle = document.getElementById('media-modal-title');
  const mediaModalBody = document.getElementById('media-modal-body');
  const mediaModalCaption = document.getElementById('media-modal-caption');
  const mediaModalClose = document.getElementById('media-modal-close');
  const mediaTriggers = Array.from(document.querySelectorAll('.media-thumb, .album-slide'));

  let lastMediaTrigger = null;

  function openMediaModal(trigger) {
    if (!mediaModal || !mediaModalBody) return;
    lastMediaTrigger = trigger;

    const type = trigger.getAttribute('data-media-type') || 'photo';
    const src = (trigger.getAttribute('data-media-src') || '').trim();
    const kicker = trigger.getAttribute('data-media-kicker') || 'Preview';
    const title = trigger.getAttribute('data-media-title') || 'Media Preview';
    const caption = trigger.getAttribute('data-media-caption') || '';

    if (mediaModalKicker) mediaModalKicker.textContent = kicker;
    if (mediaModalTitle) mediaModalTitle.textContent = title;
    if (mediaModalCaption) {
      mediaModalCaption.textContent = caption;
      mediaModalCaption.hidden = caption === '';
    }

    mediaModalBody.innerHTML = '';

    function getYouTubeId(url) {
      try {
        const parsed = new URL(url);
        if (parsed.hostname.includes('youtu.be')) {
          return parsed.pathname.replace('/', '').split('/')[0];
        }
        if (parsed.hostname.includes('youtube.com')) {
          if (parsed.pathname.startsWith('/embed/')) {
            return parsed.pathname.split('/embed/')[1].split('/')[0];
          }
          return parsed.searchParams.get('v');
        }
      } catch (e) {}
      return null;
    }

    if (src) {
      const ytId = getYouTubeId(src);
      const isPdf = type === 'pdf' || src.toLowerCase().endsWith('.pdf');

      if (ytId) {
        if (window.location.protocol === 'file:') {
          const box = document.createElement('div');
          box.className = 'media-placeholder-box';

          const thumb = document.createElement('img');
          thumb.src = 'https://img.youtube.com/vi/' + ytId + '/hqdefault.jpg';
          thumb.alt = title;
          thumb.className = 'yt-fallback-thumb';

          const note = document.createElement('p');
          note.textContent =
            'YouTube disables embedded playback when opened directly from disk (file://). Open on YouTube below, or serve over http://localhost / GitHub Pages for inline playback.';

          const watchBtn = document.createElement('a');
          watchBtn.href = src;
          watchBtn.target = '_blank';
          watchBtn.rel = 'noopener noreferrer';
          watchBtn.className = 'cv-button';
          watchBtn.textContent = 'Watch Video on YouTube ↗';

          box.appendChild(thumb);
          box.appendChild(note);
          box.appendChild(watchBtn);
          mediaModalBody.appendChild(box);
        } else {
          const wrap = document.createElement('div');
          wrap.className = 'media-embed-wrap';
          const iframe = document.createElement('iframe');
          iframe.src = 'https://www.youtube.com/embed/' + ytId + '?rel=0';
          iframe.title = title;
          iframe.referrerPolicy = 'strict-origin-when-cross-origin';
          iframe.allow =
            'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
          iframe.allowFullscreen = true;
          wrap.appendChild(iframe);
          mediaModalBody.appendChild(wrap);

          const extRow = document.createElement('div');
          extRow.className = 'media-external-row';
          const extLink = document.createElement('a');
          extLink.href = src;
          extLink.target = '_blank';
          extLink.rel = 'noopener noreferrer';
          extLink.textContent = 'Open video on YouTube ↗';
          extRow.appendChild(extLink);
          mediaModalBody.appendChild(extRow);
        }
      } else if (isPdf) {
        const pdfFrame = document.createElement('iframe');
        pdfFrame.className = 'media-pdf-frame';
        pdfFrame.src = src;
        pdfFrame.title = title;
        mediaModalBody.appendChild(pdfFrame);

        const extRow = document.createElement('div');
        extRow.className = 'media-external-row';
        const extLink = document.createElement('a');
        extLink.href = src;
        extLink.target = '_blank';
        extLink.rel = 'noopener noreferrer';
        extLink.textContent = 'Open PDF in new tab ↗';
        extRow.appendChild(extLink);
        mediaModalBody.appendChild(extRow);
      } else if (type === 'video' || type === 'vlog') {
        const video = document.createElement('video');
        video.src = src;
        video.controls = true;
        video.preload = 'metadata';
        mediaModalBody.appendChild(video);
      } else {
        const img = document.createElement('img');
        img.src = src;
        img.alt = title;
        mediaModalBody.appendChild(img);
      }
    } else {
      const box = document.createElement('div');
      box.className = 'media-placeholder-box';
      const isVideo = type === 'video' || type === 'vlog';
      const strong = document.createElement('strong');
      strong.textContent = isVideo ? 'Video Placeholder Ready' : 'Image / Poster Placeholder Ready';

      const desc = document.createElement('p');
      desc.textContent = isVideo
        ? 'Add your .mp4 or .webm file to assets/ and set data-media-src on this item to play it here.'
        : 'Add your .jpg or .png file to assets/ and set data-media-src on this item to display it here.';

      box.appendChild(strong);
      box.appendChild(desc);
      mediaModalBody.appendChild(box);
    }

    mediaModal.hidden = false;
    if (mediaModalClose) mediaModalClose.focus();
  }

  function closeMediaModal() {
    if (!mediaModal) return;
    mediaModal.hidden = true;
    if (mediaModalBody) mediaModalBody.innerHTML = '';
    if (lastMediaTrigger && typeof lastMediaTrigger.focus === 'function') {
      lastMediaTrigger.focus();
    }
  }

  if (mediaTriggers.length > 0 && mediaModal) {
    mediaTriggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        openMediaModal(btn);
      });
    });

    if (mediaModalClose) {
      mediaModalClose.addEventListener('click', closeMediaModal);
    }

    mediaModal.addEventListener('click', function (event) {
      if (event.target === mediaModal) {
        closeMediaModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Sliding Photo Albums (Arka's Diary — supports multiple per page)
     ------------------------------------------------------------------------ */
  const albumSliders = Array.from(document.querySelectorAll('.album-slider'));

  albumSliders.forEach(function (slider) {
    const track = slider.querySelector('.album-track');
    const prevBtn = slider.querySelector('.album-prev');
    const nextBtn = slider.querySelector('.album-next');
    const counterEl = slider.querySelector('.album-counter');
    const dotsWrap = slider.querySelector('.album-dots');
    if (!track) return;

    const slides = Array.from(track.querySelectorAll('.album-slide'));
    let currentSlide = 0;

    function goToSlide(index) {
      if (slides.length === 0) return;
      currentSlide = (index + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + currentSlide * 100 + '%)';

      if (counterEl) {
        counterEl.textContent = currentSlide + 1 + ' / ' + slides.length;
      }

      if (dotsWrap) {
        Array.from(dotsWrap.querySelectorAll('.album-dot')).forEach(function (dot, idx) {
          dot.classList.toggle('active', idx === currentSlide);
          dot.setAttribute('aria-current', idx === currentSlide ? 'true' : 'false');
        });
      }
    }

    if (dotsWrap) {
      slides.forEach(function (_, idx) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'album-dot' + (idx === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Go to photo ' + (idx + 1));
        dot.addEventListener('click', function () {
          goToSlide(idx);
        });
        dotsWrap.appendChild(dot);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToSlide(currentSlide - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goToSlide(currentSlide + 1);
      });
    }

    goToSlide(0);
  });
})();
