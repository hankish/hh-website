// Behaviour for content pages: the section menu that follows your scrolling, the
// Show Full Text toggles and the image viewer. Replaces lit-scroll-listener, lit-scroll-nav
// and the click handlers in content-item.

const SCROLL_OFFSET = -189; // same offset the old site used when jumping to a section

export function initPage() {
  const scroller = document.querySelector<HTMLElement>('main-wrapper');
  if (!scroller) return;

  initScrollNav(scroller);
  initExpandToggles();
  initDialogs();
}

function scrollToSection(scroller: HTMLElement, key: string, behavior: ScrollBehavior = 'smooth') {
  const target = scroller.querySelector<HTMLElement>(`[id="${CSS.escape(key)}"]`);
  if (!target) return;
  scroller.scrollTo({ top: target.offsetTop + SCROLL_OFFSET, left: 0, behavior });
}

function initScrollNav(scroller: HTMLElement) {
  const list = scroller.querySelector<HTMLElement>('item-list');
  const headings = Array.from(scroller.querySelectorAll<HTMLElement>('item-list > h2[id]'));
  if (!list || !headings.length) return;
  const keys = headings.map((h) => h.id);

  // Clicking a section in the menu scrolls to it instead of loading its URL.
  document.querySelectorAll<HTMLAnchorElement>('a[data-scroll-link]').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.shiftKey || e.ctrlKey || e.altKey) return; // let people open a new tab
      e.preventDefault();
      scrollToSection(scroller, a.dataset.scrollLink!);
    });
  });

  let active = -1;
  const setActive = (index: number) => {
    if (index === active) return;
    active = index;
    document.querySelectorAll('scroll-nav').forEach((nav) => {
      nav.querySelectorAll('li').forEach((li, i) => li.classList.toggle('selected', i === index));
    });
  };

  const onScroll = () => {
    const { scrollTop, scrollHeight, offsetHeight } = scroller;
    let index = 0;
    if (scrollTop < 50) {
      index = 0; // at the top
    } else if (scrollTop + 50 + offsetHeight > scrollHeight) {
      index = keys.length - 1; // at the bottom
    } else {
      // A section becomes current once its heading passes 40% of the way down the view.
      const line = scrollTop + offsetHeight * 0.4;
      headings.forEach((h, i) => { if (line > h.offsetTop) index = i; });
    }
    setActive(index);
  };
  scroller.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // A section's own URL opens the page scrolled to it.
  const start = list.dataset.scrollTo;
  if (start) requestAnimationFrame(() => scrollToSection(scroller, start));
}

function initExpandToggles() {
  document.querySelectorAll<HTMLButtonElement>('[data-expand-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const body = button.closest('.body');
      const expanded = !body?.classList.contains('expanded');
      body?.classList.toggle('expanded', expanded);
      button.setAttribute('aria-expanded', String(expanded));
    });
  });
}

function initDialogs() {
  document.querySelectorAll<HTMLElement>('[data-open-dialog]').forEach((opener) => {
    opener.addEventListener('click', (e) => {
      e.preventDefault();
      const dialog = document.getElementById(opener.dataset.openDialog!) as HTMLDialogElement | null;
      dialog?.showModal();
    });
  });

  document.querySelectorAll<HTMLDialogElement>('dialog[data-image-dialog]').forEach((dialog) => {
    dialog.querySelector('[data-close-dialog]')?.addEventListener('click', () => dialog.close());
    // Clicking the dark area around an image closes the viewer.
    dialog.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t === dialog || t.tagName === 'IMAGE-WRAPPER') dialog.close();
    });

    const strip = dialog.querySelector<HTMLElement>('image-strip');
    const slides = Array.from(dialog.querySelectorAll<HTMLElement>('image-wrapper'));
    if (!strip || slides.length < 2) return;

    const dots = Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-carousel-to]'));
    const prev = dialog.querySelector<HTMLButtonElement>('.arrow.prev');
    const next = dialog.querySelector<HTMLButtonElement>('.arrow.next');
    const current = () => Math.round(strip.scrollLeft / strip.clientWidth);
    const go = (i: number) => {
      const index = Math.max(0, Math.min(slides.length - 1, i));
      strip.scrollTo({ left: index * strip.clientWidth, behavior: 'smooth' });
    };
    const update = () => {
      const i = current();
      dots.forEach((d, n) => d.setAttribute('aria-current', String(n === i)));
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === slides.length - 1;
    };

    dialog.querySelectorAll<HTMLButtonElement>('[data-carousel-step]').forEach((b) =>
      b.addEventListener('click', () => go(current() + Number(b.dataset.carouselStep))));
    dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.carouselTo))));
    strip.addEventListener('scroll', update, { passive: true });
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(current() - 1);
      if (e.key === 'ArrowRight') go(current() + 1);
    });
    dialog.addEventListener('close', () => { strip.scrollLeft = 0; update(); });
    update();
  });
}
