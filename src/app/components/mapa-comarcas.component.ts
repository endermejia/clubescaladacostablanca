import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { getThumbnailPath } from '../utils/image-utils';

interface Region {
  id: string;
  name: string;
  vocal: string;
  role: string;
  img: string;
  d: string;
  cx: number;
  cy: number;
}

/**
 * Mapa vectorial de las comarcas de la Costa Blanca (La Safor → Vega Baja).
 * Geometría simplificada a partir de las delimitaciones comarcales del ICV
 * (Generalitat Valenciana, CC BY 4.0) y reproyectada a un viewBox propio.
 */
@Component({
  selector: 'app-mapa-comarcas',
  standalone: true,
  imports: [TranslateModule],
  template: `
    <figure class="comarcas">
      <svg
        viewBox="0 0 780.0 968.2"
        role="group"
        [attr.aria-label]="'about.map_title' | translate"
        (mouseleave)="hoveredId.set(null)"
      >
        @for (region of regions; track region.id) {
          <path
            [attr.d]="region.d"
            [class.is-active]="hoveredId() === region.id"
            [class.is-selected]="selectedId() === region.id"
            tabindex="0"
            role="button"
            [attr.aria-label]="region.name + ': ' + region.vocal"
            (mouseenter)="hoveredId.set(region.id)"
            (mouseleave)="hoveredId.set(null)"
            (focus)="hoveredId.set(region.id)"
            (blur)="hoveredId.set(null)"
            (click)="selectRegion(region.id)"
            (keydown.enter)="selectRegion(region.id)"
          />
          <text
            [attr.x]="region.cx"
            [attr.y]="region.cy"
            text-anchor="middle"
            aria-hidden="true"
          >
            {{ region.name }}
          </text>
        }
      </svg>

      <figcaption class="comarcas-info" aria-live="polite">
        @if (active(); as region) {
          <span class="comarcas-person">
            <img
              [src]="getThumb(region.img)"
              [alt]="region.vocal"
              width="54"
              height="54"
              loading="lazy"
            />
            <span class="comarcas-person-text">
              <span class="zone">{{ region.name }}</span>
              <span class="vocal">{{ region.vocal }}</span>
              <span class="role">{{ region.role | translate }}</span>
            </span>
          </span>
        } @else {
          <span class="hint">{{ 'about.map_hint' | translate }}</span>
        }
      </figcaption>
    </figure>
  `,
  styles: [
    `
      .comarcas {
        margin: 0;
        width: 100%;
      }
      svg {
        display: block;
        width: 100%;
        max-width: 520px;
        max-height: 620px;
        margin-inline: auto;
        overflow: visible;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }
      path {
        fill: #f4ecdc;
        stroke: var(--sea-800);
        stroke-width: 1.3;
        stroke-linejoin: round;
        cursor: pointer;
        outline: none;
        -webkit-tap-highlight-color: transparent;
        transition: fill 0.18s ease, stroke 0.18s ease;
      }
      path:nth-child(4n + 2) {
        fill: #efe4cf;
      }
      path:hover,
      path.is-active {
        fill: var(--yellow);
        stroke: var(--sea-950);
      }
      path.is-selected {
        fill: #fff0c2;
        stroke: var(--orange-700);
        stroke-width: 2.8;
      }
      path:focus,
      path:focus-visible {
        outline: none;
      }
      path:focus-visible {
        stroke: var(--orange-700);
        stroke-width: 3;
      }
      text {
        font-family: 'DM Sans', sans-serif;
        font-size: 16px;
        font-weight: 700;
        letter-spacing: 0.02em;
        fill: var(--sea-900);
        text-transform: uppercase;
        pointer-events: none;
        user-select: none;
      }
      .comarcas-info {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 0.1rem;
        height: 96px;
        min-height: 96px;
        box-sizing: border-box;
        margin-top: 0.7rem;
        padding: 0.7rem 1rem;
        border-top: 1px solid var(--sand-200);
        overflow: hidden;
      }
      .comarcas-person {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        min-width: 0;
      }
      .comarcas-person img {
        flex-shrink: 0;
        width: 54px;
        height: 54px;
        border-radius: 50%;
        object-fit: cover;
        box-shadow: 0 0 0 2px var(--yellow);
        background: var(--sand-200);
      }
      .comarcas-person-text {
        display: flex;
        flex-direction: column;
        gap: 0.05rem;
        min-width: 0;
      }
      .vocal {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .zone {
        font-size: 0.66rem;
        font-weight: 700;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--orange-700);
      }
      .vocal {
        font-family: 'Bricolage Grotesque', sans-serif;
        font-size: 1.02rem;
        font-weight: 700;
        color: var(--sea-900);
        line-height: 1.2;
      }
      .role {
        font-size: 0.76rem;
        color: var(--muted);
      }
      .hint {
        margin: 0;
        font-size: 0.82rem;
        color: var(--muted);
        line-height: 1.45;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapaComarcasComponent {
  public readonly selectedId = signal<string | null>(null);
  public readonly hoveredId = signal<string | null>(null);
  public readonly activeId = computed(
    () => this.hoveredId() ?? this.selectedId(),
  );
  public readonly active = computed(
    () => this.regions.find((r) => r.id === this.activeId()) ?? null,
  );

  public selectRegion(id: string): void {
    this.selectedId.set(id);
  }

  public getThumb(src: string): string {
    return getThumbnailPath(src);
  }

  public readonly regions: Region[] = [
  {
    id: "safor",
    name: "La Safor",
    vocal: "Salva Soler Soriano",
    role: "about.vocal_sa_desc",
    img: "/assets/logo-header.webp",
    d: "M568.4 139.3 L617.8 189.8 L613.0 201.3 L608.3 202.1 L591.1 181.1 L580.3 186.2 L579.1 191.9 L573.3 189.5 L547.2 202.6 L543.2 201.2 L539.3 181.5 L523.6 192.3 L519.5 202.7 L500.0 207.6 L475.1 200.6 L461.2 189.9 L454.5 161.8 L456.1 150.0 L462.9 141.1 L456.2 136.0 L459.8 107.6 L464.1 103.7 L423.2 96.4 L412.0 90.0 L407.4 77.8 L413.3 68.3 L408.9 60.4 L411.1 51.7 L419.7 44.6 L439.9 50.8 L444.7 33.3 L468.8 10.0 L491.4 23.9 L499.0 22.1 L522.7 73.6 L539.3 99.8 L546.3 101.8 L539.3 100.0 L536.7 104.3 L544.9 102.6 L543.9 108.9 L568.2 139.2 Z",
    cx: 499.7,
    cy: 119.4,
  },
  {
    id: "marina-alta",
    name: "Marina Alta",
    vocal: "Roy De Valera Paseca",
    role: "about.vocal_ma_desc",
    img: "/assets/socios/roy.webp",
    d: "M725.9 314.7 L722.4 328.6 L720.8 322.7 L711.6 323.3 L703.2 333.4 L695.4 333.4 L687.9 340.5 L679.6 356.8 L686.1 365.3 L666.3 358.2 L657.7 362.6 L654.4 370.3 L611.5 345.8 L603.2 345.5 L599.1 332.0 L607.3 305.7 L602.5 298.8 L585.5 301.0 L579.1 295.9 L566.1 301.0 L556.0 299.0 L552.8 291.3 L547.8 320.2 L506.7 311.1 L507.8 296.5 L498.0 283.5 L521.9 268.4 L502.6 262.5 L469.4 272.8 L469.3 243.7 L456.9 230.2 L471.4 221.4 L482.7 203.4 L493.2 202.6 L500.0 207.6 L519.5 202.7 L523.6 192.3 L539.3 181.5 L543.2 201.2 L547.2 202.6 L573.3 189.5 L579.1 191.9 L580.3 186.2 L591.1 181.1 L608.3 202.1 L612.9 201.3 L617.8 189.9 L610.0 179.6 L624.6 190.8 L641.3 195.6 L661.8 195.2 L699.3 207.1 L704.9 204.6 L700.1 209.3 L695.5 206.9 L700.0 212.7 L703.2 207.7 L704.5 215.8 L717.7 216.6 L746.9 235.7 L738.7 243.3 L744.6 257.3 L740.2 255.8 L755.1 267.6 L763.9 264.6 L764.9 278.7 L768.6 277.8 L769.9 282.6 L768.4 288.5 L748.7 290.8 L750.3 293.8 L740.5 297.6 L725.9 314.7 Z",
    cx: 617.6,
    cy: 264.2,
  },
  {
    id: "marina-baixa",
    name: "Marina Baixa",
    vocal: "Jose Martin Anaya Ruiz",
    role: "about.vocal_mb_desc",
    img: "/assets/socios/anaya.webp",
    d: "M601.1 430.8 L611.4 417.4 L602.2 411.4 L606.7 397.5 L607.8 401.3 L628.9 370.4 L643.7 365.8 L611.5 345.8 L603.2 345.5 L599.1 332.0 L607.3 305.7 L602.5 298.8 L585.5 301.0 L579.1 295.9 L566.1 301.0 L556.0 299.0 L552.8 291.3 L547.8 320.2 L488.0 307.3 L459.2 322.0 L458.5 334.5 L462.6 337.5 L456.6 339.0 L459.2 363.9 L447.7 368.2 L446.0 379.4 L403.3 416.3 L412.2 426.7 L409.0 440.9 L412.4 446.1 L428.4 441.9 L441.0 448.8 L454.9 468.7 L463.3 471.3 L467.2 481.7 L526.8 455.7 L540.8 454.7 L553.9 439.8 L576.2 440.4 L584.1 447.8 L601.1 430.8 Z",
    cx: 521.4,
    cy: 386.5,
  },
  {
    id: "comtat",
    name: "El Comtat",
    vocal: "Miguel Ángel Vilaplana Torregrosa",
    role: "about.vocal_cfa_desc",
    img: "/assets/socios/vila.webp",
    d: "M430.5 207.6 L413.6 223.9 L400.9 220.7 L400.7 225.5 L380.0 233.0 L360.8 248.2 L325.7 244.4 L300.0 252.0 L291.0 260.0 L298.3 276.0 L309.3 285.2 L328.7 276.0 L335.0 283.6 L342.8 284.4 L343.2 293.5 L368.1 312.8 L376.4 314.0 L385.1 332.7 L413.9 328.9 L422.2 314.2 L429.0 319.7 L432.1 333.3 L439.5 334.0 L433.7 359.9 L443.8 356.1 L458.6 364.7 L461.2 358.4 L456.6 339.0 L462.6 337.5 L458.5 334.5 L459.2 322.0 L487.7 307.4 L506.7 311.1 L507.8 296.5 L498.0 283.5 L521.9 268.4 L502.6 262.5 L469.4 272.8 L469.3 243.7 L456.9 230.2 L471.4 221.4 L482.7 203.4 L459.9 188.1 L453.2 188.4 L446.3 201.9 L434.1 202.9 L430.7 207.4 Z",
    cx: 415.3,
    cy: 274.0,
  },
  {
    id: "alcoia",
    name: "L'Alcoià",
    vocal: "Alejandro Perales Martínez Quintanilla",
    role: "about.vocal_al_desc",
    img: "/assets/socios/perales.webp",
    d: "M280.5 336.5 L342.9 293.3 L368.1 312.8 L376.4 314.0 L385.1 332.7 L413.9 328.9 L422.2 314.2 L429.0 319.7 L432.1 333.3 L439.5 334.0 L433.7 359.9 L443.8 356.1 L455.1 364.9 L447.7 368.2 L446.8 378.1 L436.7 387.0 L415.6 384.7 L397.1 369.3 L381.0 378.4 L368.3 367.6 L367.2 360.6 L344.5 392.1 L307.8 406.0 L317.5 409.0 L316.1 420.8 L321.4 440.1 L327.7 446.8 L319.1 464.9 L316.7 486.9 L298.2 492.5 L283.5 489.6 L276.2 472.3 L263.4 477.8 L259.4 468.7 L207.3 437.6 L192.3 420.6 L216.1 404.8 L224.1 383.3 L246.2 358.4 L205.6 285.5 L222.2 291.0 L228.2 303.2 L238.7 297.5 L245.4 306.2 L264.7 306.4 L266.0 323.9 L274.3 336.8 Z",
    cx: 305.3,
    cy: 381.0,
  },
  {
    id: "alacanti",
    name: "L'Alacantí",
    vocal: "Roberto López Santodomingo",
    role: "about.board_pres_desc",
    img: "/assets/socios/roberto.webp",
    d: "M409.1 440.7 L412.4 446.1 L428.4 441.9 L441.7 449.2 L454.9 468.7 L463.3 471.3 L467.2 481.7 L419.3 520.4 L418.8 529.6 L411.6 534.7 L408.6 547.1 L407.4 573.1 L411.3 578.5 L392.7 577.2 L386.7 571.9 L369.6 584.0 L361.7 598.2 L366.7 586.6 L361.4 595.1 L358.3 593.8 L359.1 604.8 L357.8 597.5 L355.7 602.0 L350.7 596.8 L345.5 638.1 L332.8 615.5 L316.6 618.9 L290.7 593.3 L274.0 588.2 L263.9 560.8 L275.4 550.2 L245.6 530.6 L234.2 510.2 L255.5 499.6 L263.9 484.7 L262.5 478.5 L276.2 472.3 L286.4 491.1 L300.6 492.2 L316.7 486.9 L319.1 464.9 L327.7 446.8 L321.4 440.1 L316.1 420.8 L317.5 409.0 L307.0 407.1 L344.5 392.1 L367.2 360.6 L368.3 367.6 L381.0 378.4 L397.1 369.3 L415.6 384.7 L436.3 385.7 L420.6 398.7 L421.9 403.1 L403.5 415.9 L412.2 426.7 L409.3 439.8 Z",
    cx: 353.5,
    cy: 498.2,
  },
  {
    id: "alt-vinalopo",
    name: "Alt Vinalopó",
    vocal: "Miguel Angel Navarro Hernández",
    role: "about.vocal_av_desc",
    img: "/assets/socios/damacanis.webp",
    d: "M146.5 467.5 L156.7 470.5 L179.7 467.2 L200.8 446.1 L207.3 437.6 L192.3 420.6 L216.1 404.8 L224.1 383.3 L246.2 358.4 L207.0 287.7 L154.9 306.0 L138.5 277.9 L113.7 281.4 L108.8 279.7 L107.6 271.1 L99.6 269.6 L81.1 276.8 L90.8 304.3 L108.8 333.9 L82.6 363.2 L45.9 365.0 L61.4 425.6 L48.0 462.6 L55.6 481.6 L71.9 474.8 L93.7 493.9 L102.9 491.4 L123.3 498.5 L136.5 495.5 L150.2 470.0 L147.4 468.3 Z",
    cx: 140.1,
    cy: 386.3,
  },
  {
    id: "vinalopo-mitja",
    name: "Vinalopó Mitjà",
    vocal: "Francisco José Rubio Díaz, (Patxi)",
    role: "about.vocal_mv_desc",
    img: "/assets/socios/patxi.webp",
    d: "M82.6 604.2 L72.5 610.6 L49.8 598.1 L17.1 593.0 L14.1 549.7 L15.3 532.2 L19.9 530.3 L10.0 525.7 L29.8 512.2 L55.6 481.6 L71.9 474.8 L93.7 493.9 L102.9 491.4 L123.3 498.5 L136.5 495.5 L150.2 470.0 L146.5 467.5 L156.7 470.5 L180.3 466.9 L207.3 437.6 L261.5 471.8 L263.9 484.7 L259.2 495.6 L234.2 510.2 L245.6 530.6 L275.4 550.2 L263.9 560.8 L274.0 588.2 L271.3 590.8 L235.0 602.7 L200.2 625.4 L144.7 637.8 L111.0 658.9 L89.1 656.8 L96.6 637.3 L87.0 615.0 Z",
    cx: 147.2,
    cy: 549.3,
  },
  {
    id: "baix-vinalopo",
    name: "Baix Vinalopó",
    vocal: "Daniel Fernández Castello",
    role: "about.vocal_bv_desc",
    img: "/assets/socios/dan.webp",
    d: "M351.7 674.7 L353.6 685.5 L348.1 696.8 L335.8 703.7 L327.0 701.1 L321.8 704.9 L325.3 700.8 L320.9 700.3 L322.1 703.4 L319.2 699.8 L303.0 702.9 L292.6 713.4 L278.7 747.8 L269.1 747.2 L266.0 736.9 L234.2 742.3 L213.1 723.2 L192.7 714.1 L183.6 717.4 L176.6 727.4 L164.9 727.8 L174.2 723.6 L163.6 693.2 L127.5 651.1 L144.7 637.8 L175.2 629.0 L185.0 630.8 L205.9 622.8 L235.0 602.7 L274.0 588.2 L283.8 588.9 L316.6 618.9 L332.8 615.5 L345.5 638.1 L351.7 674.7 Z",
    cx: 249.4,
    cy: 666.2,
  },
  {
    id: "baix-segura",
    name: "Vega Baja",
    vocal: "Fabián Gómiz López",
    role: "about.vocal_vb_desc",
    img: "/assets/socios/fabian.webp",
    d: "M274.3 820.0 L276.5 838.4 L271.9 854.1 L254.0 868.4 L257.2 860.4 L250.2 862.3 L253.1 866.7 L248.2 864.9 L244.1 885.7 L235.4 892.5 L235.9 908.0 L223.9 909.6 L218.4 917.6 L212.3 956.0 L201.4 957.7 L188.0 947.3 L172.3 943.8 L130.7 901.6 L91.1 836.7 L60.1 796.9 L52.2 775.4 L47.9 745.7 L71.9 706.4 L85.8 658.0 L83.4 632.8 L72.5 610.6 L82.6 604.2 L96.6 637.3 L89.1 656.8 L111.0 658.9 L125.2 648.2 L163.6 693.2 L174.2 723.6 L164.9 727.8 L176.6 727.4 L183.6 717.4 L192.7 714.1 L213.1 723.2 L234.2 742.3 L266.0 736.9 L269.1 747.2 L278.7 747.8 L279.3 758.7 L272.5 760.5 L280.1 759.2 L275.8 770.5 L274.3 820.0 Z",
    cx: 163.2,
    cy: 796.9,
  },
  ];
}
