import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe, NgOptimizedImage } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { getThumbnailPath, handleImageError } from '../utils/image-utils';

export interface PostCardModel {
  title: string;
  img: {
    src: string;
    size?: string;
  };
  id?: string;
  description?: string;
  date?: string;
}

@Component({
  selector: 'app-post-card',
  template: `
    @if (postCard) {
      <a
        class="post-tile text-decoration-none"
        [routerLink]="postCard.id ? ['/post', postCard.id] : null"
        [attr.aria-label]="postCard.title"
      >
        <div class="tile-media">
          <img
            [ngSrc]="getThumbnailPath(postCard.img.src)"
            fill
            [alt]="postCard.title"
            sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 33vw"
            (error)="onImageError($event, postCard.img.src)"
          />
          @if (postCard.date) {
            <span class="tile-date">{{
              postCard.date | date: 'dd MMM yyyy'
            }}</span>
          }
        </div>

        <div class="tile-body">
          <span class="tile-kicker">{{ 'blog.kicker' | translate }}</span>
          <h3>{{ postCard.title }}</h3>
          @if (postCard.description) {
            <p class="tile-author">{{ postCard.description }}</p>
          }
          <span class="tile-more">
            {{ 'blog.read_more' | translate }}
            <span class="arrow" aria-hidden="true">
              <i class="bi bi-arrow-up-right"></i>
            </span>
          </span>
        </div>
      </a>
    }
  `,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, NgOptimizedImage, TranslateModule],
})
export class PostCardComponent {
  @Input() public postCard: PostCardModel | undefined;

  public getThumbnailPath(src: string): string {
    return getThumbnailPath(src);
  }

  public onImageError(event: any, originalSrc: string): void {
    handleImageError(event, originalSrc);
  }
}
