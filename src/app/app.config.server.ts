import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { appConfig } from './app.config';
import { TranslateLoader } from '@ngx-translate/core';
import { TranslateServerLoader } from './services/translate-server.loader';
import { BLOG_POST_LOADER } from './services/blog.service';
import { FileBlogPostLoader } from './services/file-blog-post.loader';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    {
      provide: TranslateLoader,
      useClass: TranslateServerLoader,
    },
    {
      provide: BLOG_POST_LOADER,
      useClass: FileBlogPostLoader,
    },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
