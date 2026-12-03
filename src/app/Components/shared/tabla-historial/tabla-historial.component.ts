import { Component, input } from '@angular/core';
import { LogGestionCreditoResponseDto } from '../../../Models/Creditos/GestionCredito/gestion-credito.model';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-tabla-historial',
  imports: [DatePipe],
  templateUrl: './tabla-historial.component.html',
  styleUrl: './tabla-historial.component.css'
})
export class TablaHistorialComponent {
  data = input<LogGestionCreditoResponseDto[]>([]);
}
