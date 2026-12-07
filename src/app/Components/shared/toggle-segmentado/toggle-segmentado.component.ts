import { Component, EventEmitter, Input, Output } from '@angular/core';

export type ToggleSegmentadoColor = 'verde' | 'morado' | 'azul' | 'gris';
export type ToggleSegmentadoTamano = 'xs' | 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-toggle-segmentado',
  templateUrl: './toggle-segmentado.component.html',
  styleUrls: ['./toggle-segmentado.component.css'],
  standalone: false
})
export class ToggleSegmentadoComponent {

  @Input() etiqueta = '';

  @Input() textoIzquierda = 'Opción 1';
  @Input() textoDerecha = 'Opción 2';

  @Input() colorIzquierda: ToggleSegmentadoColor = 'verde';
  @Input() colorDerecha: ToggleSegmentadoColor = 'morado';

  @Input() tamano: ToggleSegmentadoTamano = 'md';
  @Input() valor = false;

  @Input() disabled = false;

  @Output() valorChange = new EventEmitter<boolean>();

  // get claseControl(): string {
  //   return this.valor
  //     ? 'toggle-control toggle-derecha'
  //     : 'toggle-control toggle-izquierda';
  // }

  // get claseIndicadorIzquierda(): string {
  //   return 'toggle-indicador toggle-indicador-' + this.colorIzquierda;
  // }

  // get claseIndicadorDerecha(): string {
  //   return 'toggle-indicador toggle-indicador-' + this.colorDerecha;
  // }

  // get claseSelector(): string {
  //   const colorSeleccionado = this.valor
  //     ? this.colorDerecha
  //     : this.colorIzquierda;

  //   return 'toggle-selector ' + this.obtenerClaseGlobal(colorSeleccionado);
  // }

  // get ariaLabel(): string {
  //   const opcionSeleccionada = this.valor
  //     ? this.textoDerecha
  //     : this.textoIzquierda;

  //   return this.etiqueta
  //     ? this.etiqueta + ': ' + opcionSeleccionada
  //     : 'Opción seleccionada: ' + opcionSeleccionada;
  // }

  cambiarValor(): void {
    if (this.disabled) return;

    this.valorChange.emit(!this.valor);
  }

  // private obtenerClaseGlobal(color: ToggleSegmentadoColor): string {
  //   const clases: Record<ToggleSegmentadoColor, string> = {
  //     verde: 'bg-verde',
  //     morado: 'bg-morado',
  //     azul: 'toggle-selector-azul',
  //     gris: 'toggle-selector-gris'
  //   };

  //   return clases[color];
  // }

  obtenerAriaLabel(): string {
  const opcionSeleccionada = this.valor
    ? this.textoDerecha
    : this.textoIzquierda;

  return this.etiqueta
    ? this.etiqueta + ': ' + opcionSeleccionada
    : 'Opción seleccionada: ' + opcionSeleccionada;
}
}