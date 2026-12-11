import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-contacto',
  template: `
    <div class="container">
      <header class="section-head">
        <div>
          <p class="eyebrow">{{ 'contact.eyebrow' | translate }}</p>
          <h2>{{ 'contact.title' | translate }}</h2>
        </div>
        <p class="section-lead">{{ 'contact.subtitle' | translate }}</p>
      </header>

      <div class="row g-4 g-lg-5">
        <!-- Contact Info -->
        <div class="col-lg-5">
          <div class="contact-panel d-flex flex-column">
            <h3>{{ 'contact.info_title' | translate }}</h3>

            <div class="d-flex align-items-center gap-3">
              <span class="contact-icon" aria-hidden="true">
                <i class="bi bi-envelope-at"></i>
              </span>
              <div>
                <p class="contact-label">
                  {{ 'contact.form_email' | translate }}
                </p>
                <a
                  href="mailto:clubescaladacostablanca@gmail.com"
                  class="contact-value"
                  >clubescaladacostablanca@gmail.com</a
                >
              </div>
            </div>

            <div class="contact-low">
              <p class="mb-3">{{ 'contact.social_text' | translate }}</p>
              <div class="social-icons d-flex gap-2">
                <a
                  href="https://www.facebook.com/groups/929089841231971"
                  target="_blank"
                  rel="noopener"
                  aria-label="Facebook del Club"
                  ><i class="bi bi-facebook" aria-hidden="true"></i
                ></a>
                <a
                  href="https://www.instagram.com/clubescaladacostablanca"
                  target="_blank"
                  rel="noopener"
                  aria-label="Instagram del Club"
                  ><i class="bi bi-instagram" aria-hidden="true"></i
                ></a>
                <a
                  href="https://github.com/endermejia/clubescaladacostablanca"
                  target="_blank"
                  rel="noopener"
                  aria-label="GitHub del Club"
                  ><i class="bi bi-github" aria-hidden="true"></i
                ></a>
              </div>
            </div>

            <div class="contact-low mt-auto pt-4">
              <p class="contact-label">{{ 'contact.form_phone' | translate }}</p>
              <p class="mb-0 small">
                {{ 'contact.phone_note' | translate }}
              </p>
            </div>
          </div>
        </div>

        <!-- Contact Form -->
        <div class="col-lg-7">
          <div class="contact-form-shell">
            <h3>{{ 'contact.form_title' | translate }}</h3>
            <form
              action="https://formspree.io/f/mwkydzgp"
              method="POST"
              class="needs-validation"
            >
              <div class="row g-3">
                <div class="col-md-6">
                  <div class="field">
                    <label for="inputName">{{ 'contact.form_name' | translate }}</label>
                    <input
                      id="inputName"
                      class="control"
                      type="text"
                      name="name"
                      autocomplete="name"
                      required
                    />
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="field">
                    <label for="inputEmail">{{ 'contact.form_email' | translate }}</label>
                    <input
                      id="inputEmail"
                      class="control"
                      type="email"
                      name="email"
                      autocomplete="email"
                      required
                    />
                  </div>
                </div>
                <div class="col-12">
                  <div class="field">
                    <label for="inputTelephone">{{ 'contact.form_phone' | translate }}</label>
                    <input
                      id="inputTelephone"
                      class="control"
                      type="tel"
                      name="phone"
                      autocomplete="tel"
                    />
                  </div>
                </div>
                <div class="col-12">
                  <div class="field mb-4">
                    <label for="messageTextArea">{{ 'contact.form_message' | translate }}</label>
                    <textarea
                      id="messageTextArea"
                      class="control"
                      rows="5"
                      name="message"
                      required
                    ></textarea>
                  </div>
                </div>
              </div>

              <button type="submit" class="btn-premium w-100">
                {{ 'contact.form_send' | translate }}
                <i class="bi bi-send-fill" aria-hidden="true"></i>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslateModule],
})
export class ContactoComponent {}
