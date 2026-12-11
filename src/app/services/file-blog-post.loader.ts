import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { BlogPostLoader, LocalPostRecord } from '../models/post.model';

@Injectable()
export class FileBlogPostLoader implements BlogPostLoader {
  private readonly postsDirectory = this.resolvePostsDirectory();

  public getIndex(): Observable<LocalPostRecord[]> {
    return from(
      this.readJson<LocalPostRecord[]>(join(this.postsDirectory, 'index.json')),
    );
  }

  public getMarkdown(fileName: string): Observable<string> {
    if (fileName.includes('..') || /[\\/]/.test(fileName)) {
      throw new Error(`Invalid Markdown filename: ${fileName}`);
    }

    return from(this.readText(join(this.postsDirectory, fileName)));
  }

  private resolvePostsDirectory(): string {
    const candidates = [
      join(process.cwd(), 'src', 'assets', 'posts'),
      join(
        process.cwd(),
        'dist',
        'club-escalada-costa-blanca',
        'browser',
        'assets',
        'posts',
      ),
      join(process.cwd(), 'browser', 'assets', 'posts'),
    ];
    const directory = candidates.find((candidate) =>
      existsSync(join(candidate, 'index.json')),
    );

    if (!directory) {
      throw new Error(
        `Could not find local Markdown posts. Checked: ${candidates.join(', ')}`,
      );
    }

    return directory;
  }

  private async readJson<T>(path: string): Promise<T> {
    const data = await readFile(path, 'utf8');
    return JSON.parse(data) as T;
  }

  private async readText(path: string): Promise<string> {
    return readFile(path, 'utf8');
  }
}
