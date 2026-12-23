import { Component, computed, effect, ElementRef, inject, input, output, signal, viewChild, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CarteraService } from '../../../../../Services/Productos/cartera.service';
import { PeriodoPago } from '../../../../../Models/Productos/cartera/gestion-credito.model';
import { GarantiaEnum, PeriodoPagoEnum, TipoSistemas } from '../../../../../Models/Productos/cartera/gestion-credito.enum';
import { ActualizarAsesoriaCreditoReq, Asesor, AsesoriaEncabezadoForm, AsesoriaEvento, CalcularCreditoRequest, CobroUnionCoop, CombinacionResponse, ConsultarNegociacionAsesoriaCreditoResponse, DeduciblesResponse, FormaPagoResponse, GuardarAsesoriaCreditoReq, InfoAsociadoForm, LineaResponse, NegociacionForm, NombreControl, ProductoCredito, SaldosVigentesResponse, TiposGarantiasResponse } from '../../../../../Models/Creditos/GestionCredito/gestion-credito.model';
import { ShareComponentModule } from '../../../../../Modules/share-component.module';
import { AsesoriaTerminoService } from '../../../../../Services/Productos/asesoriaTermino.service';
import { ConfiguracionNotificacion } from '../../../../../../environments/config.noticaciones';
import { ToastrService } from 'ngx-toastr';
import { GestionCreditoService } from '../../../../../Services/Productos/GestionCredito.service';
import { concatWithSpace, formatoCOP, obtenerEstadoFormulario, obtenerSistemasPermitidos } from '../../../../../utils/helpers';
import { PorcentajeDirective } from '../../../../shared/directives/porcentaje.directive';
import { CommonModule } from '@angular/common';
import { CANALES_CONTACTO_IDS, PERIODOS_MESES, periodosCompatiblesValidator, SISTEMAS } from '../../../../../Models/Creditos/GestionCredito/gestion-credito-constants';
import { CambiarGarantiasModalComponent } from '../../../../shared/cambiar-garantias-modal/cambiar-garantias-modal.component';
import { DetalleGarantiaCreditoDto, GarantiaCompartida, GarantiaDisponible, GarantiaRealAsignada } from '../../../../../Models/Productos/garantias.model';
import { GarantiasService } from '../../../../../Services/Productos/garantias.service';
import { LoadingService } from '../../../../../Services/shared/loading.service';
import { finalize, forkJoin, map, merge, Observable, of, pairwise, retry, Subject, takeUntil, tap } from 'rxjs';
import { ERP_MESSAGES, ERP_TOAST } from '../../../../../utils/constant';
import { IdModulo } from '../../../../../Models/Generales/modulos.enum';
import { InputBusquedaComponent } from '../../../../shared/input-busqueda/input-busqueda.component';
import { StorageSecurity } from '../../../../../utils/storage-security.util';
import { HttpErrorResponse } from '@angular/common/http';
import { IdOperacion } from '../../../../../Models/Generales/operacion.enums';
import { toSignal } from '@angular/core/rxjs-interop';
import swal from 'sweetalert2';
import { CreditoFlujoService } from '../CreditoFlujo.service';



@Component({
  selector: 'app-tab-negociacion',
  imports: [CommonModule, ReactiveFormsModule, ShareComponentModule, PorcentajeDirective, CambiarGarantiasModalComponent, InputBusquedaComponent],
  templateUrl: './tab-negociacion.component.html',
  styleUrl: './tab-negociacion.component.css',
  providers: [AsesoriaTerminoService, GestionCreditoService]
})
export class TabNegociacionComponent {


  // #region Injects
  private readonly fb = inject(FormBuilder);
  readonly flujo = inject(CreditoFlujoService);

  // #endregion

  // #region ViewChild 
  @ViewChild('searchButton') searchButton!: ElementRef<HTMLInputElement>;
  inputBusquedaProducto = viewChild<InputBusquedaComponent>('inputBusquedaProducto');
  @ViewChild('modalGarantias') modalGarantias!: CambiarGarantiasModalComponent;

  // #endregion


  // #region Inputs
  idTercero = input.required<number | null>();
  formEncabezado = input.required<FormGroup<AsesoriaEncabezadoForm>>();
  asociadoForm = input.required<FormGroup<InfoAsociadoForm>>();
  deducibles = input.required<DeduciblesResponse[]>();
  saldosVigentes = input.required<SaldosVigentesResponse[]>();
  saldosVigentesOriginalesRadicados = input.required<number[]>();

  // #endregion


  // #region Outputs
  deduciblesChange = output<DeduciblesResponse[]>();
  asesoriaGuardada = output<AsesoriaEvento>();

  // #endregion


  // #region Signals públicas
  readonly saldoACancelar = computed(() =>
    this.saldosVigentes().filter(s => s.seleccionado).reduce((acc, value) => acc + value.saldoTotalDeuda, 0)
  );

  readonly totalDeducibles = computed(() =>
    this.deducibles().reduce((acc, value) => acc + value.cuota, 0)
  );

  dataCobroUnionCoop = signal<CobroUnionCoop | null>(null);
  incluyeUnionCoop = signal(true);
  garantiaSeleccionada = signal<TiposGarantiasResponse | null>(null);

  readonly otrosCobros = computed(() => {
    const tipo = this.idTipoGarantia();
    const monto = this.monto() ?? 0;

    if (!tipo || monto <= 0) {
      return 0;
    }

    if (this.esUnionCoop()) {
      return this.incluyeUnionCoop()
        ? this.calcularCobroUnionCoop(monto, this.dataCobroUnionCoop()?.tasa, this.dataCobroUnionCoop()?.tope)
        : 0;
    }
    
    const garantia = this.garantiaSeleccionada();
    if(!garantia) return 0;

    return this.calcularCobroGarantiaExterna(monto, garantia);
  });

  readonly esUnionCoop = computed(() =>
    this.idTipoGarantia() === GarantiaEnum.Admisible ||
    this.idTipoGarantia() === GarantiaEnum.NoAdmisible
  );

  readonly tipoCobroText = computed(() => {
    if(!this.idTipoGarantia()) return 'Otros cobros';

    if (this.esUnionCoop()) {
      return 'UnionCoop';
    }

    return 'Fondo de garantía';
  });

  readonly desembolso = computed(() =>
    this.monto() - this.totalDeducibles() - this.otrosCobros() - this.saldoACancelar()
  );

  readonly periodoInteresMeses = computed(() =>
    PERIODOS_MESES[this.idPeriodoInteresSignal() as keyof typeof PERIODOS_MESES]
  );

  readonly plazoEnMeses = computed(() =>
    +this.plazoSignal() * this.periodoInteresMeses()
  );

  readonly esTipoGarantiaInvalidaPlazo = computed(() => {
    if(!this.garantiaSeleccionada() || this.garantiaSeleccionada()?.plazo === null) return false;
    const plazoEnMeses = +this.plazoSignal() * this.periodoInteresMeses();
    return plazoEnMeses !== this.garantiaSeleccionada()?.plazo;
  });

  // #endregion


  // #region Variables públicas
  lineaSeleccionada: LineaResponse | null = null;
  sistemas: {
    id: TipoSistemas;
    descripcion: string;
  }[] = [];

  formNegociacion = this.fb.group<NegociacionForm>({
    idProducto: this.fb.control({ value: null, disabled: true }, Validators.required),
    producto: this.fb.nonNullable.control({ value: '', disabled: true }, Validators.required),
    idLinea: this.fb.control({ value: null, disabled: true }, Validators.required),
    linea: this.fb.nonNullable.control({ value: '', disabled: true }, Validators.required),
    sistema: this.fb.nonNullable.control({ value: '', disabled: true }),
    selectSistema: this.fb.control({ value: null, disabled: true }, Validators.required),
    idSistema: this.fb.control({ value: null, disabled: true }),
    formaPago: this.fb.nonNullable.control({ value: '', disabled: true }),
    selectFormaPago: this.fb.control({ value: null, disabled: true }, Validators.required),
    idFormaPago: this.fb.control({ value: null, disabled: true }),
    periodoCapital: this.fb.nonNullable.control({ value: '', disabled: true }),
    selectPeriodoCapital: this.fb.control({ value: null, disabled: true }, Validators.required),
    idPeriodoCapital: this.fb.control({ value: null, disabled: true }),
    periodoInteres: this.fb.nonNullable.control({ value: '', disabled: true }),
    selectPeriodoInteres: this.fb.control({ value: null, disabled: true }, Validators.required),
    idPeriodoInteres: this.fb.control({ value: null, disabled: true }),
    monto: this.fb.nonNullable.control({ value: '', disabled: true }, Validators.required),
    plazo: this.fb.nonNullable.control({ value: '', disabled: true }, Validators.required),
    periodoGracia: this.fb.nonNullable.control({ value: '', disabled: true }),
    idGarantia: this.fb.control({ value: null, disabled: true }),
    selectGarantia: this.fb.control({ value: null, disabled: true }, Validators.required),
    garantia: this.fb.nonNullable.control({ value: '', disabled: true }),
    idTipoGarantia: this.fb.control({ value: null, disabled: true }, Validators.required),
    tipoGarantia: this.fb.nonNullable.control({ value: '', disabled: true }, Validators.required),
    idAsesor: this.fb.control({ value: null, disabled: true }, Validators.required),
    nombreAsesor: this.fb.nonNullable.control({ value: '', disabled: true }, Validators.required),
    idAsesorExterno: this.fb.control({ value: null, disabled: true }, Validators.required),
    nombreAsesorExterno: this.fb.nonNullable.control({ value: '', disabled: true }, Validators.required),
    indicador: this.fb.nonNullable.control({ value: '', disabled: true }),
    puntos: this.fb.control({ value: null, disabled: true }),
    tasaPeriodica: this.fb.control({ value: null, disabled: true }),
    tasaNominal: this.fb.control({ value: null, disabled: true }),
    tasaEfectiva: this.fb.control({ value: null, disabled: true }),
  },
    {
      validators: [periodosCompatiblesValidator]
    }
  );

  negociacionFormEstadoInicial = obtenerEstadoFormulario(this.formNegociacion);
  readonly negF = this.formNegociacion.controls;
  columnasBusquedaProducto = [
    {
      field: 'idProducto',
      header: 'Producto'
    },
    {
      field: 'descripcionProducto',
      header: 'Descripción Producto'
    }
  ];
  mensajeProductoNoEncontrado = ERP_MESSAGES.REGISTRO_NO_ENCONTRADO;
  productoBtnDisabled = true;
  columnasBusquedaLinea = [
    {
      field: 'idLinea',
      header: 'Linea'
    },
    {
      field: 'linea',
      header: 'Descripción Linea'
    }
  ];
  mensajeLineaNoEncontrada = ERP_MESSAGES.REGISTRO_NO_ENCONTRADO;
  lineaBtnDisabled = true;
  combinacionesPermitidas: CombinacionResponse[] = [];
  combinacionesValidas: CombinacionResponse[] = [];
  formasPagoValidas: FormaPagoResponse[] = [];
  garantiasValidas: { id: number; descripcion: string; }[] = [];
  plazoMinimo: null | number = null;
  plazoMaximo: null | number = null;
  montoMinimo: null | number = null;
  montoMaximo: null | number = null;
  mostrarSelectSistemas = false;
  mostrarSelectFormaPago = false;
  mostrarSelectPerCapital = false;
  mostrarSelectPerInteres = false;
  mostrarSelectGarantia = false;
  periodosPago: PeriodoPago[] = [];
  periodosInteresValidos: PeriodoPago[] = []
  formasPago: FormaPagoResponse[] = [];
  asesoresExternos: Asesor[] = [];
  tipoGarantiaBtnDisabled = true;
  asesorExtBtnDisabled = true;
  calcularBtnDisabled = true;
  valorPrestamo = 0;
  totalCuota: number = 0;
  isFlipped = false;
  garantias = [{ id: 5, descripcion: 'Admisible' }, { id: 10, descripcion: 'No Admisible' }];
  datosCuenta: any;
  garantiasCompartidas: GarantiaCompartida[] = [];
  garantiasRealesAsignadas: GarantiaRealAsignada[] = [];
  garantiasCompartidasBackend: GarantiaCompartida[] = [];
  listGarantiasDisponiblesDeudor: GarantiaDisponible[] = [];
  garantiasRealesAsignadasInicial: GarantiaRealAsignada[] = [];
  mostrarDetalleGarantia = false;
  valorCoberturaCompartidas: number = 0;
  mostrarModalGarantias = false;
  tablaDetalleActiva = '';
  filaSeleccionadaGarantia: number | null = null;
  selectedRowsGarantias: {
    [key: string]: number | null;
  } = {
      asignadas: null
    };
  detalleGarantiaCreditos: DetalleGarantiaCreditoDto[] = [];
  valorCoberturaDisponibleDeudor: number = 0;
  valorRespaldadoDisponibleDeudor: number = 0;
  valorRespaldadoCompartidas: number = 0;
  Modulo = IdModulo;
  idCuenta: number | null = null;
  columnasBusquedaTipoGarantia = [
    {
      field: 'idTipoGarantia',
      header: 'Tipo Garantía'
    },
    {
      field: 'tipoGarantia',
      header: 'Descripción Tipo Garantia'
    }
  ];
  columnasAsesorExterno = [
    {
      field: 'intIdAsesor',
      header: 'Código'
    },
    {
      field: 'Nombre',
      header: 'Nombre asesor externo'
    }
  ];
  mensajeAsesorExtNoEncontrado = ERP_MESSAGES.ASESOR_EXT_NO_ENCONTRADO;

  ultimaDataAlEditar?: string;
  idTipoGarantia = toSignal(this.negF.idTipoGarantia.valueChanges, {
    initialValue: this.negF.idTipoGarantia.value
  });

  idPeriodoInteresSignal = toSignal(this.negF.selectPeriodoInteres.valueChanges, {
    initialValue: this.negF.selectPeriodoInteres.value
  });
  ultimoCalculo?: string;
  // #endregion


  // #region Variables privadas
  private destroy$ = new Subject<void>();
  private controlesAValidarCalculo: NombreControl[] = ['idProducto', 'producto', 'idLinea', 'selectSistema', 'selectPeriodoCapital', 'selectPeriodoInteres', 'selectFormaPago', 'monto', 'plazo', 'selectGarantia'];
  private monto = toSignal(
    this.negF.monto.valueChanges.pipe(
      map(val => Number(val) || 0)
    ),
    { initialValue: Number(this.negF.monto.value) || 0 }
  );

  private plazoSignal = toSignal(this.negF.plazo.valueChanges, {
    initialValue: this.negF.plazo.value
  });
  // #endregion

  // #region Constructor
  constructor(
    private carteraService: CarteraService,
    private notif: ToastrService,
    private gestionCreditoService: GestionCreditoService,
    private asesoriaTerminoServices: AsesoriaTerminoService,
    private garantiasService: GarantiasService,
    private loading: LoadingService
  ) { }
  // #endregion


  // #region Getters

  get detalleGarantiasVisible() {
    const idGarantia = this.negF.idGarantia.value ?? this.negF.selectGarantia.value;
    return idGarantia === GarantiaEnum.Admisible && (this.listGarantiasDisponiblesDeudor.length > 0 || this.garantiasCompartidasBackend.length > 0);
  }

  get esPerGraciaMenorAlPlazo() {
    if (this.negF.periodoGracia.value == '' || this.negF.plazo.value == '') return true;
    return +this.negF.periodoGracia.value! < +this.negF.plazo.value;
  }

  get calculoVigente(): boolean {
    if (!this.ultimoCalculo) {
      return false;
    }

    return JSON.stringify(
      this.obtenerParametrosCalculo()
    ) === this.ultimoCalculo;
  }

  get esModoEdicion() {
    if (!this.idOperacion) return false;
    return [IdOperacion.NuevaAsesoria, IdOperacion.Editar].includes(this.idOperacion);
  }

  get idOperacion() {
    return this.formEncabezado().controls.idOperacion.value;
  }

  get saldosVigentesCambio(): boolean {
    const saldosActuales = this.saldosVigentes().filter(s => s.seleccionado)
      .filter(s => s.seleccionado)
      .map(s => s.lngRadicado)
      .sort((a, b) => a - b);  
    
    const saldosOriginales = this.saldosVigentesOriginalesRadicados().sort((a, b) => a - b);
    return JSON.stringify(saldosActuales) !== JSON.stringify(saldosOriginales);
  }

  // get 


  // #endregion


  // #region Ciclo de vida
  ngOnInit(): void {
    this.carteraService.getPeriodosPagoCacheable()
      .subscribe(data => this.periodosPago = data);

    this.gestionCreditoService.getFormasPago()
      .subscribe(data => this.formasPago = data);

    this.gestionCreditoService.getDataCobroUnionCoop()
      .subscribe(data => this.dataCobroUnionCoop.set(data));

    const { idProducto, producto, selectSistema, selectPeriodoCapital, selectPeriodoInteres, selectFormaPago, monto, plazo, selectGarantia } = this.negF;


    merge(idProducto.valueChanges, producto.valueChanges)
      .pipe(takeUntil(this.destroy$))
      .subscribe(idProducto => {
        const idLinea = this.negF.idLinea.value;
        if (idLinea) {
          this.negF.idLinea.reset({ value: null, disabled: true });
          this.negF.linea.reset({ value: '', disabled: true });
          this.lineaBtnDisabled = true;
        }
      });

    selectSistema.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(idSistema => {
        if (idSistema == null) return;
        const { selectPeriodoCapital, selectPeriodoInteres, monto, plazo, periodoGracia, idAsesorExterno, nombreAsesorExterno } = this.negF;

        this.actualizarPeriodosInteresValidos();
        monto.enable();
        plazo.enable();
        if (this.idOperacion === IdOperacion.NuevaAsesoria) {
          idAsesorExterno.enable();
          nombreAsesorExterno.enable();
          this.asesorExtBtnDisabled = false;
        }

        if (this.esCuotaVariable(idSistema)) {
          selectPeriodoCapital.enable();
          selectPeriodoInteres.enable();
          periodoGracia.reset({ value: '', disabled: true });
        } else {
          selectPeriodoCapital.reset({ value: PeriodoPagoEnum.Mes, disabled: true });
          selectPeriodoInteres.reset({ value: PeriodoPagoEnum.Mes, disabled: true });

          if (this.lineaSeleccionada?.diasGracia! > 0) {
            periodoGracia.enable();
          } else {
            periodoGracia.reset({ value: '', disabled: true });
          }
        }


        //Estos cambios tienen prioridad. 
        if (this.lineaSeleccionada?.sigla === 'CROT' && this.lineaSeleccionada?.idLinea !== 63) {
          selectPeriodoCapital.enable();
          selectPeriodoInteres.reset({ value: PeriodoPagoEnum.Mes, disabled: true });
        } else if (this.lineaSeleccionada?.sigla === 'CTD') {
          selectPeriodoCapital.reset({ value: PeriodoPagoEnum.Mes, disabled: true });
          selectPeriodoInteres.reset({ value: PeriodoPagoEnum.Mes, disabled: true });
        }

        this.actualizarLimitesPlazos();
        this.actualizarLimitesMonto();
        this.habilitarCalcular();

      });

    selectPeriodoCapital.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(idPer => {
        if (idPer == null) return;
        this.habilitarCalcular();
      });

    selectPeriodoInteres.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(idPer => {
        if (idPer == null) return;
        this.negF.selectFormaPago.enable();
        this.actualizarFormaPagoValidas(idPer);
        this.actualizarLimitesPlazos();
        this.actualizarLimitesMonto();
        this.habilitarCalcular();

      });


    monto.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(monto => {
        this.actualizarLimitesPlazos();

      });


    plazo.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(plazo => {
        this.actualizarLimitesMonto();
      });

    selectFormaPago.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(idFormaPago => {
        if (idFormaPago == null) return;
        this.negF.selectGarantia.enable({ emitEvent: false });
        this.actualizarGarantiasValidas(idFormaPago);
        this.actualizarLimitesPlazos();
        this.actualizarLimitesMonto();
        this.habilitarCalcular();
      });

    selectGarantia.valueChanges
      .pipe(
        pairwise(),
        takeUntil(this.destroy$)
      )
      .subscribe(([valorAnterior, valorActual]) => {
        if (valorActual == null) return;
        this.actualizarLimitesPlazos();
        this.actualizarLimitesMonto();
        this.habilitarCalcular();

        if (valorAnterior === valorActual) {
          return;
        }

        if (valorActual === GarantiaEnum.NoAdmisible) {
          this.negF.idTipoGarantia.reset({ value: null, disabled: false });
          this.negF.tipoGarantia.reset({ value: '', disabled: false });
          this.tipoGarantiaBtnDisabled = false;
        } else {
          this.negF.idTipoGarantia.reset({ value: GarantiaEnum.Admisible, disabled: true });
          this.negF.tipoGarantia.reset({ value: 'Admisible', disabled: true });
          this.tipoGarantiaBtnDisabled = true;
        }
      });

  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  // #endregion


  // #region Métodos públicos
  buscarProductosPorCodigo = (codigo: string) =>
    this.gestionCreditoService.buscarProductosCredito(+codigo);

  buscarProductosPorNombre = (nombre: string) =>
    this.gestionCreditoService.buscarProductosCredito(null, nombre);


  buscarLineasPorCodigo = (codigo: string) =>
    this.gestionCreditoService.buscarLineas(this.negF.idProducto.value!, +codigo);

  buscarLineasPorNombre = (nombre: string) =>
    this.gestionCreditoService.buscarLineas(this.negF.idProducto.value!, null, nombre);


  buscarTiposGarantiasPorCodigo = (codigo: string) =>
    this.gestionCreditoService.buscarTiposGarantias(+codigo);

  buscarTiposGarantiasPorNombre = (nombre: string) =>
    this.gestionCreditoService.buscarTiposGarantias(null, nombre);

  onTipoGarantiaSeleccionada(tipoGarantia: TiposGarantiasResponse) {
    this.garantiaSeleccionada.set(tipoGarantia);
  }

  emitirDeducibles(ded: DeduciblesResponse[]) {
    this.deduciblesChange.emit(ded);
  }

  cargarNegociacionEnFormulario(neg: ConsultarNegociacionAsesoriaCreditoResponse) {

    const { primerApellidoAsesor: pa, segundoApellidoAsesor: sa, primerNombreAsesor: pn, segundoNombreAsesor: sn,
      primerApellidoAsesorExterno: paE, segundoApellidoAsesorExterno: saE, primerNombreAsesorExterno: pnE, segundoNombreAsesorExterno: snE
    } = neg;
    const nombreAsesor = concatWithSpace(pa, sa, pn, sn);
    const nombreAsesorExterno = concatWithSpace(paE, saE, pnE, snE);


    this.formNegociacion.patchValue({
      idProducto: neg.idProducto,
      producto: neg.producto,
      idLinea: neg.idLinea,
      linea: neg.linea,
      sistema: neg.sistema,
      idSistema: neg.idSistema,
      formaPago: neg.formaPago,
      idFormaPago: neg.idFormaPago,
      periodoCapital: neg.periodoCapital,
      idPeriodoCapital: neg.idPeriodoCapital,
      periodoInteres: neg.periodoInteres,
      idPeriodoInteres: neg.idPeriodoInteres,
      monto: neg.monto + '',
      plazo: neg.plazo + '',
      periodoGracia: neg.diasGracia ? String(neg.diasGracia / 30) : '',
      idGarantia: neg.idGarantia,
      garantia: neg.garantia,
      idTipoGarantia: neg.idTipoGarantia,
      tipoGarantia: neg.tipoGarantia,
      idAsesor: neg.idAsesor,
      nombreAsesor,
      idAsesorExterno: neg.idAsesorExterno,
      nombreAsesorExterno,
      tasaPeriodica: neg.tasaPeriodica,
      tasaNominal: neg.tasaNominal,
      tasaEfectiva: neg.tasaEfectiva,
      indicador: neg.siglaIndicador,
      puntos: neg.puntos
    });

    this.valorPrestamo = neg.monto;
    this.totalCuota = neg.cuota;
    this.incluyeUnionCoop.set(neg.incluyeUnionCoop);

  }

  habilitarEstadoInputProd(focus: boolean = true) {
    this.negF.idProducto.enable({ emitEvent: false });
    this.negF.producto.enable({ emitEvent: false });
    this.productoBtnDisabled = false;
    if (focus) {
      setTimeout(() => {
        this.inputBusquedaProducto()?.codigoInputRef()?.nativeElement.focus();
      });
    }
  }

  deshabilitarEstadoInputProd() {
    this.negF.idProducto.reset({ value: null, disabled: true });
    this.negF.producto.reset({ value: '', disabled: true });
    this.productoBtnDisabled = true;
  }

  resetearFormularioNeg() {
    this.formNegociacion.reset(this.negociacionFormEstadoInicial);
    this.productoBtnDisabled = true;
    this.lineaBtnDisabled = true;
    this.tipoGarantiaBtnDisabled = true;
    this.asesorExtBtnDisabled = true;
    this.calcularBtnDisabled = true;

    this.valorPrestamo = 0;
    this.totalCuota = 0;
  }

  onProductoSeleccionado(producto: ProductoCredito) {
    this.negF.idLinea.enable();
    this.negF.linea.enable();
    this.lineaBtnDisabled = false;
    this.negF.idLinea.reset();
    this.negF.linea.reset();
    const resultPerfil = StorageSecurity.getData();
    this.negF.idAsesor.setValue(resultPerfil.IdAsesor);
    this.negF.nombreAsesor.setValue(resultPerfil.Nombre);

  }

  onLineaSeleccionada(linea: LineaResponse) {
    //Se hace peticion para obtener combinaciones permitidas de acuerdo a la linea.
    this.loading.show();
    this.gestionCreditoService.obtenerCombinacionesPermitidas(linea.idLinea).subscribe({
      next: res => {
        this.loading.hide();
        this.combinacionesPermitidas = res;
        this.lineaSeleccionada = linea;
        this.negF.periodoGracia.setValidators([Validators.max((this.lineaSeleccionada.diasGracia ?? 0) / 30)]);
        this.negF.plazo.updateValueAndValidity();
        this.sistemas = obtenerSistemasPermitidos(linea.tipoConfiguracionSistema);
        if (linea.sigla === 'CROT') {
          this.negF.selectSistema.reset({ value: TipoSistemas.CuotaVariable, disabled: true });
          return;
        }

        if (linea.sigla === 'CTD') {
          this.negF.selectSistema.reset({ value: TipoSistemas.CuotaVariable, disabled: true });
          return;
        }

        this.negF.selectSistema.enable();
        if (this.sistemas.length === 1) this.negF.selectSistema.setValue(this.sistemas[0].id);
      }, error: () => {
        this.loading.hide()
      }
    });
  }

  mostrarSelects() {
    this.mostrarSelectSistemas = true;
    this.mostrarSelectFormaPago = true;
    this.mostrarSelectPerCapital = true;
    this.mostrarSelectPerInteres = true;
    this.mostrarSelectGarantia = true;
  }

  ocultarSelects() {
    this.mostrarSelectSistemas = false;
    this.mostrarSelectFormaPago = false;
    this.mostrarSelectPerCapital = false;
    this.mostrarSelectPerInteres = false;
    this.mostrarSelectGarantia = false;
  }

  onIdAsesorInput() {
    this.negF.nombreAsesorExterno.setValue('', { emitEvent: false });
  }

  onNombreAsesorInput() {
    this.negF.idAsesorExterno.setValue(null, { emitEvent: false });
  }

  esCuotaVariable(idSistema: number) {
    return idSistema === TipoSistemas.CuotaVariable || idSistema === TipoSistemas.CuotaVariableTasaVariable;
  }

  onAsesorExternoMapeado(asesro: Asesor) {

  }


  cargarGarantias(idTercero: number = this.idTercero()!): Observable<void> {
    return forkJoin({
      garantiasDisponibles: this.garantiasService.getGarantiasDisponibles(idTercero),
      garantiasCompartidas: this.garantiasService.getGarantiasCompartidasPorIdTercero(idTercero)
    }).pipe(
      tap(({ garantiasDisponibles, garantiasCompartidas }) => {
        this.listGarantiasDisponiblesDeudor = garantiasDisponibles ?? [];
        this.garantiasCompartidasBackend = garantiasCompartidas ?? [];

        const idCuenta = (this.listGarantiasDisponiblesDeudor[0] ?? this.garantiasCompartidasBackend[0])?.GrupoGarantia?.split(':').shift();
        if (idCuenta) this.idCuenta = +idCuenta;

        //Filtramos las garantias que ya estan en compartidas, en disponibles solo quedan las nuevas.
        const matriculas = garantiasCompartidas.map(g => g.IdGarantia);
        this.listGarantiasDisponiblesDeudor = this.listGarantiasDisponiblesDeudor.filter(g => !matriculas.includes(g.Matricula));
        this.getDatosSimulacion();
      }),
      map(() => void 0)
    );
  }

  getDatosSimulacion() {
    this.datosCuenta = {
      idTercero: this.idTercero(),
      idCuenta: this.idCuenta
    };
  }

  onClickCerrarModalGarantias() {
    this.garantiasRealesAsignadas = [];
    this.mostrarDetalleGarantia = false;
    ($('#cambiarGarantias') as any).modal('hide');
    this.mostrarModalGarantias = false;
  }

  mapTipoGarantia(tipo: string): string {
    if (!tipo) return '';

    switch (tipo) {
      case 'H': return 'Hipoteca';
      case 'P': return 'Pignoración';
      case 'T': return 'Títulos';
      default: return tipo;
    }
  }

  cerrarDetalleGarantia(event?: Event) {
    if (event) event.stopPropagation();

    this.mostrarDetalleGarantia = false;
    this.filaSeleccionadaGarantia = null;
    this.tablaDetalleActiva = '';
    this.detalleGarantiaCreditos = [];
  }

  onClickDetalleGarantia(garantiaId: number, tipo: string, tabla: string) {

    if (
      this.mostrarDetalleGarantia &&
      this.filaSeleccionadaGarantia === garantiaId &&
      this.tablaDetalleActiva === tabla
    ) {

      this.cerrarDetalleGarantia();
      return;
    }

    this.filaSeleccionadaGarantia = garantiaId;
    this.tablaDetalleActiva = tabla;

    this.loading.show();

    this.carteraService.obtenerDetalleGarantiaCreditos(garantiaId, this.mapTipoGarantia(tipo))
      .pipe(finalize(() => this.loading.hide())).subscribe({
        next: (data) => {
          this.detalleGarantiaCreditos = data ?? [];
          this.mostrarDetalleGarantia = true;
        },
        error: () => {
          this.loading.hide();
          this.notif.warning(
            ERP_TOAST.WARNING,
            ERP_MESSAGES.CONSULTA_CREDITOS_ASOCIADOS_ERROR,
            ConfiguracionNotificacion.configRightTop
          );

          this.cerrarDetalleGarantia();
        }
      });
  }

  onClickVerGarantias() {
    this.mostrarModalGarantias = true;
    setTimeout(() => {
      this.modalGarantias.abrir();
    });
  }
  //Fin cambiar garantías

  onClickCalcular() {
    this.controlesAValidarCalculo.forEach(nombre =>
      this.negF[nombre]?.markAsTouched()
    );

    const hayErrores = this.controlesAValidarCalculo.some(
      nombre => this.negF[nombre]?.invalid
    );

    const numeroDocumento = this.formEncabezado().controls.numeroDocumento.value?.trim();
    if (hayErrores || !numeroDocumento || this.esTipoGarantiaInvalidaPlazo()) {
      return;
    }

    const { idLinea, selectSistema, selectFormaPago, selectPeriodoCapital, selectPeriodoInteres, monto, plazo, selectGarantia, periodoGracia } = this.formNegociacion.getRawValue();
    const plazoEnDias = +plazo! * this.periodoInteresMeses() * 30;
    const combinacionElegida = this.obtenerCombinacionesFiltradas()
      .find(c =>
        (monto === null || Number(monto) >= c.montoMinimo && Number(monto) <= c.montoMaximo) &&
        (plazoEnDias === null || plazoEnDias >= c.plazoMinimo && plazoEnDias <= c.plazoMaximo)
      )
    if (!combinacionElegida) {
      this.notif.warning(ERP_TOAST.WARNING, 'El monto no es válido.', ConfiguracionNotificacion.configRightTop);
      return;
    }

    const request: CalcularCreditoRequest = {
      numeroDocumento,
      idLinea: idLinea!,
      idSistema: selectSistema!,
      idFormaPago: selectFormaPago!,
      idPeriodoInteres: selectPeriodoInteres!,
      idPeriodoCapital: selectPeriodoCapital!,
      monto: Number(monto),
      plazo: +plazo,
      idGarantia: selectGarantia!
    }

    if (periodoGracia != null) request.periodoGracia = +periodoGracia;

    this.ultimoCalculo = JSON.stringify(this.obtenerParametrosCalculo());
    this.loading.show();
    this.gestionCreditoService.calcularCredito(request).subscribe({
      next: result => {
        this.loading.hide();
        const { tasaPeriodica, tasaEfectiva, tasaNominal, cuota, deducibles, indicador, puntosIndicador } = result;
        this.emitirDeducibles(deducibles);
        this.formNegociacion.patchValue({
          tasaPeriodica,
          tasaEfectiva,
          tasaNominal,
          indicador,
          puntos: puntosIndicador
        });
        this.totalCuota = cuota;
        this.valorPrestamo = +(this.negF.monto.value ?? 0);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.hide();

        if (err.status === 400) {
          this.notif.warning(ERP_TOAST.WARNING, 'Datos inválidos. Por favor, revisa la información e intenta de nuevo.', ConfiguracionNotificacion.configRightTop);
          return;
        }

        this.notif.error(ERP_TOAST.ERROR, ERP_MESSAGES.ERROR_INESPERADO, ConfiguracionNotificacion.configRightTop);

      }
    })
  }

  onClickGuardar() {
    const controlesValidarGuardado: NombreControl[] = ['idTipoGarantia', 'tipoGarantia', 'idAsesor', 'nombreAsesor'];
    const controlesAValidar = [...this.controlesAValidarCalculo, ...controlesValidarGuardado];

    controlesAValidar.forEach(nombre =>
      this.negF[nombre]?.markAsTouched()
    );

    const hayErrores = controlesAValidar.some(
      nombre => this.negF[nombre]?.invalid
    );

    if (hayErrores || this.esTipoGarantiaInvalidaPlazo()) {
      return;
    }

    if (this.desembolso() <= 0) {
      this.notif.warning(ERP_TOAST.WARNING, 'El desembolso debe ser un valor mayor a cero.', ConfiguracionNotificacion.configRightTop);
      return
    }

    const request: GuardarAsesoriaCreditoReq = {
      idAsesor: this.negF.idAsesor.value!,
      idAsesorExterno: this.negF.idAsesorExterno.value!,
      idOficina: this.formEncabezado().controls.idOficina.value!,
      idTipoGarantia: this.negF.idTipoGarantia.value!,
      incluyeUnionCoop: this.incluyeUnionCoop(),
      calcularData: this.obtenerParametrosCalculo(),
      canalesContacto: this.obtenerCanalesSeleccionados(),
      saldosVigentesIdCuenta: this.saldosVigentes().filter(s => s.seleccionado).map(s => s.lngIdCuenta)
    };

    if (this.asociadoForm().controls.idTipoDocumento.value) {
      request.nuevaPersonaInfo = {
        idTipoDocumento: this.asociadoForm().controls.idTipoDocumento.value!,
        tipoDocumento: this.asociadoForm().controls.tipoDocumento.value!,
        primerApellido: this.asociadoForm().controls.primerApellido.value,
        segundoApellido: this.asociadoForm().controls.segundoApellido.value,
        primerNombre: this.asociadoForm().controls.primerNombre.value,
        segundoNombre: this.asociadoForm().controls.segundoNombre.value,
        celular: this.asociadoForm().controls.celular.value,
        correo: this.asociadoForm().controls.correo.value
      }
    };

    this.loading.show();
    this.gestionCreditoService.guardarAsesoriaCredito(request).subscribe({
      next: idAsesoriaCreada => {
        this.loading.hide();
        swal.fire({
          title: 'Advertencia',
          text: '',
          html: '¿Desea continuar con la radicación?',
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
            this.asesoriaGuardada.emit({ idAsesoria: idAsesoriaCreada, asesoriaRequest: request, accion: 'CREADA' });
            this.notif.success(ERP_TOAST.SUCCESS, 'La asesoría se guardó correctamente.', ConfiguracionNotificacion.configRightTop);
            return;
          }
          this.loading.show();
          this.gestionCreditoService.radicarAsesoria(idAsesoriaCreada).subscribe({
            next: () => {
              this.asesoriaGuardada.emit({ idAsesoria: idAsesoriaCreada, asesoriaRequest: request, accion: 'CREADA' });
              this.notif.success(ERP_TOAST.SUCCESS, 'La asesoría se guardó correctamente.', ConfiguracionNotificacion.configRightTop);
              this.loading.hide();
              this.flujo.cambiarTab('radicacion');
            }, 
            error: () => {
              this.loading.hide();
            }
          })

        });
      },
      error: (err: HttpErrorResponse) => {
        this.loading.hide();
        if (err.status === 400) {
          this.notif.warning(ERP_TOAST.WARNING, 'Datos inválidos. Por favor, revisa la información e intenta de nuevo.', ConfiguracionNotificacion.configRightTop);
          return;
        }

        this.notif.error(ERP_TOAST.ERROR, ERP_MESSAGES.ERROR_INESPERADO, ConfiguracionNotificacion.configRightTop);
      }
    });
  }


  buscarAsesorExtPorCodigo = (codigo: string) =>
    this.asesoriaTerminoServices.BuscarAsesorExternoCacheable({ strCodigo: +codigo, strNombre: null });

  buscarAsesorExtPorNombre = (nombre: string) =>
    this.asesoriaTerminoServices.BuscarAsesorExternoCacheable({ strCodigo: null, strNombre: nombre });

  onClickActualizar() {
    const controlesValidarGuardado: NombreControl[] = ['idTipoGarantia', 'tipoGarantia', 'idAsesor', 'nombreAsesor', 'idAsesorExterno', 'nombreAsesorExterno'];
    const controlesAValidar = [...this.controlesAValidarCalculo, ...controlesValidarGuardado];

    controlesAValidar.forEach(nombre =>
      this.negF[nombre]?.markAsTouched()
    );

    const hayErrores = controlesAValidar.some(
      nombre => this.negF[nombre]?.invalid
    );

    if (hayErrores || this.esTipoGarantiaInvalidaPlazo()) {
      return;
    }

    const dataActual = this.obtenerDataEditable();    
    if (this.ultimaDataAlEditar === dataActual) {
      this.notif.warning(ERP_TOAST.WARNING, 'No se han realizado cambios para actualizar.', ConfiguracionNotificacion.configRightTop);
      return;
    }

    if (this.desembolso() <= 0) {
      this.notif.warning(ERP_TOAST.WARNING, 'El desembolso debe ser un valor mayor a cero.', ConfiguracionNotificacion.configRightTop);
      return
    }

    const request: ActualizarAsesoriaCreditoReq = {
      idAsesoria: this.formEncabezado().controls.idAsesoria.value!,
      idAsesor: this.negF.idAsesor.value!,
      idOficina: this.formEncabezado().controls.idOficina.value!,
      idTipoGarantia: this.negF.idTipoGarantia.value!,
      incluyeUnionCoop: this.incluyeUnionCoop(),
      calcularData: this.obtenerParametrosCalculo(),
      saldosVigentesIdCuenta: this.saldosVigentes().filter(s => s.seleccionado).map(s => s.lngIdCuenta),
      canalesContacto: this.obtenerCanalesSeleccionados()
    };

    this.loading.show();
    this.gestionCreditoService.actualizarAsesoriaCredito(request).subscribe({
      next: idAsesoriaCreada => {
        this.loading.hide();
        this.asesoriaGuardada.emit({ idAsesoria: idAsesoriaCreada, accion: 'EDITADA' });
        this.notif.success(ERP_TOAST.SUCCESS, 'La asesoría se actualizó correctamente.', ConfiguracionNotificacion.configRightTop);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.hide();
        if (err.status === 400) {
          this.notif.warning(ERP_TOAST.WARNING, 'Datos inválidos. Por favor, revisa la información e intenta de nuevo.', ConfiguracionNotificacion.configRightTop);
          return;
        }

        this.notif.error(ERP_TOAST.ERROR, ERP_MESSAGES.ERROR_INESPERADO, ConfiguracionNotificacion.configRightTop);
      }
    })
  }

  onToggleOtrosCobros(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.incluyeUnionCoop.set(checked);
  }

  public obtenerDataEditable(): string {
    const { puntos, indicador, ...rest } = this.formNegociacion.getRawValue();
    const saldosSeleccionados = this.saldosVigentes()
      .filter(s => s.seleccionado)
      .map(s => s.lngRadicado)
      .sort((a, b) => a - b);      

    const dataActual = {
      form: rest,
      canalesContacto: this.obtenerCanalesSeleccionados().sort((a, b) => a - b),
      saldosVigentes: saldosSeleccionados,
      incluyeUnionCoop: this.incluyeUnionCoop()
    };

    return JSON.stringify(dataActual);
  }

  // #endregion


  // #region Métodos privados
  private actualizarFormaPagoValidas(idPeriodoInteres: number) {

    const formasPagoIds = new Set(
      this.combinacionesPermitidas
        .filter(c => c.idPeriodoPagoInteres === idPeriodoInteres)
        .map(c => c.idFormaPago)
    );

    this.formasPagoValidas =
      this.formasPago.filter(g =>
        formasPagoIds.has(g.IdFormaPago)
      );

    if (this.formasPagoValidas.length === 1) this.negF.selectFormaPago.setValue(this.formasPagoValidas[0].IdFormaPago);
    if (!this.formasPagoValidas.find(f => f.IdFormaPago === this.negF.selectFormaPago.value)) { //Si el actual no es válido.
      this.negF.selectFormaPago.setValue(null);
    }
  }

  private actualizarPeriodosInteresValidos() {
    const periodoInteresValidosIds = new Set(this.combinacionesPermitidas.map(c => c.idPeriodoPagoInteres));
    this.periodosInteresValidos = this.periodosPago.filter(p => periodoInteresValidosIds.has(p.IdFrecuenciaPago));
    if (this.periodosInteresValidos.length === 1) this.negF.selectPeriodoInteres.setValue(this.periodosInteresValidos[0].IdFrecuenciaPago);
  }

  private actualizarGarantiasValidas(idFormaPago: number) {
    const idPeriodoInteres = this.negF.selectPeriodoInteres.value;

    const garantiaIds = new Set(
      this.combinacionesPermitidas
        .filter(c =>
          c.idFormaPago === idFormaPago &&
          c.idPeriodoPagoInteres === idPeriodoInteres
        )
        .map(c => c.idGarantia)
    );

    this.garantiasValidas =
      this.garantias.filter(g =>
        garantiaIds.has(g.id)
      );

    if (this.garantiasValidas.length === 1) this.negF.selectGarantia.setValue(this.garantiasValidas[0].id);
    if (!this.garantiasValidas.find(g => g.id === this.negF.selectGarantia.value)) { //Si el actual no es válido.
      this.negF.selectGarantia.setValue(null);
    }
  }

  private obtenerCombinacionesFiltradas(): CombinacionResponse[] {
    const { selectFormaPago, selectPeriodoInteres, selectGarantia } = this.formNegociacion.getRawValue();
    return this.combinacionesPermitidas.filter(c =>
      (selectFormaPago == null || c.idFormaPago === selectFormaPago) &&
      (selectGarantia == null || c.idGarantia === selectGarantia) &&
      (selectPeriodoInteres == null || c.idPeriodoPagoInteres === selectPeriodoInteres)
    );
  }

  private actualizarLimitesPlazos(): void {
    let combinaciones = this.obtenerCombinacionesFiltradas();
    const monto = this.negF.monto.value;
    if (monto) {
      combinaciones = combinaciones.filter(c => Number(monto) >= c.montoMinimo && Number(monto) <= c.montoMaximo)
    }

    if (combinaciones.length === 0) combinaciones = this.obtenerCombinacionesFiltradas();

    if (!combinaciones.length) {
      this.plazoMinimo = null;
      this.plazoMaximo = null;
      this.negF.plazo.clearValidators();
      this.negF.plazo.updateValueAndValidity({ emitEvent: false });
      return;
    }

    const idPeriodoInteres = this.negF.selectPeriodoInteres.value;
    if (idPeriodoInteres == null) return;

    const periodoInteresMeses = PERIODOS_MESES[idPeriodoInteres as keyof typeof PERIODOS_MESES];

    const plazoMinValido = Math.min(...combinaciones.map(c => c.plazoMinimo));
    const plazoMaxValido = Math.max(...combinaciones.map(c => c.plazoMaximo));

    const minimoMeses = plazoMinValido / 30;
    const minimoPeriodoInteres = Math.ceil(minimoMeses / periodoInteresMeses);
    this.plazoMinimo = minimoPeriodoInteres;

    const maximoMeses = plazoMaxValido / 30;
    const maximoPeriodoInteres = maximoMeses / periodoInteresMeses;
    this.plazoMaximo = maximoPeriodoInteres;

    this.negF.plazo.setValidators([
      Validators.min(this.plazoMinimo),
      Validators.max(this.plazoMaximo),
      Validators.required
    ]);

    this.negF.plazo.updateValueAndValidity({ emitEvent: false });
  }


  private actualizarLimitesMonto(): void {
    const plazo = this.negF.plazo.value;
    let combinaciones = this.obtenerCombinacionesFiltradas();
    if (plazo) {
      const plazoEnDias = +plazo * this.periodoInteresMeses() * 30;
      combinaciones = combinaciones.filter(c => plazoEnDias >= c.plazoMinimo && plazoEnDias <= c.plazoMaximo)
    }

    if (combinaciones.length === 0) combinaciones = this.obtenerCombinacionesFiltradas();

    if (!combinaciones.length) {
      this.montoMinimo = null;
      this.montoMaximo = null;
      this.negF.monto.clearValidators();
      this.negF.monto.updateValueAndValidity({ emitEvent: false });
      return;
    }

    this.montoMinimo = Math.min(...combinaciones.map(c => c.montoMinimo));
    this.montoMaximo = Math.max(...combinaciones.map(c => c.montoMaximo));
    this.negF.monto.setValidators([
      Validators.min(this.montoMinimo),
      Validators.max(this.montoMaximo),
      Validators.required
    ]);

    this.negF.monto.updateValueAndValidity({ emitEvent: false });
  }

  private habilitarCalcular() {
    const { selectFormaPago, selectPeriodoCapital, selectPeriodoInteres, monto, plazo, selectGarantia } = this.formNegociacion.getRawValue();

    const selects = [selectFormaPago, selectPeriodoCapital, selectPeriodoInteres, selectGarantia]
    if (selects.some(s => s == null || s == undefined)) {
      this.calcularBtnDisabled = true;
    } else {
      this.calcularBtnDisabled = false;
    }

  }

  private reiniciarNegociacion() {
    this.sistemas = [];
    this.formasPagoValidas = [];
    this.periodosInteresValidos = [];
    this.garantiasValidas = [];

    this.negF.selectSistema.reset({ value: null, disabled: true }, { emitEvent: false });
    this.negF.selectFormaPago.reset({ value: null, disabled: true }, { emitEvent: false });
    this.negF.selectPeriodoCapital.reset({ value: null, disabled: true }, { emitEvent: false });
    this.negF.selectPeriodoInteres.reset({ value: null, disabled: true }, { emitEvent: false });
    this.negF.selectGarantia.reset({ value: null, disabled: true }, { emitEvent: false });

    //Valor prestamo?
  }

  private obtenerParametrosCalculo(): CalcularCreditoRequest {

    const numeroDocumento = this.formEncabezado().controls.numeroDocumento.value?.trim();
    const {
      idLinea,
      selectSistema,
      selectFormaPago,
      selectPeriodoInteres,
      selectPeriodoCapital,
      monto,
      plazo,
      periodoGracia,
      selectGarantia
    } = this.formNegociacion.getRawValue();

    return {
      numeroDocumento,
      idLinea: idLinea!,
      idSistema: selectSistema!,
      idFormaPago: selectFormaPago!,
      idPeriodoInteres: selectPeriodoInteres!,
      idPeriodoCapital: selectPeriodoCapital!,
      monto: Number(monto),
      plazo: +plazo,
      periodoGracia: +periodoGracia,
      idGarantia: selectGarantia!
    };
  }

  private obtenerCanalesSeleccionados(): number[] {
    const valores = this.asociadoForm().controls.canalesContacto.getRawValue();

    return Object.entries(valores)
      .filter(([_, marcado]) => marcado === true)
      .map(([nombreControl]) => CANALES_CONTACTO_IDS[nombreControl]);
  }

  private calcularCobroUnionCoop(monto: number, tasa?: number | null, tope?: number | null): number {
    if (tasa == null || tope == null) return 0;
    return Math.min(monto, tope) * tasa;
  }

  private calcularCobroGarantiaExterna(monto: number, garantia: TiposGarantiasResponse): number {
    const { idTransaccion, tasa, iva } = garantia;
    if (!idTransaccion || tasa == null) return 0;

    const comision = monto * tasa;
    const valorIva = iva != null ? comision * iva : 0;

    return comision + valorIva;
  }

  // #endregion



}
