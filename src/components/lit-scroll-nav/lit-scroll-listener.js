/**
 * Watches a scrolling element and works out which of a list of items is "active": the first at
 * the top, the last at the bottom, otherwise the last one above 40% of the visible height.
 * It fires `scroll-items-changed` on the scrolling element whenever the active item changes.
 *
 * The items can live in a different tree from the scrolling element (light DOM content inside a
 * shadow DOM scroller), so their positions are measured with getBoundingClientRect.
 */
export class LitScrollListener {
  constructor(
    scrollingElement, // the element that scrolls
    scrollItems, // an array of objects representing the scrollable items
    searchRoot = scrollingElement, // where to look for the item elements
    scrollItemIdKey = 'key', // which key in the scrollItems is the element id
  ) {
    this.activeIndex = 0;
    this.scrollingElement = scrollingElement;
    this.scrollItems = scrollItems;
    this.searchRoot = searchRoot;
    this.scrollItemIdKey = scrollItemIdKey;

    this.scrollEvent = this.scrollEvent.bind(this);
    this.scrollingElement.addEventListener('scroll', this.scrollEvent, { passive: true });
  }

  unregister() {
    this.scrollingElement.removeEventListener('scroll', this.scrollEvent);
  }

  get activeItem() {
    return this.scrollItems[this.activeIndex];
  }

  // The distance from the top of the scrolling content to the given item's element
  offsetTopOf(item) {
    const element = this.searchRoot.querySelector(`#${CSS.escape(item[this.scrollItemIdKey])}`);
    if (!element) return -1;

    return element.getBoundingClientRect().top
      - this.scrollingElement.getBoundingClientRect().top
      + this.scrollingElement.scrollTop;
  }

  scrollEvent() {
    const { scrollTop, scrollHeight, offsetHeight } = this.scrollingElement;
    let newActiveIndex = 0;

    if (scrollTop < 50) {
      // We're at the top, so select the first item no matter what
      newActiveIndex = 0;
    } else if ((scrollTop + 50 + offsetHeight) > scrollHeight) {
      // We're at the bottom, so select the last item no matter what
      newActiveIndex = this.scrollItems.length - 1;
    } else {
      // We're somewhere in the middle, so activate the last item above 40% of the visible height
      const activeOffsetTop = scrollTop + (offsetHeight * 0.4);

      this.scrollItems.forEach((item, index) => {
        if (activeOffsetTop > this.offsetTopOf(item)) newActiveIndex = index;
      });
    }

    if (newActiveIndex !== this.activeIndex) {
      this.activeIndex = newActiveIndex;

      this.scrollingElement.dispatchEvent(new CustomEvent('scroll-items-changed', {
        detail: { activeItem: this.activeItem },
      }));
    }
  }
}
