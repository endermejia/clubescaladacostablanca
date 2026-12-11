import { AfterViewChecked, Directive, ElementRef, inject } from '@angular/core';

/**
 * Adds native lazy loading to the images rendered through [innerHTML].
 * Angular's HTML sanitizer strips `loading`/`decoding`, so they are applied
 * after the content is inserted in the DOM.
 */
@Directive({
  selector: '[appLazyImages]',
  standalone: true,
})
export class LazyImagesDirective implements AfterViewChecked {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  public ngAfterViewChecked(): void {
    const images =
      this.host.nativeElement.querySelectorAll<HTMLImageElement>(
        'img:not([loading])',
      );

    images.forEach((image) => {
      image.setAttribute('loading', 'lazy');
      image.setAttribute('decoding', 'async');
    });
  }
}
