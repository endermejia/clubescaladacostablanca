import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { BlogPostLoader, LocalPostRecord, Post } from '../models/post.model';
import { BLOG_POST_LOADER, BlogService } from './blog.service';

const INDEX: LocalPostRecord[] = [
  {
    id: '2',
    published: '2026-05-22T00:00:00.000Z',
    updated: '2026-05-22T00:00:00.000Z',
    url: '/post/2',
    title: 'Entrada nueva',
    summary: 'Resumen de la entrada nueva.',
    contentFile: '2.md',
    images: [{ url: '/assets/posts/media/2-01.webp' }],
    author: { displayName: 'Club Escalada Costa Blanca' },
    labels: [],
  },
  {
    id: '1',
    published: '2026-01-10T00:00:00.000Z',
    updated: '2026-01-10T00:00:00.000Z',
    url: '/post/1',
    title: 'Entrada antigua',
    summary: 'Resumen de la entrada antigua.',
    contentFile: '1.md',
    images: [],
    author: { displayName: 'Club Escalada Costa Blanca' },
    labels: [],
  },
];

class FakeBlogPostLoader implements BlogPostLoader {
  public requestedFiles: string[] = [];

  public getIndex() {
    return of(INDEX);
  }

  public getMarkdown(fileName: string) {
    this.requestedFiles.push(fileName);
    return of(
      fileName === '2.md'
        ? '## Regulación\n\nConsulta la [web oficial](https://example.com).\n\n![Mapa](/assets/posts/media/2-01.webp)'
        : 'Texto antiguo.',
    );
  }
}

describe('BlogService', () => {
  let service: BlogService;
  let loader: FakeBlogPostLoader;

  beforeEach(() => {
    loader = new FakeBlogPostLoader();
    TestBed.configureTestingModule({
      providers: [
        BlogService,
        { provide: BLOG_POST_LOADER, useValue: loader },
      ],
    });
    service = TestBed.inject(BlogService);
  });

  it('loads the index metadata without reading any Markdown file', () => {
    let posts: Post[] = [];
    service.getPosts().subscribe((result) => (posts = result));

    expect(posts.length).toBe(2);
    expect(posts[0].title).toBe('Entrada nueva');
    expect(posts[0].summary).toBe('Resumen de la entrada nueva.');
    expect(posts[0].content).toBe('');
    expect(loader.requestedFiles).toEqual([]);
  });

  it('renders Markdown content on demand and updates the post signal', () => {
    service.getPosts().subscribe((posts) => service.posts.set(posts));

    service.loadPostContent('2');

    const content = service.posts()[0].content;
    expect(content).toContain('<h2>Regulación</h2>');
    expect(content).toContain('target="_blank"');
    expect(content).toContain('rel="noopener noreferrer"');
    expect(content).toContain('<figure>');
    expect(content).toContain('<figcaption>Mapa</figcaption>');
    expect(loader.requestedFiles).toEqual(['2.md']);
  });

  it('does not render the same post twice', () => {
    service.getPosts().subscribe((posts) => service.posts.set(posts));

    service.loadPostContent('2');
    service.loadPostContent('2');

    expect(loader.requestedFiles).toEqual(['2.md']);
  });

  it('navigates between adjacent posts in index order', () => {
    service.getPosts().subscribe((posts) => service.posts.set(posts));

    expect(service.getPreviousPostId('1')).toBe('2');
    expect(service.getNextPostId('2')).toBe('1');
    expect(service.getPreviousPostId('2')).toBeUndefined();
    expect(service.getNextPostId('1')).toBeUndefined();
  });
});
