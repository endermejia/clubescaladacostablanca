import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { BlogComponent } from './blog.component';
import { SobreNosotrosComponent } from './sobre-nosotros.component';
import { ContactoComponent } from './contacto.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Meta, Title } from '@angular/platform-browser';

import { RouterLink } from '@angular/router';
import { SectionScrollService } from '../services/section-scroll.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    BlogComponent,
    SobreNosotrosComponent,
    ContactoComponent,
    TranslateModule,
    RouterLink,
  ],
  template: `
    <section class="hero">
      <div class="hero-media">
        <img
          src="assets/hero_climber_alt.webp"
          srcset="assets/thumbnails/hero_climber_alt.webp 800w, assets/hero_climber_alt.webp 1600w"
          sizes="100vw"
          alt="Escalador en la Costa Blanca"
          width="1600"
          height="1039"
          fetchpriority="high"
          decoding="sync"
        />
      </div>
      <div class="hero-scrim"></div>

      <div class="container hero-inner">
        <div class="hero-copy">
          <span class="hero-eyebrow">
            <span class="dot" aria-hidden="true">
              <i class="bi bi-sun-fill"></i>
            </span>
            {{ 'hero.eyebrow' | translate }}
          </span>

          <h1>
            <span class="line">{{ 'hero.title' | translate }}</span>
            <span class="line accent"
              ><span class="hero-mark">{{ 'hero.subtitle' | translate }}</span></span
            >
          </h1>

          <p class="hero-description">
            {{ 'hero.description' | translate }}
          </p>

          <div class="hero-actions">
            <a
              href="/"
              class="btn-premium hero-news"
              (click)="onSectionLink('blog', $event)"
            >
              {{ 'hero.cta_news' | translate }}
              <i class="bi bi-arrow-down" aria-hidden="true"></i>
            </a>
            <a routerLink="/inscripcion" class="btn-ghost-light hero-join">
              {{ 'hero.cta_join' | translate }}
              <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
            </a>
          </div>
        </div>
        <aside class="hero-aside">
          <p class="aside-eyebrow">{{ 'hero.aside_eyebrow' | translate }}</p>
          <p class="aside-title">{{ 'hero.aside_title' | translate }}</p>
          <p class="aside-text">{{ 'hero.aside_text' | translate }}</p>
          <p class="aside-price">
            <strong>{{ 'hero.aside_price' | translate }}</strong>
            <span>{{ 'hero.aside_price_label' | translate }}</span>
          </p>
          <a routerLink="/inscripcion" class="aside-link">
            {{ 'hero.aside_cta' | translate }}
            <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </a>
        </aside>
      </div>

      <a
        href="/"
        class="hero-scroll"
        (click)="onSectionLink('blog', $event)"
        >{{ 'hero.scroll' | translate }}</a
      >
    </section>

    <section id="blog" class="page-section page-section--paper">
      <app-blog></app-blog>
    </section>

    <section id="sobre-nosotros" class="page-section page-section--sand">
      @defer (on viewport) {
        <app-sobre-nosotros></app-sobre-nosotros>
      } @placeholder {
        <div style="min-height: 800px"></div>
      }
    </section>

    <section id="contacto" class="page-section page-section--white">
      @defer (on viewport) {
        <app-contacto></app-contacto>
      } @placeholder {
        <div style="min-height: 600px"></div>
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit, AfterViewInit {
  private readonly sectionScroll = inject(SectionScrollService);

  constructor(
    private titleService: Title,
    private metaService: Meta,
    private translate: TranslateService,
  ) {}

  public ngAfterViewInit(): void {
    this.sectionScroll.flushPending();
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
    this.sectionScroll.scrollTo(sectionId);
  }

  ngOnInit(): void {
    this.translate.get('hero.description').subscribe((description: string) => {
      const title = 'Club Escalada Costa Blanca';
      this.titleService.setTitle(title);
      this.metaService.updateTag({
        name: 'description',
        content: description,
      });
      this.metaService.updateTag({ property: 'og:title', content: title });
      this.metaService.updateTag({
        property: 'og:description',
        content: description,
      });
    });
  }
}
