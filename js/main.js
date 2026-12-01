/* ═══════════════════════════════════════════════════════════════════════
   2Devs Game Studio — Interactive UI Controls (Tabs, Reel, Lightbox)
   ═══════════════════════════════════════════════════════════════════════ */

(() => {
  'use strict';

  // ─── LIGHTBOX DIALOG (light-dismiss-a-dialog) ────────────────────────
  const lightbox = document.getElementById('media-lightbox');
  const lightboxImg = document.getElementById('lightbox-image');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCloseBtn = document.getElementById('lightbox-close');

  function openLightbox({ src, title, caption, width, height }) {
    if (!lightbox || !lightboxImg || !lightboxTitle || !lightboxCaption) return;
    lightboxImg.src = src;
    lightboxImg.alt = title;
    if (width && height) {
      lightboxImg.width = width;
      lightboxImg.height = height;
    } else {
      lightboxImg.removeAttribute('width');
      lightboxImg.removeAttribute('height');
    }
    lightboxTitle.textContent = title;
    lightboxCaption.textContent = caption || '';
    lightbox.showModal();
  }

  if (lightbox) {
    if (lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener('click', () => lightbox.close());
    }

    // Fallback for browsers without declarative <dialog closedby="any"> support
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      lightbox.addEventListener('click', (event) => {
        if (event.target !== lightbox) return;

        const rect = lightbox.getBoundingClientRect();
        const isDialogContent = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );

        if (isDialogContent) return;
        lightbox.close();
      });
    }

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-lightbox-src]');
      if (!trigger) return;
      openLightbox({
        src: trigger.dataset.lightboxSrc,
        title: trigger.dataset.lightboxTitle || 'Gaming Lounge Simulator',
        caption: trigger.dataset.lightboxCaption || '',
        width: trigger.dataset.lightboxWidth ? Number(trigger.dataset.lightboxWidth) : undefined,
        height: trigger.dataset.lightboxHeight ? Number(trigger.dataset.lightboxHeight) : undefined
      });
    });
  }

  // ─── SHOP TERMINAL TABS (tabs guide: focusgroup + hidden="until-found") ─
  const tablist = document.querySelector('.terminal-tablist');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = Array.from(document.querySelectorAll('.terminal-panel[role="tabpanel"]'));
    const panelByTabId = new Map(
      panels.map((panel) => [panel.getAttribute('aria-labelledby'), panel])
    );
    const supportsFocusGroup = Object.hasOwn(HTMLElement.prototype, 'focusGroup');

    function selectTab(selectedTab, { scrollIntoView = true } = {}) {
      for (const tab of tabs) {
        const isSelected = tab === selectedTab;
        tab.ariaSelected = String(isSelected);
        tab.toggleAttribute('focusgroupstart', isSelected);
        if (!supportsFocusGroup) {
          tab.tabIndex = isSelected ? 0 : -1;
        }

        const panel = panelByTabId.get(tab.id);
        if (!panel) continue;

        if (isSelected) {
          panel.removeAttribute('hidden');
          panel.tabIndex = 0;
        } else {
          panel.hidden = 'until-found';
          panel.removeAttribute('tabindex');
        }
      }

      if (scrollIntoView) {
        selectedTab.scrollIntoView({
          block: 'nearest',
          inline: 'nearest',
          container: 'nearest'
        });
      }
    }

    if (!supportsFocusGroup) {
      const initial = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
      tabs.forEach((tab) => {
        tab.tabIndex = tab === initial ? 0 : -1;
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab));
      tab.addEventListener('focus', () => selectTab(tab));

      if (!supportsFocusGroup) {
        tab.addEventListener('keydown', (event) => {
          let nextIndex = null;
          if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
          else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
          else if (event.key === 'Home') nextIndex = 0;
          else if (event.key === 'End') nextIndex = tabs.length - 1;

          if (nextIndex !== null) {
            event.preventDefault();
            tabs[nextIndex].focus();
          }
        });
      }
    });

    panels.forEach((panel) => {
      panel.addEventListener('beforematch', () => {
        const matchingTab = tabs.find((t) => t.id === panel.getAttribute('aria-labelledby'));
        if (matchingTab) {
          selectTab(matchingTab);
        }
      });
    });
  }

  // ─── PAUSEABLE GENRE SIGN REEL (motion guide: WCAG 2.2.2) ─────────────
  const reelTrack = document.getElementById('reel-track');
  const reelToggle = document.getElementById('reel-toggle');
  if (reelTrack && reelToggle) {
    let isPaused = false;
    reelToggle.addEventListener('click', () => {
      isPaused = !isPaused;
      reelTrack.classList.toggle('is-paused', isPaused);
      reelToggle.textContent = isPaused ? 'Play Reel' : 'Pause Reel';
    });
  }

  // ─── THEME SWITCHER FOR DEDICATED GAME PAGE ───────────────────────────
  const timeButtons = Array.from(document.querySelectorAll('[data-time-btn]'));
  if (timeButtons.length > 0 && document.body.classList.contains('game-body')) {
    timeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.timeBtn || 'day';
        document.documentElement.dataset.time = mode;
        timeButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });
  }
})();
