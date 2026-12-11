import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { NgOptimizedImage, isPlatformBrowser } from '@angular/common';
import {
  LanguageService,
  SUPPORTED_LANGUAGES,
} from './services/language.service';
import { getThumbnailPath, handleImageError } from './utils/image-utils';
import { SectionScrollService } from './services/section-scroll.service';

@Component({
  selector: 'app-root',
  template: `
    <a class="skip-link" href="#contenido" (click)="onSkipLink($event)">{{
      'general.skip' | translate
    }}</a>

    <!-- Navigation -->
    <nav
      class="navbar navbar-expand-xl"
      [class.scrolled]="isScrolled"
      aria-label="Navegación principal"
    >
      <div class="container">
        <a
          class="navbar-brand"
          routerLink="/"
          aria-label="Ir a la página de inicio"
        >
          <img
            [ngSrc]="getThumbnailPath('assets/logo.webp')"
            alt="Club Escalada Costa Blanca"
            width="46"
            height="46"
            priority
            fetchpriority="high"
            (error)="onImageError($event, 'assets/logo.webp')"
          />
          <span class="brand-lockup">
            <span class="brand-kicker">Club de Escalada</span>
            <span class="brand-name">Costa Blanca</span>
          </span>
        </a>

        <button
          class="navbar-toggler"
          type="button"
          (click)="toggleMenu()"
          aria-controls="navbarNav"
          [attr.aria-expanded]="menuOpen()"
          [attr.aria-label]="
            (menuOpen() ? 'Cerrar menú' : 'Abrir menú') + ' de navegación'
          "
        >
          <i
            class="bi"
            [class.bi-list]="!menuOpen()"
            [class.bi-x-lg]="menuOpen()"
            aria-hidden="true"
          ></i>
        </button>

        <div
          #navbarNav
          class="navbar-collapse"
          id="navbarNav"
          [class.open]="menuOpen()"
        >
          <ul class="navbar-nav ms-auto align-items-xl-center">
            <li class="nav-item">
              <a
                class="nav-link"
                href="/"
                (click)="onSectionLink('blog', $event)"
                >{{ 'nav.news' | translate }}</a
              >
            </li>
            <li class="nav-item">
              <a
                class="nav-link"
                href="/"
                (click)="onSectionLink('sobre-nosotros', $event)"
                >{{ 'nav.about' | translate }}</a
              >
            </li>
            <li class="nav-item">
              <a
                class="nav-link"
                href="/"
                (click)="onSectionLink('contacto', $event)"
                >{{ 'nav.join' | translate }}</a
              >
            </li>

            <!-- Language Switcher -->
            <li class="nav-item ms-xl-3 mt-3 mt-xl-0">
              <div
                class="lang-switcher"
                role="group"
                aria-label="Seleccionar idioma"
              >
                @for (lang of languages; track lang.code) {
                  <button
                    class="lang-btn"
                    type="button"
                    [class.active]="langService.currentLang() === lang.code"
                    (click)="langService.setLang(lang.code)"
                    [title]="lang.label"
                    [attr.aria-pressed]="
                      langService.currentLang() === lang.code
                    "
                  >
                    {{ lang.code === 'ca' ? 'VA' : lang.code.toUpperCase() }}
                  </button>
                }
              </div>
            </li>

            <li class="nav-item ms-xl-3 mt-4 mt-xl-0 mb-2 mb-xl-0">
              <a
                routerLink="/inscripcion"
                class="btn-premium"
                (click)="closeMenu()"
              >
                {{ 'nav.membership' | translate }}
                <i class="bi bi-arrow-right" aria-hidden="true"></i>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <main id="contenido" tabindex="-1">
      <router-outlet></router-outlet>
    </main>

    <footer class="site-footer">
      <div class="container">
        <div class="row g-5 align-items-start">
          <div class="col-lg-5">
            <a class="navbar-brand" routerLink="/" aria-label="Inicio">
              <img
                [ngSrc]="getThumbnailPath('assets/logo.webp')"
                alt="Club Escalada Costa Blanca"
                height="52"
                width="52"
                (error)="onImageError($event, 'assets/logo.webp')"
              />
              <span class="brand-lockup">
                <span class="brand-kicker">Club de Escalada</span>
                <span class="brand-name">Costa Blanca</span>
              </span>
            </a>
            <p class="footer-tagline">{{ 'footer.tagline' | translate }}</p>
          </div>

          <div class="col-6 col-lg-3">
            <h5>{{ 'footer.collab' | translate }}</h5>
            <a
              href="https://femecv.com"
              target="_blank"
              rel="noopener"
              class="d-inline-block footer-links"
            >
              <img
                src="https://www.femecv.com/themes/custom/femecv/img/femecv-blanco.svg"
                alt="FEMECV"
                height="64"
                [style.max-width.%]="100"
              />
            </a>
          </div>

          <div class="col-6 col-lg-4">
            <h5>{{ 'footer.follow' | translate }}</h5>
            <div class="social-icons">
              @for (item of contact.items; track item.name) {
                <a
                  href="{{ item.link }}"
                  target="_blank"
                  rel="noopener"
                  [attr.aria-label]="'Seguir en ' + item.name"
                  [title]="item.name"
                >
                  <i class="bi bi-{{ item.img }}" aria-hidden="true"></i>
                </a>
              }
            </div>
          </div>
        </div>

        <div
          class="footer-bottom d-flex flex-wrap justify-content-between gap-2"
        >
          <span
            >© {{ currentYear }} Club Escalada Costa Blanca.
            {{ 'footer.rights' | translate }}</span
          >
          <span>{{ 'footer.made' | translate }}</span>
        </div>
      </div>
    </footer>
  `,
  standalone: true,
  imports: [RouterModule, TranslateModule, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private platformId = inject(PLATFORM_ID);
  private readonly sectionScroll = inject(SectionScrollService);

  public isScrolled = false;
  public readonly menuOpen = signal(false);
  public readonly currentYear = new Date().getFullYear();
  public readonly languages = SUPPORTED_LANGUAGES;

  constructor(public langService: LanguageService) {
    if (isPlatformBrowser(this.platformId)) {
      window.addEventListener('scroll', () => {
        this.isScrolled = window.scrollY > 40;
      });
      window.addEventListener('resize', () => {
        if (window.innerWidth >= 1200 && this.menuOpen()) {
          this.closeMenu();
        }
      });
    }
  }

  @HostListener('document:keydown.escape')
  public onEscape(): void {
    if (this.menuOpen()) {
      this.closeMenu();
    }
  }

  public readonly contact = {
    items: [
      {
        name: 'Facebook',
        link: 'https://www.facebook.com/groups/929089841231971',
        img: 'facebook',
      },
      {
        name: 'Instagram',
        link: 'https://www.instagram.com/clubescaladacostablanca',
        img: 'instagram',
      },
      {
        name: 'GitHub',
        link: 'https://github.com/endermejia/clubescaladacostablanca',
        img: 'github',
      },
    ],
  };

  public getThumbnailPath(src: string): string {
    return getThumbnailPath(src);
  }

  public onImageError(event: any, originalSrc: string): void {
    handleImageError(event, originalSrc);
  }

  public toggleMenu(): void {
    this.menuOpen.update((open) => !open);
    this.syncBodyLock();
  }

  public onSectionLink(sectionId: string, event: Event): void {
    if (
      event instanceof MouseEvent &&
      (event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey)
    ) {
      return;
    }

    event.preventDefault();
    this.closeMenu();
    this.sectionScroll.scrollTo(sectionId);
  }

  public onSkipLink(event: Event): void {
    const main = document.getElementById('contenido');
    if (!main) {
      return;
    }

    event.preventDefault();
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start' });
  }

  public closeMenu(): void {
    this.menuOpen.set(false);
    this.syncBodyLock();
  }

  private syncBodyLock(): void {
    if (isPlatformBrowser(this.platformId)) {
      document.body.classList.toggle('menu-open', this.menuOpen());
    }
  }
}
