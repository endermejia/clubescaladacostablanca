# ClubEscaladaCostaBlanca

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) and uses Angular 21 with SSR.

## Environment Configuration

`src/app/environments/environment.ts` (development) and `environment.prod.ts` (production) are committed to the repository. Production builds file-replace the former with the latter (`angular.json`).

Both files define `scriptUrl`: the Google Apps Script web app that stores registration form submissions in a Google Sheet (see `instructions.md`). The sample file mentioned in older versions of this README (`environment.sample.ts`) does not exist.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
