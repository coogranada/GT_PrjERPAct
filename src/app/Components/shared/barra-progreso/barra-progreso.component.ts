import { Component, Input } from '@angular/core';

export type BarraProgresoColor = 'verde' | 'amarillo' | 'morado';

@Component({
  selector: 'app-barra-progreso',
  templateUrl: './barra-progreso.component.html',
  styleUrl: './barra-progreso.component.css',
  standalone: false
})
export class BarraProgresoComponent {

  @Input() etiqueta: string = '';
  @Input() porcentaje: number = 0;
  @Input() textoProgreso: string = '';
  @Input() color: BarraProgresoColor = 'verde';

  get porcentajeNormalizado(): number {
    const valor = Number(this.porcentaje);
    return Number.isFinite(valor) ? Math.max(0, Math.min(100, valor)) : 0;
  }

}