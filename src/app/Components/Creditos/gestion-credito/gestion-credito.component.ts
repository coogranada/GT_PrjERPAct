import { Component, inject } from '@angular/core';
import { InicioComponent } from './inicio/inicio.component';
import { AsesoriaComponent } from './asesoria/asesoria.component';
import { RadicacionComponent } from './radicacion/radicacion.component';
import { CreditoFlujoService } from './shared/CreditoFlujo.service';

@Component({
  selector: 'app-gestion-credito',
  imports: [InicioComponent, AsesoriaComponent, RadicacionComponent],
  providers: [CreditoFlujoService],
  templateUrl: './gestion-credito.component.html',
  styleUrl: './gestion-credito.component.css'
})
export class GestionCreditoComponent {

  readonly flujo = inject(CreditoFlujoService);

}
