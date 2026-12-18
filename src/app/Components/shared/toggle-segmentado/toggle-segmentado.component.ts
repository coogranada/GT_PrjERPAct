import { Component, EventEmitter, Input, Output } from '@angular/core';

export type ToggleSegmentadoColor = 'verde' | 'morado';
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

    cambiarValor(): void {
        if (this.disabled) return;

        this.valorChange.emit(!this.valor);
    }

    obtenerAriaLabel(): string {
        const opcionSeleccionada = this.valor
            ? this.textoDerecha
            : this.textoIzquierda;

        return this.etiqueta
            ? this.etiqueta + ': ' + opcionSeleccionada
            : 'Opción seleccionada: ' + opcionSeleccionada;
    }
}