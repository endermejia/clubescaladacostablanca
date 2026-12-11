import {
  Component,
  HostListener,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { AsyncPipe, CurrencyPipe, isPlatformBrowser } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BreakpointObserver } from '@angular/cdk/layout';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { map, Observable, firstValueFrom, startWith } from 'rxjs';

import { InscripcionService } from '../services/inscripcion.service';

export interface OpcionLicencia {
  id: string;
  nombre: string;
  precio: number;
}

export interface CategoriaLicencia {
  categoria: 'Adulto' | 'Juvenil' | 'Infantil';
  opciones: OpcionLicencia[];
}

export interface ModalidadLicencia {
  id: string;
  nombre: string;
  descripcion: string;
  categorias: CategoriaLicencia[];
}

export interface LicenciaInfo {
  modalidadNombre: string;
  opcionNombre: string;
  categoria: 'Adulto' | 'Juvenil' | 'Infantil';
  precio: number;
  precioFormatted: string;
}

export interface SubmittedSummary {
  nombreCompleto: string;
  dni: string;
  email: string;
  situacionLabel: string;
  licenciaNombre: string;
  formatoLicencia: string;
  esFisica: boolean;
  total: number;
  concepto: string;
}

export const ANIO_TEMPORADA = 2027;
export const CUOTA_SOCIO_BASE = 15.0;
export const SUPLEMENTO_TARJETA_FISICA = 2.0;
export const CLUB_IBAN = 'ES54 3005 0067 1127 0304 4426';
export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const TARIFAS_LICENCIAS_2027: ModalidadLicencia[] = [
  {
    id: 'autonomica',
    nombre: 'INSCRIPCION.LICENCIAS.AUTONOMICA.TITULO',
    descripcion: 'INSCRIPCION.LICENCIAS.AUTONOMICA.DESC',
    categorias: [
      {
        categoria: 'Adulto',
        opciones: [
          {
            id: 'aut_adu_base',
            nombre: 'INSCRIPCION.LICENCIAS.ADULTO_BASE',
            precio: 54.63,
          },
          {
            id: 'aut_adu_esc',
            nombre: 'INSCRIPCION.LICENCIAS.ADULTO_ESC',
            precio: 66.63,
          },
        ],
      },
      {
        categoria: 'Juvenil',
        opciones: [
          {
            id: 'aut_juv_base',
            nombre: 'INSCRIPCION.LICENCIAS.JUVENIL_BASE',
            precio: 40.71,
          },
          {
            id: 'aut_juv_esc',
            nombre: 'INSCRIPCION.LICENCIAS.JUVENIL_ESC',
            precio: 50.71,
          },
        ],
      },
    ],
  },
  {
    id: 'mod_a',
    nombre: 'INSCRIPCION.LICENCIAS.MOD_A.TITULO',
    descripcion: 'INSCRIPCION.LICENCIAS.MOD_A.DESC',
    categorias: [
      {
        categoria: 'Adulto',
        opciones: [
          {
            id: 'a_adu_base',
            nombre: 'INSCRIPCION.LICENCIAS.ADULTO',
            precio: 66.15,
          },
          {
            id: 'a_adu_fedme',
            nombre: 'INSCRIPCION.LICENCIAS.ADULTO_FEDME',
            precio: 81.65,
          },
        ],
      },
      {
        categoria: 'Juvenil',
        opciones: [
          {
            id: 'a_juv_base',
            nombre: 'INSCRIPCION.LICENCIAS.JUVENIL',
            precio: 54.71,
          },
          {
            id: 'a_juv_fedme',
            nombre: 'INSCRIPCION.LICENCIAS.JUVENIL_FEDME',
            precio: 62.71,
          },
        ],
      },
      {
        categoria: 'Infantil',
        opciones: [
          {
            id: 'a_inf_base',
            nombre: 'INSCRIPCION.LICENCIAS.INFANTIL',
            precio: 34.66,
          },
          {
            id: 'a_inf_fedme',
            nombre: 'INSCRIPCION.LICENCIAS.INFANTIL_FEDME',
            precio: 37.16,
          },
        ],
      },
    ],
  },
  {
    id: 'mod_a_fam',
    nombre: 'INSCRIPCION.LICENCIAS.MOD_A_FAM.TITULO',
    descripcion: 'INSCRIPCION.LICENCIAS.MOD_A_FAM.DESC',
    categorias: [
      {
        categoria: 'Juvenil',
        opciones: [
          {
            id: 'afam_juv_base',
            nombre: 'INSCRIPCION.LICENCIAS.JUVENIL_FAM',
            precio: 36.81,
          },
          {
            id: 'afam_juv_fedme',
            nombre: 'INSCRIPCION.LICENCIAS.JUVENIL_FAM_FEDME',
            precio: 44.81,
          },
        ],
      },
      {
        categoria: 'Infantil',
        opciones: [
          {
            id: 'afam_inf_base',
            nombre: 'INSCRIPCION.LICENCIAS.INFANTIL_FAM',
            precio: 22.52,
          },
          {
            id: 'afam_inf_fedme',
            nombre: 'INSCRIPCION.LICENCIAS.INFANTIL_FAM_FEDME',
            precio: 25.02,
          },
        ],
      },
    ],
  },
  {
    id: 'mod_b',
    nombre: 'INSCRIPCION.LICENCIAS.MOD_B.TITULO',
    descripcion: 'INSCRIPCION.LICENCIAS.MOD_B.DESC',
    categorias: [
      {
        categoria: 'Adulto',
        opciones: [
          {
            id: 'b_adu_base',
            nombre: 'INSCRIPCION.LICENCIAS.ADULTO',
            precio: 102.33,
          },
          {
            id: 'b_adu_fedme',
            nombre: 'INSCRIPCION.LICENCIAS.ADULTO_FEDME',
            precio: 117.83,
          },
        ],
      },
      {
        categoria: 'Juvenil',
        opciones: [
          {
            id: 'b_juv_base',
            nombre: 'INSCRIPCION.LICENCIAS.JUVENIL',
            precio: 90.89,
          },
          {
            id: 'b_juv_fedme',
            nombre: 'INSCRIPCION.LICENCIAS.JUVENIL_FEDME',
            precio: 98.89,
          },
        ],
      },
      {
        categoria: 'Infantil',
        opciones: [
          {
            id: 'b_inf_base',
            nombre: 'INSCRIPCION.LICENCIAS.INFANTIL',
            precio: 61.48,
          },
          {
            id: 'b_inf_fedme',
            nombre: 'INSCRIPCION.LICENCIAS.INFANTIL_FEDME',
            precio: 63.98,
          },
        ],
      },
    ],
  },
  {
    id: 'mod_c',
    nombre: 'INSCRIPCION.LICENCIAS.MOD_C.TITULO',
    descripcion: 'INSCRIPCION.LICENCIAS.MOD_C.DESC',
    categorias: [
      {
        categoria: 'Adulto',
        opciones: [
          {
            id: 'c_adu_base',
            nombre: 'INSCRIPCION.LICENCIAS.ADULTO',
            precio: 150.51,
          },
          {
            id: 'c_adu_fedme',
            nombre: 'INSCRIPCION.LICENCIAS.ADULTO_FEDME',
            precio: 166.01,
          },
        ],
      },
      {
        categoria: 'Juvenil',
        opciones: [
          {
            id: 'c_juv_base',
            nombre: 'INSCRIPCION.LICENCIAS.JUVENIL',
            precio: 139.07,
          },
          {
            id: 'c_juv_fedme',
            nombre: 'INSCRIPCION.LICENCIAS.JUVENIL_FEDME',
            precio: 147.07,
          },
        ],
      },
      {
        categoria: 'Infantil',
        opciones: [
          {
            id: 'c_inf_base',
            nombre: 'INSCRIPCION.LICENCIAS.INFANTIL',
            precio: 130.54,
          },
          {
            id: 'c_inf_fedme',
            nombre: 'INSCRIPCION.LICENCIAS.INFANTIL_FEDME',
            precio: 133.04,
          },
        ],
      },
    ],
  },
];

export const PROVINCIAS_ESPANA = [
  'Álava',
  'Albacete',
  'Alicante',
  'Almería',
  'Asturias',
  'Ávila',
  'Badajoz',
  'Barcelona',
  'Burgos',
  'Cáceres',
  'Cádiz',
  'Cantabria',
  'Castellón',
  'Ciudad Real',
  'Córdoba',
  'Cuenca',
  'Gerona',
  'Granada',
  'Guadalajara',
  'Guipúzcoa',
  'Huelva',
  'Huesca',
  'Islas Baleares',
  'Jaén',
  'La Coruña',
  'La Rioja',
  'Las Palmas',
  'León',
  'Lérida',
  'Lugo',
  'Madrid',
  'Málaga',
  'Murcia',
  'Navarra',
  'Orense',
  'Palencia',
  'Pontevedra',
  'Salamanca',
  'Santa Cruz de Tenerife',
  'Segovia',
  'Sevilla',
  'Soria',
  'Tarragona',
  'Teruel',
  'Toledo',
  'Valencia',
  'Valladolid',
  'Vizcaya',
  'Zamora',
  'Zaragoza',
  'Ceuta',
  'Melilla',
];

@Component({
  selector: 'app-inscripcion',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatDatepickerModule,
    MatCardModule,
    MatIconModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatAutocompleteModule,
    AsyncPipe,
    CurrencyPipe,
  ],
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'es-ES' },
  ],

  template: `
    <div class="form-page">
      <div class="container">
        <header class="form-header">
          <p class="eyebrow">{{ 'INSCRIPCION.EYEBROW' | translate }}</p>
          <h1>{{ 'INSCRIPCION.TITULO' | translate }}</h1>
          <p>{{ 'INSCRIPCION.INTRO' | translate }}</p>
        </header>

        <div class="form-shell">
        @if (isSent() && submittedSummary(); as summary) {
          <!-- PANTALLA DE CONFIRMACIÓN TRAS ENVIAR -->
          <div class="mt-2">
            <div class="alert alert-success d-flex align-items-center gap-2 mb-4">
              <mat-icon class="flex-shrink-0">check_circle</mat-icon>
              <div>
                <strong>{{ 'INSCRIPCION.EXITO_TITULO' | translate }}</strong>
                <div class="small">{{ 'INSCRIPCION.EXITO' | translate }}</div>
              </div>
            </div>

            <mat-card class="bg-light p-3 p-md-4 mb-4 border-0">
              <h5 class="mb-3">{{ 'INSCRIPCION.RESUMEN_DATOS' | translate }}</h5>
              <div class="row small">
                <div class="col-md-6">
                  <p class="mb-1">
                    <strong>{{ 'INSCRIPCION.NOMBRE' | translate }}:</strong>
                    {{ summary.nombreCompleto }}
                  </p>
                  <p class="mb-1">
                    <strong>{{ 'INSCRIPCION.DNI' | translate }}:</strong>
                    {{ summary.dni }}
                  </p>
                  <p class="mb-1">
                    <strong>{{ 'INSCRIPCION.EMAIL' | translate }}:</strong>
                    {{ summary.email }}
                  </p>
                </div>
                <div class="col-md-6">
                  <p class="mb-1">
                    <strong>{{ 'INSCRIPCION.SITUACION_RESUMEN' | translate }}:</strong>
                    {{ summary.situacionLabel | translate }}
                  </p>
                  @if (summary.licenciaNombre) {
                    <p class="mb-1">
                      <strong>{{ 'INSCRIPCION.LICENCIA_ELEGIDA' | translate }}:</strong>
                      {{ summary.licenciaNombre }}
                    </p>
                    <p class="mb-1">
                      <strong>{{ 'INSCRIPCION.FORMATO_LICENCIA' | translate }}:</strong>
                      {{ summary.formatoLicencia }}
                    </p>
                  }
                </div>
              </div>
            </mat-card>

            <mat-card class="border-primary border p-3 p-md-4 mb-4 shadow-sm">
              <h5 class="text-primary mb-3">
                <mat-icon class="align-middle me-2">payments</mat-icon>
                {{ 'INSCRIPCION.INFO_PAGO_TITULO' | translate }}
              </h5>

              <div class="d-flex justify-content-between align-items-center bg-light p-3 rounded mb-3">
                <div>
                  <div class="small text-muted">{{ 'INSCRIPCION.TOTAL_PAGAR' | translate }}</div>
                  <div class="fs-4 fw-bold text-primary">
                    {{ summary.total | currency: 'EUR' }}
                  </div>
                </div>
                <button
                  mat-stroked-button
                  color="primary"
                  type="button"
                  (click)="copyText(formatAmount(summary.total), 'INSCRIPCION.IMPORTE_COPIADO')"
                >
                  <mat-icon class="me-1">content_copy</mat-icon>
                  {{ 'INSCRIPCION.COPIAR' | translate }}
                </button>
              </div>

              <p class="mb-2">{{ 'INSCRIPCION.TRANSFERENCIA_INSTRUCCION' | translate }}</p>
              <div
                class="bg-dark text-white p-3 rounded text-center fs-5 fw-mono mb-3 iban-container d-flex justify-content-center align-items-center gap-2"
                (click)="copyText(clubIban, 'INSCRIPCION.IBAN_COPIADO')"
                [matTooltip]="'INSCRIPCION.COPIAR_IBAN' | translate"
                matTooltipPosition="above"
              >
                <span>{{ clubIban }}</span>
                <mat-icon style="font-size: 20px; height: 20px; width: 20px;">content_copy</mat-icon>
              </div>

              <div class="alert alert-warning d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div>
                  <strong>{{ 'INSCRIPCION.CONCEPTO' | translate }}:</strong>
                  {{ summary.concepto }}
                </div>
                <button
                  mat-stroked-button
                  type="button"
                  (click)="copyText(summary.concepto, 'INSCRIPCION.CONCEPTO_COPIADO')"
                >
                  <mat-icon class="me-1">content_copy</mat-icon>
                  {{ 'INSCRIPCION.COPIAR' | translate }}
                </button>
              </div>

              <p class="small text-muted mb-2">
                <i class="bi bi-info-circle me-1"></i>
                {{ 'INSCRIPCION.NOTA_CAJERO' | translate }}
              </p>

              @if (summary.esFisica) {
                <div class="alert alert-info py-2 px-3 small mb-0">
                  <i class="bi bi-geo-alt-fill me-1"></i>
                  {{ 'INSCRIPCION.RECOGIDA_LICENCIA' | translate }}
                </div>
              }
            </mat-card>

            <div class="text-center mt-4">
              <button
                mat-flat-button
                color="primary"
                type="button"
                (click)="nuevaInscripcion()"
              >
                <mat-icon class="me-1">person_add</mat-icon>
                {{ 'INSCRIPCION.NUEVA_INSCRIPCION' | translate }}
              </button>
            </div>
          </div>
        } @else {
          <mat-stepper
            [orientation]="(stepperOrientation$ | async)!"
            #stepper
            [linear]="true"
            (selectionChange)="onStepChange($event)"
          >
            <!-- PASO 1: DATOS PERSONALES -->
            <mat-step
              [stepControl]="personalDataForm"
              [errorMessage]="'INSCRIPCION.ERROR.REQUERIDO' | translate"
            >
              <form [formGroup]="personalDataForm">
                <ng-template matStepLabel
                  ><span class="step-ico" aria-hidden="true"
                    ><i class="bi bi-person"></i></span
                  >{{ 'INSCRIPCION.PASO1.TITULO' | translate }}</ng-template
                >

                <div class="form-fields">

                  <div class="row">
                    <div class="col-md-6">
                      <mat-form-field subscriptSizing="dynamic" appearance="outline" class="w-100">
                        <mat-label>{{ 'INSCRIPCION.NOMBRE' | translate }}</mat-label>
                        <input matInput formControlName="nombre" required />
                        @if (personalDataForm.get('nombre')?.hasError('required')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.REQUERIDO' | translate }}</mat-error>
                        }
                      </mat-form-field>
                    </div>
                    <div class="col-md-6">
                      <mat-form-field subscriptSizing="dynamic" appearance="outline" class="w-100">
                        <mat-label>{{ 'INSCRIPCION.APELLIDOS' | translate }}</mat-label>
                        <input matInput formControlName="apellidos" required />
                        @if (personalDataForm.get('apellidos')?.hasError('required')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.REQUERIDO' | translate }}</mat-error>
                        }
                      </mat-form-field>
                    </div>
                  </div>

                  <div class="row">
                    <div class="col-md-6">
                      <mat-form-field subscriptSizing="dynamic" appearance="outline" class="w-100">
                        <mat-label>{{ 'INSCRIPCION.DNI' | translate }}</mat-label>
                        <input matInput formControlName="dni" required />
                        @if (personalDataForm.get('dni')?.hasError('required')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.REQUERIDO' | translate }}</mat-error>
                        }
                      </mat-form-field>
                    </div>
                    <div class="col-md-6">
                      <mat-form-field subscriptSizing="dynamic" appearance="outline" class="w-100">
                        <mat-label>{{ 'INSCRIPCION.FECHA_NAC' | translate }}</mat-label>
                        <input
                          matInput
                          [matDatepicker]="picker"
                          formControlName="fechaNacimiento"
                          required
                        />
                        <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
                        <mat-datepicker #picker></mat-datepicker>
                        @if (personalDataForm.get('fechaNacimiento')?.hasError('required')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.REQUERIDO' | translate }}</mat-error>
                        }
                      </mat-form-field>
                    </div>
                  </div>

                  <div class="field-group">
                    <span class="choice-label">{{ 'INSCRIPCION.GENERO' | translate }} *</span>
                    <div class="choice-grid choice-grid--2">
                      <label
                        class="choice-card choice-card--row"
                        [class.selected]="personalDataForm.get('genero')?.value === 'Mujer'"
                      >
                        <input
                          type="radio"
                          formControlName="genero"
                          value="Mujer"
                          class="choice-input"
                        />
                        <span class="choice-icon" aria-hidden="true"><i class="bi bi-gender-female"></i></span>
                        <span class="choice-title">{{ 'INSCRIPCION.MUJER' | translate }}</span>
                        <span class="choice-check" aria-hidden="true"></span>
                      </label>
                      <label
                        class="choice-card choice-card--row"
                        [class.selected]="personalDataForm.get('genero')?.value === 'Hombre'"
                      >
                        <input
                          type="radio"
                          formControlName="genero"
                          value="Hombre"
                          class="choice-input"
                        />
                        <span class="choice-icon" aria-hidden="true"><i class="bi bi-gender-male"></i></span>
                        <span class="choice-title">{{ 'INSCRIPCION.HOMBRE' | translate }}</span>
                        <span class="choice-check" aria-hidden="true"></span>
                      </label>
                    </div>
                    @if (
                      personalDataForm.get('genero')?.touched &&
                      personalDataForm.get('genero')?.hasError('required')
                    ) {
                      <p class="field-error">{{ 'INSCRIPCION.ERROR.REQUERIDO' | translate }}</p>
                    }
                  </div>
                  <div class="form-divider"></div>

                  <div class="row">
                    <div class="col-md-8">
                      <mat-form-field subscriptSizing="dynamic" appearance="outline" class="w-100">
                        <mat-label>{{ 'INSCRIPCION.DOMICILIO' | translate }}</mat-label>
                        <input matInput formControlName="domicilio" required />
                        @if (personalDataForm.get('domicilio')?.hasError('required')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.REQUERIDO' | translate }}</mat-error>
                        }
                      </mat-form-field>
                    </div>
                    <div class="col-md-4">
                      <mat-form-field subscriptSizing="dynamic" appearance="outline" class="w-100">
                        <mat-label>{{ 'INSCRIPCION.CP' | translate }}</mat-label>
                        <input
                          matInput
                          formControlName="cp"
                          maxlength="5"
                          inputmode="numeric"
                          required
                        />
                        @if (personalDataForm.get('cp')?.hasError('required')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.REQUERIDO' | translate }}</mat-error>
                        }
                        @if (personalDataForm.get('cp')?.hasError('pattern')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.CP' | translate }}</mat-error>
                        }
                      </mat-form-field>
                    </div>
                  </div>

                  <div class="row">
                    <div class="col-md-6">
                      <mat-form-field subscriptSizing="dynamic" appearance="outline" class="w-100">
                        <mat-label>{{ 'INSCRIPCION.POBLACION' | translate }}</mat-label>
                        <input matInput formControlName="poblacion" required />
                        @if (personalDataForm.get('poblacion')?.hasError('required')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.REQUERIDO' | translate }}</mat-error>
                        }
                      </mat-form-field>
                    </div>
                    <div class="col-md-6">
                      <mat-form-field subscriptSizing="dynamic" appearance="outline" class="w-100">
                        <mat-label>{{ 'INSCRIPCION.PROVINCIA' | translate }}</mat-label>
                        <input
                          type="text"
                          matInput
                          formControlName="provincia"
                          [matAutocomplete]="auto"
                          required
                        />
                        <mat-autocomplete #auto="matAutocomplete">
                          @for (option of filteredProvincias$ | async; track option) {
                            <mat-option [value]="option">{{ option }}</mat-option>
                          }
                        </mat-autocomplete>
                        @if (personalDataForm.get('provincia')?.hasError('required')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.REQUERIDO' | translate }}</mat-error>
                        }
                      </mat-form-field>
                    </div>
                  </div>

                  <div class="row">
                    <div class="col-md-6">
                      <mat-form-field subscriptSizing="dynamic" appearance="outline" class="w-100">
                        <mat-label>{{ 'INSCRIPCION.EMAIL' | translate }}</mat-label>
                        <input matInput type="email" formControlName="email" required />
                        @if (personalDataForm.get('email')?.hasError('required')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.REQUERIDO' | translate }}</mat-error>
                        }
                        @if (personalDataForm.get('email')?.hasError('email')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.EMAIL' | translate }}</mat-error>
                        }
                      </mat-form-field>
                    </div>
                    <div class="col-md-6">
                      <mat-form-field subscriptSizing="dynamic" appearance="outline" class="w-100">
                        <mat-label>{{ 'INSCRIPCION.TELEFONO' | translate }}</mat-label>
                        <input matInput type="tel" formControlName="telefono" required />
                        @if (personalDataForm.get('telefono')?.hasError('required')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.REQUERIDO' | translate }}</mat-error>
                        }
                        @if (personalDataForm.get('telefono')?.hasError('pattern')) {
                          <mat-error>{{ 'INSCRIPCION.ERROR.TELEFONO' | translate }}</mat-error>
                        }
                      </mat-form-field>
                    </div>
                  </div>
                </div>
              </form>
            </mat-step>

            <!-- PASO 2: MODALIDAD Y LICENCIA -->
            <mat-step
              [stepControl]="licenciaForm"
              [errorMessage]="'INSCRIPCION.ERROR.REQUERIDO' | translate"
            >
              <form [formGroup]="licenciaForm">
                <ng-template matStepLabel
                  ><span class="step-ico" aria-hidden="true"
                    ><i class="bi bi-card-checklist"></i></span
                  >{{ 'INSCRIPCION.PASO2.TITULO' | translate }}</ng-template
                >

                <p class="step-lead">{{ 'INSCRIPCION.SITUACION_LEAD' | translate }}</p>

                <div class="form-group">
                  <span class="choice-label">{{ 'INSCRIPCION.SITUACION_PREGUNTA' | translate }}</span>
                  <div class="choice-grid choice-grid--2">
                    <label
                      class="choice-card choice-card--wide"
                      [class.selected]="licenciaForm.get('situacion')?.value === 'Socio + FEMECV'"
                    >
                      <input
                        type="radio"
                        formControlName="situacion"
                        value="Socio + FEMECV"
                        class="choice-input"
                      />
                      <span class="choice-icon" aria-hidden="true"><i class="bi bi-person-vcard"></i></span>
                      <span class="choice-body">
                        <span class="choice-title">{{ 'INSCRIPCION.SITUACION.FEMECV' | translate }}</span>
                        <span class="choice-desc">{{ 'INSCRIPCION.SITUACION.FEMECV_DESC' | translate }}</span>
                      </span>
                      <span class="choice-check" aria-hidden="true"></span>
                    </label>

                    <label
                      class="choice-card"
                      [class.selected]="licenciaForm.get('situacion')?.value === 'Otro Club'"
                    >
                      <input type="radio" formControlName="situacion" value="Otro Club" class="choice-input" />
                      <span class="choice-icon" aria-hidden="true"><i class="bi bi-building"></i></span>
                      <span class="choice-body">
                        <span class="choice-title">{{ 'INSCRIPCION.SITUACION.OTRO_CLUB' | translate }}</span>
                        <span class="choice-desc">{{ 'INSCRIPCION.SITUACION.OTRO_CLUB_DESC' | translate }}</span>
                      </span>
                      <span class="choice-check" aria-hidden="true"></span>
                    </label>

                    <label
                      class="choice-card"
                      [class.selected]="licenciaForm.get('situacion')?.value === 'No deseo federarme'"
                    >
                      <input
                        type="radio"
                        formControlName="situacion"
                        value="No deseo federarme"
                        class="choice-input"
                      />
                      <span class="choice-icon" aria-hidden="true"><i class="bi bi-people"></i></span>
                      <span class="choice-body">
                        <span class="choice-title">{{ 'INSCRIPCION.SITUACION.NO_FEDERARME' | translate }}</span>
                        <span class="choice-desc">{{ 'INSCRIPCION.SITUACION.NO_FEDERARME_DESC' | translate }}</span>
                      </span>
                      <span class="choice-check" aria-hidden="true"></span>
                    </label>
                  </div>
                </div>

                <div class="form-divider"></div>

                <!-- Lógica condicional: Otro Club -->
                @if (licenciaForm.get('situacion')?.value === 'Otro Club') {
                  <div class="row mt-3 border p-2 p-md-3 rounded bg-light mb-3">
                    <div class="col-md-6">
                      <mat-form-field subscriptSizing="dynamic" appearance="outline" class="w-100">
                        <mat-label>{{
                          'INSCRIPCION.NOMBRE_CLUB' | translate
                        }}</mat-label>
                        <input matInput formControlName="nombreClub" />
                        @if (
                          licenciaForm.get('nombreClub')?.hasError('required')
                        ) {
                          <mat-error>{{
                            'INSCRIPCION.ERROR.REQUERIDO' | translate
                          }}</mat-error>
                        }
                      </mat-form-field>
                    </div>
                    <div
                      class="col-md-6 d-flex flex-column justify-content-center"
                    >
                      <label class="upload">
                        <input
                          #imagenLicenciaInput
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf"
                          (change)="onFileChange($event, 'imagenLicencia')"
                        />
                        <span class="upload-icon" aria-hidden="true">
                          <i class="bi bi-cloud-arrow-up"></i>
                        </span>
                        <span class="upload-text">
                          <strong>{{ 'INSCRIPCION.SUBIR_LICENCIA' | translate }} *</strong>
                          <small>{{ 'INSCRIPCION.SUBIR_AYUDA' | translate }}</small>
                        </span>
                      </label>
                      @if (getSelectedFile('imagenLicencia'); as f) {
                        <div class="upload-file">
                          <i class="bi bi-paperclip" aria-hidden="true"></i>
                          <span class="text-truncate">{{ f.name }} ({{ formatFileSize(f.size) }})</span>
                          <button
                            type="button"
                            class="upload-remove"
                            (click)="clearFile('imagenLicencia', imagenLicenciaInput)"
                          >
                            <i class="bi bi-x-lg" aria-hidden="true"></i>
                            {{ 'INSCRIPCION.QUITAR_ARCHIVO' | translate }}
                          </button>
                        </div>
                      }
                      @if (
                        licenciaForm.get('imagenLicencia')?.touched &&
                        licenciaForm.get('imagenLicencia')?.hasError('required')
                      ) {
                        <mat-error class="small mt-1">{{
                          'INSCRIPCION.ERROR.REQUERIDO' | translate
                        }}</mat-error>
                      }
                      @if (
                        licenciaForm.get('imagenLicencia')?.hasError('invalidType')
                      ) {
                        <mat-error class="small mt-1">{{
                          'INSCRIPCION.ERROR.TIPO_ARCHIVO' | translate
                        }}</mat-error>
                      }
                      @if (
                        licenciaForm.get('imagenLicencia')?.hasError('maxSize')
                      ) {
                        <mat-error class="small mt-1">{{
                          'INSCRIPCION.ERROR.TAMANO_ARCHIVO' | translate
                        }}</mat-error>
                      }
                    </div>
                  </div>
                }

                <!-- Lógica condicional: Socio + FEMECV -->
                @if (licenciaForm.get('situacion')?.value === 'Socio + FEMECV') {
                  <div class="form-group">
                    <span class="choice-label">{{ 'INSCRIPCION.MODALIDAD' | translate }}</span>

                    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                      @if (categoriaEdad(); as cat) {
                        <span class="badge bg-primary-subtle text-primary-emphasis px-2 py-1">
                          <i class="bi bi-person-badge me-1"></i>
                          {{ 'INSCRIPCION.CATEGORIA_DETECTADA' | translate }}:
                          <strong>{{ 'INSCRIPCION.' + cat | translate }}</strong>
                        </span>
                      }
                      <a
                        href="https://www.femecv.com/licencias-y-seguros/licencia-de-montana-femecv"
                        target="_blank"
                        rel="noopener"
                        class="tarifas-link ms-auto"
                      >
                        <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i>
                        {{ 'INSCRIPCION.VER_TARIFAS' | translate }}
                      </a>
                    </div>

                    <div class="choice-grid choice-grid--mods">
                      @for (modalidad of getFilteredTarifas(); track modalidad.id) {
                        <button
                          type="button"
                          class="choice-card choice-card--mod"
                          [class.selected]="getSelectedModalidad()?.id === modalidad.id"
                          (click)="selectModalidad(modalidad)"
                          [attr.aria-pressed]="getSelectedModalidad()?.id === modalidad.id"
                        >
                          <span class="choice-body">
                            <span class="choice-title">{{ modalidad.nombre | translate }}</span>
                            <span class="choice-desc">{{ modalidad.descripcion | translate }}</span>
                          </span>
                          <span class="choice-price">
                            {{ 'INSCRIPCION.DESDE' | translate }}
                            {{ getModalidadMinPrice(modalidad) | currency: 'EUR' }}
                          </span>
                          <span class="choice-check" aria-hidden="true"></span>
                        </button>
                      }
                    </div>

                    @if (getSelectedModalidad(); as modalidad) {
                      <div class="field-group mt-4">
                        <span class="choice-label">{{ 'INSCRIPCION.TIPO_LICENCIA' | translate }}</span>
                        <div class="choice-grid choice-grid--2">
                          @for (opc of getOpcionesFor(modalidad); track opc.id) {
                            <label
                              class="choice-card choice-card--row"
                              [class.selected]="licenciaForm.get('licenciaElegida')?.value === opc.id"
                            >
                              <input
                                type="radio"
                                formControlName="licenciaElegida"
                                [value]="opc.id"
                                class="choice-input"
                              />
                              <span class="choice-body">
                                <span class="choice-title">{{ opc.nombre | translate }}</span>
                                <span class="choice-desc">{{ getOpcionDesc(opc) | translate }}</span>
                              </span>
                              <span class="choice-price">{{ opc.precio | currency: 'EUR' }}</span>
                              <span class="choice-check" aria-hidden="true"></span>
                            </label>
                          }
                        </div>
                        @if (licenciaForm.get('licenciaElegida')?.hasError('required')) {
                          <p class="field-error">{{ 'INSCRIPCION.ERROR.REQUERIDO' | translate }}</p>
                        }
                      </div>
                    }

                    <div class="form-note mt-3">
                      <i class="bi bi-info-circle" aria-hidden="true"></i>
                      <span>{{ 'INSCRIPCION.INFO_FEDME' | translate }}</span>
                    </div>
                    <p class="form-hint">{{ 'INSCRIPCION.OTRAS_MODALIDADES' | translate }}</p>
                  </div>

                  <div class="form-divider"></div>

                  <div class="form-group">
                    <span class="choice-label">{{ 'INSCRIPCION.FORMATO_LICENCIA' | translate }}</span>

                    <div class="choice-grid choice-grid--2">
                      <label
                        class="choice-card"
                        [class.selected]="licenciaForm.get('formatoLicencia')?.value === 'Digital'"
                      >
                        <input type="radio" formControlName="formatoLicencia" value="Digital" class="choice-input" />
                        <span class="choice-icon" aria-hidden="true"><i class="bi bi-phone"></i></span>
                        <span class="choice-body">
                          <span class="choice-title">{{ 'INSCRIPCION.FORMATO.DIGITAL' | translate }}</span>
                          <span class="choice-desc">{{ 'INSCRIPCION.FORMATO.DIGITAL_DESC' | translate }}</span>
                        </span>
                        <span class="choice-check" aria-hidden="true"></span>
                      </label>

                      <label
                        class="choice-card"
                        [class.selected]="licenciaForm.get('formatoLicencia')?.value === 'Físico'"
                      >
                        <input type="radio" formControlName="formatoLicencia" value="Físico" class="choice-input" />
                        <span class="choice-icon" aria-hidden="true"><i class="bi bi-credit-card-2-front"></i></span>
                        <span class="choice-body">
                          <span class="choice-title">{{ 'INSCRIPCION.FORMATO.FISICO' | translate }}</span>
                          <span class="choice-desc">{{ 'INSCRIPCION.FORMATO.FISICO_DESC' | translate }}</span>
                        </span>
                        <span class="choice-check" aria-hidden="true"></span>
                      </label>
                    </div>

                    @if (licenciaForm.get('formatoLicencia')?.value === 'Físico') {
                      <div class="alert alert-secondary py-2 px-3 small mt-3 mb-0">
                        <i class="bi bi-geo-alt-fill me-2"></i>
                        {{ 'INSCRIPCION.RECOGIDA_LICENCIA' | translate }}
                      </div>
                    }
                  </div>
                }
                <!-- Lógica condicional: Modalidad A Familiar -->
                @if (isModalidadAFamiliarSelected()) {
                  <div class="row mt-3 border p-2 p-md-3 rounded bg-light mb-3">
                    <div class="col-12 mb-3">
                      <div
                        class="alert alert-warning py-2 px-3 small border-warning"
                      >
                        <i class="bi bi-exclamation-triangle-fill me-2"></i>
                        {{ 'INSCRIPCION.INFO_MOD_FAMILIAR' | translate }}
                      </div>
                    </div>
                    <div class="col-md-6 d-flex flex-column mb-3">
                      <label class="upload">
                        <input
                          #dniMenorInput
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf"
                          (change)="onFileChange($event, 'dniMenor')"
                        />
                        <span class="upload-icon" aria-hidden="true">
                          <i class="bi bi-cloud-arrow-up"></i>
                        </span>
                        <span class="upload-text">
                          <strong>{{ 'INSCRIPCION.SUBIR_DNI_MENOR' | translate }} *</strong>
                          <small>{{ 'INSCRIPCION.SUBIR_AYUDA' | translate }}</small>
                        </span>
                      </label>
                      @if (getSelectedFile('dniMenor'); as f) {
                        <div class="upload-file">
                          <i class="bi bi-paperclip" aria-hidden="true"></i>
                          <span class="text-truncate">{{ f.name }} ({{ formatFileSize(f.size) }})</span>
                          <button
                            type="button"
                            class="upload-remove"
                            (click)="clearFile('dniMenor', dniMenorInput)"
                          >
                            <i class="bi bi-x-lg" aria-hidden="true"></i>
                            {{ 'INSCRIPCION.QUITAR_ARCHIVO' | translate }}
                          </button>
                        </div>
                      }
                      @if (
                        licenciaForm.get('dniMenor')?.touched &&
                        licenciaForm.get('dniMenor')?.hasError('required')
                      ) {
                        <mat-error class="small mt-1">{{
                          'INSCRIPCION.ERROR.REQUERIDO' | translate
                        }}</mat-error>
                      }
                      @if (licenciaForm.get('dniMenor')?.hasError('invalidType')) {
                        <mat-error class="small mt-1">{{
                          'INSCRIPCION.ERROR.TIPO_ARCHIVO' | translate
                        }}</mat-error>
                      }
                      @if (licenciaForm.get('dniMenor')?.hasError('maxSize')) {
                        <mat-error class="small mt-1">{{
                          'INSCRIPCION.ERROR.TAMANO_ARCHIVO' | translate
                        }}</mat-error>
                      }
                    </div>
                    <div class="col-md-6 d-flex flex-column mb-3">
                      <label class="upload">
                        <input
                          #acreditacionPadreInput
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf"
                          (change)="onFileChange($event, 'acreditacionPadre')"
                        />
                        <span class="upload-icon" aria-hidden="true">
                          <i class="bi bi-cloud-arrow-up"></i>
                        </span>
                        <span class="upload-text">
                          <strong>{{ 'INSCRIPCION.SUBIR_ACREDITACION_PADRE' | translate }} *</strong>
                          <small>{{ 'INSCRIPCION.SUBIR_AYUDA' | translate }}</small>
                        </span>
                      </label>
                      @if (getSelectedFile('acreditacionPadre'); as f) {
                        <div class="upload-file">
                          <i class="bi bi-paperclip" aria-hidden="true"></i>
                          <span class="text-truncate">{{ f.name }} ({{ formatFileSize(f.size) }})</span>
                          <button
                            type="button"
                            class="upload-remove"
                            (click)="clearFile('acreditacionPadre', acreditacionPadreInput)"
                          >
                            <i class="bi bi-x-lg" aria-hidden="true"></i>
                            {{ 'INSCRIPCION.QUITAR_ARCHIVO' | translate }}
                          </button>
                        </div>
                      }
                      @if (
                        licenciaForm.get('acreditacionPadre')?.touched &&
                        licenciaForm
                          .get('acreditacionPadre')
                          ?.hasError('required')
                      ) {
                        <mat-error class="small mt-1">{{
                          'INSCRIPCION.ERROR.REQUERIDO' | translate
                        }}</mat-error>
                      }
                      @if (
                        licenciaForm
                          .get('acreditacionPadre')
                          ?.hasError('invalidType')
                      ) {
                        <mat-error class="small mt-1">{{
                          'INSCRIPCION.ERROR.TIPO_ARCHIVO' | translate
                        }}</mat-error>
                      }
                      @if (
                        licenciaForm
                          .get('acreditacionPadre')
                          ?.hasError('maxSize')
                      ) {
                        <mat-error class="small mt-1">{{
                          'INSCRIPCION.ERROR.TAMANO_ARCHIVO' | translate
                        }}</mat-error>
                      }
                    </div>
                  </div>
                }
              </form>
            </mat-step>

            <!-- PASO 3: COMUNICACIONES Y PRIVACIDAD -->
            <mat-step
              [stepControl]="privacyForm"
              [errorMessage]="'INSCRIPCION.ERROR.REQUERIDO' | translate"
            >
              <form [formGroup]="privacyForm">
                <ng-template matStepLabel
                  ><span class="step-ico" aria-hidden="true"
                    ><i class="bi bi-shield-check"></i></span
                  >{{ 'INSCRIPCION.PASO3.TITULO' | translate }}</ng-template
                >

                <div class="mt-4 d-flex flex-column gap-3">
                  <div class="alert alert-info py-2 px-3 small mb-0">
                    <div class="fw-bold mb-1">
                      <mat-icon
                        class="align-middle me-1"
                        style="font-size: 18px; height: 18px; width: 18px;"
                        >campaign</mat-icon
                      >
                      {{ 'INSCRIPCION.WHATSAPP_INFO_TITULO' | translate }}
                    </div>
                    <div>{{ 'INSCRIPCION.WHATSAPP_INFO' | translate }}</div>
                  </div>

                  <div>
                    <mat-checkbox formControlName="unirseWhatsapp">
                      {{ 'INSCRIPCION.WHATSAPP_CHECK' | translate }}
                    </mat-checkbox>
                    <p class="small text-muted ms-4 mb-0">
                      {{ 'INSCRIPCION.WHATSAPP_SOCIOS_DESC' | translate }}
                    </p>
                  </div>

                  <details class="border rounded p-3 bg-light small">
                    <summary class="fw-bold" style="cursor: pointer;">
                      {{ 'INSCRIPCION.PRIVACIDAD_VER_TEXTO' | translate }}
                    </summary>
                    <div class="mt-2 privacy-text">
                      <p class="mb-2">
                        {{ 'INSCRIPCION.PRIVACIDAD_TEXTO.RESPONSABLE' | translate }}
                      </p>
                      <p class="mb-2">
                        {{ 'INSCRIPCION.PRIVACIDAD_TEXTO.FINALIDAD' | translate }}
                      </p>
                      <p class="mb-2">
                        {{ 'INSCRIPCION.PRIVACIDAD_TEXTO.DESTINATARIOS' | translate }}
                      </p>
                      <p class="mb-2">
                        {{ 'INSCRIPCION.PRIVACIDAD_TEXTO.CONSERVACION' | translate }}
                      </p>
                      <p class="mb-0 fw-semibold">
                        {{ 'INSCRIPCION.PRIVACIDAD_TEXTO.MENORES' | translate }}
                      </p>
                    </div>
                  </details>

                  @if (isMenor()) {
                    <div
                      class="alert alert-warning py-2 px-3 small border-warning mb-0"
                    >
                      <div class="fw-bold mb-1">
                        <i class="bi bi-exclamation-triangle-fill me-1"></i>
                        {{ 'INSCRIPCION.AVISO_MENOR_TITULO' | translate }}
                      </div>
                      <div>
                        {{ 'INSCRIPCION.AVISO_MENOR_TEXTO' | translate }}
                      </div>
                    </div>
                  }

                  <div>
                    <mat-checkbox formControlName="aceptarPrivacidad" required>
                      {{ 'INSCRIPCION.PRIVACIDAD_CHECK' | translate }} *
                    </mat-checkbox>
                    @if (
                      privacyForm.get('aceptarPrivacidad')?.touched &&
                      privacyForm.get('aceptarPrivacidad')?.invalid
                    ) {
                      <mat-error class="ms-4 small d-block mt-1">{{
                        'INSCRIPCION.ERROR.PRIVACIDAD' | translate
                      }}</mat-error>
                    }
                  </div>
                </div>
              </form>
            </mat-step>

            <!-- PASO 4: RESUMEN Y PAGO -->
            <mat-step>
              <ng-template matStepLabel
                ><span class="step-ico" aria-hidden="true"
                  ><i class="bi bi-receipt"></i></span
                >{{ 'INSCRIPCION.PASO4.TITULO' | translate }}</ng-template
              >

              <div class="mt-3">
                <h4 class="mb-3">
                  {{ 'INSCRIPCION.RESUMEN_DATOS' | translate }}
                </h4>
                <div class="row mb-4">
                  <div class="col-md-6">
                    <p>
                      <strong>{{ 'INSCRIPCION.NOMBRE' | translate }}:</strong>
                      {{ personalDataForm.value.nombre }}
                      {{ personalDataForm.value.apellidos }}
                    </p>
                    <p>
                      <strong>{{ 'INSCRIPCION.DNI' | translate }}:</strong>
                      {{ personalDataForm.value.dni }}
                    </p>
                    <p>
                      <strong>{{ 'INSCRIPCION.EMAIL' | translate }}:</strong>
                      {{ personalDataForm.value.email }}
                    </p>
                  </div>
                  <div class="col-md-6">
                    <p>
                      <strong
                        >{{
                          'INSCRIPCION.SITUACION_RESUMEN' | translate
                        }}:</strong
                      >
                      {{
                        getSituacionLabel(licenciaForm.value.situacion)
                          | translate
                      }}
                    </p>
                    @if (licenciaForm.value.licenciaElegida) {
                      <p>
                        <strong
                          >{{
                            'INSCRIPCION.LICENCIA_ELEGIDA' | translate
                          }}:</strong
                        >
                        {{
                          getLicenciaName(licenciaForm.value.licenciaElegida)
                        }}
                      </p>
                    }
                  </div>
                </div>

                <mat-card class="bg-light p-2 p-md-4 mb-4 border-0">
                  <h4 class="mb-3 text-center">
                    {{ 'INSCRIPCION.TOTAL_PAGAR' | translate }}
                  </h4>
                  <div class="d-flex justify-content-between border-bottom py-2">
                    <span>{{ 'INSCRIPCION.CUOTA_BASE' | translate }}</span>
                    <span>{{ cuotaSocioBase | currency: 'EUR' }}</span>
                  </div>
                  @if (getLicenciaPrice() > 0) {
                    <div
                      class="d-flex justify-content-between border-bottom py-2"
                    >
                      <span
                        >{{ 'INSCRIPCION.PRECIO_LICENCIA' | translate }} ({{
                          getLicenciaName(licenciaForm.value.licenciaElegida)
                        }})</span
                      >
                      <span>{{ getLicenciaPrice() | currency: 'EUR' }}</span>
                    </div>
                  }
                  @if (isTarjetaFisicaSelected()) {
                    <div
                      class="d-flex justify-content-between border-bottom py-2"
                    >
                      <span>{{
                        'INSCRIPCION.SUPLEMENTO_FISICO' | translate
                      }}</span>
                      <span>{{ suplementoFisica | currency: 'EUR' }}</span>
                    </div>
                  }
                  <div class="d-flex justify-content-between align-items-center py-3 fw-bold fs-4">
                    <span>{{ 'INSCRIPCION.TOTAL' | translate }}</span>
                    <div class="d-flex align-items-center gap-2">
                      <span class="text-primary">{{
                        calculateTotal() | currency: 'EUR'
                      }}</span>
                      <button
                        mat-icon-button
                        type="button"
                        (click)="copyText(formatAmount(calculateTotal()), 'INSCRIPCION.IMPORTE_COPIADO')"
                        [matTooltip]="'INSCRIPCION.COPIAR' | translate"
                      >
                        <mat-icon>content_copy</mat-icon>
                      </button>
                    </div>
                  </div>
                </mat-card>

                <mat-card class="border-primary border p-2 p-md-4 mb-4 shadow-sm">
                  <h5 class="text-primary mb-3">
                    <mat-icon class="align-middle me-2">payments</mat-icon
                    >{{ 'INSCRIPCION.INFO_PAGO_TITULO' | translate }}
                  </h5>
                  <p>{{ 'INSCRIPCION.TRANSFERENCIA_INSTRUCCION' | translate }}</p>
                  <div
                    class="bg-dark text-white p-3 rounded text-center fs-5 fw-mono mb-3 iban-container d-flex justify-content-center align-items-center gap-2"
                    (click)="copyText(clubIban, 'INSCRIPCION.IBAN_COPIADO')"
                    [matTooltip]="'INSCRIPCION.COPIAR_IBAN' | translate"
                    matTooltipPosition="above"
                  >
                    <span>{{ clubIban }}</span>
                    <mat-icon style="font-size: 20px; height: 20px; width: 20px;">content_copy</mat-icon>
                  </div>
                  <div class="alert alert-warning d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                    <div>
                      <strong>{{ 'INSCRIPCION.CONCEPTO' | translate }}:</strong>
                      {{ getConceptoPago() }}
                    </div>
                    <button
                      mat-stroked-button
                      type="button"
                      (click)="copyText(getConceptoPago(), 'INSCRIPCION.CONCEPTO_COPIADO')"
                    >
                      <mat-icon class="me-1">content_copy</mat-icon>
                      {{ 'INSCRIPCION.COPIAR' | translate }}
                    </button>
                  </div>
                  <p class="small text-muted mb-2">
                    <i class="bi bi-info-circle me-1"></i>
                    {{ 'INSCRIPCION.NOTA_CAJERO' | translate }}
                  </p>
                  @if (isTarjetaFisicaSelected()) {
                    <div class="alert alert-info py-2 px-3 small mb-0">
                      <i class="bi bi-geo-alt-fill me-1"></i>
                      {{ 'INSCRIPCION.RECOGIDA_LICENCIA' | translate }}
                    </div>
                  }
                </mat-card>
              </div>
            </mat-step>
          </mat-stepper>

          <div class="form-action-spacer" aria-hidden="true"></div>

          <div class="form-action-bar" [style.bottom.px]="barOffset()">
            <div class="container">
              <div class="form-action-inner">
                <div class="form-action-progress">
                  <span class="form-action-kicker">
                    {{
                      'INSCRIPCION.PASO_PROGRESO'
                        | translate
                          : { current: currentStep() + 1, total: totalSteps }
                    }}
                    <span class="form-action-title">{{
                      currentStepTitleKey() | translate
                    }}</span>
                  </span>
                  <span class="form-action-track" aria-hidden="true">
                    <span
                      class="form-action-fill"
                      [style.width.%]="stepProgress()"
                    ></span>
                  </span>
                </div>

                <div class="form-action-buttons">
                  <button
                    mat-stroked-button
                    type="button"
                    class="form-action-back"
                    (click)="previousStep()"
                    [disabled]="currentStep() === 0 || isSending()"
                  >
                    <i class="bi bi-arrow-left" aria-hidden="true"></i>
                    {{ 'INSCRIPCION.ANTERIOR' | translate }}
                  </button>

                  @if (isLastStep()) {
                    <button
                      mat-flat-button
                      color="accent"
                      type="button"
                      class="form-action-next"
                      (click)="finalizar()"
                      [disabled]="isSending()"
                    >
                      @if (isSending()) {
                        <span
                          class="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        {{ 'INSCRIPCION.ENVIANDO' | translate }}
                      } @else {
                        {{ 'INSCRIPCION.FINALIZAR' | translate }}
                        <i class="bi bi-check2" aria-hidden="true"></i>
                      }
                    </button>
                  } @else {
                    <button
                      mat-flat-button
                      color="primary"
                      type="button"
                      class="form-action-next"
                      (click)="nextStep()"
                    >
                      {{ 'INSCRIPCION.SIGUIENTE' | translate }}
                      <i class="bi bi-arrow-right" aria-hidden="true"></i>
                    </button>
                  }
                </div>
              </div>
            </div>
          </div>
        }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .fw-mono {
        font-family: 'Courier New', Courier, monospace;
        letter-spacing: 0.04em;
      }
      .step-ico {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        margin-right: 0.5rem;
        border-radius: 50%;
        background: var(--sand-100);
        color: var(--sea-700);
        font-size: 0.88rem;
        line-height: 1;
        vertical-align: middle;
      }
      mat-stepper {
        background: transparent;
      }
      ::ng-deep .mat-horizontal-stepper-header-container {
        padding: 0 0 1.2rem;
        margin-bottom: 1.6rem;
        border-bottom: 1px solid var(--sand-200);
      }
      ::ng-deep .mat-vertical-stepper-header {
        padding: 0.9rem 0;
      }
      ::ng-deep .mat-step-label-selected .step-ico,
      ::ng-deep .mat-step-label-active .step-ico {
        background: var(--orange-100);
        color: var(--orange-700);
      }
      mat-form-field {
        margin-bottom: 16px;
      }
      .iban-container {
        cursor: pointer;
        transition: background-color 0.2s ease, transform 0.2s ease;
      }
      .iban-container:hover {
        background-color: var(--sea-700) !important;
        transform: translateY(-1px);
      }
      .mat-mdc-card {
        border-radius: var(--radius) !important;
        box-shadow: none !important;
      }
      .badge.bg-primary-subtle {
        background-color: var(--sand-100) !important;
        color: var(--sea-800) !important;
        border-radius: 999px;
        font-family: 'DM Sans', sans-serif;
      }
    `,
  ],
})
export class InscripcionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private breakpointObserver = inject(BreakpointObserver);
  private translate = inject(TranslateService);
  private snackBar = inject(MatSnackBar);
  private inscripcionService = inject(InscripcionService);
  private platformId = inject(PLATFORM_ID);

  personalDataForm!: FormGroup;
  licenciaForm!: FormGroup;
  privacyForm!: FormGroup;

  stepperOrientation$: Observable<'horizontal' | 'vertical'>;
  totalSteps = 4;
  currentStep = signal(0);
  stepProgress = computed(() =>
    Math.round(((this.currentStep() + 1) / this.totalSteps) * 100),
  );
  isLastStep = computed(() => this.currentStep() === this.totalSteps - 1);

  private readonly stepper = viewChild<MatStepper>('stepper');
  private readonly stepTitleKeys = [
    'INSCRIPCION.PASO1.TITULO',
    'INSCRIPCION.PASO2.TITULO',
    'INSCRIPCION.PASO3.TITULO',
    'INSCRIPCION.PASO4.TITULO',
  ];
  currentStepTitleKey = computed(
    () => this.stepTitleKeys[this.currentStep()],
  );

  // Lifts the fixed action bar above the site footer when it scrolls into view.
  barOffset = signal(0);

  @HostListener('window:scroll')
  @HostListener('window:resize')
  updateBarOffset(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const footer = document.querySelector('.site-footer');
    const overlap = footer
      ? Math.max(0, window.innerHeight - footer.getBoundingClientRect().top)
      : 0;
    this.barOffset.set(Math.round(overlap));
  }

  isSending = signal(false);
  isSent = signal(false);
  submittedSummary = signal<SubmittedSummary | null>(null);
  categoriaEdad = signal<'Adulto' | 'Juvenil' | 'Infantil' | null>(null);

  tarifas = TARIFAS_LICENCIAS_2027;
  provincias = PROVINCIAS_ESPANA;
  cuotaSocioBase = CUOTA_SOCIO_BASE;
  suplementoFisica = SUPLEMENTO_TARJETA_FISICA;
  clubIban = CLUB_IBAN;

  licenciaInfoMap = new Map<string, LicenciaInfo>();

  filteredProvincias$!: Observable<string[]>;

  constructor() {
    this.stepperOrientation$ = this.breakpointObserver
      .observe('(min-width: 800px)')
      .pipe(map(({ matches }) => (matches ? 'horizontal' : 'vertical')));
  }

  ngOnInit() {
    this.initLicenciaInfoMap();
    this.initForms();
  }

  private initLicenciaInfoMap() {
    for (const mod of this.tarifas) {
      for (const cat of mod.categorias) {
        for (const opc of cat.opciones) {
          this.licenciaInfoMap.set(opc.id, {
            modalidadNombre: mod.nombre,
            opcionNombre: opc.nombre,
            categoria: cat.categoria,
            precio: opc.precio,
            precioFormatted: opc.precio.toLocaleString('de-DE', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }),
          });
        }
      }
    }
  }

  onStepChange(event: StepperSelectionEvent) {
    this.currentStep.set(event.selectedIndex);
    const prevIndex = event.previouslySelectedIndex;
    let formToValidate: FormGroup | null = null;

    if (prevIndex === 0) formToValidate = this.personalDataForm;
    else if (prevIndex === 1) formToValidate = this.licenciaForm;
    else if (prevIndex === 2) formToValidate = this.privacyForm;

    if (formToValidate) {
      this.markFormGroupTouched(formToValidate);
    }

    // On mobile the previous step can be very tall. Once Material collapses
    // it, keep the user at the beginning of the newly selected step instead
    // of leaving the viewport halfway down its content.
    if (isPlatformBrowser(this.platformId)) {
      window.setTimeout(() => {
        const activeHeader = document.querySelectorAll<HTMLElement>(
          '.mat-step-header',
        )[event.selectedIndex];
        activeHeader?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 250);
    }
  }

  nextStep(): void {
    const form = [this.personalDataForm, this.licenciaForm, this.privacyForm][
      this.currentStep()
    ];

    if (form?.invalid) {
      this.markFormGroupTouched(form);
      return;
    }

    this.stepper()?.next();
  }

  previousStep(): void {
    this.stepper()?.previous();
  }

  markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();
      control.markAsDirty();
      if ((control as any).controls) {
        this.markFormGroupTouched(control as FormGroup);
      }
    });
  }

  private initPersonalDataForm() {
    this.personalDataForm = this.fb.group({
      nombre: ['', Validators.required],
      apellidos: ['', Validators.required],
      genero: ['', Validators.required],
      fechaNacimiento: [null, Validators.required],
      dni: ['', Validators.required],
      domicilio: ['', Validators.required],
      cp: ['', [Validators.required, Validators.pattern(/^\d{5}$/)]],
      poblacion: ['', Validators.required],
      provincia: ['Alicante', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefono: [
        '',
        [Validators.required, Validators.pattern(/^[+\d\s()-]{9,15}$/)],
      ],
    });

    this.filteredProvincias$ = this.personalDataForm
      .get('provincia')!
      .valueChanges.pipe(
        startWith(''),
        map((value) => this._filterProvincias(value || '')),
      );
  }

  private initLicenciaForm() {
    this.licenciaForm = this.fb.group({
      situacion: ['Socio + FEMECV', Validators.required],
      nombreClub: [''],
      imagenLicencia: [null],
      licenciaElegida: ['a_adu_base', Validators.required],
      formatoLicencia: ['Digital'],
      dniMenor: [null],
      acreditacionPadre: [null],
    });
  }

  private initPrivacyForm() {
    this.privacyForm = this.fb.group({
      unirseWhatsapp: [false],
      aceptarPrivacidad: [false, Validators.requiredTrue],
    });
  }

  private getDefaultLicenciaForCategoria(
    cat: 'Adulto' | 'Juvenil' | 'Infantil' | null,
  ): string {
    if (cat === 'Juvenil') return 'a_juv_base';
    if (cat === 'Infantil') return 'a_inf_base';
    return 'a_adu_base';
  }

  private setupConditionalValidators() {
    // Detectar categoría de edad para 2027 a partir de la fecha de nacimiento
    this.personalDataForm
      .get('fechaNacimiento')
      ?.valueChanges.subscribe((rawDate) => {
        const cat = this.computeCategoriaEdad(rawDate);
        this.categoriaEdad.set(cat);

        const situacion = this.licenciaForm.get('situacion')?.value;
        if (cat && situacion === 'Socio + FEMECV') {
          const currentId = this.licenciaForm.get('licenciaElegida')?.value;
          const currentInfo = currentId
            ? this.licenciaInfoMap.get(currentId)
            : undefined;
          if (!currentInfo || currentInfo.categoria !== cat) {
            this.licenciaForm
              .get('licenciaElegida')
              ?.setValue(this.getDefaultLicenciaForCategoria(cat));
          }
        }
      });

    // Validaciones condicionales para Situación
    this.licenciaForm.get('situacion')?.valueChanges.subscribe((value) => {
      const nombreClub = this.licenciaForm.get('nombreClub');
      const imagenLicencia = this.licenciaForm.get('imagenLicencia');
      const licenciaElegida = this.licenciaForm.get('licenciaElegida');

      if (value === 'Otro Club') {
        nombreClub?.setValidators([Validators.required]);
        imagenLicencia?.setValidators([Validators.required]);
        licenciaElegida?.clearValidators();
        licenciaElegida?.setValue('');
      } else if (value === 'Socio + FEMECV') {
        nombreClub?.clearValidators();
        imagenLicencia?.clearValidators();
        licenciaElegida?.setValidators([Validators.required]);
        if (!licenciaElegida?.value) {
          licenciaElegida?.setValue(
            this.getDefaultLicenciaForCategoria(this.categoriaEdad()),
          );
        }
      } else {
        nombreClub?.clearValidators();
        imagenLicencia?.clearValidators();
        licenciaElegida?.clearValidators();
        licenciaElegida?.setValue('');
      }
      nombreClub?.updateValueAndValidity();
      imagenLicencia?.updateValueAndValidity();
      licenciaElegida?.updateValueAndValidity();
    });

    // Validaciones condicionales para Modalidad Familiar
    this.licenciaForm.get('licenciaElegida')?.valueChanges.subscribe(() => {
      const dniMenor = this.licenciaForm.get('dniMenor');
      const acreditacionPadre = this.licenciaForm.get('acreditacionPadre');

      if (this.isModalidadAFamiliarSelected()) {
        dniMenor?.setValidators([Validators.required]);
        acreditacionPadre?.setValidators([Validators.required]);
      } else {
        dniMenor?.clearValidators();
        acreditacionPadre?.clearValidators();
      }
      dniMenor?.updateValueAndValidity();
      acreditacionPadre?.updateValueAndValidity();
    });
  }

  initForms() {
    this.categoriaEdad.set(null);
    this.initPersonalDataForm();
    this.initLicenciaForm();
    this.initPrivacyForm();
    this.setupConditionalValidators();
  }

  nuevaInscripcion() {
    this.isSent.set(false);
    this.currentStep.set(0);
    this.submittedSummary.set(null);
    this.initForms();
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  private computeCategoriaEdad(
    rawDate: unknown,
  ): 'Adulto' | 'Juvenil' | 'Infantil' | null {
    if (!rawDate) return null;
    const date = new Date(rawDate as string | number | Date);
    if (isNaN(date.getTime())) return null;
    const age = ANIO_TEMPORADA - date.getFullYear();
    if (age >= 18) return 'Adulto';
    if (age >= 14) return 'Juvenil';
    return 'Infantil';
  }

  getFilteredTarifas(): ModalidadLicencia[] {
    const cat = this.categoriaEdad();
    if (!cat) return this.tarifas;
    return this.tarifas
      .map((mod) => ({
        ...mod,
        categorias: mod.categorias.filter((c) => c.categoria === cat),
      }))
      .filter((mod) => mod.categorias.length > 0);
  }

  getSelectedModalidad(): ModalidadLicencia | null {
    const id = this.licenciaForm?.get('licenciaElegida')?.value;
    if (!id) return null;
    return (
      this.tarifas.find((mod) =>
        mod.categorias.some((cat) =>
          cat.opciones.some((opc) => opc.id === id),
        ),
      ) ?? null
    );
  }

  getOpcionesFor(mod: ModalidadLicencia): OpcionLicencia[] {
    const cat = this.categoriaEdad();
    const categoria = cat
      ? mod.categorias.find((c) => c.categoria === cat)
      : mod.categorias[0];
    return categoria?.opciones ?? [];
  }

  getOpcionDesc(opc: OpcionLicencia): string {
    return opc.nombre.includes('FEDME')
      ? 'INSCRIPCION.OPCION.FEDME_DESC'
      : 'INSCRIPCION.OPCION.BASE_DESC';
  }

  getModalidadMinPrice(mod: ModalidadLicencia): number {
    const opciones = this.categoriaEdad()
      ? this.getOpcionesFor(mod)
      : mod.categorias.flatMap((cat) => cat.opciones);
    return opciones.length
      ? Math.min(...opciones.map((opc) => opc.precio))
      : 0;
  }

  selectModalidad(mod: ModalidadLicencia): void {
    const opciones = this.getOpcionesFor(mod);
    if (!opciones.length) return;
    const control = this.licenciaForm.get('licenciaElegida');
    control?.setValue(opciones[0].id);
    control?.markAsTouched();
  }

  onFileChange(event: Event, controlName: string) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const control = this.licenciaForm.get(controlName);
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        control?.setValue(null);
        control?.setErrors({ invalidType: true });
        input.value = '';
      } else if (file.size > MAX_FILE_SIZE_BYTES) {
        control?.setValue(null);
        control?.setErrors({ maxSize: true });
        input.value = '';
      } else {
        control?.setValue(file);
        control?.setErrors(null);
      }
      control?.markAsTouched();
    }
  }

  getSelectedFile(controlName: string): File | null {
    const val = this.licenciaForm?.get(controlName)?.value;
    return val instanceof File ? val : null;
  }

  clearFile(controlName: string, inputEl: HTMLInputElement) {
    inputEl.value = '';
    const control = this.licenciaForm.get(controlName);
    control?.setValue(null);
    control?.markAsTouched();
    control?.updateValueAndValidity();
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  private async fileToBase64(
    file: File,
  ): Promise<{ data: string; name: string; mimeType: string }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve({
          data: base64String,
          name: file.name,
          mimeType: file.type,
        });
      };
      reader.onerror = (error) => reject(error);
    });
  }

  private _filterProvincias(value: string): string[] {
    const filterValue = value.toLowerCase();
    return this.provincias.filter((option) =>
      option.toLowerCase().includes(filterValue),
    );
  }

  isMenor(): boolean {
    const cat = this.categoriaEdad();
    return cat === 'Juvenil' || cat === 'Infantil';
  }

  isModalidadAFamiliarSelected(): boolean {
    const id = this.licenciaForm.get('licenciaElegida')?.value;
    return !!(id && id.startsWith('afam'));
  }

  isTarjetaFisicaSelected(): boolean {
    return (
      this.licenciaForm.get('formatoLicencia')?.value === 'Físico' &&
      this.licenciaForm.value.situacion === 'Socio + FEMECV'
    );
  }

  getSituacionLabel(value: string): string {
    const mapping: { [key: string]: string } = {
      'Socio + FEMECV': 'INSCRIPCION.SITUACION.FEMECV',
      'Otro Club': 'INSCRIPCION.SITUACION.OTRO_CLUB',
      'No deseo federarme': 'INSCRIPCION.SITUACION.NO_FEDERARME',
    };
    return mapping[value] || value;
  }

  getConceptoPago(): string {
    const nombre = (this.personalDataForm.value.nombre || '').trim();
    const apellidos = (this.personalDataForm.value.apellidos || '').trim();
    const suffixKey =
      this.getLicenciaPrice() > 0
        ? 'INSCRIPCION.CUOTA_LICENCIA_2027'
        : 'INSCRIPCION.CUOTA_2027';
    return `${nombre} ${apellidos} ${this.translate.instant(suffixKey)}`.trim();
  }

  formatAmount(amount: number): string {
    return amount.toFixed(2).replace('.', ',');
  }

  copyText(text: string, snackbarKey: string) {
    if (!isPlatformBrowser(this.platformId) || !navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => {
      this.snackBar.open(
        this.translate.instant(snackbarKey),
        this.translate.instant('INSCRIPCION.CERRAR'),
        {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'bottom',
        },
      );
    });
  }

  getLicenciaName(id: string): string {
    const data = this.licenciaInfoMap.get(id);
    if (data) {
      const modalidadNombre = this.translate.instant(data.modalidadNombre);
      const opcionNombre = this.translate.instant(data.opcionNombre);
      return `${modalidadNombre} - ${opcionNombre} - ${data.precioFormatted}€`;
    }
    return '';
  }

  getLicenciaPrice(): number {
    const id = this.licenciaForm.get('licenciaElegida')?.value;
    if (!id) return 0;
    return this.licenciaInfoMap.get(id)?.precio || 0;
  }

  calculateTotal(): number {
    let total = this.cuotaSocioBase;
    total += this.getLicenciaPrice();
    if (this.isTarjetaFisicaSelected()) {
      total += this.suplementoFisica;
    }
    return total;
  }

  async finalizar() {
    this.markFormGroupTouched(this.personalDataForm);
    this.markFormGroupTouched(this.licenciaForm);
    this.markFormGroupTouched(this.privacyForm);

    if (
      this.personalDataForm.valid &&
      this.licenciaForm.valid &&
      this.privacyForm.valid
    ) {
      this.isSending.set(true);
      try {
        const archivos: Record<
          string,
          { data: string; name: string; mimeType: string }
        > = {};

        const fileControls = [
          'imagenLicencia',
          'dniMenor',
          'acreditacionPadre',
        ];
        for (const controlName of fileControls) {
          const file = this.licenciaForm.get(controlName)?.value;
          if (file instanceof File) {
            archivos[controlName] = await this.fileToBase64(file);
          }
        }

        const personal = { ...this.personalDataForm.value };
        if (personal.dni) {
          personal.dni = personal.dni.toString().trim().toUpperCase();
        }
        if (personal.fechaNacimiento) {
          const date = new Date(personal.fechaNacimiento);
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          personal.fechaNacimiento = `${year}-${month}-${day}`;
        }

        const total = this.calculateTotal();
        const licenciaNombre = this.getLicenciaName(
          this.licenciaForm.value.licenciaElegida,
        );

        const formData = {
          personal: personal,
          licencia: {
            ...this.licenciaForm.value,
            licenciaElegidaNombre: licenciaNombre,
          },
          privacidad: this.privacyForm.value,
          total: this.formatAmount(total),
          archivos: archivos,
        };

        this.snackBar.open(this.translate.instant('INSCRIPCION.ENVIANDO'), '', {
          duration: 0,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });

        const response: any = await firstValueFrom(
          this.inscripcionService.enviarInscripcion(formData),
        );

        if (response && response.result === 'error') {
          throw new Error(response.message || 'Error en el servidor');
        }

        this.submittedSummary.set({
          nombreCompleto: `${personal.nombre} ${personal.apellidos}`.trim(),
          dni: personal.dni,
          email: personal.email,
          situacionLabel: this.getSituacionLabel(
            this.licenciaForm.value.situacion,
          ),
          licenciaNombre,
          formatoLicencia: this.licenciaForm.value.formatoLicencia,
          esFisica: this.isTarjetaFisicaSelected(),
          total,
          concepto: this.getConceptoPago(),
        });

        this.isSent.set(true);
        this.snackBar.dismiss();

        this.snackBar.open(this.translate.instant('INSCRIPCION.EXITO'), 'OK', {
          duration: 10000,
          panelClass: ['snackbar-success'],
        });

        if (isPlatformBrowser(this.platformId)) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } catch (error) {
        console.error('Error enviando inscripción:', error);
        this.snackBar.dismiss();
        this.snackBar.open(
          this.translate.instant('INSCRIPCION.ERROR_ENVIO'),
          'OK',
          {
            duration: 10000,
            panelClass: ['snackbar-error'],
          },
        );
      } finally {
        this.isSending.set(false);
      }
    } else {
      this.snackBar.open(
        this.translate.instant('INSCRIPCION.ERROR_FORMULARIO'),
        'OK',
        {
          duration: 5000,
        },
      );
    }
  }
}
