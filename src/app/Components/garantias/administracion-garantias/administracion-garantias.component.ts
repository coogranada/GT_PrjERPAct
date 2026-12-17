import { Component } from '@angular/core';
import Swal from 'sweetalert2';

import {
  GarantiaAdministracion,
  HistorialGarantia,
  PropietarioGarantiaAdministracion,
  RelacionGarantiaCredito,
  SeccionAdministracion
} from '../../../Models/Garantias/gestion-garantias.model';
import { TabItem } from '../../../Models/shared/tabs.model';
import { InfoCardItem } from '../../../Models/shared/info-card.model';

@Component({
  selector: 'app-administracion-garantias',
  templateUrl: './administracion-garantias.component.html',
  styleUrl: './administracion-garantias.component.css',
  standalone: false
})
export class AdministracionGarantiasComponent {

  // ============================================================
  // CONSULTA
  // ============================================================

  codigoGarantia: string = '';

  cargando: boolean = false;
  guardando: boolean = false;

  mensaje: string = '';

  garantiaConsultada: GarantiaAdministracion | null = null;

  // ============================================================
  // NAVEGACIÓN
  // ============================================================

  seccionActiva: SeccionAdministracion = 'propietarios';

  // ============================================================
  // PROPIETARIOS Y DISTRIBUCIÓN
  // ============================================================

  propietarios: PropietarioGarantiaAdministracion[] = [];
  propietariosIniciales: PropietarioGarantiaAdministracion[] = [];

  propietarioSeleccionado: PropietarioGarantiaAdministracion | null = null;

  // ============================================================
  // RELACIONES E HISTORIAL
  // ============================================================

  relaciones: RelacionGarantiaCredito[] = [];
  historial: HistorialGarantia[] = [];

  // ============================================================
  // MODAL PROPIETARIO
  // ============================================================

  buscandoPropietario: boolean = false;

  documentoNuevoPropietario: string = '';

  propietarioEncontrado: {
    idTercero: number;
    numeroDocumento: string;
    nombreCompleto: string;
  } | null = null;

  tipoSoportePropietario: string = '';
  numeroSoportePropietario: string = '';
  observacionPropietario: string = '';

  // ============================================================
  // CONSULTA
  // ============================================================

  consultarGarantia(): void {
    const codigo = this.codigoGarantia.trim();

    this.mensaje = '';

    if (!codigo) {
      this.mensaje = 'Ingrese el código de la garantía.';
      return;
    }

    this.cargando = true;
    this.limpiarResultadoConsulta();

    /*
     * MAQUETA TEMPORAL.
     * El endpoint real debe buscar por matrícula, placa o número
     * de título y retornar internamente el tipo y el consecutivo.
     */
    setTimeout(() => {
      this.cargarDatosDemostracion();
      this.cargando = false;
    }, 500);
  }

  private cargarDatosDemostracion(): void {
    this.garantiaConsultada = {
      consecutivo: 2382,
      matricula: '50N-20873189',
      tipo: 'H',
      clase: 'Apartamento',
      descripcion: 'Av. Cr. 9 # 104A 07 Apt 201',
      cobertura: 306405310,
      fechaMatricula: '2021-02-08T11:57:00',
      fechaUltimoAvaluo: '2026-04-08T00:00:00',
      estado: 'Vigente',
      modoDistribucion: 'P'
    };

    this.codigoGarantia = this.garantiaConsultada.matricula;

    this.propietarios = [
      {
        idTercero: 3707329,
        numeroDocumento: '1017260120',
        nombreCompleto: 'Luis Alejandro Lopez Giraldo',
        porcentaje: 25,
        valorAutorizado: 76601327.50,
        valorUtilizado: 60000000,
        valorDisponible: 16601327.50,
        estado: 'Activo',
        fechaIngreso: '2021-02-08T11:57:00',
        seleccionado: false,
        nuevo: false
      },
      {
        idTercero: 3707332,
        numeroDocumento: '80422821',
        nombreCompleto: 'Luis Anderson Lopez Vasquez',
        porcentaje: 25,
        valorAutorizado: 76601327.50,
        valorUtilizado: 60000000,
        valorDisponible: 16601327.50,
        estado: 'Activo',
        fechaIngreso: '2021-02-08T11:57:00',
        seleccionado: false,
        nuevo: false
      },
      {
        idTercero: 3707334,
        numeroDocumento: '1020791452',
        nombreCompleto: 'Lauren Andrea Lopez Bello',
        porcentaje: 25,
        valorAutorizado: 76601327.50,
        valorUtilizado: 0,
        valorDisponible: 76601327.50,
        estado: 'Activo',
        fechaIngreso: '2021-02-08T11:57:00',
        seleccionado: false,
        nuevo: false
      },
      {
        idTercero: 3707401,
        numeroDocumento: '9004809085',
        nombreCompleto: 'Proyecto De Construccion Grupo Andes Sas',
        porcentaje: 25,
        valorAutorizado: 76601327.50,
        valorUtilizado: 0,
        valorDisponible: 76601327.50,
        estado: 'Activo',
        fechaIngreso: '2021-02-08T11:57:00',
        seleccionado: false,
        nuevo: false
      }
    ];

    this.relaciones = [
      {
        idCuenta: 1239372,
        cuenta: '010-001-0008473-4',
        codigoNombreLinea: '52 - Capital de Trabajo',
        estado: 'Activo',
        saldoDeuda: 60000000,
        fechaMatricula: '2021-11-16T13:57:00'
      },
      {
        idCuenta: 1473101,
        cuenta: '010-001-0010497-5',
        codigoNombreLinea: '205 - Comercial 2021 Con Garantía',
        estado: 'Proceso de Insolvencia',
        saldoDeuda: 60000000,
        fechaMatricula: '2026-11-26T14:59:00'
      },
      {
        idCuenta: 1649252,
        cuenta: '010-001-0010770-3',
        codigoNombreLinea: '52 - Capital de Trabajo',
        estado: 'Activo',
        saldoDeuda: 0,
        fechaMatricula: '2022-11-29T15:15:00'
      }
    ];

    this.historial = [
      {
        fecha: '2026-12-01T14:30:00',
        usuario: 'AHENAO',
        operacion: 'DISTRIBUCIÓN',
        detalleAnterior: 'Sin distribución definida',
        detalleActual: 'Cuatro propietarios con participación del 25 %'
      },
      {
        fecha: '2026-11-26T14:59:00',
        usuario: 'AHENAO',
        operacion: 'MATRÍCULA',
        detalleAnterior: 'Garantía sin relación con cuenta 1473101',
        detalleActual: 'Garantía relacionada con cuenta 1473101'
      }
    ];

    this.recalcularTodosLosPropietarios();

    this.propietariosIniciales = this.clonarPropietarios(this.propietarios);
    this.seccionActiva = 'propietarios';
  }

  limpiar(): void {
    this.codigoGarantia = '';
    this.mensaje = '';

    this.limpiarResultadoConsulta();
  }

  private limpiarResultadoConsulta(): void {
    this.garantiaConsultada = null;

    this.propietarios = [];
    this.propietariosIniciales = [];

    this.relaciones = [];
    this.historial = [];

    this.propietarioSeleccionado = null;
    this.seccionActiva = 'propietarios';
  }

  normalizarCodigoGarantia(): void {
    this.codigoGarantia = this.codigoGarantia.toUpperCase().replace(/\s+/g, ' ').trimStart();
  }

  // ============================================================
  // PROPIETARIOS
  // ============================================================

  seleccionarPropietario(propietario: PropietarioGarantiaAdministracion): void {
    this.propietarioSeleccionado =
      this.propietarioSeleccionado?.idTercero === propietario.idTercero
        ? null
        : propietario;
  }

  esPropietarioSeleccionado(propietario: PropietarioGarantiaAdministracion): boolean {
    return this.propietarioSeleccionado?.idTercero === propietario.idTercero;
  }

  retirarPropietario(propietario: PropietarioGarantiaAdministracion, event?: Event): void {
    event?.stopPropagation();

    if (propietario.valorUtilizado > 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Advertencia',
        text: 'No se puede retirar el propietario porque su participación está siendo utilizada.',
        confirmButtonColor: 'rgb(160,0,87)'
      });

      return;
    }

    Swal.fire({
      title: 'Advertencia',
      text: `¿Desea retirar a ${propietario.nombreCompleto} de la garantía?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí',
      cancelButtonText: 'No',
      confirmButtonColor: 'rgb(13,165,80)',
      cancelButtonColor: 'rgb(160,0,87)',
      allowOutsideClick: false,
      allowEscapeKey: false
    }).then(resultado => {
      if (!resultado.isConfirmed) return;

      this.propietarios = this.propietarios.filter(
        item => item.idTercero !== propietario.idTercero
      );

      this.propietarioSeleccionado = null;
      this.recalcularTodosLosPropietarios();
    });
  }

  // ============================================================
  // DISTRIBUCIÓN
  // ============================================================

  dividirPartesIguales(): void {
    if (!this.garantiaConsultada || this.propietarios.length === 0) return;

    const cantidad = this.propietarios.length;
    const porcentajeBase = Math.floor((100 / cantidad) * 1000000) / 1000000;

    let porcentajeAcumulado = 0;

    this.propietarios.forEach((propietario, indice) => {
      const esUltimo = indice === cantidad - 1;

      propietario.porcentaje = esUltimo
        ? Number((100 - porcentajeAcumulado).toFixed(6))
        : porcentajeBase;

      porcentajeAcumulado += propietario.porcentaje;
      this.recalcularPropietario(propietario);
    });
  }

  asignarCienPorCiento(propietarioSeleccionado: PropietarioGarantiaAdministracion): void {
    const otrosConUso = this.propietarios.some(
      propietario =>
        propietario.idTercero !== propietarioSeleccionado.idTercero &&
        propietario.valorUtilizado > 0
    );

    if (otrosConUso) {
      Swal.fire({
        icon: 'warning',
        title: 'Advertencia',
        text: 'No puede asignarse el 100 % a un propietario mientras otros propietarios tengan cobertura utilizada.',
        confirmButtonColor: 'rgb(160,0,87)'
      });

      return;
    }

    this.propietarios.forEach(propietario => {
      propietario.porcentaje =
        propietario.idTercero === propietarioSeleccionado.idTercero ? 100 : 0;

      this.recalcularPropietario(propietario);
    });
  }

  actualizarPorcentaje(propietario: PropietarioGarantiaAdministracion): void {
    propietario.porcentaje = this.normalizarPorcentaje(propietario.porcentaje);
    this.recalcularPropietario(propietario);
  }

  private recalcularTodosLosPropietarios(): void {
    this.propietarios.forEach(propietario => this.recalcularPropietario(propietario));
  }

  private recalcularPropietario(propietario: PropietarioGarantiaAdministracion): void {
    const cobertura = this.coberturaTotal;
    const porcentaje = this.normalizarPorcentaje(propietario.porcentaje);

    propietario.porcentaje = porcentaje;
    propietario.valorAutorizado = Number((cobertura * porcentaje / 100).toFixed(2));
    propietario.valorDisponible = Number(
      (propietario.valorAutorizado - propietario.valorUtilizado).toFixed(2)
    );
  }

  private normalizarPorcentaje(valor: number): number {
    const porcentaje = Number(valor) || 0;

    return Number(Math.max(0, Math.min(100, porcentaje)).toFixed(6));
  }

  restaurarDistribucion(): void {
    this.propietarios = this.clonarPropietarios(this.propietariosIniciales);
    this.propietarioSeleccionado = null;
  }

  guardarDistribucion(): void {
    if (!this.distribucionValida) {
      Swal.fire({
        icon: 'warning',
        title: 'Advertencia',
        text: this.mensajeValidacionDistribucion,
        confirmButtonColor: 'rgb(160,0,87)'
      });

      return;
    }

    this.guardando = true;

    /*
     * MAQUETA TEMPORAL.
     * Reemplazar por el servicio real cuando se apruebe.
     */
    setTimeout(() => {
      this.guardando = false;
      this.propietariosIniciales = this.clonarPropietarios(this.propietarios);

      Swal.fire({
        icon: 'success',
        title: 'Proceso exitoso',
        text: 'La distribución fue guardada correctamente.',
        confirmButtonColor: 'rgb(13,165,80)',
        allowOutsideClick: false,
        allowEscapeKey: false
      });
    }, 450);
  }

  // ============================================================
  // MODAL PROPIETARIO
  // ============================================================

  abrirModalPropietario(): void {
    this.limpiarFormularioPropietario();

    setTimeout(() => {
      ($('#agregarPropietarioGarantia') as any).modal('show');
    });
  }

  cerrarModalPropietario(): void {
    ($('#agregarPropietarioGarantia') as any).modal('hide');
    this.limpiarFormularioPropietario();
  }

  normalizarDocumentoPropietario(): void {
    this.documentoNuevoPropietario = this.documentoNuevoPropietario.replace(/\s/g, '');
  }

  buscarPropietario(): void {
    const documento = this.documentoNuevoPropietario.trim();

    if (!documento) return;

    const yaExiste = this.propietarios.some(
      propietario => propietario.numeroDocumento === documento
    );

    if (yaExiste) {
      Swal.fire({
        icon: 'warning',
        title: 'Advertencia',
        text: 'El tercero ya se encuentra registrado como propietario de la garantía.',
        confirmButtonColor: 'rgb(160,0,87)'
      });

      return;
    }

    this.buscandoPropietario = true;

    /*
     * MAQUETA TEMPORAL.
     * Reemplazar por el endpoint de consulta de terceros.
     */
    setTimeout(() => {
      this.propietarioEncontrado = {
        idTercero: 3710000,
        numeroDocumento: documento,
        nombreCompleto: 'Propietario consultado para demostración'
      };

      this.buscandoPropietario = false;
    }, 350);
  }

  agregarPropietario(): void {
    if (
      !this.propietarioEncontrado ||
      !this.tipoSoportePropietario ||
      !this.numeroSoportePropietario.trim()
    ) {
      return;
    }

    this.propietarios.push({
      idTercero: this.propietarioEncontrado.idTercero,
      numeroDocumento: this.propietarioEncontrado.numeroDocumento,
      nombreCompleto: this.propietarioEncontrado.nombreCompleto,
      porcentaje: 0,
      valorAutorizado: 0,
      valorUtilizado: 0,
      valorDisponible: 0,
      estado: 'Activo',
      fechaIngreso: new Date().toISOString(),
      seleccionado: false,
      nuevo: true
    });

    this.cerrarModalPropietario();
    this.seccionActiva = 'distribucion';

    Swal.fire({
      icon: 'info',
      title: 'Propietario agregado',
      text: 'Defina la participación del nuevo propietario. La distribución debe completar exactamente el 100 %.',
      confirmButtonColor: 'rgb(13,165,80)'
    });
  }

  private limpiarFormularioPropietario(): void {
    this.documentoNuevoPropietario = '';
    this.propietarioEncontrado = null;

    this.tipoSoportePropietario = '';
    this.numeroSoportePropietario = '';
    this.observacionPropietario = '';

    this.buscandoPropietario = false;
  }

  // ============================================================
  // GETTERS
  // ============================================================

  get coberturaTotal(): number {
    return Number(this.garantiaConsultada?.cobertura) || 0;
  }

  get propietariosConParticipacion(): PropietarioGarantiaAdministracion[] {
    return this.propietarios.filter(propietario => propietario.porcentaje > 0);
  }

  get totalPorcentaje(): number {
    return Number(
      this.propietarios
        .reduce((total, propietario) => total + (Number(propietario.porcentaje) || 0), 0)
        .toFixed(6)
    );
  }

  get totalAutorizado(): number {
    return Number(
      this.propietarios
        .reduce(
          (total, propietario) => total + (Number(propietario.valorAutorizado) || 0),
          0
        )
        .toFixed(2)
    );
  }

  get totalUtilizado(): number {
    return Number(
      this.propietarios
        .reduce(
          (total, propietario) => total + (Number(propietario.valorUtilizado) || 0),
          0
        )
        .toFixed(2)
    );
  }

  get totalDisponible(): number {
    return Number((this.totalAutorizado - this.totalUtilizado).toFixed(2));
  }

  get porcentajeDistribuidoValido(): boolean {
    return Math.abs(this.totalPorcentaje - 100) < 0.000001;
  }

  get existePropietarioConParticipacion(): boolean {
    return this.propietariosConParticipacion.length > 0;
  }

  get porcentajesValidos(): boolean {
    return this.propietarios.every(
      propietario => propietario.porcentaje >= 0 && propietario.porcentaje <= 100
    );
  }

  get valoresUtilizadosValidos(): boolean {
    return this.propietarios.every(
      propietario => propietario.valorAutorizado >= propietario.valorUtilizado
    );
  }

  get distribucionValida(): boolean {
    return (
      this.propietarios.length > 0 &&
      this.existePropietarioConParticipacion &&
      this.porcentajesValidos &&
      this.porcentajeDistribuidoValido &&
      this.valoresUtilizadosValidos
    );
  }

  get mensajeValidacionDistribucion(): string {
    if (this.propietarios.length === 0) {
      return 'La garantía debe tener al menos un propietario.';
    }

    if (!this.existePropietarioConParticipacion) {
      return 'Debe indicar quién utilizará la cobertura asignando un porcentaje mayor que cero.';
    }

    if (!this.porcentajesValidos) {
      return 'Los porcentajes deben estar entre 0 % y 100 %.';
    }

    if (!this.porcentajeDistribuidoValido) {
      return `La distribución debe sumar exactamente 100 %. Actualmente suma ${this.totalPorcentaje} %.`;
    }

    if (!this.valoresUtilizadosValidos) {
      return 'La distribución asignada no alcanza a cubrir el valor que ya está utilizando uno o más propietarios.';
    }

    return '';
  }

  get hayCambios(): boolean {
    return JSON.stringify(this.propietarios) !== JSON.stringify(this.propietariosIniciales);
  }

  get porcentajeDisponibleGarantia(): number {
    if (this.totalAutorizado <= 0) return 0;

    const porcentaje = this.totalDisponible / this.totalAutorizado * 100;

    return Math.max(0, Math.min(100, porcentaje));
  }

  get claseDisponibilidad(): string {
    if (this.porcentajeDisponibleGarantia > 25) return 'disponibilidad-verde';
    if (this.porcentajeDisponibleGarantia > 5) return 'disponibilidad-amarilla';

    return 'disponibilidad-morada';
  }

  // ============================================================
  // PRESENTACIÓN
  // ============================================================

  obtenerTipoGarantia(tipo: string): string {
    switch (tipo) {
      case 'H': return 'Hipoteca';
      case 'P': return 'Pignoración';
      case 'T': return 'Título';
      default: return tipo || '';
    }
  }

  private clonarPropietarios(
    propietarios: PropietarioGarantiaAdministracion[]
  ): PropietarioGarantiaAdministracion[] {
    return JSON.parse(JSON.stringify(propietarios));
  }


  // ============================================================
  // NAVEGACIÓN
  // ============================================================

  esSeccionActiva(seccion: SeccionAdministracion): boolean {
    return this.seccionActiva === seccion;
  }

  refrescarConsulta(): void {
    if (this.cargando || !this.garantiaConsultada || !this.codigoGarantia.trim()) return;

    this.consultarGarantia();
  }

  tabsAdministracion: TabItem[] = [
    {
      id: 'propietarios',
      titulo: 'Propietarios',
      icono: 'icon-users4'
    },
    {
      id: 'distribucion',
      titulo: 'Distribución',
      icono: 'icon-pie-chart2'
    },
    {
      id: 'relaciones',
      titulo: 'Uso y relaciones',
      icono: 'icon-link'
    },
    {
      id: 'historial',
      titulo: 'Historial',
      icono: 'icon-history'
    }
  ];


  seleccionarTabAdministracion(tabId: string | number): void {
    this.cambiarSeccion(tabId as SeccionAdministracion);
  }


  cambiarSeccion(seccion: SeccionAdministracion): void {
    this.seccionActiva = seccion;
    this.propietarioSeleccionado = null;
  }

  get informacionGarantia(): InfoCardItem[] {
  if (!this.garantiaConsultada) return [];

  const garantia = this.garantiaConsultada;

  return [
    {
      titulo: 'Garantía',
      descripcion: garantia.matricula
    },
    {
      titulo: 'Tipo',
      descripcion: this.obtenerTipoGarantia(garantia.tipo)
    },
    {
      titulo: 'Clase',
      descripcion: garantia.clase
    },
    {
      titulo: 'Cobertura',
      descripcion: new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(garantia.cobertura)
    },
    {
      titulo: 'Fecha matrícula',
      descripcion: garantia.fechaMatricula
        ? this.formatearFechaGarantia(garantia.fechaMatricula)
        : '-'
    },
    {
      titulo: 'Último avalúo',
      descripcion: garantia.fechaUltimoAvaluo
        ? this.formatearFechaGarantia(garantia.fechaUltimoAvaluo)
        : '-'
    }
  ];
}

private formatearFechaGarantia(fecha: string): string {
  const partes = fecha.substring(0, 10).split('-');

  return partes.length === 3
    ? partes[0] + '/' + partes[1] + '/' + partes[2]
    : fecha;
}


}