import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BlogService } from '../services/blog.service';
import { Post } from '../models/post.model';
import { Subscription } from 'rxjs';
import { DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Meta, Title } from '@angular/platform-browser';
import { LazyImagesDirective } from '../directives/lazy-images.directive';
import { SectionScrollService } from '../services/section-scroll.service';

@Component({
  selector: 'app-post',
  template: `
    @if (post(); as currentPost) {
      <section class="article-hero">
        <div class="container">
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb">
              <li class="breadcrumb-item">
                <a routerLink="/">{{ 'general.home' | translate }}</a>
              </li>
              <li class="breadcrumb-item">
                <a href="/" (click)="onSectionLink('blog', $event)">{{
                  'nav.news' | translate
                }}</a>
              </li>
              <li class="breadcrumb-item active" aria-current="page">
                {{ currentPost.title }}
              </li>
            </ol>
          </nav>

          <h1>{{ currentPost.title }}</h1>

          <div class="article-meta">
            <span>
              <i class="bi bi-calendar3" aria-hidden="true"></i>
              {{ currentPost.published | date: 'dd MMM, yyyy' }}
            </span>
            <span>
              <i class="bi bi-person" aria-hidden="true"></i>
              {{ currentPost.author.displayName }}
            </span>
          </div>
        </div>
      </section>
    }

    <section class="container py-5">
      <div class="row g-5">
        <!-- Main Content -->
        <article class="col-lg-8">
          @if (post(); as currentPost) {
            @if (currentPost.content) {
              <div
                class="post-content"
                appLazyImages
                [innerHTML]="currentPost.content"
              ></div>

              <hr class="my-5 opacity-25" />

              <div class="d-flex justify-content-between gap-3">
                <button
                  class="btn-ghost py-2 px-4"
                  [routerLink]="[
                    '/post',
                    blogService.getPreviousPostId(currentPost.id)
                  ]"
                  [disabled]="!blogService.getPreviousPostId(currentPost.id)"
                >
                  <i class="bi bi-chevron-left" aria-hidden="true"></i>
                  {{ 'blog.prev' | translate }}
                </button>
                <button
                  class="btn-ghost py-2 px-4"
                  [routerLink]="[
                    '/post',
                    blogService.getNextPostId(currentPost.id)
                  ]"
                  [disabled]="!blogService.getNextPostId(currentPost.id)"
                >
                  {{ 'blog.next' | translate }}
                  <i class="bi bi-chevron-right" aria-hidden="true"></i>
                </button>
              </div>
            } @else {
              <div class="d-flex justify-content-center py-5">
                <div
                  class="spinner-border"
                  style="color: var(--orange)"
                  role="status"
                >
                  <span class="visually-hidden">{{
                    'blog.loading' | translate
                  }}</span>
                </div>
              </div>
            }
          }
        </article>

        <!-- Sidebar -->
        <aside class="col-lg-4">
          <div class="side-card">
            <h2>{{ 'blog.publications' | translate }}</h2>
            <div class="d-flex flex-column gap-2">
              @for (relatedPost of blogService.posts(); track relatedPost.id) {
                @if (relatedPost.id === post()?.id) {
                  <div class="side-item is-current" aria-current="page">
                    <img
                      [src]="relatedPost.images[0]?.url || 'assets/logo-sm.webp'"
                      alt=""
                      width="74"
                      height="58"
                      loading="lazy"
                    />
                    <div>
                      <h3>{{ relatedPost.title }}</h3>
                      <p>
                        {{ relatedPost.published | date: 'dd MMM' }}
                        <span class="side-badge">{{
                          'blog.current' | translate
                        }}</span>
                      </p>
                    </div>
                  </div>
                } @else {
                  <a
                    class="side-item"
                    [routerLink]="['/post', relatedPost.id]"
                    [attr.aria-label]="relatedPost.title"
                  >
                    <img
                      [src]="relatedPost.images[0]?.url || 'assets/logo-sm.webp'"
                      alt=""
                      width="74"
                      height="58"
                      loading="lazy"
                    />
                    <div>
                      <h3>{{ relatedPost.title }}</h3>
                      <p>{{ relatedPost.published | date: 'dd MMM' }}</p>
                    </div>
                  </a>
                }
              }
            </div>
          </div>
        </aside>
      </div>
    </section>
  `,
  imports: [RouterLink, DatePipe, TranslateModule, LazyImagesDirective],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostComponent implements OnDestroy {
  private readonly sectionScroll = inject(SectionScrollService);
  private readonly postId = signal<string | undefined>(undefined);
  public readonly post = computed<Post | undefined>(() =>
    this.blogService
      .posts()
      .find((candidate) => candidate.id === this.postId()),
  );

  private readonly subscriptions: Subscription[] = [];

  constructor(
    private activatedRoute: ActivatedRoute,
    protected blogService: BlogService,
    private titleService: Title,
    private metaService: Meta,
  ) {
    this.subscriptions.push(
      this.activatedRoute.params.subscribe((params) => {
        this.postId.set(params['id']);
        this.subscriptions.push(
          this.blogService.getPosts().subscribe((posts: Post[]) => {
            this.blogService.posts.set(posts);
          }),
        );
      }),
    );

    effect(() => {
      const post = this.post();
      if (!post) {
        return;
      }

      untracked(() => this.blogService.loadPostContent(post.id));
    });

    effect(() => {
      const post = this.post();
      if (!post) {
        return;
      }

      const title = `${post.title} | Club Escalada Costa Blanca`;
      this.titleService.setTitle(title);

      const description =
        post.summary ||
        post.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      this.metaService.updateTag({
        name: 'description',
        content: description.substring(0, 160),
      });
      this.metaService.updateTag({ property: 'og:title', content: title });
      this.metaService.updateTag({
        property: 'og:description',
        content: description.substring(0, 160),
      });
      if (post.images.length > 0) {
        this.metaService.updateTag({
          property: 'og:image',
          content: post.images[0].url,
        });
      }
    });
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

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }
}
