import {
  Inject,
  Injectable,
  InjectionToken,
  PendingTasks,
  TransferState,
  makeStateKey,
  signal,
} from '@angular/core';
import { marked } from 'marked';
import { Observable, defer, finalize, map, of, shareReplay, tap } from 'rxjs';
import { BlogPostLoader, LocalPostRecord, Post } from '../models/post.model';

export const BLOG_POST_LOADER = new InjectionToken<BlogPostLoader>(
  'BLOG_POST_LOADER',
);

const POSTS_INDEX_KEY = makeStateKey<LocalPostRecord[]>('blog-posts-index');

@Injectable({
  providedIn: 'root',
})
export class BlogService {
  public posts = signal<Post[]>([]);
  private postsRequest?: Observable<Post[]>;

  constructor(
    @Inject(BLOG_POST_LOADER) private postLoader: BlogPostLoader,
    private pendingTasks: PendingTasks,
    private transferState: TransferState,
  ) {}

  public getPosts(): Observable<Post[]> {
    this.postsRequest ??= defer(() => {
      if (this.transferState.hasKey(POSTS_INDEX_KEY)) {
        return of(
          this.transferState.get(POSTS_INDEX_KEY, []).map(toPostMetadata),
        );
      }

      const cleanup = this.pendingTasks.add();
      return this.postLoader.getIndex().pipe(
        tap((records) => this.transferState.set(POSTS_INDEX_KEY, records)),
        map((records) => records.map(toPostMetadata)),
        finalize(cleanup),
      );
    }).pipe(shareReplay(1));

    return this.postsRequest;
  }

  public loadPostContent(postId: string): void {
    const post = this.posts().find((p) => p.id === postId);
    if (!post || post.content) {
      return;
    }

    const contentKey = makeStateKey<string>(`blog-post-content-${post.id}`);
    if (this.transferState.hasKey(contentKey)) {
      this.setContent(post.id, this.transferState.get(contentKey, ''));
      return;
    }

    const cleanup = this.pendingTasks.add();
    this.postLoader
      .getMarkdown(post.contentFile)
      .pipe(
        map((markdown) => this.renderMarkdown(markdown)),
        tap((html) => this.transferState.set(contentKey, html)),
        finalize(cleanup),
      )
      .subscribe({
        next: (html) => this.setContent(post.id, html),
        error: (error) => console.error('Could not load post content', error),
      });
  }

  public getPreviousPostId(postId?: string): string | undefined {
    return this.getAdjacentPostId(postId, -1);
  }

  public getNextPostId(postId?: string): string | undefined {
    return this.getAdjacentPostId(postId, 1);
  }

  private getAdjacentPostId(
    postId: string | undefined,
    offset: number,
  ): string | undefined {
    const posts = this.posts();
    const index = posts.findIndex((post) => post.id === postId);
    return posts[index + offset]?.id;
  }

  private setContent(postId: string, content: string): void {
    this.posts.update((posts) =>
      posts.map((post) => (post.id === postId ? { ...post, content } : post)),
    );
  }

  private renderMarkdown(markdown: string): string {
    const content = marked.parse(markdown, {
      gfm: true,
      breaks: false,
      async: false,
    });

    return content
      .replace(
        /<a href="(https?:\/\/[^"]+)"/g,
        '<a target="_blank" rel="noopener noreferrer" href="$1"',
      )
      .replace(/<p>\s*(<img [^>]*>)\s*<\/p>/g, (_match, image: string) => {
        const alt = /alt="([^"]*)"/.exec(image)?.[1] ?? '';
        if (!alt) {
          return `<figure>${image}</figure>`;
        }

        return `<figure>${image.replace(/alt="([^"]*)"/, 'alt=""')}<figcaption>${alt}</figcaption></figure>`;
      });
  }
}

function toPostMetadata(record: LocalPostRecord): Post {
  return { ...record, content: '' };
}
