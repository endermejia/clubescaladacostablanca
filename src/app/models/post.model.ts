import { Observable } from 'rxjs';

export interface Post {
  id: string;
  published: string;
  updated: string;
  url: string;
  title: string;
  summary: string;
  content: string;
  contentFile: string;
  images: { url: string }[];
  author: {
    displayName: string;
  };
  labels: string[];
}

export type LocalPostRecord = Omit<Post, 'content'>;

export interface BlogPostLoader {
  getIndex(): Observable<LocalPostRecord[]>;
  getMarkdown(fileName: string): Observable<string>;
}
