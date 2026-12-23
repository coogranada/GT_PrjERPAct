import { Component, computed, ElementRef, inject, signal, viewChild, ViewChild } from '@angular/core';
import { ShareComponentModule } from '../../../../Modules/share-component.module';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { TabNegociacionComponent } from '../shared/tab-negociacion/tab-negociacion.component';
import { AsesoriaEncabezadoForm, AsesoriaEvento, AsesoriaLog, BuscarAsesoriasResponse, BuscarAsesoriasResponseTabla, ConsultarAsesoriaResponse, ConsultarNegociacionAsesoriaCreditoResponse, DeduciblesResponse, InfoAsociadoForm, LogGestionCreditoResponseDto, SaldosVigentesResponse } from '../../../../Models/Creditos/GestionCredito/gestion-credito.model';
import { GestionCreditoService } from '../../../../Services/Productos/GestionCredito.service';
import { MapeoColumna, transformarDatosParaTabla } from '../../../../utils/tabla-utils';
import { AsyncPipe, CurrencyPipe, DatePipe, DecimalPipe, formatDate } from '@angular/common';
import { TipoDocumento, TipoDocumentoDescripcion } from '../../../../Models/Generales/tipos-documento.enum';
import { concatWithSpace, formatoCOP, obtenerEstadoFormulario } from '../../../../utils/helpers';
import { LoadingService } from '../../../../Services/shared/loading.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { ConfiguracionNotificacion } from '../../../../../environments/config.noticaciones';
import { catchError, EMPTY, finalize, forkJoin, Observable, of, pairwise, startWith, Subject, switchMap, takeUntil, tap, throwError } from 'rxjs';
import { MiListaProductosService } from '../../../../Services/Informes/mi-lista-productos.service';
import { ERP_MESSAGES, ERP_TOAST } from '../../../../utils/constant';
import { CriterioBusquedaAsesoria } from '../../../../Models/Creditos/GestionCredito/gestion-credito-enum';
import { GeneralesService } from '../../../../Services/Productos/generales.service';
import { AsociadoResponse, TiposDocumentoResponse } from '../../../../Models/Generales/generales.model';
import { ConcatWithSpacePipe } from '../../../../Pipes/utilidades/concatWithSpace.pipe';
import { SoloLetrasDirective } from '../../../shared/directives/solo-letras.directive';
import Swal from 'sweetalert2';
import { StorageSecurity } from '../../../../utils/storage-security.util';
import { CANALES_CONTACTO, CANALES_CONTACTO_IDS } from '../../../../Models/Creditos/GestionCredito/gestion-credito-constants';
import { IdModulo } from '../../../../Models/Generales/modulos.enum';
import { IdOperacion } from '../../../../Models/Generales/operacion.enums';
import { AsesoriaTerminoService } from '../../../../Services/Productos/asesoriaTermino.service';
import { OperacionesService } from '../../../../Services/Maestros/operaciones.service';
import { GarantiaEnum } from '../../../../Models/Productos/cartera/gestion-credito.enum';
import { CreditoFlujoService } from '../shared/CreditoFlujo.service';
import swal from 'sweetalert2';
import { Estados } from '../../../../../environments/Estados';


@Component({
  selector: 'app-asesoria',
  imports: [ReactiveFormsModule, ShareComponentModule, TabNegociacionComponent, CurrencyPipe, AsyncPipe, ConcatWithSpacePipe, SoloLetrasDirective, DatePipe],
  templateUrl: './asesoria.component.html',
  styleUrl: './asesoria.component.css',
  providers: [GestionCreditoService, AsesoriaTerminoService]
})
export class AsesoriaComponent {

  // #region Injects
  readonly flujo = inject(CreditoFlujoService);

  // #endregion


  // #region ViewChild 
  @ViewChild('btnAbrirModalListaAsociados', { static: true })
  private btnAbrirModalListaAsociados!: ElementRef;

  @ViewChild('inputBusqueda')
  private inputBusqueda!: ElementRef<HTMLInputElement>;

  @ViewChild('btnAbrirModalBuscarAsesorias', { static: true })
  private btnAbrirModalBuscarAsesorias!: ElementRef;

  @ViewChild('cerrarModal', { static: true })
  private cerrarModal!: ElementRef;

  @ViewChild('numeroDocumento', { static: true })
  private numeroDocumentoInput!: ElementRef<HTMLInputElement>;

  @ViewChild('buscarAsociadoBtn')
  buscarAsociadoBtn!: ElementRef<HTMLInputElement>;

  private tabNegociacion = viewChild.required(TabNegociacionComponent);
  // #endregion


  // #region Inputs

  // #endregion

  // #region Outputs

  // #endregion

  // #region Signals públicas
  readonly saldosVigentes = signal<SaldosVigentesResponse[]>([]);
  readonly deducibles = signal<DeduciblesResponse[]>([]);

  readonly totalSaldoDed = computed(() =>
    this.deducibles().reduce((acc, value) => acc + value.valor, 0)
  );

  readonly totalCuotaDed = computed(() =>
    this.deducibles().reduce((acc, value) => acc + value.cuota, 0)
  );


  readonly totalesSaldosVigentes = computed(() => {
    return this.saldosVigentes().reduce(
      (acc, value) => {
        acc.totalSaldoPrestamo += value.curEfectivo;
        acc.totalInteresCorriente += value.curIntVencidos;
        acc.totalInteresMora += value.curIntMora;
        acc.totalAbonoCanje += value.curCanje;
        acc.totalSaldoTotal += value.saldoTotalDeuda;
        acc.totalCuotaSaldosVig += value.curCuota;
        return acc;
      },
      {
        totalSaldoPrestamo: 0,
        totalInteresCorriente: 0,
        totalInteresMora: 0,
        totalAbonoCanje: 0,
        totalSaldoTotal: 0,
        totalCuotaSaldosVig: 0
      }
    );
  });


  // #endregion


  // #region Variables públicas
  asesoriaBuscada: ConsultarAsesoriaResponse | null = null;
  operacionesModulo: any[] = [];
  edicionSaldosVigentes = false;
  buscarBtnDisabled = true;
  estadoInicialForm: any;
  resultBusquedaAsociados: any[] = [];
  activeTab = 'saldosVigentes';
  encabezadosTablaBuscarAsesorias = ['Asesoria', 'Documento', 'Nombre Asociado', 'Estado', 'Fecha', 'Linea'];
  datosTransformados: any[] = [];
  formEncabezado!: FormGroup<AsesoriaEncabezadoForm>;
  buscarAsociadoBtnDisabled = true;
  idTercero: number | null = null;
  totalValorPagadoDed = 0;
  totalSaldoPrestamo = 0;
  totalInteresCorriente = 0;
  totalInteresMora = 0;
  totalAbonoCanje = 0;
  totalSaldoTotal = 0;
  totalCuotaSaldosVig = 0;
  analisisCalificaciones: any[] = [];
  meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  mesesOrdenados: string[] = [];
  calificacionesPorMes: any = null;
  calificacionAnual: any = null;
  selectedRowDed: number | null = null;
  selectedRowSaldosVig: number | null = null;
  selectedRowAnalisis: number | null = null;
  crearTerceroBtnDisabled = true;
  existeElAsociado = false;
  tiposDocumento$!: Observable<TiposDocumentoResponse[]>;
  infoAsociadoForm!: FormGroup<InfoAsociadoForm>;
  asociadoFormEstadoInicial: any;
  asociadoFormSubmitted = false;
  dataHistorial: LogGestionCreditoResponseDto[] = [];
  fechaCreacion: string | null = null;
  public radSaldosVigentesAsesoria: number[] = [];

  // #endregion


  // #region Variables privadas
  private destroy$ = new Subject<void>();
  private ultimaOperacionValida: IdOperacion | null = null;
  private ultimaAsesoriaBuscada: AsesoriaLog | null = null;
  // private negociacion: ConsultarNegociacionAsesoriaCreditoResponse | null = null;
  // #endregion


  // #region Constructor
  constructor(
    private fb: FormBuilder,
    private gestionCreditoService: GestionCreditoService,
    private listaProductoService: MiListaProductosService,
    private asesoriaTerminoService: AsesoriaTerminoService,
    private generalesService: GeneralesService,
    private loading: LoadingService,
    private notif: ToastrService,
    private operacionService: OperacionesService

  ) { }
  // #endregion


  // #region Getters
  get af() {
    return this.infoAsociadoForm.controls;
  }
  // #endregion

  // #region Ciclo de vida
  ngOnInit(): void {
    this.tiposDocumento$ = this.generalesService.obtenerTiposDocumento();
    this.formEncabezado = this.fb.group<AsesoriaEncabezadoForm>({
      idOperacion: this.fb.control({ value: null, disabled: false }),
      idOficinaAsociado: this.fb.control({ value: null, disabled: true }),
      nombreOficinaAsociado: this.fb.nonNullable.control({ value: '', disabled: true }),
      idAsesoria: this.fb.control({ value: null, disabled: true }),
      tipoDocumento: this.fb.nonNullable.control({ value: '', disabled: true }),
      numeroDocumento: this.fb.nonNullable.control({ value: '', disabled: true }),
      nombreAsociado: this.fb.nonNullable.control({ value: '', disabled: true }),
      criterioBusqueda: this.fb.nonNullable.control({ value: CriterioBusquedaAsesoria.PorAsesoria, disabled: true }),
      busqueda: this.fb.nonNullable.control({ value: '', disabled: true }),
      estado: this.fb.nonNullable.control({ value: '', disabled: true }),
      relacion: this.fb.nonNullable.control({ value: '', disabled: true }),
      idOficina: this.fb.control({ value: null, disabled: true }),
      nombreOficina: this.fb.nonNullable.control({ value: '', disabled: true })
    });

    this.estadoInicialForm = obtenerEstadoFormulario(this.formEncabezado);
    const { criterioBusqueda, busqueda, idOperacion: idOperacionCtrl } = this.formEncabezado.controls;

    criterioBusqueda.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(idCriterio => {
        if (idCriterio === CriterioBusquedaAsesoria.PorAsesoria) {
          busqueda.reset('', { emitEvent: false });
        }
      });

    idOperacionCtrl.valueChanges
      .pipe(startWith(IdOperacion.Buscar), pairwise(), takeUntil(this.destroy$))
      .subscribe(([operacionAnterior, idOperacion]) => {        
        if (idOperacion === IdOperacion.Buscar) {
          this.limpiarComponente();
          this.formEncabezado.controls.busqueda.enable({ emitEvent: false });
          this.formEncabezado.controls.criterioBusqueda.enable({ emitEvent: false });
          this.buscarBtnDisabled = false;
        }
        else if (idOperacion === IdOperacion.NuevaAsesoria) {
          if (this.esOficinaAdministracion()) {
            this.notif.warning(ERP_TOAST.WARNING, 'Oficina administración.', ConfiguracionNotificacion.configRightTop);
            idOperacionCtrl.setValue(this.ultimaOperacionValida, { emitEvent: false });
            return
          };
          this.limpiarComponente();
          this.formEncabezado.controls.numeroDocumento.enable({ emitEvent: false });
          this.formEncabezado.controls.nombreAsociado.enable({ emitEvent: false });
          this.buscarAsociadoBtnDisabled = false;
          this.numeroDocumentoInput.nativeElement.focus();
          this.tabNegociacion().mostrarSelects();
        } else if (idOperacion === IdOperacion.Editar) {
          if (this.esOficinaAdministracion()) {
            idOperacionCtrl.setValue(this.ultimaOperacionValida, { emitEvent: false });
            this.notif.warning(ERP_TOAST.WARNING, 'Oficina administración.', ConfiguracionNotificacion.configRightTop);
            return;
          };

          if (!this.formEncabezado.controls.idAsesoria.value) {
            idOperacionCtrl.setValue(this.ultimaOperacionValida, { emitEvent: false });
            this.notif.warning(ERP_TOAST.WARNING, ERP_MESSAGES.ASESORIA_REQUERIDA, ConfiguracionNotificacion.configRightTop);
            return;
          }

          // if (this.flujo.idRadicado() !== null) {
          //   idOperacionCtrl.setValue(this.ultimaOperacionValida, { emitEvent: false });
          //   this.notif.warning(ERP_TOAST.WARNING, "No se puede editar, estado no válido.", ConfiguracionNotificacion.configRightTop);
          //   return;
          // }

          if (this.asesoriaBuscada?.idEstado !== +Estados.Activa) {
            idOperacionCtrl.setValue(this.ultimaOperacionValida, { emitEvent: false });
            this.notif.warning(ERP_TOAST.WARNING, "No se puede editar, estado no válido.", ConfiguracionNotificacion.configRightTop);
            return;
          }

          this.deshabilitarBusqueda();
          this.ultimaAsesoriaBuscada = this.obtenerValoresLogAsesoria();
          const ctrls = this.tabNegociacion().negF;

          this.loading.show();
          this.gestionCreditoService.buscarLineas(ctrls.idProducto.value!, ctrls.idLinea.value).subscribe({
            next: linea => {
              this.loading.hide();
              this.existeElAsociado = true;
              if(this.asesoriaBuscada?.asociado.canalesContacto) {
                this.cargarCanalesContacto(this.asesoriaBuscada?.asociado.canalesContacto);
              }
              this.abrirModalInfoAsociado(false);
              this.tabNegociacion().onLineaSeleccionada(linea[0]);
              this.tabNegociacion().mostrarSelects();
              this.tabNegociacion().habilitarEstadoInputProd(false);
              ctrls.idLinea.enable({ emitEvent: false });
              ctrls.linea.enable({ emitEvent: false });
              this.tabNegociacion().lineaBtnDisabled = false;
              this.tabNegociacion().formNegociacion.patchValue({
                selectSistema: ctrls?.idSistema.value,
                selectPeriodoCapital: ctrls?.idPeriodoCapital.value,
                selectPeriodoInteres: ctrls?.idPeriodoInteres.value,
                selectFormaPago: ctrls?.idFormaPago.value,
                selectGarantia: ctrls?.idGarantia.value,
              }, { emitEvent: false });

              if (this.tabNegociacion().negF.idGarantia.value === GarantiaEnum.NoAdmisible) {
                this.tabNegociacion().negF.idTipoGarantia.enable();
                this.tabNegociacion().negF.tipoGarantia.enable();
                this.tabNegociacion().tipoGarantiaBtnDisabled = false;
              }
              this.tabNegociacion().ultimaDataAlEditar = this.tabNegociacion().obtenerDataEditable();

            },
            error: () => {
              this.loading.hide();
            }
          });


        } else if (idOperacion === IdOperacion.Anular) {
          if (this.esOficinaAdministracion()) {
            idOperacionCtrl.setValue(this.ultimaOperacionValida, { emitEvent: false });
            this.notif.warning(ERP_TOAST.WARNING, 'Oficina administración.', ConfiguracionNotificacion.configRightTop);
            return;
          };

          if (!this.formEncabezado.controls.idAsesoria.value) {
            idOperacionCtrl.setValue(this.ultimaOperacionValida, { emitEvent: false });
            this.notif.warning(ERP_TOAST.WARNING, ERP_MESSAGES.ASESORIA_REQUERIDA, ConfiguracionNotificacion.configRightTop);
            return;
          }

          if (this.flujo.idRadicado() !== null) {
            idOperacionCtrl.setValue(this.ultimaOperacionValida, { emitEvent: false });
            this.notif.warning(ERP_TOAST.WARNING, "Ya se radicó la asesoría.", ConfiguracionNotificacion.configRightTop);
            return;
          }

          if (this.asesoriaBuscada?.idEstado === +Estados.Anulada) {
            idOperacionCtrl.setValue(this.ultimaOperacionValida, { emitEvent: false });
            this.notif.warning(ERP_TOAST.WARNING, "No se puede anular, estado no válido.", ConfiguracionNotificacion.configRightTop);
            return;
          }

          if(operacionAnterior === IdOperacion.Editar && this.asesoriaBuscada?.negociacion) {
            this.tabNegociacion().ocultarSelects();
            this.tabNegociacion().formNegociacion.disable();
            this.tabNegociacion().cargarNegociacionEnFormulario(this.asesoriaBuscada?.negociacion);
            this.edicionSaldosVigentes = false;
          }
          swal.fire({
            title: 'Advertencia',
            text: '',
            html: '¿Esta seguro que desea anular la asesoría?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Si',
            cancelButtonText: 'No',
            confirmButtonColor: 'rgb(13,165,80)',
            cancelButtonColor: 'rgb(160,0,87)',
            allowOutsideClick: false,
            allowEscapeKey: false
          }).then((result: any) => {
            if (!result.value) {
              idOperacionCtrl.reset();
              return;
            }

            const idAsesoria = this.formEncabezado.controls.idAsesoria.value;
            if (!idAsesoria) return;

            this.loading.show();
            this.gestionCreditoService.anularAsesoria(idAsesoria).subscribe({
              next: () => {
                this.limpiarComponente();
                this.cargarAsesoria(idAsesoria).subscribe();
                this.notif.success(ERP_TOAST.SUCCESS, 'La asesoría se anuló correctamente.', ConfiguracionNotificacion.configRightTop);
                this.generalesService.Guardarlog('', IdOperacion.Anular, idAsesoria, this.idTercero, IdModulo.AsesoriaCredito, this.formEncabezado.controls.numeroDocumento.value)
                  .subscribe();
                this.loading.hide();
                idOperacionCtrl.reset();

              },
              error: () => {
                this.loading.hide();
                idOperacionCtrl.reset();
              }
            })

          });


        }

        this.ultimaOperacionValida = idOperacion;
      });


    //Form asociado
    this.infoAsociadoForm = this.fb.group<InfoAsociadoForm>({
      idTipoDocumento: this.fb.control(null, Validators.required),
      tipoDocumento: this.fb.nonNullable.control(''),
      primerApellido: this.fb.nonNullable.control('', Validators.required),
      segundoApellido: this.fb.nonNullable.control(''),
      primerNombre: this.fb.nonNullable.control('', Validators.required),
      segundoNombre: this.fb.nonNullable.control(''),
      celular: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(10)]),
      correo: this.fb.nonNullable.control('', Validators.email),
      canalesContacto: this.fb.group({
        canalCorreo: this.fb.nonNullable.control(false),
        canalMensajeTexto: this.fb.nonNullable.control(false),
        canalWhatsapp: this.fb.nonNullable.control(false),
        canalTelPersonal: this.fb.nonNullable.control(false),
        canalTelCelular: this.fb.nonNullable.control(false),
        canalVisita: this.fb.nonNullable.control(false),
        canalNotificacion: this.fb.nonNullable.control(false),
      }, { validators: this.atLeastOneCheckedValidator() }),
      peso: this.fb.nonNullable.control(''),
      talla: this.fb.nonNullable.control('')
    });

    this.asociadoFormEstadoInicial = obtenerEstadoFormulario(this.formEncabezado);

    this.af.idTipoDocumento.valueChanges
      .pipe(
        pairwise(),
        takeUntil(this.destroy$)
      )
      .subscribe(([valorAnterior, valorActual]) => {
        if (valorActual === 3) {
          this.af.primerApellido.reset({ value: '', disabled: true });
          this.af.segundoApellido.reset({ value: '', disabled: true });
          this.af.primerNombre.reset({ value: '', disabled: false });
          this.af.segundoNombre.reset({ value: '', disabled: true });
        }

        if (valorAnterior === 3) {
          this.af.primerApellido.reset({ value: '', disabled: false });
          this.af.segundoApellido.reset({ value: '', disabled: false });
          this.af.primerNombre.reset({ value: '', disabled: false });
          this.af.segundoNombre.reset({ value: '', disabled: false });
        }
      });


    const dataUser = StorageSecurity.getData() || {};
    const arrayExample = {
      'IdModulo': IdModulo.AsesoriaCredito,
      'IdUsuario': dataUser.IdUsuario,
      'IdOperaciones': '',
      'IdOperacionesPerfil': '',
      'IdPerfil': dataUser.idPerfilUsuario
    };
    this.operacionService.OperacionesPermitidas(arrayExample).subscribe({
      next: result => {
        this.operacionesModulo = result;
      },
      error: () => {

      }
    });

  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  // #endregion

  // #region Métodos públicos
  onDeduciblesChange(ded: DeduciblesResponse[]) {
    this.deducibles.set(ded);
  }

  changeTab(tab: string) {
    this.activeTab = tab;
  }

  onClickFilaSaldosVigentes(saldoVigente: SaldosVigentesResponse) {
    if (!this.edicionSaldosVigentes) {
      return;
    }

    this.saldosVigentes.update(saldos =>
      saldos.map(s =>
        s.lngConsecutivo === saldoVigente.lngConsecutivo
          ? { ...s, seleccionado: !s.seleccionado }
          : s
      )
    );
  }

  onNumDocumentoInput() {
    this.formEncabezado.patchValue({
      tipoDocumento: '',
      nombreAsociado: '',
      idOficinaAsociado: null,
      nombreOficinaAsociado: '',
      relacion: ''
    }, { emitEvent: false });
  }

  onNombreAsociadoInput() {
    this.formEncabezado.patchValue({
      tipoDocumento: '',
      numeroDocumento: '',
      idOficinaAsociado: null,
      nombreOficinaAsociado: '',
      relacion: ''
    }, { emitEvent: false });
  }

  cargarAsesoria(idAsesoria: number): Observable<ConsultarAsesoriaResponse> {
    this.loading.show();

    return this.gestionCreditoService.consultarAsesoria(idAsesoria).pipe(
      switchMap(asesoria => {
        if (!asesoria) {
          return throwError(() => ({ status: 404 }));
        }

        return of(asesoria);
      }),
      tap(asesoria => {
        this.asesoriaBuscada = asesoria;
        this.deducibles.set(asesoria.deducibles);
        this.saldosVigentes.set(asesoria.saldosVigentes.map(s => ({ ...s, seleccionado: true })));
        this.radSaldosVigentesAsesoria = asesoria.saldosVigentes.map(s => s.lngRadicado);
        this.cargarAsesoriaEnFormulario(asesoria);
        this.cargarCanalesContacto(asesoria.asociado.canalesContacto);
        this.tabNegociacion().cargarNegociacionEnFormulario(asesoria.negociacion);
        this.changeTab('saldosVigentes');
        this.fechaCreacion = formatDate(asesoria.fechaMatricula, 'yyyy/MM/dd HH:mm:ss', 'en');
        this.flujo.seleccionarAsesoria(asesoria.idAsesoria);
      }),
      catchError((err: HttpErrorResponse) => {
        if (err.status === 404) {
          this.notif.warning(ERP_TOAST.WARNING, ERP_MESSAGES.REGISTRO_NO_ENCONTRADO, ConfiguracionNotificacion.configRightTop);
        } else {
          this.notif.error(ERP_TOAST.ERROR, 'Error al consultar asesoría.', ConfiguracionNotificacion.configRightTop);
        }
        return EMPTY;
      }),
      finalize(() => this.loading.hide())
    );
  }

  onClickBuscarAsesosrias() {
    const criterioBusqueda = this.formEncabezado.controls.criterioBusqueda.value;
    const valorBusqueda = this.formEncabezado.controls.busqueda.value;

    if (!valorBusqueda.trim()) return;

    if (criterioBusqueda == CriterioBusquedaAsesoria.PorAsesoria) {
      this.cargarAsesoria(+valorBusqueda).subscribe();
      return;
    }

    this.loading.show();
    this.gestionCreditoService.buscarAsesorias(criterioBusqueda, valorBusqueda).subscribe({
      next: result => {
        this.loading.hide();

        if (result.length === 1) {
          this.cargarAsesoria(result[0].idAsesoria).subscribe();
        } else if (result.length > 1) {
          const columnasConfiguradas: MapeoColumna[] = [
            { encabezado: 'Asesoria', campos: ['idAsesoria'] },
            { encabezado: 'Documento', campos: ['documento'] },
            { encabezado: 'Nombre Asociado', campos: ['primerApellido', 'segundoApellido', 'primerNombre', 'segundoNombre'] },
            { encabezado: 'Estado', campos: ['estado'] },
            { encabezado: 'Fecha', campos: ['fechaMatricula'], obtenerValor: i => formatDate(i.fechaMatricula, 'yyyy/MM/dd', 'es-CO') },
            { encabezado: 'Linea', campos: ['idLinea'] }

          ];
          this.datosTransformados = transformarDatosParaTabla<BuscarAsesoriasResponse>(result, columnasConfiguradas);
          this.btnAbrirModalBuscarAsesorias.nativeElement.click();
        } else {
          this.loading.hide();
          this.notif.warning(ERP_TOAST.WARNING, ERP_MESSAGES.REGISTRO_NO_ENCONTRADO, ConfiguracionNotificacion.configRightTop);

        }
      },
      error: () => {
        this.loading.hide();
        this.notif.error(ERP_TOAST.ERROR, 'Error al buscar asesorias.', ConfiguracionNotificacion.configRightTop);
      }
    });

  }

  formatearValor = (valor: any, columna?: string): string => {
    return valor !== null && valor !== undefined ? String(valor) : '';
  };

  onClickFila(data: BuscarAsesoriasResponseTabla) {
    this.cargarAsesoria(data.Asesoria).subscribe();

    this.cerrarModal.nativeElement.click();
  }

  onClickPonerFoco() {
    setTimeout(() => {
      this.inputBusqueda.nativeElement.focus();
    }, 100);
  }

  onClickTabAnalisis() {
    this.changeTab('analisis');
    if (!this.idTercero) return;

    this.loading.show();
    this.listaProductoService.getAnalisis(this.idTercero).subscribe({
      next: result => {
        this.loading.hide();
        this.analisisCalificaciones = result;

      },
      error: () => {

      }
    });
  }

  onClickFilaAnalisis(idCuenta: number) {
    this.selectedRowAnalisis = idCuenta;
    this.loading.show();

    forkJoin({
      calificaAnual: this.listaProductoService.getCalificaAnualmente(idCuenta),
      calificacionesMes: this.listaProductoService.getCalificacionesAnuales(idCuenta)
    }).subscribe({
      next: ({ calificaAnual, calificacionesMes }) => {
        this.calificacionAnual = calificaAnual[0];
        this.calificacionesPorMes = calificacionesMes;
        this.mesesOrdenados = this.obtenerMesesOrdenados(this.calificacionesPorMes?.MesActual);
        this.loading.hide();
      },
      error: (error) => {
        this.loading.hide();
        console.error(error);
      }
    });
  }

  obtenerMesesOrdenados(mesActual: number): string[] {
    const resultado: string[] = [];
    let indice = mesActual - 2;

    if (indice < 0) {
      indice = 11;
    }

    for (let i = 0; i < 12; i++) {
      resultado.push(this.meses[indice]);

      indice--;

      if (indice < 0) {
        indice = 11;
      }
    }

    return resultado;
  }

  onClickTabAlertas() {
    this.changeTab('alertas');
  }

  onClickTabHistorial() {
    this.changeTab('historial');

    const idAsesoria = this.formEncabezado.controls.idAsesoria.value;
    if (!idAsesoria) return;

    this.loading.show();
    this.gestionCreditoService.obtenerHistorial(IdModulo.AsesoriaCredito, idAsesoria).subscribe({
      next: result => {
        this.dataHistorial = result;
        this.loading.hide();

      },
      error: () => {
        this.loading.hide();
      }
    });



  }

  private buscarAsociadoPorDocumento(documento: string) {
    this.loading.show();
    this.asesoriaTerminoService.BuscarAsociado(documento, '*').subscribe({
      next: result => {
        this.loading.hide();
        if (result.Mensaje) {
          if (result.Mensaje === 'Gerencia de desarrollo.') {
            Swal.fire({
              title: '<strong>! Advertencia ¡</strong>',
              text: '',
              icon: 'error',
              animation: false,
              html: ERP_MESSAGES.PERSONA_VETADA_CONTACTO + result.Mensaje + '.',
              allowOutsideClick: false,
              allowEscapeKey: false,
              confirmButtonText: 'Ok',
              confirmButtonColor: 'rgb(160, 0, 87)'
            });

          } else if (result.Mensaje === 'Oficial de cumplimiento.') {
            Swal.fire({
              title: '<strong>! Advertencia ¡</strong>',
              text: '',
              icon: 'error',
              animation: false,
              html: ERP_MESSAGES.PERSONA_VETADA_CONTACTO + result.Mensaje + '.',
              allowOutsideClick: false,
              allowEscapeKey: false,
              confirmButtonText: 'Ok',
              confirmButtonColor: 'rgb(160, 0, 87)'
            });
          } else {
            this.notif.warning('Advertencia', result.Mensaje, ConfiguracionNotificacion.configRightTop);
          }
          this.limpiarInfoAsociado();
          return;
        }

        if (result.length === 0) {
          this.existeElAsociado = false;
          this.abrirModalInfoAsociado();
          return;
        }
        const persona = result[0];
        this.existeElAsociado = true;
        this.mapearDatosAsociado({ ...persona, IdTipoDocumento: persona.TipoDocumento });
        const resultPerfil = StorageSecurity.getData();
        this.formEncabezado.patchValue({
          idOficina: resultPerfil.NumeroOficina,
          nombreOficina: resultPerfil.Oficina
        });
        this.idTercero = persona.lngTercero;
        if (this.idTercero) {
          this.loading.show();
          this.tabNegociacion().cargarGarantias(this.idTercero).subscribe({
            next: () => {
              this.loading.hide();
            },
            error: () => {
              this.loading.hide();
            }
          });
        }

        if (this.existeElAsociado && this.idTercero) {
          this.loading.show();
          this.gestionCreditoService.obtenerCanalesContactoPersona(this.idTercero).subscribe({
            next: result => {
              this.loading.hide();
              this.abrirModalInfoAsociado();
              this.cargarCanalesContacto(result.map(c => c.idCanalContacto));
            },
            error: () => this.loading.hide()
          });
        } else {
          this.abrirModalInfoAsociado();

        }

      },
      error: () => {
        this.loading.hide();

      }
    })
  }

  onBlurDocumento(event: FocusEvent) {
    const numeroDocumentoCtrl = this.formEncabezado.controls.numeroDocumento;
    const numeroDocumento = numeroDocumentoCtrl.value;
    if (!numeroDocumento?.trim()) return;

    this.buscarAsociadoPorDocumento(numeroDocumento);
  }


  onClickBuscarAsociado() {
    const nombreCtrl = this.formEncabezado.controls.nombreAsociado;
    const nombre = nombreCtrl.value?.replace(/\s{2,}/g, ' ')?.trim();
    if (!nombre) return;

    this.loading.show();
    this.asesoriaTerminoService.BuscarNombreXNombre(nombre)
      .subscribe({
        next: result => {
          this.loading.hide();
          this.existeElAsociado = true;
          if (result.length == 0) {
            this.existeElAsociado = false;
            this.notif.warning(ERP_TOAST.WARNING, ERP_MESSAGES.ASOCIADO_NO_ENCONTRADO, ConfiguracionNotificacion.configRightTop);
            this.limpiarInfoAsociado();

          } else if (result.length == 1) {
            // Mapea directamente
            const asociado = result[0];
            this.buscarAsociadoPorDocumento(asociado.NumeroDocumento);
          } else {
            // Modal
            this.btnAbrirModalListaAsociados.nativeElement.click();
            this.resultBusquedaAsociados = result;
          }
        },
        error: () => {
          this.loading.hide();
        }
      });
  }

  mapearDatosAsociado(asociado: AsociadoResponse) {
    const nombre = concatWithSpace(asociado.PrimerApellido, asociado.SegundoApellido, asociado.PrimerNombre, asociado.SegundoNombre);
    this.formEncabezado.patchValue({
      tipoDocumento: TipoDocumentoDescripcion['' + asociado.IdTipoDocumento as TipoDocumento],
      numeroDocumento: asociado.NumeroDocumento,
      nombreAsociado: nombre,
      idOficinaAsociado: asociado.IdOficina,
      nombreOficinaAsociado: asociado.NombreOficina,
      relacion: asociado.DescripcionRelacionTipo
    });
  }

  onClickFilaAsociados(asociado: AsociadoResponse) {
    this.buscarAsociadoPorDocumento(asociado.NumeroDocumento);
  }

  onClickCerrarModalNuevoAsociado() {
    this.limpiarInfoAsociado();
    this.infoAsociadoForm.reset(this.asociadoFormEstadoInicial);
  }

  onClickGuardarInfoAsociado() {
    this.asociadoFormSubmitted = true;
    if (this.infoAsociadoForm.invalid) {
      this.infoAsociadoForm.markAllAsTouched();
      return;
    }

    const { idTipoDocumento, primerApellido, segundoApellido, primerNombre, segundoNombre } = this.af;
    this.mapearDatosAsociado({
      IdTipoDocumento: idTipoDocumento.value!,
      NumeroDocumento: this.formEncabezado.controls.numeroDocumento.value,
      PrimerApellido: primerApellido.value,
      SegundoApellido: segundoApellido.value,
      PrimerNombre: primerNombre.value,
      SegundoNombre: segundoNombre.value
    });

    const resultPerfil = StorageSecurity.getData();
    this.formEncabezado.patchValue({
      idOficina: resultPerfil.NumeroOficina,
      nombreOficina: resultPerfil.Oficina
    });


    ($('#modalCrearTercero') as any).modal('hide');
    this.activeTab = 'negociacion';
    this.tabNegociacion().habilitarEstadoInputProd(false);
    //Tab negociacion

  }

  onClickContinuar() {
    this.asociadoFormSubmitted = true;
    if (this.af.canalesContacto.hasError('atLeastOneRequired')) {
      this.af.canalesContacto.markAsTouched();
      return;
    }

    ($('#modalCrearTercero') as any).modal('hide');

    this.loading.show();
    this.gestionCreditoService.obtenerSaldosVigentes(null, this.idTercero)
      .subscribe({
        next: saldosVigentes => {
          this.loading.hide();
          if (saldosVigentes.length === 0) {
            this.activeTab = 'negociacion';
          } else {
            this.activeTab = 'saldosVigentes';
          }
          this.tabNegociacion().habilitarEstadoInputProd(false);
          this.saldosVigentes.set(saldosVigentes.map(s => {

            if (this.formEncabezado.controls.idOperacion.value === IdOperacion.Editar) {
              return { ...s, seleccionado: this.radSaldosVigentesAsesoria.includes(s.lngRadicado) };
            }

            return { ...s, seleccionado: true };
          }));
          this.edicionSaldosVigentes = true;
        },
        error: () => {
          this.loading.hide();
        }
      });


  }


  onAsesoriaGuardada(evento: AsesoriaEvento): void {
    if (evento.accion === 'CREADA') {
      this.limpiarComponente();
      this.formEncabezado.controls.idOperacion.reset();

      this.cargarAsesoria(evento.idAsesoria).subscribe(() => {
        const logAsesoria = this.obtenerValoresLogAsesoria();
        this.generalesService.Guardarlog(logAsesoria, IdOperacion.NuevaAsesoria, evento.idAsesoria, this.idTercero, IdModulo.AsesoriaCredito, this.formEncabezado.controls.numeroDocumento.value)
          .subscribe();

      });
    } else if (evento.accion === 'EDITADA') {
      this.limpiarComponente();
      this.formEncabezado.controls.idOperacion.reset();

      this.cargarAsesoria(evento.idAsesoria).subscribe(() => {
        const logAsesoriaActualizada = this.obtenerValoresLogAsesoria();
        const log = {
          Anterior: this.ultimaAsesoriaBuscada,
          Actualiza: logAsesoriaActualizada
        }
        this.generalesService.Guardarlog(log, IdOperacion.Editar, evento.idAsesoria, this.idTercero, IdModulo.AsesoriaCredito, this.formEncabezado.controls.numeroDocumento.value)
          .subscribe();

      });
    }

  }


  // #endregion


  // #region Métodos privados
  private atLeastOneCheckedValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {

      const values = Object.values(control.value);

      const hasOneChecked = values.some(value => value === true);

      return hasOneChecked ? null : { atLeastOneRequired: true };
    };
  }

  private resetearFormularioEncabezado() {
    const idOperacion = this.formEncabezado.controls.idOperacion.value;

    this.formEncabezado.reset({
      ...this.estadoInicialForm,
      idOperacion: {
        value: idOperacion,
        disabled: false
      }
    }, { emitEvent: false });

    this.buscarBtnDisabled = true;
    this.buscarAsociadoBtnDisabled = true;

  }


  private cargarAsesoriaEnFormulario(asesoria: ConsultarAsesoriaResponse): void {

    const {
      primerApellido: pa,
      segundoApellido: sa,
      primerNombre: pn,
      segundoNombre: sn
    } = asesoria.asociado;

    const nombreAsociado = concatWithSpace(pa, sa, pn, sn);

    this.formEncabezado.patchValue({
      idOficinaAsociado: asesoria.asociado.idOficina,
      nombreOficinaAsociado: asesoria.asociado.oficina,
      idAsesoria: asesoria.idAsesoria,
      tipoDocumento: TipoDocumentoDescripcion[
        asesoria.asociado.idTipoDocumento.toString() as TipoDocumento
      ],
      numeroDocumento: asesoria.asociado.documento,
      nombreAsociado,
      estado: asesoria.estado,
      relacion: asesoria.asociado.relacion,
      idOficina: asesoria.idOficina,
      nombreOficina: asesoria.oficina
    });

    this.idTercero = asesoria.asociado.idTercero;

  }

  private abrirModalInfoAsociado(reset: boolean = true) {
    if (reset)
      this.infoAsociadoForm.reset(this.asociadoFormEstadoInicial);

    ($('#modalCrearTercero') as any).modal('show');
  }

  private cargarCanalesContacto(idsDesdeBackend: number[]) {
    const patch: Record<string, boolean> = {};

    for (const [nombreControl, idCanal] of Object.entries(CANALES_CONTACTO_IDS)) {
      patch[nombreControl] = idsDesdeBackend.includes(idCanal);
    }
    this.af.canalesContacto.patchValue(patch);
  }


  private limpiarComponente() {
    // this.activeTab = 'saldosVigentes';
    this.resetearFormularioEncabezado();
    this.limpiarTabs();
  }

  private limpiarTabs() {
    //Saldos vigentes
    this.saldosVigentes.set([]);
    this.selectedRowSaldosVig = null;
    this.edicionSaldosVigentes = false;

    //Negociacion
    this.idTercero = null;
    this.tabNegociacion().resetearFormularioNeg();
    this.tabNegociacion().ocultarSelects();
    this.flujo.seleccionarAsesoria(null);

    //Deducibles
    this.deducibles.set([]);
    this.selectedRowDed = null;

    //Analisis
    this.analisisCalificaciones = [];
    this.selectedRowAnalisis = null;
    this.mesesOrdenados = [];
    this.calificacionesPorMes = null;
    this.calificacionAnual = null;

    //Alertas

    //Historial
    this.dataHistorial = [];
    this.fechaCreacion = null;
  }

  private limpiarInfoAsociado() {
    this.formEncabezado.patchValue({
      tipoDocumento: '',
      numeroDocumento: '',
      nombreAsociado: '',
      idOficinaAsociado: null,
      nombreOficinaAsociado: '',
      relacion: ''
    });
  }

  private obtenerCanalesSeleccionados(): number[] {
    const valores = this.af.canalesContacto.getRawValue();

    return Object.entries(valores)
      .filter(([_, marcado]) => marcado === true)
      .map(([nombreControl]) => CANALES_CONTACTO_IDS[nombreControl]);
  }


  private obtenerValoresLogAsesoria(): AsesoriaLog {

    const pipe = new DecimalPipe('en-US');
    const negF = this.tabNegociacion().negF;
    const tasaPeriodica = pipe.transform(negF.tasaPeriodica.value, '1.4-4') + ' %';
    const tasaEfectiva = pipe.transform(negF.tasaEfectiva.value, '1.4-4') + ' %';
    const tasaNominal = pipe.transform(negF.tasaNominal.value, '1.4-4') + ' %';
    const puntos = pipe.transform(negF.puntos.value, '1.4-4') + ' %';

    const canalesContacto = this.obtenerCanalesSeleccionados().map(id => CANALES_CONTACTO[id as keyof typeof CANALES_CONTACTO]);

    const desembolso = (+negF.monto.value) - this.totalCuotaDed() - this.totalesSaldosVigentes().totalSaldoTotal - this.tabNegociacion().otrosCobros();

    const asesoriaLog: AsesoriaLog = {
      idProducto: negF.idProducto.value!,
      idLinea: negF.idLinea.value!,
      sistema: negF.sistema.value,
      periodoCapital: negF.periodoCapital.value,
      periodoInteres: negF.periodoInteres.value,
      formaPago: negF.formaPago.value,
      monto: formatoCOP(+negF.monto.value),
      plazo: +negF.plazo.value,
      periodoGracia: +negF.periodoGracia.value,
      garantia: negF.garantia.value,
      tipoGarantia: negF.tipoGarantia.value,
      tasaPeriodica,
      tasaEfectiva,
      tasaNominal,
      indicador: negF.indicador.value,
      puntos,
      valorPrestamo: formatoCOP(this.tabNegociacion().valorPrestamo),
      deducciones: formatoCOP(this.totalCuotaDed()),
      otrosCobros: formatoCOP(this.tabNegociacion().otrosCobros()),
      saldoACancelar: formatoCOP(this.totalesSaldosVigentes().totalSaldoTotal),
      desembolso: formatoCOP(desembolso),
      cuotaSinDeducibles: formatoCOP(this.tabNegociacion().totalCuota),
      cuotaConDeducibles: formatoCOP(this.tabNegociacion().totalCuota + this.totalCuotaDed()),
      asesor: negF.nombreAsesor.value,
      canalesContacto
    }

    if (this.af.peso.value.trim()) asesoriaLog.peso = +this.af.peso.value;
    if (this.af.talla.value.trim()) asesoriaLog.talla = +this.af.talla.value;
    if (negF.idAsesorExterno.value) {
      asesoriaLog.idAsesorExterno = negF.idAsesorExterno.value;
      asesoriaLog.asesorExterno = negF.nombreAsesorExterno.value;
    }

    return asesoriaLog;
  }

  private esOficinaAdministracion(): boolean {
    const resultPerfil = StorageSecurity.getData();
    return resultPerfil.NumeroOficina == 3;
  }

  private deshabilitarBusqueda() {
    this.formEncabezado.controls.criterioBusqueda.reset({ value: CriterioBusquedaAsesoria.PorAsesoria, disabled: true });
    this.formEncabezado.controls.busqueda.reset({ value: '', disabled: true });
    this.buscarBtnDisabled = true;
  }

  // #endregion

}
