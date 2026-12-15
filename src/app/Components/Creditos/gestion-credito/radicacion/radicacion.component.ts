import { Component, computed, effect, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { CreditoFlujoService } from '../shared/CreditoFlujo.service';
import { of } from 'rxjs';
import { GestionCreditoService } from '../../../../Services/Productos/GestionCredito.service';
import { TipoDocumento, TipoDocumentoDescripcion } from '../../../../Models/Generales/tipos-documento.enum';
import { concatWithSpace } from '../../../../utils/helpers';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-radicacion',
  imports: [DatePipe],
  templateUrl: './radicacion.component.html',
  styleUrl: './radicacion.component.css'
})
export class RadicacionComponent {

  // 1. Inyección de dependencias
  readonly flujo = inject(CreditoFlujoService);
  readonly gestionCreditoService = inject(GestionCreditoService);


  // 2. Entradas, Salidas y Consultas de Vista (Signals API)

  // 3. Estado Reactivo y Formularios (Signals, Computed, Resources, Forms)
  activeTab = 'negociacion';
  readonly datosBasicos = computed(() => {
    const dto = this.negociacionResource.value();
    if (!dto) return null;

    const nombreCompleto = concatWithSpace(dto.primerApellido, dto.segundoApellido ?? '', dto.primerNombre, dto.segundoNombre ?? '');

    return {
      ...dto,
      tipoDocumento: TipoDocumentoDescripcion['' + dto.idTipoDocumento as TipoDocumento],
      nombreCompleto
    };
  });



  // 4. Constructor (Effects y suscripciones iniciales)
  constructor() {
    effect(() => {
      const error = this.negociacionResource.error();

      if (error) {

      }

      const datos = this.negociacionResource.value();
      if (datos) {
        this.flujo.idRadicado.set(datos.idRadicado);
      }
    });
  }

  // 5. Métodos Públicos (Eventos llamados desde el HTML)
  changeTab(tab: string) {
    this.activeTab = tab;
  }
  // 6. Métodos Privados (Lógica interna de apoyo)





  readonly negociacionResource = rxResource({
    request: () => this.flujo.idAsesoria(),
    loader: ({ request: idAsesoria }) => {
      
      if (!idAsesoria) return of(null);

      return this.gestionCreditoService.consultarRadicado(idAsesoria);
    }
  });









}
