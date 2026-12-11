import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  signal,
  computed,
} from '@angular/core';
import { BlogService } from '../services/blog.service';
import { Subscription } from 'rxjs';
import { Post } from '../models/post.model';
import { PostCardComponent } from './post-card.component';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';
import { getThumbnailPath, handleImageError } from '../utils/image-utils';

const INITIAL_POSTS = 3;

@Component({
  selector: 'app-blog',
  template: `
    <div class="container">
      <header class="section-head">
        <div>
          <p class="eyebrow">{{ 'blog.eyebrow' | translate }}</p>
          <h2>{{ 'blog.title' | translate }}</h2>
        </div>
        <p class="section-lead">{{ 'blog.subtitle' | translate }}</p>
      </header>

      <!-- Initial Posts (loaded on viewport) -->
      <div class="row g-4">
        @for (post of initialPosts(); track post.id) {
          <div class="col-lg-4 col-md-6 col-12">
            <app-post-card
              [postCard]="{
                title: post.title,
                img: {
                  src:
                    post.images[0]?.url ||
                    getThumbnailPath('assets/logo.webp')
                },
                date: post?.published,
                description: post.summary,
                id: post.id
              }"
            ></app-post-card>
          </div>
        }
      </div>

      <!-- Extra Posts loaded lazily with @defer -->
      @defer (when showExtra(); on viewport) {
        <div class="row g-4 mt-0 extra-posts-grid">
          @for (post of extraPosts(); track post.id) {
            <div class="col-lg-4 col-md-6 col-12 post-card-animated">
              <app-post-card
                [postCard]="{
                  title: post.title,
                  img: {
                    src:
                      post.images[0]?.url ||
                      getThumbnailPath('assets/logo.webp')
                  },
                  date: post?.published,
                  description: post.summary,
                  id: post.id
                }"
              ></app-post-card>
            </div>
          }
        </div>
      } @loading {
        <div class="d-flex justify-content-center py-5">
          <div class="spinner-border" style="color: var(--orange)" role="status">
            <span class="visually-hidden">{{ 'blog.load_more' | translate }}</span>
          </div>
        </div>
      } @placeholder {
        <div style="min-height: 100px"></div>
      }

      <!-- Ver más / Ver menos button -->
      @if (blogService.posts().length > 3) {
        <div class="d-flex justify-content-center mt-5 mb-5">
          @if (!allLoaded()) {
            <button
              class="btn-ghost px-5"
              id="btn-ver-mas"
              (click)="loadMore()"
            >
              <i class="bi bi-arrow-down me-2"></i
              >{{ 'blog.load_more' | translate }}
            </button>
          } @else {
            <button
              class="btn-ghost px-5"
              id="btn-ver-menos"
              (click)="visibleCount.set(3); showExtra.set(false)"
            >
              <i class="bi bi-arrow-up me-2"></i
              >{{ 'blog.load_less' | translate }}
            </button>
          }
        </div>
      }

      <!-- Join Us Banner -->
      <article class="join-banner">
        <div class="join-copy">
          <p class="eyebrow">{{ 'blog.join_eyebrow' | translate }}</p>
          <h2>{{ 'blog.join_title' | translate }}</h2>
          <p>{{ 'blog.join_desc' | translate }}</p>
          <a routerLink="/inscripcion" class="btn-premium">
            {{ 'blog.join_btn' | translate }}
            <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </a>
        </div>
        <div class="join-media">
          <img
            class="join-emblem"
            src="assets/thumbnails/logo-club-escalador.webp"
            [alt]="'blog.join_logo_alt' | translate"
            width="800"
            height="800"
            loading="lazy"
            (error)="onImageError($event, 'assets/logo-club-escalador.webp')"
          />
        </div>
      </article>
    </div>
  `,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PostCardComponent, TranslateModule, RouterLink],
})
export class BlogComponent implements OnDestroy {
  subscription?: Subscription;

  public visibleCount = signal(INITIAL_POSTS);
  public showExtra = signal(false);

  public readonly initialPosts = computed<Post[]>(() =>
    this.blogService.posts().slice(0, INITIAL_POSTS),
  );

  public readonly extraPosts = computed<Post[]>(() =>
    this.blogService.posts().slice(INITIAL_POSTS, this.visibleCount()),
  );

  public readonly allLoaded = computed(
    () => this.visibleCount() >= this.blogService.posts().length,
  );

  constructor(protected blogService: BlogService) {
    this.subscription = this.blogService
      .getPosts()
      .subscribe((posts: Post[]) => {
        this.blogService.posts.set(posts);
      });
  }

  public loadMore(): void {
    this.showExtra.set(true);
    this.visibleCount.update((v) => v + INITIAL_POSTS);
  }

  public getThumbnailPath(src: string): string {
    return getThumbnailPath(src);
  }

  public onImageError(event: any, originalSrc: string): void {
    handleImageError(event, originalSrc);
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
