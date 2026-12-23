import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges
} from '@angular/core';

@Component({
  selector: 'app-table-skeleton',
  templateUrl: './table-skeleton.component.html',
  styleUrls: ['./table-skeleton.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class TableSkeletonComponent implements OnChanges {

  @Input() cantidadTablas: number = 1;
  @Input() cantidadColumnas: number = 6;
  @Input() cantidadFilas: number = 6;

  @Input() mostrarEncabezadoContexto: boolean = false;
  @Input() mostrarAccionesCentrales: boolean = false;
  @Input() mostrarResumen: boolean = false;
  @Input() mostrarBarraProgreso: boolean = false;

  @Input() mensajeCarga: string = 'Cargando información...';

  tablas: number[] = [];
  columnas: number[] = [];
  filas: number[] = [];

  ngOnChanges(): void {
    this.cantidadTablas = this.normalizarCantidad(this.cantidadTablas, 1, 3);
    this.cantidadColumnas = this.normalizarCantidad(this.cantidadColumnas, 1, 12);
    this.cantidadFilas = this.normalizarCantidad(this.cantidadFilas, 1, 10);

    this.tablas = Array.from(
      { length: this.cantidadTablas },
      (_: unknown, indice: number) => indice
    );

    this.columnas = Array.from(
      { length: this.cantidadColumnas },
      (_: unknown, indice: number) => indice
    );

    this.filas = Array.from(
      { length: this.cantidadFilas },
      (_: unknown, indice: number) => indice
    );
  }

  obtenerColumnasTabla(): string {
    return `repeat(${this.cantidadColumnas}, minmax(85px, 1fr))`;
  }

  identificarIndice(indice: number): number {
    return indice;
  }

  esCeldaCorta(indiceColumna: number): boolean {
    return indiceColumna === 0
      || indiceColumna === this.cantidadColumnas - 1;
  }

  private normalizarCantidad(
    valor: number,
    minimo: number,
    maximo: number
  ): number {
    const cantidad = Number(valor);

    if (!Number.isFinite(cantidad)) {
      return minimo;
    }

    return Math.min(
      maximo,
      Math.max(minimo, Math.trunc(cantidad))
    );
  }
}