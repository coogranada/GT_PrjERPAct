import { Injectable, signal } from '@angular/core';
import { TabCredito } from '../../../../Models/Creditos/GestionCredito/gestion-credito.model';


@Injectable()
export class CreditoFlujoService {
  readonly currentTab = signal<TabCredito>('inicio');
  readonly idAsesoria = signal<number | null>(null);
  readonly idRadicado = signal<number | null>(null);

  cambiarTab(tab: TabCredito) {
    this.currentTab.set(tab);
  }

  seleccionarAsesoria(id: number | null) {
    this.idAsesoria.set(id);
    this.idRadicado.set(null);
  }


}
