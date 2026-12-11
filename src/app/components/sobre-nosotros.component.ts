import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgOptimizedImage } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ImageModalComponent } from './image-modal.component';
import { MapaComarcasComponent } from './mapa-comarcas.component';
import { getThumbnailPath, handleImageError } from '../utils/image-utils';

interface Member {
  name: string;
  key: string;
  img: string;
  linkUrl?: string;
  linkText?: string;
  linkAriaLabel?: string;
}

@Component({
  selector: 'app-sobre-nosotros',
  template: `
    <article class="container">
      <header class="section-head">
        <div>
          <p class="eyebrow">{{ 'about.eyebrow' | translate }}</p>
          <h2>{{ 'about.title' | translate }}</h2>
        </div>
        <p class="section-lead">{{ 'about.subtitle' | translate }}</p>
      </header>

      <div class="row g-5 align-items-center mb-5 pb-lg-4">
        <div class="col-lg-6">
          <div class="about-figure">
            <span class="badge-sun" aria-hidden="true">
              Costa<br />Blanca
            </span>
            <div
              class="about-img"
              role="button"
              tabindex="0"
              (click)="openImage('/assets/image.png', 'about.img_caption')"
              (keydown.enter)="openImage('/assets/image.png', 'about.img_caption')"
            >
              <img
                [ngSrc]="getThumb('assets/image.png')"
                alt="Integrantes del Club Escalada Costa Blanca"
                fill
                sizes="(max-width: 991px) 100vw, 50vw"
                (error)="onImageError($event, 'assets/image.png')"
              />
              <span class="zoom-hint" aria-hidden="true">
                <i class="bi bi-zoom-in"></i>
              </span>
            </div>
          </div>
        </div>
        <div class="col-lg-6 ps-lg-4">
          <div class="about-copy">
            <h3>{{ 'about.eco_title' | translate }}</h3>
            <p class="about-lead">{{ 'about.eco_p1' | translate }}</p>
            <p>{{ 'about.eco_p2' | translate }}</p>
            <p class="mb-0">{{ 'about.eco_p3' | translate }}</p>
          </div>
        </div>
      </div>

      <div class="row g-5 align-items-center mt-lg-4">
        <div class="col-lg-6">
          <div class="section-head section-head--stack mb-4">
            <div>
              <p class="eyebrow">{{ 'about.board_eyebrow' | translate }}</p>
              <h3 class="board-title">{{ 'about.board_title' | translate }}</h3>
            </div>
          </div>
          <div class="d-flex flex-column gap-3">
            @for (member of boardMembers; track member.name) {
              @defer (on viewport) {
                <div class="role-card">
                  <div class="role-avatar">
                    <img
                      [src]="getThumb(member.img)"
                      [alt]="member.name"
                      width="84"
                      height="84"
                      loading="lazy"
                      (error)="onImageError($event, member.img)"
                    />
                  </div>
                  <div class="role-body">
                    <p class="role-name">{{ member.name }}</p>
                    <p class="role-title">
                      {{ member.key | translate }}
                      @if (member.linkUrl && member.linkText) {
                        <a
                          [href]="member.linkUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          [attr.aria-label]="member.linkAriaLabel || member.linkText"
                          >{{ member.linkText }}</a
                        >
                      }
                    </p>
                  </div>
                </div>
              } @placeholder {
                <div class="role-card" style="min-height: 108px"></div>
              }
            }
          </div>
        </div>

        <div class="col-lg-6">
          <div class="map-shell">
            <app-mapa-comarcas></app-mapa-comarcas>
          </div>
        </div>
      </div>

      <div class="mt-5 pt-lg-4">
        <div class="section-head section-head--stack mb-4">
          <div>
            <p class="eyebrow">{{ 'about.vocal_eyebrow' | translate }}</p>
            <h3 class="board-title">{{ 'about.vocal_title' | translate }}</h3>
          </div>
        </div>
        <div class="row g-4 justify-content-center">
          @for (member of vocalMembers; track member.name) {
            <div class="col-6 col-md-4 col-lg-3">
              @defer (on viewport) {
                <div class="member-tile">
                  <div class="member-avatar">
                    <img
                      [src]="getThumb(member.img)"
                      [alt]="member.name"
                      width="104"
                      height="104"
                      loading="lazy"
                      (error)="onImageError($event, member.img)"
                    />
                  </div>
                  <div>
                    <p class="member-name">{{ member.name }}</p>
                    <p class="member-role">{{ member.key | translate }}</p>
                  </div>
                </div>
              } @placeholder {
                <div class="member-tile" style="min-height: 220px"></div>
              }
            </div>
          }
        </div>
      </div>
    </article>
  `,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslateModule, NgOptimizedImage, MapaComarcasComponent],
  styles: [
    `
      .section-head--stack {
        display: block;
        border-top: 0;
        padding-top: 0;
        margin-bottom: 1.5rem;
      }
      .board-title {
        margin: 0;
        font-size: clamp(1.6rem, 3vw, 2.3rem);
        color: var(--sea-900);
      }
      .map-shell {
        padding: clamp(1rem, 2vw, 1.5rem);
        border: 1px solid var(--sand-200);
        border-radius: var(--radius-lg);
        background: var(--white);
        box-shadow: var(--shadow-sm);
      }
      .about-img:focus-visible {
        outline: 3px solid var(--orange);
        outline-offset: 4px;
      }
    `,
  ],
})
export class SobreNosotrosComponent {
  private modalService = inject(NgbModal);
  private translate = inject(TranslateService);

  public readonly boardMembers: Member[] = [
    {
      name: 'Roberto López Santodomingo',
      key: 'about.board_pres_desc',
      img: '/assets/socios/roberto.webp',
    },
    {
      name: 'Miguel Anta',
      key: 'about.board_vp_desc',
      img: '/assets/socios/anta.webp',
      linkUrl: 'https://femecv.com/',
      linkText: 'FEMECV',
      linkAriaLabel:
        'Federación de Deportes de Montaña y Escalada de la Comunidad Valenciana',
    },
    {
      name: 'Yolanda López López',
      key: 'about.board_sec_desc',
      img: '/assets/socios/yolanda.webp',
    },
    {
      name: 'Alexander Tristán González Milovic',
      key: 'about.board_tres_desc',
      img: '/assets/socios/alexander.webp',
    },
  ];

  public readonly vocalMembers: Member[] = [
    {
      name: 'Roy De Valera Paseca',
      key: 'about.vocal_ma_desc',
      img: '/assets/socios/roy.webp',
    },
    {
      name: 'Jose Martin Anaya Ruiz',
      key: 'about.vocal_mb_desc',
      img: '/assets/socios/anaya.webp',
    },
    {
      name: 'Miguel Ángel Vilaplana Torregrosa',
      key: 'about.vocal_cfa_desc',
      img: '/assets/socios/vila.webp',
    },
    {
      name: 'Alejandro Perales Martínez Quintanilla',
      key: 'about.vocal_al_desc',
      img: '/assets/socios/perales.webp',
    },
    {
      name: 'Miguel Angel Navarro Hernández',
      key: 'about.vocal_av_desc',
      img: '/assets/socios/damacanis.webp',
    },
    {
      name: 'Francisco José Rubio Díaz, (Patxi)',
      key: 'about.vocal_mv_desc',
      img: '/assets/socios/patxi.webp',
    },
    {
      name: 'Daniel Fernández Castello',
      key: 'about.vocal_bv_desc',
      img: '/assets/socios/dan.webp',
    },
    {
      name: 'Fabián Gómiz López',
      key: 'about.vocal_vb_desc',
      img: '/assets/socios/fabian.webp',
    },
    {
      name: 'Salva Soler Soriano',
      key: 'about.vocal_sa_desc',
      img: '/assets/logo-header.webp',
    },
  ];

  public getThumb(src: string): string {
    return getThumbnailPath(src);
  }

  public onImageError(event: any, originalSrc: string): void {
    handleImageError(event, originalSrc);
  }

  public openImage(src: string, captionKey: string): void {
    const modalRef = this.modalService.open(ImageModalComponent, {
      centered: true,
      size: 'lg',
      windowClass: 'image-zoom-modal',
    });
    modalRef.componentInstance.imgSrc = src;
    modalRef.componentInstance.imgAlt = this.translate.instant(captionKey);
  }
}
