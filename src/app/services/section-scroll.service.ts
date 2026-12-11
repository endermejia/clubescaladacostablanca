import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

/**
 * Scrolls to a section of the home page without writing a `#fragment`
 * in the address bar. When the user is on another route, it remembers the
 * target and lets the home component complete the scroll after rendering.
 */
@Injectable({
  providedIn: 'root',
})
export class SectionScrollService {
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly pendingSection = signal<string | null>(null);

  public scrollTo(sectionId: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (this.isHome()) {
      this.scrollToElement(sectionId, true);
      return;
    }

    this.pendingSection.set(sectionId);
    void this.router.navigate(['/']);
  }

  /** Called by the home component once its sections are in the DOM. */
  public flushPending(): void {
    const sectionId = this.pendingSection();
    if (!sectionId) {
      return;
    }

    this.pendingSection.set(null);
    this.scrollToElement(sectionId, false);
  }

  private isHome(): boolean {
    const path = this.router.url.split(/[?#]/)[0];
    return path === '' || path === '/';
  }

  private scrollToElement(sectionId: string, smooth: boolean): void {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const target = document.getElementById(sectionId);
        if (!target) {
          return;
        }
        target.scrollIntoView({
          behavior: smooth ? 'smooth' : 'auto',
          block: 'start',
        });
        this.keepAligned(target);
      });
    });
  }

  /**
   * Sections above the target (deferred blocks, async blog posts, images)
   * change height while we scroll, leaving the target out of place. Keep
   * correcting until the layout settles or the user takes over.
   */
  private keepAligned(target: HTMLElement): void {
    let cancelled = false;
    const cancel = () => {
      cancelled = true;
    };
    const events = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const;
    events.forEach((e) =>
      window.addEventListener(e, cancel, { once: true, passive: true }),
    );

    const start = performance.now();
    let stableSince = start;
    let lastTop = target.getBoundingClientRect().top;

    const tick = (now: number) => {
      if (cancelled || now - start > 4000) {
        finish();
        return;
      }
      const top = target.getBoundingClientRect().top;
      if (Math.abs(top - lastTop) > 1) {
        stableSince = now;
      }
      lastTop = top;
      // Smooth scroll is likely still moving; only correct once things settle.
      if (now - stableSince > 250) {
        if (Math.abs(top) > 2) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
          stableSince = now;
        } else if (now - stableSince > 600) {
          finish();
          return;
        }
      }
      requestAnimationFrame(tick);
    };

    const finish = () =>
      events.forEach((e) => window.removeEventListener(e, cancel));

    requestAnimationFrame(tick);
  }
}
