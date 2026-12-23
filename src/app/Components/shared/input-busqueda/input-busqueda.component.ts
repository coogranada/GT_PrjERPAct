import { Component, ElementRef, inject, input, output, signal, viewChild, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Observable } from 'rxjs';
import { ConfiguracionNotificacion } from '../../../../environments/config.noticaciones';
import { ERP_MESSAGES, ERP_TOAST } from '../../../utils/constant';
import { LoadingService } from '../../../Services/shared/loading.service';

export interface LookupColumn {
  field: string;
  header: string;
}

@Component({
  selector: 'app-input-busqueda',
  imports: [ReactiveFormsModule],
  templateUrl: './input-busqueda.component.html'
})
export class InputBusquedaComponent {

  private notif = inject(ToastrService);
  private loading = inject(LoadingService);

  // Visuales
  label = input.required<string>();
  requerido = input<boolean>(false);
  colCodigo = input<number>(2);
  colDescripcion = input<number>(7);
  colBoton = input<number>(1);

  @ViewChild('modal')
  modal!: ElementRef;
  codigoInputRef = viewChild<ElementRef<HTMLInputElement>>('codigoInput');

  // 1. Peticiones ahora son OPCIONALES
  buscarPorCodigoObs = input<(codigo: string) => Observable<any[]>>();
  buscarPorDescripcionObs = input<(texto: string) => Observable<any[]>>();

  // 2. Nuevo input para data local en memoria
  data = input<any[] | null>(null);

  // Form controls
  codigoControl = input.required<FormControl>();
  descripcionControl = input.required<FormControl>();

  // Modal y Tabla
  titulo = input<string>('Búsqueda');
  items: any[] = [];
  columns = input<LookupColumn[]>([]);
  disabled = input<boolean>(false);

  // Eventos y Propiedades
  selected = output<any>();
  codigoField = input.required<string>();
  descripcionField = input.required<string>();
  mensajeNoEncontrado = input<string>(ERP_MESSAGES.REGISTRO_NO_ENCONTRADO);
  permitirBusquedaVacia = input<boolean>(false);

  private obtenerCodigo(item: any): any {
    return item?.[this.codigoField()];
  }

  private obtenerDescripcion(item: any): any {
    return item?.[this.descripcionField()];
  }

  onCodigoInput() {
    this.descripcionControl().setValue('');
  }

  onDescripcionInput() {
    this.codigoControl().setValue(null);
  }

  buscarPorCodigo(): void {
    const valor = this.codigoControl().value;
    if (valor === null || valor === undefined || valor === '') return;

    const listaLocal = this.data();

    // Si hay data local, filtramos en memoria sin llamar al backend
    if (listaLocal) {
      const filtrados = listaLocal.filter(
        item => String(this.obtenerCodigo(item)).toLowerCase() === String(valor).trim().toLowerCase()
      );
      this.procesarResultados(filtrados);
      return;
    }

    // Si no hay data local, usamos el Observable como siempre
    const obsFn = this.buscarPorCodigoObs();
    if (!obsFn) return;

    this.loading.show();
    obsFn(valor).subscribe({
      next: results => {
        this.loading.hide();
        this.procesarResultados(results);
      },
      error: () => this.loading.hide()
    });
  }

  buscarPorDescripcion(): void {
    const texto = String(this.descripcionControl().value ?? '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    if (!this.permitirBusquedaVacia() && !texto) return;

    const listaLocal = this.data();

    // Si hay data local, buscamos coincidencias parciales en memoria
    if (listaLocal) {
      const filtrados = !texto
        ? listaLocal
        : listaLocal.filter(item =>
            String(this.obtenerDescripcion(item) ?? '')
              .toLowerCase()
              .includes(texto.toLowerCase())
          );
      this.procesarResultados(filtrados);
      return;
    }

    // Si no hay data local, usamos el Observable
    const obsFn = this.buscarPorDescripcionObs();
    if (!obsFn) return;

    this.loading.show();
    obsFn(texto).subscribe({
      next: results => {
        this.loading.hide();
        this.procesarResultados(results);
      },
      error: () => this.loading.hide()
    });
  }

  // 3. Método centralizado para evitar duplicar lógica
  private procesarResultados(results: any[]): void {
    if (!results || results.length === 0) {
      this.notif.warning(ERP_TOAST.WARNING, this.mensajeNoEncontrado(), ConfiguracionNotificacion.configRightTop);
      return;
    }

    if (results.length === 1) {
      this.mapearDatos(results[0]);
      return;
    }

    this.items = results;
    ($(this.modal.nativeElement) as any).modal('show');
  }

  mapearDatos(data: any) {
    this.codigoControl().setValue(this.obtenerCodigo(data));
    this.descripcionControl().setValue(this.obtenerDescripcion(data));
    this.selected.emit(data);
  }

  seleccionar(item: any): void {
    this.mapearDatos(item);
    ($(this.modal.nativeElement) as any).modal('hide');
  }

  obtenerValor(item: any, field: string): any {
    return item?.[field];
  }
}