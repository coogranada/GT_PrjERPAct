import { Component } from '@angular/core';
import { finalize, forkJoin } from 'rxjs';
import { GestionGarantiasService } from '../../../Services/Garantias/gestion-garantias.service';
import {
  ConsultarCreditosGarantiasResponse,
  GarantiaDisponible,
  GarantiaAsignada,
  MatricularGarantiasRequest,
  LiberarGarantiaRequest,
  LiberarGarantiasRequest,
  GarantiaDisponibleVista
} from '../../../Models/Garantias/gestion-garantias.model';
import Swal from 'sweetalert2';
import { StorageSecurity } from '../../../utils/storage-security.util';
import { ToastrService } from 'ngx-toastr';
import { ConfiguracionNotificacion } from '../../../../environments/config.noticaciones';



@Component({
  selector: 'app-gestion-garantias',
  templateUrl: './gestion-garantias.component.html',
  styleUrl: './gestion-garantias.component.css',
  standalone: false
})
export class GestionGarantiasComponent {

  numeroDocumento: string = '';
  consultarCancelados: boolean = false;
  nombreAsociado: string = '';

  creditos: ConsultarCreditosGarantiasResponse[] = [];
  creditoSeleccionado: ConsultarCreditosGarantiasResponse | null = null;

  garantiasDisponibles: GarantiaDisponibleVista[] = [];
  garantiasDisponiblesTitular: GarantiaDisponibleVista[] = [];
  garantiasAsignadas: GarantiaAsignada[] = [];
  private garantiasDisponiblesBase: GarantiaDisponible[] = [];

  garantiaDisponibleSeleccionada: GarantiaDisponibleVista | null = null;
  garantiaAsignadaSeleccionada: GarantiaAsignada | null = null;

  cargando: boolean = false;
  cargandoGarantias: boolean = false;

  mensaje: string = '';
  mensajeGarantiasDisponibles: string = '';
  mensajeGarantiasAsignadas: string = '';

  constructor(private readonly gestionGarantiasService: GestionGarantiasService,
    private readonly notif: ToastrService
  ) { }

  consultarCreditos(): void {
    const documento = this.numeroDocumento.trim();

    this.limpiarResultadoConsulta();

    if (!documento) {
      this.mostrarAdvertencia('Ingrese el número de documento.');
      return;
    }

    this.cargando = true;

    this.gestionGarantiasService.consultarCreditos(documento, this.consultarCancelados)
      .pipe(finalize(() => this.cargando = false))
      .subscribe({
        next: (creditos: ConsultarCreditosGarantiasResponse[]) => {
          this.creditos = creditos ?? [];

          if (this.creditos.length === 0) {
          
            this.gestionGarantiasService
              .existeAsociado(documento)
              .subscribe({
              
                next: (existe: boolean) => {
                
                  if (!existe) {
                  
                    this.mostrarAdvertencia(
                      'No se encontró registro.'
                    );
                  
                    return;
                  }
                
                  const mensaje = this.consultarCancelados
                    ? 'El asociado no tiene créditos cancelados con garantía admisible.'
                    : 'El asociado no tiene créditos activos con garantía admisible.';
                
                  this.mostrarAdvertencia(mensaje);
                },
              
                error: () => {
                
                  this.mostrarAdvertencia(
                    'No fue posible validar el asociado.'
                  );
                }
              });
            
            return;
          }

          this.nombreAsociado = this.creditos[0].nombreAsociado;
          this.creditoSeleccionado = this.creditos[0];
          this.consultarGarantiasIniciales(this.creditos[0]);
        },
        error: (error: any) => {
          this.limpiarResultadoConsulta();
          this.mostrarError(this.obtenerMensajeError(error));
        }
      });
  }

  private mostrarAdvertencia(mensaje: string): void {
    this.notif.warning(
      'Advertencia',
      mensaje,
      ConfiguracionNotificacion.configRightTop
    );
  }

  private mostrarError(mensaje: string): void {
    this.notif.error(
      'Error',
      mensaje,
      ConfiguracionNotificacion.configRightTop
    );
  }

  private consultarGarantiasIniciales(
    credito: ConsultarCreditosGarantiasResponse
  ): void {
    this.cargandoGarantias = true;

    forkJoin({
      disponibles:
        this.gestionGarantiasService.obtenerGarantiasDisponibles(
          credito.idTercero
        ),

      asignadas:
        this.gestionGarantiasService.obtenerGarantiasAsignadas(
          credito.idCuenta
        )
    })
      .pipe(finalize(() => this.cargandoGarantias = false))
      .subscribe({
        next: ({ disponibles, asignadas }) => {
          this.garantiasDisponiblesBase = disponibles ?? [];
          this.garantiasAsignadas = asignadas ?? [];

          this.construirGarantiasDisponibles(credito);
          this.actualizarMensajesGarantias();
        },
        error: (error: any) => {
          this.garantiasDisponiblesBase = [];
          this.garantiasDisponibles = [];
          this.garantiasDisponiblesTitular = [];
          this.garantiasAsignadas = [];

          const mensaje = this.obtenerMensajeError(error);

          this.mensajeGarantiasDisponibles = mensaje;
          this.mensajeGarantiasAsignadas = mensaje;
        }
      });
  }

  private construirGarantiasDisponibles(
    credito: ConsultarCreditosGarantiasResponse
  ): void {
    const disponiblesFiltradas = this.excluirGarantiasYaAsignadas(
      this.garantiasDisponiblesBase,
      this.garantiasAsignadas
    );

    this.garantiasDisponiblesTitular = disponiblesFiltradas.map(
      garantia => this.crearGarantiaVistaTitular(garantia, credito)
    );

    this.consolidarGarantiasDisponibles();
  }

  private consultarGarantiasAsignadasCredito(
    credito: ConsultarCreditosGarantiasResponse
  ): void {
    this.cargandoGarantias = true;

    this.gestionGarantiasService
      .obtenerGarantiasAsignadas(credito.idCuenta)
      .pipe(finalize(() => this.cargandoGarantias = false))
      .subscribe({
        next: (asignadas: GarantiaAsignada[]) => {
          this.garantiasAsignadas = asignadas ?? [];

          this.construirGarantiasDisponibles(credito);
          this.actualizarMensajesGarantias();
        },
        error: (error: any) => {
          this.garantiasAsignadas = [];

          this.mensajeGarantiasAsignadas =
            this.obtenerMensajeError(error);
        }
      });
  }

  seleccionarCredito(
    credito: ConsultarCreditosGarantiasResponse
  ): void {
    if (this.cargandoGarantias) return;

    if (this.creditoSeleccionado?.idCuenta === credito.idCuenta) {
      return;
    }

    this.creditoSeleccionado = credito;
    this.garantiaDisponibleSeleccionada = null;
    this.garantiaAsignadaSeleccionada = null;

    this.consultarGarantiasAsignadasCredito(credito);
  }

  esCreditoSeleccionado(credito: ConsultarCreditosGarantiasResponse): boolean {
    return this.creditoSeleccionado?.idCuenta === credito.idCuenta;
  }

  private crearGarantiaVistaTitular(
    garantia: GarantiaDisponible,
    credito: ConsultarCreditosGarantiasResponse
  ): GarantiaDisponibleVista {
    return {
      ...garantia,
      idTerceroPropietario: credito.idTercero,
      numeroDocumentoPropietario: credito.numeroDocumento,
      nombrePropietario: credito.nombreAsociado,
    };
  }


  private consolidarGarantiasDisponibles(): void {
    const mapaGarantias =
      new Map<string, GarantiaDisponibleVista>();

    [
      ...this.garantiasDisponiblesTitular,
    ].forEach(garantia => {
      const llave =
        this.obtenerLlaveGarantiaBase(garantia);

      if (!mapaGarantias.has(llave)) {
        mapaGarantias.set(llave, garantia);
      }
    });

    this.garantiasDisponibles =
      Array.from(mapaGarantias.values());
  }

  private actualizarMensajesGarantias(): void {
    this.mensajeGarantiasDisponibles = this.garantiasDisponibles.length === 0
      ? 'El titular no tienen garantías vigentes disponibles.'
      : '';

    this.mensajeGarantiasAsignadas = this.garantiasAsignadas.length === 0
      ? 'El crédito no tiene garantías matriculadas.'
      : '';
  }

  private excluirGarantiasYaAsignadas(
    disponibles: GarantiaDisponible[],
    asignadas: GarantiaAsignada[]
  ): GarantiaDisponible[] {
    const asignadasIds = new Set(
      asignadas.map(garantia => this.obtenerLlaveGarantiaBase(garantia))
    );

    return disponibles.filter(garantia =>
      !asignadasIds.has(this.obtenerLlaveGarantiaBase(garantia))
    );
  }

  seleccionarGarantiaDisponible(garantia: GarantiaDisponibleVista): void {
    this.garantiaDisponibleSeleccionada = this.esGarantiaDisponibleSeleccionada(garantia)
      ? null
      : garantia;

    this.garantiaAsignadaSeleccionada = null;
  }

  seleccionarGarantiaAsignada(garantia: GarantiaAsignada): void {
    this.garantiaAsignadaSeleccionada = this.esGarantiaAsignadaSeleccionada(garantia)
      ? null
      : garantia;

    this.garantiaDisponibleSeleccionada = null;
  }

  esGarantiaDisponibleSeleccionada(garantia: GarantiaDisponibleVista): boolean {
    if (!this.garantiaDisponibleSeleccionada) return false;

    return this.obtenerLlaveGarantiaDisponible(this.garantiaDisponibleSeleccionada)
      === this.obtenerLlaveGarantiaDisponible(garantia);
  }

  esGarantiaAsignadaSeleccionada(garantia: GarantiaAsignada): boolean {
    if (!this.garantiaAsignadaSeleccionada) return false;

    return this.obtenerLlaveGarantiaAsignada(this.garantiaAsignadaSeleccionada)
      === this.obtenerLlaveGarantiaAsignada(garantia);
  }

  matricularTodas(): void {
    if (this.garantiasDisponibles.length === 0 || !this.creditoSeleccionado) return;

    this.confirmarAccion('¿Desea realizar el proceso de matrícula de garantías?', () => {
      const dataUser = StorageSecurity.getData() || {};
      const credito = this.creditoSeleccionado!;

      const request: MatricularGarantiasRequest = {
        idTercero: credito.idTercero,
        idUsuario: Number(dataUser.IdUsuario),
        garantias: this.garantiasDisponibles.map(garantia => ({
          idGarantia: garantia.consecutivo,
          tipo: this.obtenerCodigoTipoGarantia(garantia.tipo),
          valor: Number(garantia.cobertura) || 0
        }))
      };

      this.cargandoGarantias = true;

      this.gestionGarantiasService.matricularGarantias(request).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Proceso exitoso',
            text: 'Las garantías fueron matriculadas correctamente.',
            confirmButtonColor: 'rgb(13,165,80)',
            allowOutsideClick: false,
            allowEscapeKey: false
          }).then(() => {
            this.refrescarBolsaGarantias(credito);
          });
        },
        error: (error: any) => {
          this.cargandoGarantias = false;

          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.obtenerMensajeError(error),
            confirmButtonColor: 'rgb(160,0,87)'
          });
        }
      });
    });
  }

  retirarGarantiaSeleccionada(): void {
    const garantia = this.garantiaAsignadaSeleccionada;

    if (!garantia || !this.creditoSeleccionado) return;

    if (!this.puedeRetirarGarantia(garantia)) {
      Swal.fire({
        icon: 'warning',
        title: 'Advertencia',
        text: 'No se puede realizar el proceso, las garantías no cubren el saldo de las obligaciones.',
        confirmButtonColor: 'rgb(160,0,87)',
        allowOutsideClick: false,
        allowEscapeKey: false
      });

      return;
    }

    this.confirmarAccion('¿Desea retirar la garantía seleccionada?', () => {
      const dataUser = StorageSecurity.getData() || {};
      const credito = this.creditoSeleccionado!;

      const request: LiberarGarantiaRequest = {
        idTercero: credito.idTercero,
        idGarantia: garantia.consecutivo,
        tipo: this.obtenerCodigoTipoGarantia(garantia.tipo),
        idUsuario: Number(dataUser.IdUsuario)
      };

      this.cargandoGarantias = true;

      this.gestionGarantiasService.liberarGarantia(request).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Proceso exitoso',
            text: 'La garantía fue retirada correctamente.',
            confirmButtonColor: 'rgb(13,165,80)',
            allowOutsideClick: false,
            allowEscapeKey: false
          }).then(() => {
            this.refrescarBolsaGarantias(credito);
          });
        },
        error: (error: any) => {
          this.cargandoGarantias = false;

          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.obtenerMensajeError(error),
            confirmButtonColor: 'rgb(160,0,87)'
          });
        }
      });
    });
  }

  retirarTodasLasGarantias(): void {
    if (this.garantiasAsignadas.length === 0 || !this.creditoSeleccionado) return;

    this.confirmarAccion('¿Desea retirar todas las garantías matriculadas?', () => {
      const dataUser = StorageSecurity.getData() || {};
      const credito = this.creditoSeleccionado!;

      const request: LiberarGarantiasRequest = {
        idTercero: credito.idTercero,
        idUsuario: Number(dataUser.IdUsuario)
      };

      this.cargandoGarantias = true;

      this.gestionGarantiasService.liberarGarantias(request).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Proceso exitoso',
            text: 'Las garantías fueron retiradas correctamente.',
            confirmButtonColor: 'rgb(13,165,80)',
            allowOutsideClick: false,
            allowEscapeKey: false
          }).then(() => {
            this.refrescarBolsaGarantias(credito);
          });
        },
        error: (error: any) => {
          this.cargandoGarantias = false;

          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.obtenerMensajeError(error),
            confirmButtonColor: 'rgb(160,0,87)'
          });
        }
      });
    });
  }

  private obtenerLlaveGarantiaBase(
    garantia: GarantiaDisponible | GarantiaAsignada
  ): string {
    const tipo =
      this.obtenerCodigoTipoGarantia(garantia.tipo);

    return `${tipo}-${Number(garantia.consecutivo)}`;
  }

  private obtenerLlaveGarantiaDisponible(
    garantia: GarantiaDisponibleVista
  ): string {
    return this.obtenerLlaveGarantiaBase(garantia);
  }

  private obtenerLlaveGarantiaAsignada(
    garantia: GarantiaAsignada
  ): string {
    return this.obtenerLlaveGarantiaBase(garantia);
  }


  get totalCobertura(): number {
    const mapaGarantias = new Map<string, number>();

    [...this.garantiasDisponibles, ...this.garantiasAsignadas]
      .forEach(garantia => {
        const tipo = this.obtenerCodigoTipoGarantia(garantia.tipo);
        const llave = `${tipo}-${Number(garantia.consecutivo)}`;

        if (!mapaGarantias.has(llave)) {
          mapaGarantias.set(llave, Number(garantia.cobertura) || 0);
        }
      });

    return Array.from(mapaGarantias.values())
      .reduce((total, cobertura) => total + cobertura, 0);
  }

  get totalRespaldado(): number {
    return this.creditos.reduce(
      (total: number, credito: ConsultarCreditosGarantiasResponse) =>
        total + (Number(credito.saldoDeuda) || 0),
      0
    );
  }

  get valorDisponible(): number {
    return this.totalCobertura - this.totalRespaldado;
  }

  get porcentajeDisponible(): number {
    if (this.totalCobertura <= 0) return 0;

    const porcentaje = (this.valorDisponible / this.totalCobertura) * 100;
    return Math.max(0, Math.min(100, porcentaje));
  }

  get claseDisponibilidad(): string {
    if (this.porcentajeDisponible > 25) return 'disponibilidad-verde';
    if (this.porcentajeDisponible > 5) return 'disponibilidad-amarilla';

    return 'disponibilidad-morada';
  }

  obtenerTipoGarantia(tipo: string): string {
    switch (tipo) {
      case 'H': return 'Hipoteca';
      case 'P': return 'Pignoración';
      case 'T': return 'Títulos';
      default: return tipo || '';
    }
  }

  obtenerTooltipPropietarios(
    propietariosGarantia: string | null | undefined
  ): string {
    if (!propietariosGarantia?.trim()) {
      return 'Sin propietarios';
    }

    const propietarios = propietariosGarantia
      .split('~')
      .map(propietario => {
        const partes = propietario.split('|');

        const numeroDocumento = partes[1]?.trim() || 'Sin documento';
        const nombreCompleto = partes[2]?.trim() || 'Sin nombre';

        return `${numeroDocumento} - ${nombreCompleto}`;
      })
      .join('\n');

    return `Propietario(s):\n${propietarios}`;
  }

  private formatearMoneda(valor: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
    }).format(valor);
  }

  cambiarTipoConsulta(cancelados: boolean): void {
    if (this.consultarCancelados === cancelados || this.cargando) return;

    this.consultarCancelados = cancelados;

    if (this.numeroDocumento.trim()) {
      this.consultarCreditos();
      return;
    }

    this.limpiarResultadoConsulta();
  }

  normalizarDocumento(): void {
    this.numeroDocumento = this.numeroDocumento.replace(/\s/g, '');
  }

  limpiar(): void {
    this.numeroDocumento = '';
    this.consultarCancelados = false;
    this.limpiarResultadoConsulta();
  }

  private limpiarResultadoGarantias(): void {
    this.garantiasDisponiblesBase = [];
    this.garantiasDisponibles = [];
    this.garantiasDisponiblesTitular = [];
    this.garantiasAsignadas = [];
    this.garantiaDisponibleSeleccionada = null;
    this.garantiaAsignadaSeleccionada = null;

    this.cargandoGarantias = false;

    this.mensajeGarantiasDisponibles = '';
    this.mensajeGarantiasAsignadas = '';
  }

  private limpiarResultadoConsulta(): void {
    this.creditos = [];
    this.creditoSeleccionado = null;
    this.nombreAsociado = '';
    this.limpiarResultadoGarantias();
  }

  private obtenerMensajeError(error: any): string {
    if (typeof error?.error === 'string') return error.error;

    return error?.error?.mensaje
      ?? error?.error?.Mensaje
      ?? error?.error?.title
      ?? error?.message
      ?? 'No fue posible completar la consulta.';
  }

  private confirmarAccion(mensaje: string, accion: () => void): void {
    Swal.fire({
      title: 'Advertencia',
      text: mensaje,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí',
      cancelButtonText: 'No',
      confirmButtonColor: 'rgb(13,165,80)',
      cancelButtonColor: 'rgb(160,0,87)',
      allowOutsideClick: false,
      allowEscapeKey: false
    }).then(result => {
      if (result.isConfirmed) {
        accion();
      }
    });
  }


  private obtenerCodigoTipoGarantia(tipo: string): string {
    const valor = tipo?.trim().toUpperCase() ?? '';

    if (valor === 'H' || valor === 'HIPOTECA') return 'H';
    if (valor === 'P' || valor === 'PIGNORACIÓN' || valor === 'PIGNORACION') return 'P';
    if (valor === 'T' || valor === 'TÍTULOS' || valor === 'TITULOS') return 'T';

    return valor;
  }

  private puedeRetirarGarantia(garantia: GarantiaAsignada): boolean {
    const coberturaSeleccionada = Number(garantia.cobertura) || 0;
    const coberturaRestante = this.totalCobertura - coberturaSeleccionada;

    return coberturaRestante >= this.totalRespaldado;
  }

  private refrescarBolsaGarantias(
    creditoSeleccionado: ConsultarCreditosGarantiasResponse
  ): void {
    this.garantiasDisponiblesBase = [];
    this.garantiasDisponibles = [];
    this.garantiasDisponiblesTitular = [];
    this.garantiasAsignadas = [];

    this.garantiaDisponibleSeleccionada = null;
    this.garantiaAsignadaSeleccionada = null;

    this.mensajeGarantiasDisponibles = '';
    this.mensajeGarantiasAsignadas = '';

    this.creditoSeleccionado = creditoSeleccionado;

    this.consultarGarantiasIniciales(creditoSeleccionado);
  }
  private crearGarantiaVistaPropietario(
    garantia: GarantiaDisponible,
    credito: ConsultarCreditosGarantiasResponse
  ): GarantiaDisponibleVista {
    return {
      ...garantia,
      idTerceroPropietario: credito.idTercero,
      numeroDocumentoPropietario: credito.numeroDocumento,
      nombrePropietario: credito.nombreAsociado
    };
  }

  refrescarConsulta(): void {
    if (this.cargando || !this.numeroDocumento?.trim()) {
      return;
    }

    this.consultarCreditos();
  }

  seleccionarEstadoCreditos(consultarCancelados: boolean, event: Event): void {
    event.preventDefault();

    if (this.cargando || this.consultarCancelados === consultarCancelados) {
      return;
    }

    this.cambiarTipoConsulta(consultarCancelados);
  }
}