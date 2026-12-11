import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BlogPostLoader, LocalPostRecord } from '../models/post.model';

@Injectable()
export class HttpBlogPostLoader implements BlogPostLoader {
  private readonly postsPath = '/assets/posts';

  constructor(private http: HttpClient) {}

  public getIndex(): Observable<LocalPostRecord[]> {
    return this.http.get<LocalPostRecord[]>(`${this.postsPath}/index.json`);
  }

  public getMarkdown(fileName: string): Observable<string> {
    return this.http.get(`${this.postsPath}/${fileName}`, {
      responseType: 'text',
    });
  }
}
