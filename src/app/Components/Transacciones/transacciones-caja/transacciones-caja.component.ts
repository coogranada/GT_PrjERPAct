import { Component, ElementRef, numberAttribute, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from '../../../Services/Alert/alert.service';
import { TransaccionesCajaService } from '../../../Services/Transacciones/TransaccionesCaja.service';
import swal from 'sweetalert2';
import { Router } from '@angular/router';
import { LoadingService } from '../../../Services/shared/loading.service';
import { ValidadoraService } from '../../../Services/Transacciones/Validadora/Validadora.service';
import { DisponiblesService } from '../../../Services/Productos/disponible.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { LoginService } from '../../../Services/Login/login.service';
import { firstValueFrom, lastValueFrom, retry } from 'rxjs';
import { ShareComponentModule } from '../../../Modules/share-component.module';
import { ModuleValidationService } from '../../../Services/Enviroment/moduleValidation.service';
import { ChequeDTO, ChequeRetDTO } from '../../../Models/Transacciones/TransaccionesCaja/Cheque.model';
import { StorageSecurity } from '../../../utils/storage-security.util';
import { ERP_MESSAGES } from '../../../utils/constant';
import { RecaptchaService } from '../../../Services/reCaptcha/reCaptcha.service';
import { formatDate } from '@angular/common';

const ColorPrimario = 'rgb(13,165,80)';
const ColorSecundario = 'rgb(13,165,80,0.7)';

@Component({
  selector: 'app-transacciones-caja',
  templateUrl: './transacciones-caja.component.html',
  styleUrls: ['./transacciones-caja.component.css'],
  standalone: false,
  providers: [DisponiblesService, LoginService, ShareComponentModule, ModuleValidationService]
})
export class TransaccionesCajaComponent implements OnInit {

  public Modulo = 87;
  public IdAutorizaReimprimir = 260
  public IdAutorizaMismoUsuario = 247
  public IdOficinaCentral = 3
  public IdTransaTeso = 7
  public IdTransaPreli = 6
  public IdTransaCre = 0

  @ViewChild('ModalCondiciones', { static: true }) private ModalCondiciones!: ElementRef;
  @ViewChild('ModalOtrasTransacciones', { static: true }) private ModalOtrasTransacciones!: ElementRef;
  @ViewChild('ModalImagenRegistroFirmas', { static: true }) private ModalImagenRegistroFirmas!: ElementRef;
  @ViewChild('ModalOtrasTransaccionesNombres', { static: true }) private ModalOtrasTransaccionesNombres!: ElementRef;
  @ViewChild('ModalOtrasTransaccionesConvenios', { static: true }) private ModalOtrasTransaccionesConvenios!: ElementRef;
  @ViewChild('ModalBuscarNombres', { static: true }) private ModalBuscarNombres!: ElementRef;
  @ViewChild('ModalBancos', { static: true }) private ModalBancos!: ElementRef;
  @ViewChild('ModalCuentasBancos', { static: true }) private ModalCuentasBancos!: ElementRef;
  @ViewChild('ModalCuentasBancosPuc', { static: true }) private ModalCuentasBancosPuc!: ElementRef;


  @ViewChild('pdfViewer') pdfViewer!: ElementRef;
  @ViewChild('tesoreriaTab', { static: true }) private tesoreriaTab!: ElementRef;
  @ViewChild('cuotasTab', { static: true }) private cuotasTab!: ElementRef;
  @ViewChild('carteraTab', { static: true }) private carteraTab!: ElementRef;
  @ViewChild('sarlaftTab', { static: true }) private sarlaftTab!: ElementRef;
  @ViewChild('chequesTab', { static: true }) private chequesTab!: ElementRef;
  @ViewChild('convenioTab', { static: true }) private convenioTab!: ElementRef;
  @ViewChild('transaTab', { static: true }) private transaTab!: ElementRef;
  @ViewChild('cupoPTab', { static: true }) private cupoPTab!: ElementRef;



  //#region "Definición variables"
  formBusqueda!: FormGroup;
  formTransaccion!: FormGroup;
  formCheque!: FormGroup;
  formChequeRet!: FormGroup;
  formSarlaft!: FormGroup;
  formSustituir !: FormGroup;
  formCambCheInt !: FormGroup;
  formCambCheExt !: FormGroup;
  formCambEfeChe !: FormGroup;
  formPagoCupoTD !: FormGroup;
  formAvanceRota !: FormGroup;
  formCartera !: FormGroup;


  public UsuarioActual: string = "";
  public OficinaActual: string = "";
  public DocumentoUsActual: string = "";
  public ListCatProducto: any;
  public ListProducto: any;
  public ListCarteraConvenio: any;
  public ListTransaccionxPerfil: any;
  public ListOtrasTransaccionxPerfil: any;
  public ListOtrasTransaccionxPerfilFiltrado: any;
  public ListOtrasTransaccionxPerfilBase: any;
  public ListTransaccionxPerfilFiltrado: any;
  public ListAutorizados: any;
  public ListDocumentosBusqueda: any;
  public ListConveniosBusqueda: any;
  public ListOficinas: any[] = [];
  public ListTipoDocumento: any[] = [];
  public ListRemesas: any[] = [];
  public ListBancos: any[] = [];
  public ListBancosPuc: any[] = [];
  public ListCuentasBancos: any[] = [];
  public ListCuentasBFiltrados: any[] = [];
  public ListBancosFiltrados: any[] = [];
  public ListBancosPucFiltrados: any[] = [];
  public ListRegistroPagoCupoTD: any[] = [];
  public ListDataSarlaft: any[] = [];
  public ListTiposGMF: any[] = [];
  public ListParamCupoRota: any[] = [];
  public ListDataCupoRota: any[] = [];
  public lstCalcularCuota: any[] = [];
  public lstSimularPago: any[] = [];
  public ListCheques: ChequeDTO[] = [];
  public ListChequesRet: ChequeRetDTO[] = [];
  public ListChequesUltimo: ChequeDTO[] = [];
  public ListChequesRetUltimo: ChequeRetDTO[] = [];
  public OtraTransaccionCodigo: any = "";
  public OtraTransaccionIdTercero: any = "";
  public OtraTransaccionIdTerceroRec: any = "";
  public OtraTransaccionDocumento: any = "";
  public OtraTransaccionDocumentoRec: any = "";
  public OtraTransaccionConvenioRe: any = "";
  public OtraTransaccionTerceroData: any = "";



  public base64Data: any;

  public TipoProductoSelected: number = 0;
  public TipoTransaccionSelected: number = 0;
  public IdCuentaSelected: number = 0;
  public IdCupoRotaSelected: number = 0;
  public TerceroSelected: number = 0;
  public TotalSaldo: number = 0;
  public TotalEfectivo: number = 0;
  public TotalCheque: number = 0;
  public TotalCheques: number = 0;
  public TotalChequesRet: number = 0;
  public IdOficinaActual: number = 0;
  public IdUsuarioActual: number = 0;
  public IdUsuarioAutoriza: number = 0;
  public OrigenSeleccionBN: number = 0;
  public IndicadorCodigo8: number = 0;
  public IndicadorCodigo6: number = 0;
  public TopeOpeEfectivo: number = 0;
  public NaturalezaTransa: number | null = null;
  public TabPorDefecto: number | null = null;
  public ProductoSeleccionado: number | null = null;
  public CodigoTransa: number | null = null;
  public OtraTransaccionIdOficinaD: number = 0;
  public OtraTransaccionValorChequeSust: number = 0;
  public CupoPagoTotal: number = 0;


  public TipoTransaccionStrSelected: string = "";
  public DocumentoSelected: string = "";
  public DocumentoBusqueda: string = "";
  public NombreSelected: string = "";
  public OficinaCliselected: string = "";
  public NombOficinaCliselected: string = "";
  public CuentaSelected: string = "";
  public ProductoSelected: string = "";
  public OperacionPSelected: string = "";
  public linkPdf: SafeResourceUrl | null = null;
  public rawPdfUrl: string | null = null;
  public linkPdfFirma: string | undefined;
  public pdfTransBase64: string = "";
  public NombreBusqueda: string = "";
  public OtraTransaccionDescripcion: string = "";
  public OtraTransaccionNombre: string = "";
  public OtraTransaccionNombreRec: string = "";
  public OtraTransaccionConvenioNombRe: string = "";
  public OtraTransaccionComentario: string = "";
  public OtraTransaccionFactura: string = "";
  public OtraTransaccionCodigoDescrip: string = "";
  public OtraTransaccionBeneficiarioSust: string = "";
  public converted_image: string = "";
  public ValidadoraStr: string = "";
  public FechaRediferir: string = "";

  public pdfUrl!: SafeResourceUrl;

  public SelectAll: boolean = false;
  public HabilitaDetalle: boolean = false;
  public HabilitaEfectivo: boolean = false;
  public HabilitaCheque: boolean = false;
  public vbleDocCuenta: boolean = false;
  public ActivaMovtoSelected: boolean = false;
  public showRegistroFirma: boolean = false;
  public isPdf: boolean = false;
  public isPrinterServiceUp: boolean = false;
  public loading2: boolean = false;
  _datoCostasJudiciales = true;


  public tabsHabilitados: number[] = [];

  activaTesoreria = false;
  activaCuotas = false;
  activaCartera = false;
  activaSiplaft = false;
  activaCheque = false;
  activaTransa = false;
  activaCupoP = false;
  activaConvenio = false;

  //#endregion

  constructor(private fb: FormBuilder, private transaccionesCajaService: TransaccionesCajaService, private notif: AlertService, private router: Router, private loading: LoadingService, private validadoraService: ValidadoraService, private DisponiblesServices: DisponiblesService, private sanitizer: DomSanitizer, private loginService: LoginService, private moduleValidationService: ModuleValidationService, private recaptcha: RecaptchaService,) { }

  //#region "Inicialización"
  async ngOnInit() {
    this.moduleValidationService.ValidatePermissionsModule(this.Modulo);
    const DataUser = StorageSecurity.getData();
    if (DataUser != null) {
      this.UsuarioActual = DataUser.Usuario;
      this.OficinaActual = DataUser.Oficina;
      this.IdUsuarioActual = Number(DataUser.IdUsuarioSGF);
      this.IdOficinaActual = Number(DataUser.NumeroOficina);
      this.DocumentoUsActual = DataUser.Documento;;

    } else {
      this.UsuarioActual = "";
      this.OficinaActual = "";
      this.IdUsuarioActual = 0;
      this.IdOficinaActual = 0;
      this.DocumentoUsActual = "";
    }

    this.formBusqueda = this.fb.group({
      documento: [''],
      cuenta1: [''],
      cuenta2: [''],
      cuenta3: [''],
      cuenta4: [''],
      idTipoProducto: [null],
    });

    this.formTransaccion = this.fb.group({
      idTransaccion: [null],
    });

    this.formCheque = this.fb.group({
      idBanco: [null, Validators.required],
      nombreBanco: ['', Validators.required],
      cuentaCorriente: ['', Validators.required],
      numeroCheque: ['', Validators.required],
      idRemesa: [null, Validators.required],
      valorCheque: [0, Validators.required]
    });

    this.formChequeRet = this.fb.group({
      cuentaBanco: [null, Validators.required],
      nombreBanco: ['', Validators.required],
      beneficiario: ['', Validators.required],
      numeroCheque: [null, Validators.required],
      valorCheque: [0, Validators.required],
      idBanco: [0],
    });

    this.formSarlaft = this.fb.group({
      consecutivo: [{ value: null, disabled: true }],
      numeroDocumento: ['', Validators.required],
      idTipoDocumento: [null, Validators.required],
      primerNombre: ['', Validators.required],
      segundoNombre: [''],
      primerApellido: ['', Validators.required],
      segundoApellido: [''],
      celular: [null, Validators.required],
      direccion: ['', Validators.required],
    });

    this.formSustituir = this.fb.group({
      cuentaBanco: [null, Validators.required],
      nombreBanco: ['', Validators.required],
      chequeActual: [null, Validators.required],
      observaciones: ['', Validators.required],
      idBanco: [null],
    });

    this.formCambCheInt = this.fb.group({
      cuentaBanco: [null, Validators.required],
      nombreBanco: ['', Validators.required],
      chequeActual: [null, Validators.required],
      observaciones: ['', Validators.required],
      idBanco: [null],
      beneficiario: [{ value: '', disabled: true }, Validators.required],
      valor: { value: null, disabled: true },
    });

    this.formCambCheExt = this.fb.group({
      tasaGMF: [{ value: '', disabled: true }],
      valorCheques: { value: null, disabled: false },
      valorGMF: { value: null, disabled: true }
    });

    this.formCambEfeChe = this.fb.group({
      tasaGMF: [{ value: '', disabled: true }],
      valorEfectivo: { value: null, disabled: false },
      valorGMF: { value: null, disabled: true }
    });

    this.formPagoCupoTD = this.fb.group({
      corte: [1],
      compra: [0],
      valorRediferir: [{ value: 0, disabled: true }],
      valorPagoTotal: [{ value: 0, disabled: true }],
      valorPagoMinimo: [{ value: 0, disabled: true }],
      valorCuotaManejo: [{ value: 0, disabled: true }],
      valorSaldoAhorroCM: [{ value: 0, disabled: true }],
      tipoPago: [{ value: '' }],
    });

    this.formAvanceRota = this.fb.group({
      valorAvance: [{ value: 0, disabled: false }],
      tipoGravamen: [{ value: 10, disabled: false }],
      valorGravamen: [{ value: 0, disabled: true }],
      valorDeducibles: [{ value: 0, disabled: true }],
      idCupoRota: [{ value: 0, disabled: true }],
      valorCupoDisp: [{ value: 0, disabled: true }],
      interesVencido: [{ value: 0, disabled: true }],
      interesMora: [{ value: 0, disabled: true }],
      bloqueos: [{ value: 0, disabled: true }],
      diasMaxMora: [{ value: 0, disabled: true }],
      cuotasMoraOtr: [{ value: 0, disabled: true }],
      idLinea: [{ value: 0, disabled: true }],
      idProducto: [{ value: 0, disabled: true }],
    });

    this.formCartera = this.fb.group({
      tipoAbono: [{ value: '0', disabled: false }],
      cuotasPagar: [{ value: 0, disabled: false }],
      valorPago: [{ value: 0, disabled: false }],
      interesMora: [{ value: 0, disabled: true }],
      diferidos: [{ value: 0, disabled: true }],
      interesCorriente: [{ value: 0, disabled: true }],
      capital: [{ value: 0, disabled: true }],
      interesAnticipado: [{ value: 0, disabled: true }],
      NumeroCuota: [1],
      EfectivoSimularPago: [0],
      fechaProximoPago: [null],
      fechaCancelacion: [null]
    });

    $('#ModalCondiciones').on('hidden.bs.modal', function () {
      $('body').css('padding-right', '0');
      $('body').removeClass('modal-open');
    });

    const acceso = await this.validarEstadoTaquilla();

    if (!acceso) {
      return;
    }

    this.obtenerIndicadores();
    this.VolverArriba();
    this.vbleDocCuenta = false;


    this.obtenerListaCatProductos();
    this.obtenerTransaccionxPerfil();
    this.ObtenerOtrasTransaccionesxPerfil();
    this.obtenerValidadora();
    this.validarServicioImpresion();
    this.obtenerListas();
    this.obtenerRemesas();
    this.obtenerBancos();
    this.obtenerCuentasBancos();
    this.obtenerCuentasBancosPuc();
    this.obtenerParametrosCompania();
    this.obtenerTiposGMF();
  }

  private async validarEstadoTaquilla(): Promise<boolean> {
    try {
      const resultado = await firstValueFrom(
        this.transaccionesCajaService.ValidarEstadoTaquilla(
          this.IdOficinaActual,
          this.IdUsuarioActual
        )
      );

      if (resultado?.tipoAlerta !== 'Correcto') {
        this.notif.onWarning('Advertencia', resultado?.mensaje);
        this.router.navigate(['/']);
        return false;
      }

      return true;
    } catch {
      this.notif.onWarning('Advertencia', 'No se pudo acceder al módulo, verifique la configuración de la caja y el cajero.');
      this.router.navigate(['/']);
      return false;
    }
  }

  obtenerIndicadores() {
    this.transaccionesCajaService
      .ObtenerIndicadores()
      .subscribe({
        next: (resultado: any[]) => {
          this.loading.hide();
          this.IndicadorCodigo8 = resultado.find(x => x.intCodigo === 8)?.sngTasa ?? null;
          this.IndicadorCodigo6 = resultado.find(x => x.intCodigo === 6)?.sngTasa ?? null;
        },
        error: (err) => {
          this.loading.hide();
          console.error('Error:', err);
          this.notif.onWarning('Error', 'Ocurrió un error en la petición.');
        }
      });
  }

  obtenerValidadora() {
    this.transaccionesCajaService
      .ObtenerValidadora(this.IdUsuarioActual)
      .subscribe({
        next: (resultado: any) => {
          this.ValidadoraStr = resultado;
        },
        error: (err) => {
          this.loading.hide();
          console.error('Error capturando validadora:', err);
        }
      });
  }

  validarServicioImpresion() {
    this.validadoraService.checkService()
      .then(isUp => {
        this.isPrinterServiceUp = isUp;
        if (!isUp) {
          swal.fire({
            title: 'Falla en servicio de impresión.',
            text: '',
            html: 'Por favor inicie el programa de impresión para hacer uso de la <strong>validadora</strong>.',
            icon: 'error',
            showCancelButton: false,
            confirmButtonText: 'ok',
            confirmButtonColor: 'rgb(13,165,80)',
            allowOutsideClick: false,
            allowEscapeKey: false
          }).then((results) => {
            if (results.value) {

            }
          });
        }
      });
  }

  obtenerRemesas() {
    this.transaccionesCajaService
      .ObtenerRemesas()
      .subscribe({
        next: (resultado: any) => {
          this.ListRemesas = resultado;
        },
        error: (err) => {
          this.loading.hide();
          console.error('Error obtener remesas:', err);
        }
      });
  }

  obtenerBancos() {
    this.transaccionesCajaService
      .ObtenerBancos()
      .subscribe({
        next: (resultado: any) => {
          this.ListBancos = resultado;
        },
        error: (err) => {
          this.loading.hide();
          console.error('Error obtener bancos:', err);
        }
      });
  }

  obtenerCuentasBancos() {
    this.transaccionesCajaService
      .ObtenerCuentasBancos(this.IdUsuarioActual)
      .subscribe({
        next: (resultado: any) => {
          this.ListCuentasBancos = resultado;
        },
        error: (err) => {
          this.loading.hide();
          console.error('Error obtener cuentas de bancos:', err);
        }
      });
  }


  obtenerCuentasBancosPuc() {
    this.transaccionesCajaService
      .ObtenerBancosPuc()
      .subscribe({
        next: (resultado: any) => {
          this.ListBancosPuc = resultado;
        },
        error: (err) => {
          this.loading.hide();
          console.error('Error obtener cuentas de bancos puc:', err);
        }
      });
  }

  obtenerParametrosCompania() {
    this.transaccionesCajaService
      .ObtenerParametrosCompania()
      .subscribe({
        next: (resultado: any) => {
          this.TopeOpeEfectivo = resultado.curCtrLavEfe ?? 0;
        },
        error: (err) => {
          this.loading.hide();
          console.error('Error obtener parametros compañía: ', err);
        }
      });
  }

  obtenerTiposGMF() {
    this.transaccionesCajaService
      .ObtenerTiposGMF()
      .subscribe({
        next: (resultado: any) => {
          this.ListTiposGMF = resultado;
        },
        error: (err) => {
          this.loading.hide();
          console.error('Error obtener parametros compañía: ', err);
        }
      });
  }


  //#endregion

  //#region "Obtener información general"
  obtenerListaCatProductos() {
    this.ListCatProducto = [];
    this.transaccionesCajaService.ObtenerListaCatProductos().subscribe(
      result => {
        this.ListCatProducto = result;
      },
      error => {
        console.error('ObtenerMotivosConsulta - ' + error);
      }
    )
  }

  obtenerTransaccionxPerfil() {
    this.ListTransaccionxPerfil = [];
    const resultProfiles = StorageSecurity.getProfiles();
    if (!resultProfiles?.length) {
      return;
    }
    const idresultProfiles = resultProfiles.map(
      (x: any) => x.IdPerfil
    );
    this.transaccionesCajaService.ObtenerTransaccionxPerfil(idresultProfiles)
      .subscribe({
        next: (result: any) => {
          this.ListTransaccionxPerfil = result;
        },
        error: (err) => {
          this.notif.onDanger('Error', err);
          console.error('ObtenerTransaccionesxPerfil - ' + err);
        }
      });
  }

  ObtenerOtrasTransaccionesxPerfil() {
    const resultProfiles = StorageSecurity.getProfiles();
    if (!resultProfiles?.length) {
      return;
    }
    const idresultProfiles = resultProfiles.map(
      (x: any) => x.IdPerfil
    );
    this.transaccionesCajaService.ObtenerOtrasTransacciones(idresultProfiles)
      .subscribe({
        next: (resultado: any) => {
          this.ListOtrasTransaccionxPerfil = resultado;
        },
        error: (err) => {
          this.notif.onDanger('Error', err);
          console.error('ObtenerOtrasTransaccionesxPerfil - ' + err);
        }
      });
  }

  obtenerListas() {
    this.transaccionesCajaService.ObtenerListas().subscribe({
      next: (respuesta: any[]) => {
        this.ListOficinas = respuesta.filter(item =>
          item.IdTipo === 999 &&
          item.IdClase !== 3 &&
          item.IdClase !== this.IdOficinaActual
        );
        this.ListTipoDocumento = respuesta.filter(item =>
          item.IdTipo === 8000
        );
      },
      error: (err) => {
        console.error('Error al cargar parámetros de informes:', err);
      }
    });
  }
  //#endregion

  //#region "Captura de datos"
  capturarTipoProducto(event: Event) {
    this.limpiarFormulario(1);
    const selectElement = event.target as HTMLSelectElement;
    const codProductoSeleccionado = Number(selectElement.value);

    this.TipoProductoSelected = codProductoSeleccionado;

    const productoSeleccionado = this.ListCatProducto.find(
      (p: any) => p.CodProducto === codProductoSeleccionado
    );

    this.HabilitaDetalle = productoSeleccionado?.habilitaDetalle ?? false;
    //Limpiar la transacción
    this.formTransaccion.get('idTransaccion')?.reset('');
    this.ListTransaccionxPerfilFiltrado = [];
  }

  limpiarTipoTransaccion() {
    this.TipoTransaccionSelected = 0;
    this.TipoTransaccionStrSelected = '';

    this.tabsHabilitados = [];
    this.TabPorDefecto = null;

    this.HabilitaEfectivo = false;
    this.HabilitaCheque = false;
    this.NaturalezaTransa = null;
    this.CodigoTransa = null;

    this.ListOtrasTransaccionxPerfilFiltrado = [];
    this.ListOtrasTransaccionxPerfilBase = [];

    // Limpiar controles relacionados
    this.limpiarFormulario(3) //Limpieza tabs
    this.limpiarFormulario(2) //Limpieza solo valores transaccion
    this.activarTransaTab();
  }

  capturarTipoTransaccion(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    if (selectElement.value.toString() == "0") {
      this.limpiarTipoTransaccion();
      return;
    }


    this.TipoTransaccionSelected = Number(selectElement.value);

    if (this.CuentaSelected === undefined || this.CuentaSelected === "") {
      this.formTransaccion.get('idTransaccion')?.reset('');
      this.notif.onWarning("Advertencia", "Debe seleccionar una cuenta válida.");
      return;
    }
    this.TipoTransaccionStrSelected = selectElement.options[selectElement.selectedIndex].text;

    const itemSeleccionado = this.ListTransaccionxPerfilFiltrado.find(
      (x: any) => Number(x.id) === this.TipoTransaccionSelected
    );

    const itemSeleccionadoA = this.ListTransaccionxPerfilFiltrado.find(
      (x: any) => x.idConfiguracion === this.TipoTransaccionSelected
    );

    //const tabString = this.ListTransaccionxPerfilFiltrado[0].tabHabilita;
    const tabString = itemSeleccionado?.tabHabilita ?? itemSeleccionadoA?.tabHabilita;

    this.tabsHabilitados = JSON.parse(tabString);
    this.TabPorDefecto = this.tabsHabilitados[0];

    if (itemSeleccionado?.tabHabilita) {
      try {
        this.tabsHabilitados = JSON.parse(itemSeleccionado.tabHabilita);
        this.TabPorDefecto = this.tabsHabilitados.length > 0
          ? this.tabsHabilitados[0]
          : null;
      } catch (error) {
        console.error('Error parseando TabHabilita', error);
        this.tabsHabilitados = [];
        this.TabPorDefecto = null;
      }
    }

    this.HabilitaEfectivo = itemSeleccionadoA?.habilitaEfectivo ?? false;
    this.HabilitaCheque = itemSeleccionadoA?.habilitaCheque ?? false;
    this.NaturalezaTransa = itemSeleccionadoA?.naturaleza ?? null;
    this.CodigoTransa = itemSeleccionadoA?.transaccion ?? null;

    this.activarTab(this.TabPorDefecto);

    this.ListOtrasTransaccionxPerfilFiltrado = this.ListOtrasTransaccionxPerfil.filter(
      (p: any) => p.intNaturaleza === this.NaturalezaTransa
    );

    this.ListOtrasTransaccionxPerfilBase = [... this.ListOtrasTransaccionxPerfilFiltrado];

    this.cargarOperacion(this.TipoTransaccionSelected);

    //Optimizaren un solo metodo
    this.limpiarcamposOtraTransaDocNom(0); //Limpieza tab tesoreria
    this.limpiarcamposCheque(0); //Limpieza tab cheque consigna
    this.limpiarcamposChequeRet(0); //Limpieza tab cheque retira
    this.limpiarcamposCupo(); //Limpieza tab cupo
  }

  async cargarOperacion(idTransaccion: number) {
    switch (idTransaccion) {
      case 5:
        this.obtenerPagoCuposTD();
        break;
      case 6:
        await this.obtenerParamLineasCupo();
        this.obtenerDatosRotatorio();
        break
    }
  }

  capturarDocumento(input: HTMLInputElement) {
    this.DocumentoBusqueda = input.value;
    if (this.DocumentoBusqueda.toString().trim() !== "") {
      if (this.TipoProductoSelected <= 0) {
        this.notif.onWarning('Advertencia', 'Seleccione un tipo de producto válido.');
        this.limpiarFormulario(1);
        return;
      } else {
        this.buscarEncabezado(0);
        this.buscarProductosTransa();
      }
    }

  }

  capturarOficina(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    this.OtraTransaccionIdOficinaD = Number(selectElement.value);
  }

  //#endregion

  //#region "Gestión de tabs"
  activarTab(tab: number | null) {
    switch (tab) {
      case 1:
        this.activarTesoreriaTab();
        break;
      case 2:
        this.activarCuotasTab();
        break;
      case 3:
        this.activarCarteraTab();
        break;
      case 4:
        this.activarSarlaftTab();
        break;
      case 5:
        this.activarChequesTab();
        break;
      case 6:
        this.activarConvenioTab();
        break;
      case 7:
        this.activarTransaTab();
        break;
      case 8:
        this.activarCupoPTab();
        break;
    }
  }


  activarConvenioTab() {
    this.devolverTab(6);
    this.convenioTab.nativeElement.click();
  }

  activarTransaTab() {
    this.devolverTab(7);
    this.transaTab.nativeElement.click();
  }

  activarCupoPTab() {
    this.devolverTab(8);
    this.cupoPTab.nativeElement.click();
  }

  activarChequesTab() {
    this.devolverTab(5);
    this.chequesTab.nativeElement.click();
  }

  activarSarlaftTab() {
    this.devolverTab(4);
    this.sarlaftTab.nativeElement.click();
  }

  activarCarteraTab() {
    this.devolverTab(3);
    this.carteraTab.nativeElement.click();
  }

  activarCuotasTab() {
    this.devolverTab(2);
    this.cuotasTab.nativeElement.click();
  }

  activarTesoreriaTab() {
    this.devolverTab(1);
    this.tesoreriaTab.nativeElement.click();
  }


  VolverArriba() {
    $('html, body').animate({ scrollTop: 0 }, 'slow');
    return false;
  }

  VolverAbajo() {
    $('html, body').animate({ scrollTop: $(document).height() }, 'slow');
    return false;
  }

  devolverTab(tab: number) {
    switch (tab) {
      case 0:
        this.activaTesoreria = false;
        this.activaCuotas = false;
        this.activaCartera = false;
        this.activaSiplaft = false;
        this.activaCheque = false;
        this.activaTransa = false;
        this.activaConvenio = false;
        this.activaCupoP = false;
        break;
      case 1:
        this.activaTesoreria = true;
        this.activaCuotas = false;
        this.activaCartera = false;
        this.activaSiplaft = false;
        this.activaCheque = false;
        this.activaTransa = false;
        this.activaConvenio = false;
        this.activaCupoP = false;
        break;
      case 2:
        this.activaTesoreria = false;
        this.activaCuotas = true;
        this.activaCartera = false;
        this.activaSiplaft = false;
        this.activaCheque = false;
        this.activaTransa = false;
        this.activaConvenio = false;
        this.activaCupoP = false;
        break;
      case 3:
        this.activaTesoreria = false;
        this.activaCuotas = false;
        this.activaCartera = true;
        this.activaSiplaft = false;
        this.activaCheque = false;
        this.activaTransa = false;
        this.activaConvenio = false;
        this.activaCupoP = false;
        break;
      case 4:
        this.activaTesoreria = false;
        this.activaCuotas = false;
        this.activaCartera = false;
        this.activaSiplaft = true;
        this.activaCheque = false;
        this.activaTransa = false;
        this.activaConvenio = false;
        this.activaCupoP = false;
        break;
      case 5:
        this.activaTesoreria = false;
        this.activaCuotas = false;
        this.activaCartera = false;
        this.activaSiplaft = false;
        this.activaCheque = true;
        this.activaTransa = false;
        this.activaConvenio = false;
        this.activaCupoP = false;
        break;
      case 6:
        this.activaTesoreria = false;
        this.activaCuotas = false;
        this.activaCartera = false;
        this.activaSiplaft = false;
        this.activaCheque = false;
        this.activaConvenio = true;
        this.activaTransa = false;
        this.activaCupoP = false;
        break;
      case 7:
        this.activaTesoreria = false;
        this.activaCuotas = false;
        this.activaCartera = false;
        this.activaSiplaft = false;
        this.activaCheque = false;
        this.activaConvenio = false;
        this.activaTransa = true;
        this.activaCupoP = false;
        break;
      case 8:
        this.activaTesoreria = false;
        this.activaCuotas = false;
        this.activaCartera = false;
        this.activaSiplaft = false;
        this.activaCheque = false;
        this.activaConvenio = false;
        this.activaTransa = false;
        this.activaCupoP = true;
        break;
    }
  }

  esTabHabilitado(tab: number): boolean {
    return this.tabsHabilitados.includes(tab);
  }

  //#endregion

  //#region "Búsquedas"
  buscarProductosTransa() {
    this.loading.show();
    this.transaccionesCajaService.BuscarProductosTransa(this.TipoProductoSelected, this.DocumentoBusqueda, this.TipoProductoSelected)
      .subscribe({
        next: (response: any) => {

          const result = Array.isArray(response?.result) ? response.result : [];

          //Productos Olivos
          if (this.TipoProductoSelected == 11) {
            if (result.length === 0) {
              this.notif.onWarning('Advertencia', 'No se encontró producto.');
              this.limpiarFormulario(0);
              this.loading.hide();
              return;
            }
          }

          //Productos Olivos
          if (this.TipoProductoSelected == 11) {
            this.ListProducto = result.map((contrato: any) => ({
              strCuenta: contrato.contrato,
              descripcionProducto: contrato.nombreProducto,
              efectivo: contrato.saldoTotal,
              descripcionEstado: this.mapEstado(contrato.estado),
              descripcionOperacion: 'Consignar',
              intProducto: 11,
              raw: contrato
            }));
            this.loading.hide();
          } else {
            this.ListProducto = response;
            this.loading.hide();
          }

        }, error: (err) => {
          this.loading.hide();
          console.log('Error:', err);
          this.notif.onWarning('Advertencia', 'No se encontró la cuenta.');
        }
      })
  }

  buscarProductosCuentaTransa() {
    const Codigo = this.formBusqueda.get('cuenta1')?.value;
    const Producto = this.formBusqueda.get('cuenta2')?.value;
    const Consecutivo = this.formBusqueda.get('cuenta3')?.value;
    const Digito = this.formBusqueda.get('cuenta4')?.value;
    const ProductoN = Number(Producto);

    if (
      Codigo?.toString().trim() &&
      Producto?.toString().trim() &&
      Consecutivo?.toString().trim() &&
      Digito?.toString().trim()
    ) {
      this.loading.show();
      this.transaccionesCajaService.ObtenerProductoCuentaTransa(Codigo, Producto, Consecutivo, Digito, this.IdOficinaActual.toString())
        .subscribe({
          next: (response: any) => {

            if (!response || response === 'null' || (Array.isArray(response) && response.length === 0)) {
              this.limpiarFormulario(0);
              this.notif.onWarning('Advertencia', 'No se encontró la cuenta.');
              this.loading.hide();
              return;
            }

            const encabezado = response?.Encabezado ?? response?.encabezado ?? null;
            this.buscarEncabezado(1, encabezado);

            if (ProductoN >= 100 && ProductoN <= 399) {
              const ahorro = response?.Ahorro ?? response?.ahorro ?? null;
              this.ListProducto = Array.isArray(ahorro) ? ahorro : (ahorro ? [ahorro] : []);
            } else if (ProductoN >= 400 && ProductoN <= 499) {
              const aporte = response?.Aporte ?? response?.aporte ?? null;
              this.ListProducto = Array.isArray(aporte) ? aporte : (aporte ? [aporte] : []);
            } else if (ProductoN >= 900 && ProductoN <= 999) {
              const seguro = response?.Seguro ?? response?.seguro ?? null;
              this.ListProducto = Array.isArray(seguro) ? seguro : (seguro ? [seguro] : []);
            } else if (ProductoN >= 1 && ProductoN <= 7) {
              const credito = response?.Credito ?? response?.credito ?? null;
              this.ListProducto = Array.isArray(credito) ? credito : (credito ? [credito] : []);
            } else if (ProductoN == 700) {
              const tesoreria = response?.Tesoreria ?? response?.tesoreria ?? null;
              this.ListProducto = Array.isArray(tesoreria) ? tesoreria : (tesoreria ? [tesoreria] : []);
            } else {
              console.log('Fuera de rango');
            }

            this.loading.hide();

          }, error: (err) => {
            this.loading.hide();
            this.limpiarFormulario(0);

            if (err?.tipoAlerta == 'Error') {
              this.notif.onWarning('Advertencia', err?.mensaje);
            }
            console.log('Error:', err);
          }
        });
    }

  }

  buscarEncabezado(i: number, datos?: any) {
    if (i == 0) {
      this.transaccionesCajaService.ObtenerEncabezadoTransa(this.DocumentoBusqueda, this.IdOficinaActual)
        .subscribe({
          next: (response: any) => {
            if (!response || response === 'null' || (Array.isArray(response) && response.length === 0)) {
              this.DocumentoSelected = "";
              this.NombreSelected = "";
              this.TerceroSelected = 0;
              this.OficinaCliselected = ""
              this.NombOficinaCliselected = "";
              this.notif.onWarning('Advertencia', 'No se encontró documento.')
              return;
            } else {
              this.DocumentoSelected = response.documento;
              this.NombreSelected = response.nombre;
              this.TerceroSelected = response.idTercero;
              this.OficinaCliselected = response.idOficina;
              this.NombOficinaCliselected = response.nombreOficina;
              console.log(response);
            }
          }, error: (err) => {
            console.log(err);
            this.notif.onWarning('Advertencia', 'No se encontró documento.')
          }
        })
    }

    if (i == 1) {
      this.DocumentoSelected = datos.documento;
      this.NombreSelected = datos.nombre;
      this.TerceroSelected = datos.idTercero;
      this.OficinaCliselected = datos.idOficina;
      this.NombOficinaCliselected = datos.nombreOficina;
    }

  }

  mapEstado(estado: string): string {
    switch (estado) {
      case 'R': return 'Renovación';
      case 'I': return 'Renovación';
      default: return estado;
    }
  }

  busquedaNombres() {
    this.loading2 = true;
    const nombre = this.NombreBusqueda;
    this.transaccionesCajaService.ObtenerEncabezadoNombreTransa(nombre, this.IdOficinaActual)
      .subscribe({
        next: (result: any) => {
          if (result.length === 0) {
            this.notif.onWarning('Advertencia', 'No se encontró información.');
            this.loading2 = false;
            return;
          }

          this.ListDocumentosBusqueda = result;
          this.loading2 = false;
        }, error: (err) => {
          this.loading2 = false;
          console.log('error búsqueda nombre personas: ' + err);
          this.ListDocumentosBusqueda = [];
          this.notif.onWarning('Advertencia', 'No se encontró información.');
        }
      });
  }

  mapDocumento(documento: string) {
    if (documento) {
      this.formBusqueda.get('documento')?.setValue(documento);
    } else {
      this.formBusqueda.get('documento')?.reset();
    }
    setTimeout(() => {
      this.NombreBusqueda = "";
      this.ListDocumentosBusqueda = [];
    }, 500);

  }
  //#endregion

  //#region "selección del producto"
  seleccionarProducto(i: any) {
    this.limpiarFormulario(2); //Limpieza campos efectivo total
    this.limpiarFormulario(3); //Limpieza tabs


    var productoSelectedC = i.intProducto;
    var productoSelected = i.idProducto;
    if (productoSelectedC === null || productoSelectedC === undefined || productoSelectedC === 'undefined') {
      this.ProductoSeleccionado = productoSelected;
      productoSelected = productoSelected;
    } else {
      this.ProductoSeleccionado = productoSelectedC;
      productoSelected = productoSelectedC;
    }


    this.filtrarTransaccion(productoSelected);

    this.CuentaSelected = i.strCuenta;
    this.ProductoSelected = i.descripcionProducto;
    this.OperacionPSelected = i.descripcionOperacion;
    this.ActivaMovtoSelected = i.activaMovimiento;
    this.IdCuentaSelected = i.idCuenta;
    this.IdCupoRotaSelected = i?.lngCupo || null;
    this.FechaRediferir = i?.fechaRediferir?.toString();


    //Cargue opciones para búsqueda por documento
    //Productos Olivos
    if (this.TipoProductoSelected === 11) {
      this.ListCarteraConvenio = i.raw?.saldos ?? [];
      this.ListCarteraConvenio = this.ListCarteraConvenio.map((x: any) => ({
        ...x,
        selected: false
      }));
    }
    //Cargue opciones para búsqueda por cuenta


  }

  filtrarTransaccion(producto: number) {
    if (producto >= 100 && producto <= 199) {
      this.ListTransaccionxPerfilFiltrado = this.ListTransaccionxPerfil.filter(
        (p: any) => p.codigoProducto === 1
      );
    } else if (producto >= 200 && producto <= 299) {
      this.ListTransaccionxPerfilFiltrado = this.ListTransaccionxPerfil.filter(
        (p: any) => p.codigoProducto === 2
      );
    } else if (producto >= 300 && producto <= 399) {
      this.ListTransaccionxPerfilFiltrado = this.ListTransaccionxPerfil.filter(
        (p: any) => p.codigoProducto === 3
      );
    } else if (producto >= 400 && producto <= 499) {
      this.ListTransaccionxPerfilFiltrado = this.ListTransaccionxPerfil.filter(
        (p: any) => p.codigoProducto === 4
      );
    } else if (producto == 700) {
      this.ListTransaccionxPerfilFiltrado = this.ListTransaccionxPerfil.filter(
        (p: any) => p.codigoProducto === 13
      );
    } else if (producto == 11) {
      this.ListTransaccionxPerfilFiltrado = this.ListTransaccionxPerfil.filter(
        (p: any) => p.codigoProducto === 11
      );
    } else if (producto >= 1 && producto <= 6) {
      this.ListTransaccionxPerfilFiltrado = this.ListTransaccionxPerfil.filter(
        (p: any) => p.codigoProducto === 10
      );
    } else {
      console.log('Fuera de rango');
    }

  }
  //#endregion

  //#region "Limpieza campos y formularios"
  preguntarLimpiarFormulario() {
    swal.fire({
      title: '',
      text: '',
      html: '¿Desea cancelar la transacción? <br>',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Si',
      cancelButtonText: 'No',
      confirmButtonColor: 'rgb(13,165,80)',
      cancelButtonColor: 'rgb(160,0,87)',
      allowOutsideClick: false,
      allowEscapeKey: false
    }).then((results) => {
      if (results.value) {
        this.limpiarFormulario(0)
      }
    });
  }

  SeleccionBusqueda(i: boolean) {
    this.vbleDocCuenta = i;
    this.limpiarFormulario(0);
    this.ListTransaccionxPerfilFiltrado = [];
  }

  limpiarFormulario(i: number) {
    switch (i) {
      case 0: //limpieza general
        this.VolverArriba();
        this.activarTransaTab();

        //formularios
        this.formBusqueda.reset();
        this.formBusqueda.get('idTipoProducto')?.reset('');
        this.formTransaccion.get('idTransaccion')?.reset('');
        this.limpiarFormSustituir();
        this.limpiarFormCambCheInt();
        this.limpiarFormCambCheExt();
        this.limpiarFormCambEfeChe();
        this.limpiarFormPagoCupo();
        this.limpiarFormSarlaftAll();
        this.limpiarFormAvanceRota();
        //arreglos
        this.ListProducto = [];
        this.ListCarteraConvenio = [];
        this.tabsHabilitados = [];
        this.ListAutorizados = [];
        this.ListTransaccionxPerfilFiltrado = [];
        this.ListRegistroPagoCupoTD = [];

        //variables globales
        this.TotalSaldo = 0;
        this.TotalEfectivo = 0;
        this.TotalCheque = 0;
        this.TotalCheques = 0;
        this.TotalChequesRet = 0;
        this.TipoProductoSelected = 0;
        this.TerceroSelected = 0;
        this.TipoTransaccionSelected = 0;
        this.IdCuentaSelected = 0;
        this.IdCupoRotaSelected = 0;
        this.ProductoSeleccionado = 0;
        this.IdUsuarioAutoriza = 0;
        this.SelectAll = false;
        this.ActivaMovtoSelected = false;
        this.HabilitaCheque = false;
        this.HabilitaEfectivo = false;
        this.DocumentoBusqueda = "";
        this.DocumentoSelected = "";
        this.NombreSelected = "";
        this.OficinaCliselected = "";
        this.NombOficinaCliselected = "";
        this.CuentaSelected = "";
        this.ProductoSelected = "";
        this.OperacionPSelected = "";
        this.TipoTransaccionStrSelected = "";
        this.TabPorDefecto = null;
        this.NaturalezaTransa = null;
        this.CodigoTransa = null;

        //tab Tesorería
        this.limpiarcamposOtraTransaDocNom(0);

        //tab Cheque
        this.limpiarcamposCheque(0);
        break;
      case 1: //limpieza parcial
        this.activarTransaTab();

        //formularios
        this.formTransaccion.get('idTransaccion')?.reset('');
        this.limpiarFormSustituir();
        this.limpiarFormCambCheInt();
        this.limpiarFormCambCheExt();
        this.limpiarFormCambEfeChe();
        this.limpiarFormPagoCupo();
        this.limpiarFormSarlaftAll();
        this.limpiarFormAvanceRota();

        //arreglos
        this.ListProducto = [];
        this.ListCarteraConvenio = [];
        this.tabsHabilitados = [];
        this.ListAutorizados = [];
        this.ListTransaccionxPerfilFiltrado = [];
        this.ListRegistroPagoCupoTD = [];

        //variables globales
        this.TotalSaldo = 0;
        this.TotalEfectivo = 0;
        this.TotalCheque = 0;
        this.TotalCheques = 0;
        this.TotalChequesRet = 0;
        this.TerceroSelected = 0;
        this.TipoTransaccionSelected = 0;
        this.IdCuentaSelected = 0;
        this.IdCupoRotaSelected = 0;
        this.ProductoSeleccionado = 0;
        this.IdUsuarioAutoriza = 0;
        this.SelectAll = false;
        this.ActivaMovtoSelected = false;
        this.HabilitaCheque = false;
        this.HabilitaEfectivo = false;
        this.DocumentoBusqueda = "";
        this.DocumentoSelected = "";
        this.NombreSelected = "";
        this.OficinaCliselected = "";
        this.NombOficinaCliselected = "";
        this.CuentaSelected = "";
        this.ProductoSelected = "";
        this.OperacionPSelected = "";
        this.TipoTransaccionStrSelected = "";
        this.TabPorDefecto = null;
        this.NaturalezaTransa = null;
        this.CodigoTransa = null;
        break;
      case 2: //Limpieza solo valores transaccion
        this.TotalSaldo = 0;
        this.TotalCheque = 0;
        this.TotalEfectivo = 0;
        break;
      case 3: //Limpieza tabs
        this.formTransaccion.get('idTransaccion')?.reset(''); //Limpieza operación
        this.limpiarcamposOtraTransaDocNom(0); //Limpieza tab tesoreria
        this.limpiarcamposCheque(0); //Limpieza tab cheque
        this.limpiarcamposChequeRet(0);//Limpieza tab cheque retiros
        this.limpiarcamposCupo();//Limpieza tab cupo
        this.limpiarcamposConvenios();//Limpieza tab convenios

        //arreglos
        this.ListCarteraConvenio = [];
        this.tabsHabilitados = [];
        this.ListRegistroPagoCupoTD = [];

        break;

    }
  }

  limpiarBusquedaNombre() {
    this.ListDocumentosBusqueda = [];
  }

  limpiarBusquedaNombreConvenioRe() {
    this.ListConveniosBusqueda = [];
  }

  limpiarFormSustituir() {
    this.formSustituir.patchValue({
      cuentaBanco: null,
      nombreBanco: '',
      chequeActual: null,
      observaciones: '',
      idBanco: null
    });
  }

  limpiarFormCambCheInt() {
    this.formCambCheInt.patchValue({
      cuentaBanco: null,
      nombreBanco: '',
      chequeActual: null,
      observaciones: '',
      idBanco: null,
      beneficiario: '',
      valor: null
    });
  }

  limpiarFormCambCheExt() {
    this.formCambCheExt.patchValue({
      tasaGMF: null,
      valorCheques: null,
      valorGMF: null
    });
  }

  limpiarFormCambEfeChe() {
    this.formCambEfeChe.patchValue({
      tasaGMF: null,
      valorEfectivo: null,
      valorGMF: null
    });
  }

  limpiarFormPagoCupo() {
    this.formPagoCupoTD.patchValue({
      corte: 1,
      compra: 0,
      valorRediferir: 0,
      valorPagoTotal: 0,
      valorPagoMinimo: 0,
      valorCuotaManejo: 0,
      valorSaldoAhorroCM: 0,
      tipoPago: ''
    });

  }

  limpiarFormAvanceRota() {
    this.formAvanceRota.reset();
  }

  limpiarFormAvanceRotaParc() {
    this.formAvanceRota.patchValue({
      valorAvance: 0,
      tipoGravamen: 10,
      valorGravamen: 0,
      valorDeducibles: 0
    });
  }

  limpiarFormSarlaft() {
    this.formSarlaft.patchValue({
      primerNombre: null,
      segundoNombre: null,
      primerApellido: null,
      segundoApellido: null,
      idTipoDocumento: null,
      celular: null,
      direccion: null
    });
  }

  limpiarFormSarlaftAll() {
    this.formSarlaft.reset();
  }
  //#endregion

  //#region "Tab Convenio"
  toggleAll() {
    this.ListCarteraConvenio.forEach((item: any) => {
      item.selected = this.SelectAll;
    });
    this.recalcularTotal();
  }

  validarSeleccionConsecutiva(): boolean {
    const seleccionados = this.ListCarteraConvenio.map((x: any) => x.selected);

    const first = seleccionados.indexOf(true);
    const last = seleccionados.lastIndexOf(true);

    // no seleccionó ninguno
    if (first === -1) return true;

    // regla 1: debe comenzar desde el primero
    if (first !== 0) return false;

    // regla 2: no puede haber huecos
    for (let i = first; i <= last; i++) {
      if (!seleccionados[i]) {
        return false;
      }
    }

    return true;
  }

  limpiarcamposConvenios() {
    this.ListCarteraConvenio = [];
  }

  //#endregion

  //#region "Funciones especiales Tesorería"
  setCuentaTesoreria() {
    this.transaccionesCajaService.ObtenerCuentaTesoreria(this.IdOficinaActual)
      .subscribe({
        next: (result: any) => {

          if (result) {
            const Codigo = result.codigo;
            const Producto = result.producto;
            const Consecutivo = result.consecutivo;
            const Digito = result.digito;

            this.formBusqueda.patchValue({
              cuenta1: Codigo,
              cuenta2: Producto,
              cuenta3: Consecutivo,
              cuenta4: Digito,
            });

            setTimeout(() => {
              this.buscarProductosCuentaTransa();
            }, 200);

          }
        }, error: (err) => {
          this.loading.hide();
          console.error('Error:', err);
          this.notif.onWarning('Error', 'Ocurrió un error en la petición');
        }
      });

  }

  //#endregion

  //#region "Operaciones Total"
  recalcularTotal() {
    this.TotalEfectivo = this.ListCarteraConvenio
      .filter((i: any) => i.selected)
      .reduce((acc: any, i: any) => acc + i.saldo, 0);

    this.SelectAll = this.ListCarteraConvenio.every((i: any) => i.selected);
    this.recalcularSaldoTotal();
  }

  recalcularSaldoTotal() {
    const efectivo = this.toNumber(this.TotalEfectivo);
    const cheque = this.toNumber(this.TotalCheque);


    this.TotalSaldo = efectivo + cheque;
  }

  habilitarSarlaft() {
    const efectivo = this.toNumber(this.TotalEfectivo);

    if (efectivo >= this.TopeOpeEfectivo) {
      if (!this.tabsHabilitados.includes(4)) {
        this.tabsHabilitados.push(4);
      }
      this.activarSarlaftTab();
    } else {
      if (this.tabsHabilitados.includes(4)) {
        this.activarTransaTab();
      }
      this.tabsHabilitados = this.tabsHabilitados.filter(x => x !== 4);
      this.limpiarFormSarlaftAll();
    }

  }

  private toNumber(valor: any): number {
    if (valor === null || valor === undefined) return 0;
    const limpio = String(valor).replace(/[^0-9.]/g, '');
    return Number(limpio) || 0;
  }

  habilitaCheque() {
    const totalCheque = this.toNumber(this.TotalCheque);

    if (totalCheque > 0) {
      if (!this.tabsHabilitados.includes(5)) {
        this.tabsHabilitados.push(5);
      }

      this.activarChequesTab();
    } else {
      if (this.tabsHabilitados.includes(5)) {
        this.activarTransaTab();
      }

      this.tabsHabilitados = this.tabsHabilitados.filter(x => x !== 5);

      this.formCheque.reset();
      this.formChequeRet.reset();
      this.limpiarcamposCheque(0);
      this.limpiarcamposChequeRet(0);

    }
  }

  habilitaChequeVacio() {
    this.tabsHabilitados.push(5);
  }
  //#endregion

  //#region "Gestión Modales"
  abrirModalcondiciones() {
    const CuentaSelected = this.IdCuentaSelected;

    if (CuentaSelected == undefined || CuentaSelected == 0) {
      return;
    }

    this.ListAutorizados = [];
    this.transaccionesCajaService.ObtenerAutorizadosTransa(CuentaSelected).subscribe(
      result => {
        this.ListAutorizados = result;
      }, error => {
        this.notif.onDanger('Error', ERP_MESSAGES.ERROR_INESPERADO);
        console.error('ObtenerAutorizados- ' + error);
        this.loading.hide();
      }
    )

    this.ModalCondiciones.nativeElement.click();
    setTimeout(() => {
      this.showPdf1();
    }, 100);
  }

  abrirModalNombres() {
    this.ModalBuscarNombres.nativeElement.click();
  }

  //#endregion

  //#region "Visor registro de firmas"
  loadTiffScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if ((window as any).Tiff) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/tiff@latest/tiff.min.js';
      script.onload = () => resolve();
      script.onerror = () => reject('No se pudo cargar tiff.min.js');
      document.body.appendChild(script);
    });
  }

  showPdf() {
    let NumeroDocumento = this.DocumentoSelected;
    let NumeroCuenta: string = this.CuentaSelected;

    if (!NumeroDocumento || !NumeroCuenta) {
      return;
    }

    this.loading.show();

    NumeroCuenta = NumeroCuenta.replace(/-/g, "");
    this.showRegistroFirma = false;
    this.converted_image = "";

    if (this.rawPdfUrl) {
      URL.revokeObjectURL(this.rawPdfUrl);
      this.rawPdfUrl = null;
    }

    this.DisponiblesServices
      .DescargarRegistroFirmas(NumeroDocumento, NumeroCuenta)
      .subscribe(
        result => {
          this.loading.hide();
          let base64: string[] = result.split("$$//");

          if (base64.length !== 2) {
            this.notif.onWarning('Advertencia', result + ".");
            return;
          }

          this.base64Data = base64[1];
          let extension = base64[0].replace(".", "").toLowerCase();

          // =========================
          // TIFF
          // =========================
          if (extension === "tif" || extension === "tiff") {
            this.ImagenTiff = base64;
            this.showRegistroFirma = true;

            const binaryData = Uint8Array.from(
              atob(this.base64Data),
              (x: any) => x.charCodeAt(0)
            );

            this.loadTiffScript()
              .then(() => {
                const Tiff = (window as any).Tiff;
                const tiff = new Tiff({ buffer: binaryData });
                const canvas = tiff.toCanvas();

                let jpgBase64 = canvas
                  .toDataURL("image/jpeg")
                  .replace(/^data:image\/jpeg;base64,/, "");

                this.converted_image = "";

                setTimeout(() => {
                  this.converted_image = "data:image/jpeg;base64," + jpgBase64;
                }, 10);

                this.ModalImagenRegistroFirmas.nativeElement.click();
              })
              .catch(error => {
                console.error("Error cargando Tiff.js:", error);
              });
          }

          // =========================
          // PDF
          // =========================
          else if (extension === "pdf") {
            this.showRegistroFirma = false;

            const byteArray = new Uint8Array(
              atob(this.base64Data)
                .split("")
                .map(char => char.charCodeAt(0))
            );

            const blob = new Blob([byteArray], { type: "application/pdf" });
            const url = URL.createObjectURL(blob) + "#t=" + new Date().getTime();
            this.linkPdf = null;

            setTimeout(() => {
              this.linkPdf = this.sanitizer.bypassSecurityTrustResourceUrl(url);;
            }, 50);

            this.ModalImagenRegistroFirmas.nativeElement.click();
          }
          // =========================
          // OTRAS IMÁGENES
          // =========================
          else {
            this.showRegistroFirma = true;
            this.converted_image = "data:image/*;base64," + this.base64Data;
            this.ModalImagenRegistroFirmas.nativeElement.click();
          }
        }, error => {
          this.loading.hide();
          const errorMessage = <any>error;
          this.notif.onDanger('Error', ERP_MESSAGES.ERROR_INESPERADO);
          console.log(errorMessage);
        });
  }

  ImagenTiff: string[] = [];
  DescargarTiff() {
    let NumeroCuenta: string = this.CuentaSelected;
    const linkSource = "data:image/" + this.ImagenTiff[0] + ";base64," + this.ImagenTiff[1];
    const downloadLink = document.createElement("a");
    const fileName = "RegistroFirmas_" + NumeroCuenta + "." + this.ImagenTiff[0];
    downloadLink.href = linkSource;
    downloadLink.download = fileName;
    downloadLink.click();
  }


  //#endregion

  //#region "Visor foto"
  loadTiffScript1(): Promise<void> {
    return new Promise((resolve, reject) => {
      if ((window as any).Tiff) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/tiff@latest/tiff.min.js';
      script.onload = () => resolve();
      script.onerror = () => reject('No se pudo cargar tiff.min.js');
      document.body.appendChild(script);
    });
  }

  showPdf1() {
    let NumeroDocumento = this.DocumentoSelected;

    if (NumeroDocumento == undefined || NumeroDocumento == "") {
      return;
    }

    this.loading.show();

    //Reset de estado
    this.isPdf = false;
    this.pdfUrl = "";
    this.converted_image = "";
    this.ImagenTiff1 = [];

    this.DisponiblesServices.DescargarFoto(NumeroDocumento).subscribe(
      result => {
        this.loading.hide();

        let base64: string[] = result.split("$$//");

        if (base64.length == 2) {
          this.base64Data = base64[1];
          let tipoArchivo = base64[0].replace(".", "").toLowerCase();

          // =========================
          // TIFF
          // =========================
          if (tipoArchivo === "tif" || tipoArchivo === "tiff") {

            this.ImagenTiff1 = base64;
            this.isPdf = false;

            const binaryData = Uint8Array.from(
              atob(this.base64Data),
              (x: any) => x.charCodeAt(0)
            );

            this.loadTiffScript1()
              .then(() => {
                const Tiff = (window as any).Tiff;
                const tiff = new Tiff({ buffer: binaryData });
                const canvas = tiff.toCanvas();

                let jpgBase64Data = canvas
                  .toDataURL("image/jpeg")
                  .replace(/^data:image\/jpeg;base64,/, "");

                this.converted_image = "data:image/jpeg;base64," + jpgBase64Data;
              })
              .catch((error) => {
                console.error("Error cargando Tiff.js:", error);
              });

          }

          // =========================
          //  PDF
          // =========================
          else if (tipoArchivo === "pdf") {

            this.isPdf = true;

            const byteArray = new Uint8Array(
              atob(this.base64Data)
                .split("")
                .map((char) => char.charCodeAt(0))
            );

            const newBlob = new Blob([byteArray], { type: "application/pdf" });

            // evitar cache
            const unsafeUrl = URL.createObjectURL(newBlob);
            this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
              unsafeUrl + "#t=" + new Date().getTime()
            );
          }

          // =========================
          // OTRAS IMÁGENES
          // =========================
          else {
            this.isPdf = false;
            this.converted_image = "data:image/*;base64," + this.base64Data;
          }

        } else {
          this.notif.onWarning('Advertencia', result + ".");
        }

      },
      error => {
        this.loading.hide();
        console.log(error);
      }
    );
  }

  ImagenTiff1: string[] = [];

  DescargarTiff1() {
    const linkSource = "data:image/" + this.ImagenTiff1[0] + ";base64," + this.ImagenTiff1[1];
    const downloadLink = document.createElement("a");
    const fileName = "Foto." + this.ImagenTiff1[0];
    downloadLink.href = linkSource;
    downloadLink.download = fileName;
    downloadLink.click();
  }

  //#endregion

  //#region "Impresión Comprobantes"
  generarImpresion() {
    if (!this.pdfTransBase64) {
      return;
    }

    const cleanBase64 = this.pdfTransBase64
      .replace(/^data:application\/pdf;base64,/, '')
      .replace(/\s/g, '');

    const pdfUrl = `data:application/pdf;base64,${cleanBase64}`;

    const iframe = document.getElementById("ImpresionTransaccion") as HTMLIFrameElement;

    if (iframe) {
      iframe.src = pdfUrl;
    }
  }
  //#endregion

  //#region "Impresión Validadora"
  async imprimirValidadoraTransa(data: any) {
    let contador = 0;
    let continuar = true;

    while (continuar) {
      const result = await swal.fire({
        title: '',
        text: '',
        html: 'Inserte el documento en la validadora, seleccione <strong>aceptar</strong>.<br>',
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: 'Aceptar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: 'rgb(13,165,80)',
        cancelButtonColor: 'rgb(160,0,87)',
        allowOutsideClick: false,
        allowEscapeKey: false
      });

      if (!result.isConfirmed) {
        continuar = false;

        if (data.naturaleza == -1 && data.cheque > 0) {
          this.imprimirValidadoraRelCheque();
        }

        const impresion = data.impresionValidadoraSarlaft;

        if (impresion?.nitEntidad) {
          this.imprimirValidadoraSarlaft();
        }

        break;
      }
      contador++;

      if (contador > 2) {
        const autorizado = await this.validarAutorizacion();

        if (!autorizado) {
          continuar = false;
          //SE COMENTA PROVISIONALMENTE 
          //this.imprimirValidadoraRelCheque(); //Validar que solo muestre para consignación


          break;
        }
      }
      this.imprimirValidadora(data);
    }
  }

  imprimirValidadora(data: any) {
    this.validadoraService.printData(data, this.ValidadoraStr);
  }

  async validarAutorizacion(): Promise<boolean> {
    const result = await swal.fire({
      title: 'Autorización requerida',
      html: `
            <form autocomplete="off">
            <input type="text" id="usuarioAut" class="swal2-input" placeholder="Usuario" autocomplete="off">
            <input type="password" id="claveAut" class="swal2-input" placeholder="Clave" autocomplete="new-password">
            </form>
            `,
      confirmButtonText: 'Validar',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonColor: 'rgb(13,165,80)',
      cancelButtonColor: 'rgb(160,0,87)',
      allowOutsideClick: false,
      allowEscapeKey: false,

      preConfirm: async () => {

        const usuario = (document.getElementById('usuarioAut') as HTMLInputElement).value;
        const clave = (document.getElementById('claveAut') as HTMLInputElement).value;
        const claveEncriptada = btoa(btoa(clave)).toString();

        try {
          this.loading.show();
          const token = await this.recaptcha.execute('login');
          const response: any = await lastValueFrom(
            this.loginService.userAuthentication({
              Usuario: usuario,
              clave: claveEncriptada,
              RecaptchaToken: token
            })
          );

          if (response?.ObjAlertasDto?.tipoAlerta === 'Error') {
            this.loading.hide();
            swal.showValidationMessage(response.ObjAlertasDto.mensaje);
            return false;
          }

          const response1: any = await lastValueFrom(
            this.transaccionesCajaService.ValidarAutorizaNovedad(usuario, this.IdAutorizaReimprimir)
          );

          this.loading.hide();
          if (response1?.ObjAlertasDto?.tipoAlerta === 'Error') {
            swal.showValidationMessage("Usuario no está autorizado para reimprimir.");
            return false;
          } else if (response1.resultado === false) {
            swal.showValidationMessage("Usuario no está autorizado para reimprimir.");
            return false;
          }

          this.loading.hide();
          return true;

        } catch (err: any) {
          this.loading.hide();
          swal.showValidationMessage(err?.mensaje || 'Error de autenticación.');
          return false;
        }
      }
    });

    return result.isConfirmed && result.value == true;
  }

  async imprimirValidadoraRelCheque() {
    let continuar = true;

    while (continuar) {
      const result = await swal.fire({
        title: '',
        html: `
        <h5><strong>RELACIÓN DE CHEQUES</strong></h5>
        Inserte el documento en la validadora, seleccione <strong>Aceptar</strong>.<br>
      `,
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: 'Aceptar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: 'rgb(13,165,80)',
        cancelButtonColor: 'rgb(160,0,87)',
        allowOutsideClick: false,
        allowEscapeKey: false
      });

      if (result.isConfirmed) {
        await this.validadoraService.printDataRelCheque(this.ListChequesUltimo, this.ValidadoraStr);
      } else {
        continuar = false;
      }
    }
  }

  async imprimirValidadoraSarlaft() {
    let continuar = true;

    while (continuar) {
      const result = await swal.fire({
        title: '',
        html: `
        <h5><strong>FORMATO SARLAFT</strong></h5>
        Inserte el documento en la validadora, seleccione <strong>Aceptar</strong>.<br>
      `,
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: 'Aceptar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: 'rgb(13,165,80)',
        cancelButtonColor: 'rgb(160,0,87)',
        allowOutsideClick: false,
        allowEscapeKey: false
      });

      if (result.isConfirmed) {
        await this.validadoraService.printDataSarlaftt(this.ListDataSarlaft, this.ValidadoraStr);
      } else {
        continuar = false;
      }
    }
  }

  //#endregion

  //#region "Tab Tesorería"

  seleccionarOtraTransaccion(item: any) {
    this.OtraTransaccionCodigo = item.intCodigo;
    this.OtraTransaccionDescripcion = item.strDescripcion;
    this.HabilitaEfectivo = item?.habilitaEfectivo ?? false;
    this.HabilitaCheque = item?.habilitaCheque ?? false;
    this.limpiarFormulario(2);
  }

  seleccionarOtraTransaccionNombres(item: any) {
    const origen = this.OrigenSeleccionBN;
    if (origen == 1) { //Busqueda tesoreria
      this.OtraTransaccionDocumento = item.documento;
      this.OtraTransaccionNombre = item.nombre;
      this.OtraTransaccionIdTercero = item.idTercero;
      this.OtraTransaccionTerceroData = item;
      setTimeout(() => {
        this.setearValorAutomatico();
      }, 200);

    } else if (origen == 2) { //Busqueda recaudos
      this.OtraTransaccionDocumentoRec = item.documento;
      this.OtraTransaccionNombreRec = item.nombre;
      this.OtraTransaccionIdTerceroRec = item.idTercero;
      this.OtraTransaccionTerceroData = item;
    }


    setTimeout(() => {
      this.limpiarBusquedaNombre();
    }, 300);
  }

  seleccionarOtraTransaccionNombreConvenioRe(item: any) {
    this.OtraTransaccionConvenioRe = item.intConvenio;
    this.OtraTransaccionConvenioNombRe = item.strNombre;

    setTimeout(() => {
      this.limpiarBusquedaNombreConvenioRe();
    }, 300);
  }

  seleccionarOtraTransaccionNombresRec(item: any) {
    this.OtraTransaccionDocumentoRec = item.Documento;
    this.OtraTransaccionNombreRec = item.Nombre;
    this.OtraTransaccionIdTerceroRec = item.IdTercero;

    setTimeout(() => {
      this.limpiarBusquedaNombre();
    }, 300);
  }

  limpiarcamposOtraTransa(tipo: string) {
    if (tipo === 'codigo') {
      this.OtraTransaccionDescripcion = '';
      this.limpiarCamposOtraTransaRecaudo();
    } else {
      this.OtraTransaccionCodigo = '';
      this.limpiarCamposOtraTransaRecaudo();
    }
  }

  limpiarcamposOtraTransaDoc(tipo: string) {
    if (tipo === 'documento') {
      this.OtraTransaccionNombre = "";
      this.OtraTransaccionIdTercero = "";
    } else {
      this.OtraTransaccionDocumento = "";
      this.OtraTransaccionIdTercero = "";
      this.limpiarFormulario(2);
    }
  }

  limpiarcamposOtraTransaDocRec(tipo: string) {
    if (tipo === 'documento') {
      this.OtraTransaccionNombreRec = "";
      this.OtraTransaccionIdTerceroRec = "";
    } else {
      this.OtraTransaccionDocumentoRec = "";
      this.OtraTransaccionIdTerceroRec = "";
    }
  }

  limpiarcamposOtraTransaConvenioRe(tipo: string) {
    if (tipo === 'codigo') {
      this.OtraTransaccionConvenioNombRe = "";
    } else {
      this.OtraTransaccionConvenioRe = "";
    }
  }

  limpiarcamposOtraTransaDocNom(i: number) {
    switch (i) {
      case 0:
        this.OtraTransaccionDocumento = "";
        this.OtraTransaccionNombre = "";
        this.OtraTransaccionIdTercero = "";
        this.OtraTransaccionComentario = "";
        this.OtraTransaccionCodigo = "";
        this.OtraTransaccionDescripcion = "";
        this.OtraTransaccionCodigoDescrip = "";
        this.OtraTransaccionFactura = "";
        this.OtraTransaccionDocumentoRec = "";
        this.OtraTransaccionNombreRec = "";
        this.OtraTransaccionIdTerceroRec = "";
        this.OtraTransaccionIdOficinaD = 0;
        break;
      case 1:
        this.OtraTransaccionDocumento = "";
        this.OtraTransaccionNombre = "";
        this.OtraTransaccionIdTercero = "";
        break;
      case 2: //Solo quien recibe GIROS
        this.OtraTransaccionDocumentoRec = "";
        this.OtraTransaccionNombreRec = "";
        this.OtraTransaccionIdTerceroRec = "";
        this.OtraTransaccionIdOficinaD = 0;
        break;
      case 3: //Solo convenios recaudo
        this.OtraTransaccionConvenioRe = "";
        this.OtraTransaccionConvenioNombRe = "";
        break;
    }

  }

  limpiarcamposOtraTransaCodDes() {
    this.OtraTransaccionCodigo = "";
    this.OtraTransaccionDescripcion = "";
  }

  limpiarCamposOtraTransaRecaudo() {
    this.OtraTransaccionFactura = "";
    this.OtraTransaccionCodigoDescrip = "";
  }

  buscarCodigoOtraTransaccion() {

    if (!this.OtraTransaccionCodigo) return;

    this.OtraTransaccionCodigo = String(this.OtraTransaccionCodigo).trim();

    if (!this.OtraTransaccionCodigo) return;

    const esNumerico = /^[0-9]+$/.test(this.OtraTransaccionCodigo);

    if (!esNumerico) {
      // Limpiar y no buscar
      this.OtraTransaccionCodigo = '';
      this.OtraTransaccionDescripcion = '';
      this.notif.onWarning('Advertencia', 'El campo transacción solo acepta números.');
      return;
    }

    this.loading.show();
    //Buscar
    const encontrado = this.ListOtrasTransaccionxPerfilBase.find((x: any) =>
      x.intCodigo.toString() === this.OtraTransaccionCodigo.toString()
    );

    if (encontrado) {
      // Setear descripción
      this.loading.hide();
      this.OtraTransaccionDescripcion = encontrado.strDescripcion;
      this.HabilitaEfectivo = encontrado?.habilitaEfectivo ?? false;
      this.HabilitaCheque = encontrado?.habilitaCheque ?? false;
      this.limpiarFormulario(2);
    } else {
      this.loading.hide();
      this.OtraTransaccionDescripcion = "";
      this.notif.onWarning('Advertencia', 'No se econtró la transacción.');
    }
  }

  buscarDescripcionOtraTransaccion() {
    this.loading.show();
    let listBase = this.ListOtrasTransaccionxPerfilBase;
    let resultado = [...listBase];
    if (!this.OtraTransaccionCodigo && !this.OtraTransaccionDescripcion) {
      this.ListOtrasTransaccionxPerfilFiltrado = listBase;
      this.ModalOtrasTransacciones.nativeElement.click();
      this.loading.hide();
      return;
    }
    if (this.OtraTransaccionCodigo) {
      resultado = resultado.filter((x: any) =>
        x.intCodigo.toString().includes(this.OtraTransaccionCodigo.toString())
      );
      this.loading.hide();
    }
    if (this.OtraTransaccionDescripcion) {
      resultado = resultado.filter((x: any) =>
        x.strDescripcion.toLowerCase().includes(this.OtraTransaccionDescripcion.toLowerCase())
      );
      this.loading.hide();
    }
    if (resultado.length === 0) {
      this.loading.hide();
      this.notif.onWarning('Advertencia', 'No se encontró la transacción.');
      this.OtraTransaccionCodigo = "";
      this.OtraTransaccionDescripcion = "";
      this.ListOtrasTransaccionxPerfilFiltrado = listBase;
      return;
    }
    this.loading.hide();
    this.ListOtrasTransaccionxPerfilFiltrado = resultado;
    this.ModalOtrasTransacciones.nativeElement.click();
  }

  buscarDocumentoOtraTransaccion() {
    if (!this.OtraTransaccionDocumento) {
      this.limpiarcamposOtraTransaDocNom(1);
      this.limpiarFormulario(2);
      return;
    }

    this.OtraTransaccionDocumento = String(this.OtraTransaccionDocumento).trim();

    if (!this.OtraTransaccionDocumento) {
      this.limpiarcamposOtraTransaDocNom(1);
      this.limpiarFormulario(2);
      return;
    }

    //Buscar
    this.loading.show();
    this.transaccionesCajaService.ObtenerEncabezadoTransa(this.OtraTransaccionDocumento, this.IdOficinaActual)
      .subscribe({
        next: (result: any) => {
          if (!result || result === 'null' || (Array.isArray(result) && result.length === 0)) {
            this.loading.hide();
            this.limpiarcamposOtraTransaDocNom(1);
            this.limpiarFormulario(2);
            this.notif.onWarning('Advertencia', 'No se encontró documento.')
            return;
          } else {
            this.loading.hide();
            this.OtraTransaccionDocumento = result.documento;
            this.OtraTransaccionNombre = result.nombre;
            this.OtraTransaccionIdTercero = result.idTercero;
            this.OtraTransaccionTerceroData = result;
          }
        }, error: (err) => {
          this.loading.hide();
          this.limpiarcamposOtraTransaDocNom(1);
          this.limpiarFormulario(2);
          console.log('Error búsqueda por documento: ' + err);
          this.notif.onWarning('Advertencia', 'No se encontró documento.')
        }
      })
  }

  buscarDocumentoOtraTransaccionRec() {
    if (!this.OtraTransaccionDocumentoRec) {
      this.limpiarcamposOtraTransaDocNom(2);
      return;
    }

    this.OtraTransaccionDocumentoRec = this.OtraTransaccionDocumentoRec.trim();

    if (!this.OtraTransaccionDocumentoRec) {
      this.limpiarcamposOtraTransaDocNom(2);
      return;
    }

    //Buscar
    this.loading.show();
    this.transaccionesCajaService.ObtenerEncabezadoTransa(this.OtraTransaccionDocumentoRec, this.IdOficinaActual)
      .subscribe({
        next: (result: any) => {
          if (!result || result === 'null' || (Array.isArray(result) && result.length === 0)) {
            this.loading.hide();
            this.limpiarcamposOtraTransaDocNom(2);
            this.notif.onWarning('Advertencia', 'No se encontró documento.')
            return;
          } else {
            this.loading.hide();
            this.OtraTransaccionDocumentoRec = result.documento;
            this.OtraTransaccionNombreRec = result.nombre;
            this.OtraTransaccionIdTerceroRec = result.idTercero;
          }
        }, error: (err) => {
          this.loading.hide();
          this.limpiarcamposOtraTransaDocNom(2);
          console.log('Error búsqueda por documento: ' + err);
          this.notif.onWarning('Advertencia', 'No se encontró documento.')
        }
      })
  }

  buscarConvenioOtraTransaccionRe() {
    if (!this.OtraTransaccionConvenioRe) {
      this.limpiarcamposOtraTransaDocNom(3);
      return;
    }

    //Buscar
    this.loading.show();
    this.transaccionesCajaService.ObtenerConvenioRecaudo(this.OtraTransaccionConvenioRe, '')
      .subscribe({
        next: (result: any) => {
          if (!result || result === 'null' || (Array.isArray(result) && result.length === 0)) {
            this.loading.hide();
            this.limpiarcamposOtraTransaDocNom(3);
            this.notif.onWarning('Advertencia', 'No se encontró convenio.')
            return;
          } else {
            this.loading.hide();
            this.OtraTransaccionConvenioNombRe = result[0]?.strNombre;
          }
        }, error: (err) => {
          this.loading.hide();
          this.limpiarcamposOtraTransaDocNom(3);
          console.log('Error búsqueda por convenio: ' + err);
          this.notif.onWarning('Advertencia', 'No se encontró convenio.')
        }
      })
  }

  buscarNombreOtraTransaccion() {
    this.loading.show();
    this.OrigenSeleccionBN = 1;
    const nombre = this.OtraTransaccionNombre;
    this.transaccionesCajaService.ObtenerEncabezadoNombreTransa(nombre, this.IdOficinaActual)
      .subscribe({
        next: (result: any) => {
          if (result.length === 0) {
            this.notif.onWarning('Advertencia', 'No se encontró documento.');
            this.limpiarcamposOtraTransaDocNom(1);
            this.loading.hide();
            return;
          }

          this.ListDocumentosBusqueda = result;
          this.ModalOtrasTransaccionesNombres.nativeElement.click();
          this.loading.hide();
        }, error: (err) => {
          this.loading.hide();
          console.log('error búsqueda nombre personas: ' + err);
          this.ListDocumentosBusqueda = [];
          this.limpiarcamposOtraTransaDocNom(1);
          this.notif.onWarning('Advertencia', 'No se encontró documento.');

        }
      });
  }

  buscarNombreOtraTransaccionRec() {
    this.loading.show();
    this.OrigenSeleccionBN = 2;
    const nombre = this.OtraTransaccionNombreRec;
    this.transaccionesCajaService.ObtenerEncabezadoNombreTransa(nombre, this.IdOficinaActual)
      .subscribe({
        next: (result: any) => {
          if (result.length === 0) {
            this.notif.onWarning('Advertencia', 'No se encontró documento.');
            this.limpiarcamposOtraTransaDocNom(2);
            this.loading.hide();
            return;
          }

          this.ListDocumentosBusqueda = result;
          this.ModalOtrasTransaccionesNombres.nativeElement.click();
          this.loading.hide();
        }, error: (err) => {
          this.loading.hide();
          console.log('error búsqueda nombre personas: ' + err);
          this.ListDocumentosBusqueda = [];
          this.limpiarcamposOtraTransaDocNom(1);
          this.notif.onWarning('Advertencia', 'No se encontró documento.');

        }
      });
  }

  buscarNombreOtraTransaccionConvenioRe() {
    this.loading.show();
    const nombre = this.OtraTransaccionConvenioNombRe;
    this.transaccionesCajaService.ObtenerConvenioRecaudo(0, nombre)
      .subscribe({
        next: (result: any) => {
          if (result.length === 0) {
            this.notif.onWarning('Advertencia', 'No se encontró convenio.');
            this.limpiarcamposOtraTransaDocNom(3);
            this.loading.hide();
            return;
          }

          this.ListConveniosBusqueda = result;
          this.ModalOtrasTransaccionesConvenios.nativeElement.click();
          this.loading.hide();
        }, error: (err) => {
          this.loading.hide();
          console.log('error búsqueda nombre convenios: ' + err);
          this.ListDocumentosBusqueda = [];
          this.limpiarcamposOtraTransaDocNom(1);
          this.notif.onWarning('Advertencia', 'No se encontró convenio.');

        }
      });
  }

  obtenerReembolso(oficina: boolean) {
    var oficinaB: Number = 0;
    if (oficina) {
      oficinaB = Number(this.IdOficinaActual);
    } else {
      oficinaB = Number(this.IdOficinaCentral);
    }

    this.loading.show();
    this.transaccionesCajaService.ObtenerReembolso(Number(oficinaB))
      .subscribe({
        next: (resultado: any) => {
          if (resultado !== null) {
            this.TotalEfectivo = Number(resultado?.sngMonto || 0);
            this.OtraTransaccionDocumento = Number(resultado?.strDocumento || 0);
            this.recalcularSaldoTotal();
            this.buscarDocumentoOtraTransaccion();
            this.loading.hide();
          } else {
            this.notif.onWarning('Advertencia', 'Oficina no tiene asignado un responsable de caja menor.');
            this.TotalEfectivo = Number(0);
            this.recalcularSaldoTotal();
            this.loading.hide();
          }
        },
        error: (err) => {
          this.loading.hide();
          console.error('Error:', err);
          this.notif.onWarning('Error', 'Ocurrió un error en la petición');
        }
      });
  }

  obtenerSaldoGiro() {
    const oficinaB = Number(this.IdOficinaActual);

    this.loading.show();
    this.transaccionesCajaService.ObtenerReembolso(Number(oficinaB))
      .subscribe({
        next: (resultado: any) => {
          if (resultado !== null) {
            this.TotalEfectivo = Number(resultado?.sngMonto || 0);
            this.OtraTransaccionDocumento = Number(resultado?.strDocumento || 0);
            this.recalcularSaldoTotal();
            this.buscarDocumentoOtraTransaccion();
            this.loading.hide();
          } else {
            this.notif.onWarning('Advertencia', 'Oficina no tiene asignado un responsable de caja menor.');
            this.TotalEfectivo = Number(0);
            this.recalcularSaldoTotal();
            this.loading.hide();
          }
        },
        error: (err) => {
          this.loading.hide();
          console.error('Error:', err);
          this.notif.onWarning('Error', 'Ocurrió un error en la petición');
        }
      });
  }

  setearValorAutomaticoTran() {

    setTimeout(() => {
      if (this.OtraTransaccionCodigo == null || this.OtraTransaccionCodigo == "") {
        return;
      }

      if (this.OtraTransaccionDescripcion == null || this.OtraTransaccionDescripcion == "") {
        return;
      }

      switch (String(this.OtraTransaccionCodigo)) {
        case "16111": // Reembolso caja menor
          this.obtenerReembolso(true);
          break;
        case "16677": // Reembolso caja menor central
          this.obtenerReembolso(false);
          break;
        case "16077": // Cambio cheque externo
          this.habilitaChequeVacio();
          this.limpiarFormCambCheExt();
          setTimeout(() => {
            this.formCambCheExt.get('tasaGMF')?.setValue(this.IndicadorCodigo8);
          }, 500);
          break;
        case "16287": // Cambio efectivo por cheque
          this.habilitaChequeVacio();
          this.limpiarFormCambEfeChe();
          setTimeout(() => {
            this.formCambEfeChe.get('tasaGMF')?.setValue(this.IndicadorCodigo6);
          }, 500);
          break;
        case "16410": // Cambio efectivo por cheque SIN GMF
          this.habilitaChequeVacio();
          this.limpiarFormCambEfeChe();
          setTimeout(() => {
            this.formCambEfeChe.get('tasaGMF')?.setValue(0);
          }, 500);
          break;
      }

    }, 500);


  }


  setearValorAutomatico() {

    setTimeout(() => {
      if (this.OtraTransaccionCodigo == null || this.OtraTransaccionCodigo == "") {
        return;
      }

      if (this.OtraTransaccionIdTercero == null || this.OtraTransaccionIdTercero == "") {
        return;
      }


      switch (String(this.OtraTransaccionCodigo)) {
        case "16406": // Cancelar C x P
          this.TotalEfectivo = this.OtraTransaccionTerceroData.SaldoAcreedores;
          this.recalcularSaldoTotal();
          break;
        case "16077": // Cambio cheques externos
          var valorGMF = 0;
          var valorCheques = 0;
          valorGMF = this.formCambCheExt.get('valorGMF')?.value;
          valorCheques = this.formCambCheExt.get('valorCheques')?.value;

          this.TotalEfectivo = Number(valorCheques - valorGMF);
          this.recalcularSaldoTotal();
          break;
        case "16344": // Entrega de giros
          this.TotalEfectivo = this.OtraTransaccionTerceroData.SaldoGiros;
          this.recalcularSaldoTotal();
          break;
        case "16287": // Cambio de efectivo por cheque
          var valorGMF = 0;
          var valorEfectivo = 0;
          valorGMF = this.formCambEfeChe.get('valorGMF')?.value;
          valorEfectivo = this.formCambEfeChe.get('valorEfectivo')?.value;

          this.TotalEfectivo = valorEfectivo;
          this.recalcularSaldoTotal();
          break;
        case "16410": // Cambio de efectivo por cheque Sin GMF
          var valorEfectivo = 0;
          valorEfectivo = this.formCambEfeChe.get('valorEfectivo')?.value;

          this.TotalEfectivo = valorEfectivo;
          this.recalcularSaldoTotal();
          break;
      }

    }, 500);


  }

  calcularGMFCamCheExt() {
    var valorCheques = 0;
    var valorGMF = 0;

    valorCheques = this.formCambCheExt.get('valorCheques')?.value;
    if (valorCheques && valorCheques > 0) {
      valorGMF = valorCheques * this.IndicadorCodigo8;
      this.formCambCheExt.get('valorGMF')?.setValue(valorGMF);
      this.setearValorAutomatico();
      this.activarChequesTab();
    } else {
      this.formCambCheExt.get('valorGMF')?.setValue(0);
      this.limpiarFormulario(2);
    }
  }

  calcularGMFCamEfeChe() {
    var valorEfectivo = 0;
    var valorGMF = 0;

    valorEfectivo = this.formCambEfeChe.get('valorEfectivo')?.value;

    if (this.OtraTransaccionCodigo.toString() == '16287') {
      if (valorEfectivo && valorEfectivo > 0) {
        valorGMF = valorEfectivo * this.IndicadorCodigo6;
        this.formCambEfeChe.get('valorGMF')?.setValue(valorGMF);
        this.setearValorAutomatico();
        this.activarChequesTab();
      } else {
        this.formCambEfeChe.get('valorGMF')?.setValue(0);
        this.limpiarFormulario(2);
      }
    } else {
      if (valorEfectivo && valorEfectivo > 0) {
        this.formCambEfeChe.get('valorGMF')?.setValue(0);
        this.setearValorAutomatico();
        this.activarChequesTab();
      } else {
        this.formCambEfeChe.get('valorGMF')?.setValue(0);
        this.limpiarFormulario(2);
      }
    }


  }

  //#endregion

  //#region "Tab Cheque"
  isAdding = false;
  agregarCheque(): void {
    if (this.formCheque.invalid) {
      this.notif.onWarning('Advertencia', 'Todos los campos del cheque son obligatorios.');
      this.isAdding = false;
      return;
    }

    if (Number(this.formCheque.value.valorCheque) <= 0) {
      this.notif.onWarning('Advertencia', 'El valor del cheque debe ser mayor a cero.');
      this.isAdding = false;
      return;
    }


    this.isAdding = true;
    const idBanco = Number(this.formCheque.value.idBanco);
    const numeroCheque = this.formCheque.value.numeroCheque;

    const existe = this.ListCheques.some(x =>
      x.idBanco === idBanco &&
      x.numeroCheque === numeroCheque
    );

    if (existe) {
      this.notif.onWarning('Advertencia', 'El cheque ya está relacionado.');
      return
    }

    const remesa = this.ListRemesas.find(
      x => x.intClase == this.formCheque.value.idRemesa
    );

    const cheque: ChequeDTO = {
      idBanco: Number(this.formCheque.value.idBanco),
      nombreBanco: this.formCheque.value.nombreBanco,
      cuentaCorriente: this.formCheque.value.cuentaCorriente,
      numeroCheque: this.formCheque.value.numeroCheque,
      idRemesa: this.formCheque.value.idRemesa,
      descripcionRemesa: remesa?.strDescripcion || '',
      valorCheque: Number(
        this.formCheque.value.valorCheque?.toString().replace(/,/g, '')
      )
    };

    this.transaccionesCajaService.ValidarCheque(cheque.idBanco, cheque.numeroCheque).subscribe({
      next: (result: any) => {
        if (result === true) {

          const existePost = this.ListCheques.some(x =>
            x.idBanco === cheque.idBanco &&
            x.numeroCheque === cheque.numeroCheque
          );

          if (!existePost) {
            this.ListCheques.push(cheque);
            this.calcularTotalCheque();
            this.formCheque.reset({
              idBanco: null,
              nombreBanco: '',
              cuentaCorriente: '',
              numeroCheque: '',
              idRemesa: null,
              valorCheque: 0
            });
          }

        } else {
          this.notif.onWarning('Advertencia', 'El cheque ' + numeroCheque + ' ya fue ingresado en otra transacción.');
          this.isAdding = false;
        }
      }, error: (err) => {
        console.log('error validando cheque ' + err);
        this.notif.onDanger('Error', 'No se pudo validar cheque.');
        this.isAdding = false;
      }
    });
  }

  agregarChequeRet(): void {
    if (this.formChequeRet.invalid) {
      this.notif.onWarning('Advertencia', 'Todos los campos para emitir el cheque son obligatorios.');
      this.isAdding = false;
      return;
    }

    if (Number(this.formChequeRet.value.valorCheque) <= 0) {
      this.notif.onWarning('Advertencia', 'El valor del cheque debe ser mayor a cero.');
      this.isAdding = false;
      return;
    }


    var { cuentaBanco, numeroCheque } = this.formChequeRet.value;

    const registro = this.ListCuentasBancos.find(item =>
      item.strCodigo === String(cuentaBanco)
    );



    if (!registro || numeroCheque < registro.lngChequeInicial || numeroCheque > registro.lngChequeFinal) {

      const rangoIni = registro?.lngChequeInicial ?? 'N/A';
      const rangoFin = registro?.lngChequeFinal ?? 'N/A';

      this.notif.onWarning('Advertencia', `El cheque no está en el rango válido [${rangoIni} - ${rangoFin}].`);

      this.isAdding = false;
      return;
    }

    this.isAdding = true;
    numeroCheque = this.formChequeRet.value.numeroCheque;

    const existe = this.ListChequesRet.some(x =>
      x.numeroCheque === Number(numeroCheque)
    );

    if (existe) {
      this.notif.onWarning('Advertencia', 'El cheque ya está relacionado.');
      return
    }

    const cheque: ChequeRetDTO = {
      cuentaBanco: Number(this.formChequeRet.value.cuentaBanco),
      nombreBanco: this.formChequeRet.value.nombreBanco,
      beneficiario: this.formChequeRet.value.beneficiario.toString().toUpperCase(),
      numeroCheque: Number(this.formChequeRet.value.numeroCheque),
      valorCheque: Number(
        this.formChequeRet.value.valorCheque?.toString().replace(/,/g, '')
      ),
      idBanco: Number(this.formChequeRet.value.idBanco),
      observacion: ''
    };

    this.loading.show();
    this.transaccionesCajaService.ValidarChequeEmitido(cheque.cuentaBanco, cheque.numeroCheque).subscribe({
      next: (result: any) => {
        if (result === false) {

          const existePost = this.ListChequesRet.some(x =>
            x.cuentaBanco === cheque.cuentaBanco &&
            x.numeroCheque === cheque.numeroCheque
          );

          if (!existePost) {
            this.ListChequesRet.push(cheque);
            this.calcularTotalChequeRet();
            this.formChequeRet.reset({
              cuentaBanco: null,
              nombreBanco: '',
              beneficiario: '',
              numeroCheque: null,
              valorCheque: 0
            });
            this.loading.hide();
          }
          this.loading.hide();
        } else {
          this.notif.onWarning('Advertencia', 'El cheque ' + numeroCheque + ' ya fue girado.');
          this.isAdding = false;
          this.loading.hide();
        }
      }, error: (err) => {
        console.log('error validando cheque ' + err);
        this.notif.onDanger('Error', 'No se pudo validar cheque.');
        this.isAdding = false;
        this.loading.hide();
      }
    });
  }

  calcularTotalCheque(): void {
    this.TotalCheques = this.ListCheques.reduce((sum, item) => {
      const valor = Number(
        item.valorCheque?.toString().replace(/,/g, '')
      ) || 0;

      return sum + valor;
    }, 0);
  }

  calcularTotalChequeRet(): void {
    this.TotalChequesRet = this.ListChequesRet.reduce((sum, item) => {
      const valor = Number(
        item.valorCheque?.toString().replace(/,/g, '')
      ) || 0;

      return sum + valor;
    }, 0);
  }

  eliminarCheque(index: number): void {
    this.ListCheques.splice(index, 1);
    this.calcularTotalCheque();
  }

  eliminarChequeRet(index: number): void {
    this.ListChequesRet.splice(index, 1);
    this.calcularTotalChequeRet();
  }

  consultarBanco(): void {
    const idBanco = this.formCheque.get('idBanco')?.value;

    if (!idBanco && idBanco !== 0) {
      this.formCheque.patchValue({
        nombreBanco: ''
      });
      return;
    }

    const banco = this.ListBancos.find(
      (b: any) => b.intCodigo === Number(idBanco)
    );

    this.formCheque.patchValue({
      nombreBanco: banco?.strNombre || ''
    });
  }

  consultarBancoRet(): void {
    const cuentaBanco = this.formChequeRet.get('cuentaBanco')?.value;

    if (!cuentaBanco && cuentaBanco !== 0) {
      this.formChequeRet.patchValue({
        nombreBanco: '',
        idBanco: 0
      });
      return;
    }


    const banco = this.ListCuentasBancos.find(
      (b: any) => b.strCodigo === cuentaBanco
    );

    this.formChequeRet.patchValue({
      nombreBanco: banco?.strNombre || '',
      idBanco: banco?.intIdPuc
    });
  }

  consultarBancoSust(form: FormGroup): void {
    const cuentaBanco = form.get('cuentaBanco')?.value;

    if (!cuentaBanco && cuentaBanco !== 0) {
      form.patchValue({
        nombreBanco: '',
        idBanco: 0
      });
      return;
    }


    const banco = this.ListBancosPuc.find(
      (b: any) => b.strCodigo === cuentaBanco
    );

    form.patchValue({
      nombreBanco: banco?.strNombre || '',
      idBanco: banco?.intIdPuc || 0
    });
  }

  consultarBancoNombre(): void {
    const nombreBanco = this.formCheque.get('nombreBanco')?.value;

    if (!nombreBanco) {
      this.formCheque.patchValue({
        idBanco: null
      });
      return;
    }

    const resultados = this.ListBancos.filter(
      (b: any) =>
        b.strNombre.toLowerCase().includes(nombreBanco.toLowerCase())
    );

    if (resultados.length === 1) {
      this.formCheque.patchValue({
        idBanco: resultados[0].intCodigo,
        nombreBanco: resultados[0].strNombre
      });
    } else if (resultados.length > 1) {
      this.ListBancosFiltrados = resultados;
      this.ModalBancos.nativeElement.click();
    } else {
      // Ninguno
      this.notif.onWarning('Advertencia', 'No se encontró banco.');
      this.formCheque.patchValue({
        nombreBanco: '',
        idBanco: null
      });
    }
  }

  consultarBancoNombreRet(): void {
    const nombreBanco = this.formChequeRet.get('nombreBanco')?.value;

    if (!nombreBanco) {
      this.formChequeRet.patchValue({
        cuentaBanco: null,
        idBanco: 0
      });
      return;
    }

    const resultados = this.ListCuentasBancos.filter(
      (b: any) =>
        b.strNombre.toLowerCase().includes(nombreBanco.toLowerCase())
    );

    if (resultados.length === 1) {
      this.formChequeRet.patchValue({
        cuentaBanco: resultados[0].strCodigo,
        nombreBanco: resultados[0].strNombre,
        idBanco: resultados[0].intIdPuc
      });
    } else if (resultados.length > 1) {
      this.ListCuentasBFiltrados = resultados;
      this.ModalCuentasBancos.nativeElement.click();
    } else {
      // Ninguno
      this.notif.onWarning('Advertencia', 'No se encontró cuenta de banco.');
      this.formChequeRet.patchValue({
        nombreBanco: '',
        cuentaBanco: null,
        idBanco: 0
      });
    }
  }

  consultarBancoNombreSust(form: FormGroup): void {
    const nombreBanco = form.get('nombreBanco')?.value;

    if (!nombreBanco) {
      form.patchValue({
        cuentaBanco: null,
        idBanco: 0
      });
      return;
    }

    const resultados = this.ListBancosPuc.filter(
      (b: any) =>
        b.strNombre.toLowerCase().includes(nombreBanco.toLowerCase())
    );

    if (resultados.length === 1) {
      form.patchValue({
        cuentaBanco: resultados[0].strCodigo,
        nombreBanco: resultados[0].strNombre,
        idBanco: resultados[0].intIdPuc
      });
    } else if (resultados.length > 1) {
      this.ListBancosPucFiltrados = resultados;
      this.ModalCuentasBancosPuc.nativeElement.click();
    } else {
      // Ninguno
      this.notif.onWarning('Advertencia', 'No se encontró cuenta de banco.');
      form.patchValue({
        nombreBanco: '',
        cuentaBanco: null,
        idBanco: 0
      });
    }
  }

  seleccionarBanco(i: any) {
    this.formCheque.patchValue({
      idBanco: i.intCodigo,
      nombreBanco: i.strNombre
    });
  }

  seleccionarBancoRet(i: any) {
    this.formChequeRet.patchValue({
      cuentaBanco: i.strCodigo,
      nombreBanco: i.strNombre,
      idBanco: i.intIdPuc
    });
  }

  seleccionarBancoSust(i: any) {
    this.formSustituir.patchValue({
      cuentaBanco: i.strCodigo,
      nombreBanco: i.strNombre,
      idBanco: i.intIdPuc
    });
  }

  limpiarcamposBanco(tipo: string) {
    if (tipo === 'codigo') {
      this.formCheque.patchValue({
        nombreBanco: ''
      });
    } else {
      this.formCheque.patchValue({
        idBanco: null
      });
    }
  }

  limpiarcamposBancoRet(tipo: string) {
    if (tipo === 'cuenta') {
      this.formChequeRet.patchValue({
        nombreBanco: '',
        idBanco: 0
      });
    } else {
      this.formChequeRet.patchValue({
        cuentaBanco: null,
        idBanco: 0
      });
    }
  }

  limpiarcamposBancoSust(tipo: string, form: FormGroup) {
    if (tipo === 'cuenta') {
      form.patchValue({
        nombreBanco: '',
        idBanco: 0
      });
    } else {
      form.patchValue({
        cuentaBanco: null,
        idBanco: 0
      });
    }
  }

  editarCheque(i: any, index: number) {
    this.formCheque.patchValue({
      idBanco: Number(i.idBanco),
      nombreBanco: i.nombreBanco,
      cuentaCorriente: i.cuentaCorriente,
      numeroCheque: i.numeroCheque,
      idRemesa: i.idRemesa,
      valorCheque: Number(i.valorCheque)
    });
    this.ListCheques.splice(index, 1);
    this.calcularTotalCheque();
  }

  editarChequeRet(i: any, index: number) {
    this.formChequeRet.patchValue({
      cuentaBanco: Number(i.cuentaBanco),
      nombreBanco: i.nombreBanco,
      beneficiario: i.beneficiario,
      numeroCheque: i.numeroCheque,
      valorCheque: Number(i.valorCheque),
      idBanco: Number(i.idBanco)
    });
    this.ListChequesRet.splice(index, 1);
    this.calcularTotalChequeRet();
  }

  limpiarcamposCheque(i: number) {
    switch (i) {
      case 0:
        this.ListCheques = [];
        this.TotalCheques = 0;
        break;
    }
  }

  limpiarcamposChequeRet(i: number) {
    switch (i) {
      case 0:
        this.ListChequesRet = [];
        this.TotalChequesRet = 0;
        break;
    }
  }

  validarChequeSust() {
    const chequeActual = this.formSustituir.get('chequeActual')?.value;
    const nombreBanco = this.formSustituir.get('nombreBanco')?.value;
    const cuentaBanco = this.formSustituir.get('cuentaBanco')?.value;
    const idPuc = this.formSustituir.get('idBanco')?.value;


    if (chequeActual && idPuc) {
      this.loading.show();
      this.transaccionesCajaService.ObtenerChequeEmitido(idPuc, Number(chequeActual))
        .subscribe({
          next: (resultado: any) => {
            this.loading.hide();
            if (resultado !== null) {
              this.TotalCheque = Number(resultado?.curValor || 0);

              this.OtraTransaccionValorChequeSust = Number(resultado?.curValor || 0);
              this.OtraTransaccionBeneficiarioSust = resultado?.strBeneficiario || '';

              this.recalcularSaldoTotal();
              this.formChequeRet.patchValue({
                beneficiario: resultado?.strBeneficiario || '',
                cuentaBanco: cuentaBanco,
                nombreBanco: nombreBanco,
                idBanco: idPuc
              })
              this.habilitaCheque();
            } else {
              this.notif.onWarning('Advertencia', 'No se encontró el cheque ' + chequeActual + ' en los emitidos.');
              this.formSustituir.get('chequeActual')?.setValue(null);
              this.TotalCheque = Number(0);
              this.recalcularSaldoTotal();
              this.formChequeRet.patchValue({
                beneficiario: '',
                cuentaBanco: null,
                nombreBanco: '',
                idBanco: 0
              })
            }
          },
          error: (err) => {
            this.loading.hide();
            console.error('Error:', err);
            this.notif.onWarning('Error', 'Ocurrió un error en la petición');
          }
        });
    }
  }

  validarChequeInterno() {
    const chequeActual = this.formCambCheInt.get('chequeActual')?.value;
    const nombreBanco = this.formCambCheInt.get('nombreBanco')?.value;
    const cuentaBanco = this.formCambCheInt.get('cuentaBanco')?.value;
    const idPuc = this.formCambCheInt.get('idBanco')?.value;


    if (chequeActual && idPuc) {
      this.loading.show();
      this.transaccionesCajaService.ObtenerChequeEmitido(idPuc, Number(chequeActual))
        .subscribe({
          next: (resultado: any) => {
            this.loading.hide();
            if (resultado !== null) {
              this.TotalEfectivo = Number(resultado?.curValor || 0);
              this.recalcularSaldoTotal();
              this.formCambCheInt.patchValue({
                beneficiario: resultado?.strBeneficiario || '',
                valor: Number(resultado?.curValor || 0)
              })
            } else {
              this.notif.onWarning('Advertencia', 'No se encontró el cheque ' + chequeActual + ' en los emitidos.');
              this.formSustituir.get('chequeActual')?.setValue(null);
              this.TotalEfectivo = Number(0);
              this.recalcularTotal();
              this.formChequeRet.patchValue({
                beneficiario: '',
                cuentaBanco: null,
                nombreBanco: '',
                idBanco: 0,
                valor: 0
              })
            }
          },
          error: (err) => {
            this.loading.hide();
            console.error('Error:', err);
            this.notif.onWarning('Error', 'Ocurrió un error en la petición');
          }
        });
    }
  }

  //#endregion

  //#region "Tab Cupo"

  obtenerPagoCuposTD() {
    this.limpiarFormulario(2); //Limpieza campos efectivo total
    this.formPagoCupoTD.get('tipoPago')?.reset();

    this.loading.show();
    try {
      setTimeout(() => {
        const idCuenta = this.IdCuentaSelected;
        const desembolso = 1;
        const corte = Number(this.formPagoCupoTD.get('corte')?.value);
        const compras = Number(this.formPagoCupoTD.get('compra')?.value);
        const cuenta = this.CuentaSelected
        const [oficina, producto, consecutivo, digito] =
          cuenta.split('-').map(x => Number(x));

        this.transaccionesCajaService.ObtenerPagoCuposTD(idCuenta, desembolso, corte, compras, oficina, producto, consecutivo)
          .subscribe({
            next: (result: any) => {

              if (result?.tipoAlerta == 'Error') {
                this.notif.onWarning('Advertencia', result?.mensaje);
                this.loading.hide();
                this.limpiarcamposCupo(); //Limpieza tab cupo
                this.formTransaccion.get('idTransaccion')?.reset(''); //Limpieza operación
                this.limpiarTipoTransaccion();
              }

              console.log(result)
              this.ListRegistroPagoCupoTD = result.datos;
              const PagoMinimo = result?.pago?.[0]?.column3 ?? 0;;
              const SaldoAhorroCM = result?.estado?.saldoAhorro ?? 0;
              const PagoCuotaManejo = result?.pago?.[0]?.column4 ?? 0;

              if (this.ListRegistroPagoCupoTD?.length > 0) {
                const ultimoRegistro = this.ListRegistroPagoCupoTD[this.ListRegistroPagoCupoTD.length - 1];
                this.CupoPagoTotal = ultimoRegistro.curEfectivo + PagoCuotaManejo;

                // Quitar fila totalizadora
                this.ListRegistroPagoCupoTD.pop();

                // Intereses manejo + vencidos + deducibles + mora
                const valorRediferir = this.ListRegistroPagoCupoTD.reduce((total, item) => {
                  return total +
                    (item.curIntVencidos || 0) +
                    (item.deducibles || 0) +
                    (item.curIntMora || 0);
                }, 0)
                  + PagoCuotaManejo;

                this.formPagoCupoTD.get('valorRediferir')?.setValue(valorRediferir);
              }
              this.formPagoCupoTD.get('valorPagoTotal')?.setValue(this.CupoPagoTotal);
              this.formPagoCupoTD.get('valorPagoMinimo')?.setValue(PagoMinimo);
              this.formPagoCupoTD.get('valorCuotaManejo')?.setValue(PagoCuotaManejo);
              this.formPagoCupoTD.get('valorSaldoAhorroCM')?.setValue(SaldoAhorroCM);
              this.loading.hide();
            }, error: (err) => {
              this.loading.hide();
              this.limpiarcamposCupo(); //Limpieza tab cupo
              this.formTransaccion.get('idTransaccion')?.reset(''); //Limpieza operación
              this.limpiarTipoTransaccion();
              this.notif.onDanger('Error', 'No se pudo obtener datos del pago.');
            }
          });

      }, 200);
    } catch (error) {
      this.loading.hide();
      this.limpiarcamposCupo(); //Limpieza tab cupo
      this.notif.onWarning('Error', 'No se pudo obtener datos del pago.');
    }
  }

  setearValorAutomaticoCupos() {
    const tipoPago = this.formPagoCupoTD.get('tipoPago')?.value;

    switch (tipoPago) {
      case 'PagoRediferir':
        this.TotalEfectivo = Number(this.formPagoCupoTD.get('valorRediferir')?.value || 0);
        break;

      case 'PagoMinimo':
        this.TotalEfectivo = Number(this.formPagoCupoTD.get('valorPagoMinimo')?.value || 0);
        break;

      case 'PagoTotal':
        this.TotalEfectivo = Number(this.formPagoCupoTD.get('valorPagoTotal')?.value || 0);
        break;
    }
    this.recalcularSaldoTotal();
  }

  limpiarcamposCupo() {
    this.ListRegistroPagoCupoTD = [];
    this.limpiarFormPagoCupo();
  }

  async capturarTipoGravamen() {
    const valorAvance = Number(this.formAvanceRota.get('valorAvance')?.value) || 0;

    if (valorAvance <= 0) {
      return;
    }

    if (!(await this.validarAvanceRotatorio())) {
      this.limpiarFormAvanceRotaParc();
      this.limpiarFormulario(2);
      return;
    }

    const tipoGravamen = Number(this.formAvanceRota.get('tipoGravamen')?.value);

    if (tipoGravamen <= 0) {

      this.formAvanceRota.patchValue({
        valorGravamen: 0
      });

      this.limpiarFormulario(2);
      return;
    }

    let porcentajeGravamen = this.IndicadorCodigo6;
    let valorGravamenC = 0;
    let valorDeducibleC = 0;

    this.limpiarFormulario(2);

    switch (tipoGravamen) {

      case 5: // Ambos
        porcentajeGravamen = porcentajeGravamen / 2;
        valorGravamenC = Math.round(valorAvance * porcentajeGravamen);
        break;

      case 10: // Cliente
        valorGravamenC = Math.round(valorAvance * porcentajeGravamen);
        break;

      case 15: // Entidad
        valorGravamenC = 0;
        break;

      case 20: // Ninguno
        valorGravamenC = 0;
        break;

      case 25: // Parámetros
        valorGravamenC = Math.round(valorAvance * porcentajeGravamen);
        break;
    }

    const idLinea = Number(this.formAvanceRota.get('idLinea')?.value);
    const idProducto = Number(this.formAvanceRota.get('idProducto')?.value);

    try {
      const resultado = await firstValueFrom(
        this.transaccionesCajaService.ObtenerDeduciblesCupo(idProducto, idLinea, valorAvance)
      );

      valorDeducibleC = Number(resultado) || 0;

    } catch (error) {
      valorDeducibleC = 0;
    }

    this.formAvanceRota.patchValue({
      valorGravamen: valorGravamenC,
      valorDeducibles: valorDeducibleC
    });

    this.TotalEfectivo = valorAvance - (valorGravamenC + valorDeducibleC);

    this.recalcularSaldoTotal();
  }

  async obtenerParamLineasCupo(): Promise<void> {
    try {
      this.loading.show();
      const resultado = await firstValueFrom(
        this.transaccionesCajaService.ObtenerParamLineasCupo()
      );
      this.loading.hide();
      this.ListParamCupoRota = resultado;
    } catch (err) {
      this.loading.hide();
      console.error('Error obtener parametros cupos rotatorios: ', err);
    }
  }

  obtenerDatosRotatorio() {
    const idCupo = this.IdCupoRotaSelected || 0;
    if (idCupo > 0) {
      this.loading.show();
      this.transaccionesCajaService
        .ObtenerDatosRotatorio(idCupo)
        .subscribe({
          next: (resultado: any) => {
            this.loading.hide();
            this.ListDataCupoRota = resultado;

            const validacion = this.validarDatosRotatorio(resultado);
            this.setearDatosRotatorio(resultado);

            if (!validacion.valido) {
              this.notif.onWarning('Advertencia', validacion.mensaje);
              this.limpiarFormAvanceRota(); //Limpieza tab cupo rota
              this.formTransaccion.get('idTransaccion')?.reset(''); //Limpieza operación
              this.limpiarTipoTransaccion();
            };
            return;
          },
          error: (err) => {
            this.loading.hide();
            console.error('Error obtener datos cupos rotatorios: ', err);
            this.limpiarFormAvanceRota(); //Limpieza tab cupo rota
            this.formTransaccion.get('idTransaccion')?.reset(''); //Limpieza operación
            this.limpiarTipoTransaccion();
          }
        });
    } else {
      this.loading.hide();
      this.notif.onWarning('Advertencia', 'La cuenta seleccionada, no tiene cupo.');
      this.limpiarFormAvanceRota(); //Limpieza tab cupo rota
      this.formTransaccion.get('idTransaccion')?.reset(''); //Limpieza operación
      this.limpiarTipoTransaccion();
    }

  }

  setearDatosRotatorio(datos: any) {
    const idCupo = this.IdCupoRotaSelected || 0;
    const idLinea = Number(datos.intLinea || 0);
    const idProducto = Number(datos.intProducto || 0);
    const cupoActual = Number(datos.curCupoActual || 0);
    const deudaActual = Number(datos.curDeudaActual || 0);
    const cupoDisponible = Number(cupoActual - deudaActual || 0);
    const interesVencido = Number(datos.curIntVcdos || 0);
    const interesMora = Number(datos.curTotIntMor || 0);
    const bloqueos = Number(datos.intBloqueos || 0);
    const diasMaxMor = Number(datos.intDiaMaxMor || 0);
    const maxCuoMor = Number(datos.intMaxCuoMor || 0);



    this.formAvanceRota.patchValue({
      idCupoRota: idCupo,
      valorCupoDisp: cupoDisponible,
      interesVencido: interesVencido,
      interesMora: interesMora,
      bloqueos: bloqueos,
      diasMaxMora: diasMaxMor,
      cuotasMoraOtr: maxCuoMor,
      tipoGravamen: 10,
      idLinea: idLinea,
      idProducto: idProducto
    });
  }

  validarDatosRotatorio(resultado: any): { valido: boolean, mensaje: string } {

    const parametros = this.obtenerParametrosLinea(resultado?.intLinea);

    if (!parametros) {
      return {
        valido: false,
        mensaje: 'No existen parámetros configurados para la línea.'
      };
    }

    const dtmDocumentacion = resultado?.dtmDocumentacion ? new Date(resultado.dtmDocumentacion) : null;
    const dtmVencimiento = resultado?.dtmVencimiento ? new Date(resultado.dtmVencimiento) : null;
    const intEstado = Number(resultado?.intEstado ?? 0);
    const curCupoActual = Number(resultado?.curCupoActual ?? 0);
    const curDeudaActual = Number(resultado?.curDeudaActual ?? 0);

    const {
      blnActualizarFecVcto,
      intPlazoRenovacion,
      intPlazoDocumentacion
    } = parametros;

    // Validar estado del rotatorio
    if (intEstado !== 5) {
      return {
        valido: false,
        mensaje: 'El estado actual del cupo no es válido para realizar el avance.'
      };
    }

    // Validar vencimiento del cupo
    if (blnActualizarFecVcto) {
      if (dtmVencimiento && (intPlazoRenovacion ?? 0) > 0) {
        const hoy = new Date();

        const diferenciaDias = Math.floor(
          (hoy.getTime() - dtmVencimiento.getTime()) /
          (1000 * 60 * 60 * 24)
        );

        if (diferenciaDias > 0) {
          return {
            valido: false,
            mensaje: `Fecha de vencimiento no válida, el cupo venció en ${formatDate(dtmVencimiento, 'yyyy/MM/dd', 'en-US')}.`
          };
        }
      }
    }

    // Validar vigencia de documentación
    if (intPlazoDocumentacion > 0) {
      if (dtmDocumentacion) {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        const fechaVencimiento = new Date(dtmDocumentacion);
        fechaVencimiento.setHours(0, 0, 0, 0);

        if (hoy > fechaVencimiento) {
          return {
            valido: false,
            mensaje: `Fecha de documentación no válida, la última actualización fue en ${formatDate(dtmDocumentacion, 'yyyy/MM/dd', 'en-US')}.`
          };
        }
      }
    }

    //Validar monto
    if ((curCupoActual ?? 0) > 0) {
      if ((curCupoActual - curDeudaActual) <= 0) {
        return {
          valido: false,
          mensaje: 'Cupo no tiene saldo disponible para avanzar.'
        };
      }

    }

    return {
      valido: true,
      mensaje: ''
    };
  }

  async validarAvanceRotatorio(): Promise<boolean> {
    const idCupo = this.IdCupoRotaSelected || 0;
    const valorAvance = Number(this.formAvanceRota.get('valorAvance')?.value) || 0;
    try {
      this.loading.show();

      const resultado = await firstValueFrom(
        this.transaccionesCajaService.ObtenerDatosRotatorio(idCupo)
      );

      const parametros = this.obtenerParametrosLinea(resultado?.intLinea);

      if (!parametros) {
        this.notif.onWarning('Advertencia', 'No existen parámetros configurados para la línea.');
        return false;
      }

      this.ListDataCupoRota = resultado;

      const curCupoActual = Number(resultado?.curCupoActual ?? 0);
      const curDeudaActual = Number(resultado?.curDeudaActual ?? 0);
      const cupoDisponible = curCupoActual - curDeudaActual;
      const curIntVcdos = Number(resultado?.curIntVcdos ?? 0);
      const curTotIntMor = Number(resultado?.curTotIntMor ?? 0);
      const intMaxCuoMor = Number(resultado?.intMaxCuoMor ?? 0);
      const nroBloqueos = Number(resultado?.intBloqueos ?? 0);

      const {
        blnPagarInteres,
        blnBloqueaMoraOtros,
        intBloqueos
      } = parametros;


      // Validar pago de intereses
      if (blnPagarInteres) {
        if (curIntVcdos > 0 || curTotIntMor > 0) {
          this.notif.onWarning('Advertencia', 'Debe ponerse al día con los intereses de mora y corrientes.');
          return false;
        }
      }
      // Validar pago mora otras obligaciones
      if (blnBloqueaMoraOtros) {
        if (intMaxCuoMor > 0) {
          this.notif.onWarning('Advertencia', 'Debe ponerse al día con la mora de otras obligaciones.');
          return false;
        }
      }

      // Validar bloqueos
      if ((intBloqueos ?? 0) > 0 && nroBloqueos >= intBloqueos) {
        this.notif.onWarning('Advertencia', `El cupo supera el límite de ${intBloqueos} bloqueos.`);
        return false;
      }


      if (valorAvance > cupoDisponible) {
        this.notif.onWarning('Advertencia', `El valor del avance no puede superar el cupo disponible ${this.formatearMoneda(cupoDisponible)}.`);
        return false;
      }

      return true;

    } catch (err) {
      console.error('Error obtener datos cupos rotatorios:', err);
      this.limpiarFormAvanceRota();
      this.formTransaccion.get('idTransaccion')?.reset('');
      this.limpiarTipoTransaccion();
      return false;
    } finally {
      this.loading.hide();
    }
  }

  private obtenerParametrosLinea(intLinea: number) {
    return this.ListParamCupoRota?.find(
      (x: any) => x.intLinea === intLinea
    );
  }

  //#endregion

  //#region "Tab Sarlaft"

  sarlaftCompleto(): boolean {
    return this.formSarlaft.valid;
  }

  buscarDocumentoSarlaft() {
    this.limpiarFormSarlaft();
    var documento = this.formSarlaft.get('numeroDocumento')?.value;

    if (!documento) {
      return;
    }

    //Buscar
    this.loading.show();
    this.transaccionesCajaService.ObtenerDatosTerceroSarlaft(documento.toString())
      .subscribe({
        next: (result: any) => {
          this.loading.hide();
          if (!result || result === 'null') {
            this.formSarlaft.reset();
            this.formSarlaft.get('numeroDocumento')?.setValue(documento);
            this.configurarCamposSarlaft(null);
            this.notif.onWarning('Advertencia', 'No se encontró documento.')
            return;
          } else {

            this.formSarlaft.patchValue({
              primerNombre: result.primerNombre,
              segundoNombre: result.segundoNombre,
              primerApellido: result.primerApellido,
              segundoApellido: result.segundoApellido,
              idTipoDocumento: result.idTipoDocumento,
              celular: result.celular,
              direccion: result.direccion
            });

            this.configurarCamposSarlaft(result.idRelacion);
          }
        }, error: (err) => {
          this.loading.hide();
          this.formSarlaft.reset();
          this.formSarlaft.get('numeroDocumento')?.setValue(documento);
          this.configurarCamposSarlaft(null);
          console.log('Error búsqueda por documento: ' + err);
          this.notif.onWarning('Advertencia', 'No se encontró documento.')
        }
      })
  }

  private configurarCamposSarlaft(idRelacion: number | null): void {

    // Primero habilitar todos
    Object.keys(this.formSarlaft.controls).forEach(control => {
      this.formSarlaft.get(control)?.enable({ emitEvent: false });
    });

    switch (idRelacion) {

      // Asociado
      case 10:
        this.formSarlaft.get('primerNombre')?.disable({ emitEvent: false });
        this.formSarlaft.get('segundoNombre')?.disable({ emitEvent: false });
        this.formSarlaft.get('primerApellido')?.disable({ emitEvent: false });
        this.formSarlaft.get('segundoApellido')?.disable({ emitEvent: false });
        // celular y direccion quedan habilitados
        break;

      // Menor
      case 5:
        this.formSarlaft.get('idTipoDocumento')?.disable({ emitEvent: false });
        this.formSarlaft.get('primerNombre')?.disable({ emitEvent: false });
        this.formSarlaft.get('segundoNombre')?.disable({ emitEvent: false });
        this.formSarlaft.get('primerApellido')?.disable({ emitEvent: false });
        this.formSarlaft.get('segundoApellido')?.disable({ emitEvent: false });
        // tipo documento, celular y direccion quedan habilitados
        break;

      // Tercero o no existe
      case 15:
      default:
        // todos habilitados
        break;
    }
  }

  //#endregion

  //#region "GUARDAR TRANSACCIONES"
  guardarTransaccion() {

    if (this.TotalSaldo <= 0) {
      this.notif.onWarning('Advertencia', 'El valor de la transacción debe ser mayor a cero.')
      return;
    }

    if (this.TotalEfectivo >= this.TopeOpeEfectivo && !this.sarlaftCompleto()) {
      if (!this.tabsHabilitados.includes(4)) {
        this.tabsHabilitados.push(4);
        this.activarSarlaftTab();
      }
      this.activarSarlaftTab();
      this.notif.onWarning('Advertencia', 'Debe diligenciar la información de SARLAFT para continuar con la transacción.'
      );
      return;
    }


    swal.fire({
      title: '',
      text: '',
      html: '¿Los datos de la transacción están correctos? <br> <strong>¿Desea continuar?</strong>',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Si',
      cancelButtonText: 'No',
      confirmButtonColor: 'rgb(13,165,80)',
      cancelButtonColor: 'rgb(160,0,87)',
      allowOutsideClick: false,
      allowEscapeKey: false
    }).then(async (results) => {
      if (results.value) { // correpondiente id de la tabla ERP_tblConfiguracionTransacciones
        if (this.TipoTransaccionSelected == 1) {
          this.guardarRecaudo();
        } else if (this.ProductoSeleccionado == 700) {
          this.guardarTesoreria();
        } else if (this.TipoTransaccionSelected == 5) {
          this.guardarPagoObligacion();
        } else if (this.TipoTransaccionSelected == 6) {
          this.OtraTransaccionCodigo = "16309"; //QUEMADO
          this.NaturalezaTransa = 1;
          this.OtraTransaccionIdTercero = this.TerceroSelected;
          if (await this.validarTransaccionPersonalizada()) {
            this.guardarTesoreria();
          }
        }
      }
    });

  }

  async guardarRecaudo() {
    const seleccionados = this.ListCarteraConvenio
      .filter((x: any) => x.selected);

    if (seleccionados.length === 0) {
      this.notif.onWarning('Advertencia', "Debe seleccionar al menos un registro.");
      return;
    }

    if (!this.validarSeleccionConsecutiva()) {
      this.notif.onWarning('Advertencia', "Debe seleccionar los registros en orden consecutivo, desde la primera fila.");
      return;
    }

    let autorizado = true;

    if (!this.validarMismoUsuario()) {
      autorizado = await this.validarGuardadoMismoUsuario();

      if (!autorizado) {
        return;
      }
    }

    this.loading.show();

    const recaudo = {
      usuario: this.UsuarioActual,
      tipo_recaudo: "Recaudo Externo",
      vendedor: this.IdUsuarioActual.toString(),
      observaciones: "recaudo sistema Coogranada",
      cuenta_bancaria: "5",
      prevision: seleccionados.map((x: any) => ({
        identificacion: x.identificacion,
        prima: x.prima,
        abonado: x.abonado,
        inicio_vigencia: x.inicio_vigencia,
        finaliza_vigencia: x.finaliza_vigencia,
        id_prima_prevision: x.id_prima_prevision,
        saldo: x.saldo,
        Descuento: x.Descuento ?? 0,
        selected: true,
        email: x.email,
        descripcion_covertura: x.descripcion_covertura
      }))
    };

    const transaccion = {
      idUsuario: this.IdUsuarioActual,
      idTransaccion: this.CodigoTransa,
      idOficina: this.IdOficinaActual,
      idTercero: this.TerceroSelected,
      valorEfectivo: this.TotalEfectivo ?? 0,
      oficinaActual: this.OficinaActual,
      comentario: "Convenio vivir Olivos automático ERP",
      idUsuarioAutoriza: this.IdUsuarioAutoriza,
      idTipoTransa: this.IdTransaTeso
    }

    const request = {
      Recaudo: recaudo,
      Transaccion: transaccion
    }

    this.transaccionesCajaService.RecaudarOlivos(request)
      .subscribe({
        next: (result: any) => {
          this.loading.hide();

          if (!result.exito) {
            console.log('error guardar transacción recaudo: ' + result.mensaje);
            this.notif.onDanger('Error', 'No se pudo realizar el proceso.');
            return;
          }

          this.pdfTransBase64 = result.pdfTransaccion;
          this.ListDataSarlaft = result.impresionValidadoraSarlaft;
          this.generarImpresion();
          this.limpiarFormulario(2);
          this.generarImpresion();
          this.ListCarteraConvenio = [];

          this.TotalSaldo = 0;
          this.TotalCheque = 0;
          this.TotalEfectivo = 0;
          this.activarTransaTab();
          this.notif.onSuccess('Exitoso', 'La transacción ' + result.transaccion + ' se guardó correctamente.');
          this.limpiarFormulario(1);
          this.imprimirValidadoraTransa(result);

        }, error: (err) => {
          this.loading.hide();
          console.log('error guardar transacción recaudo: ' + err);
          this.notif.onDanger('Error', 'No se pudo realizar el proceso.');
          this.limpiarFormulario(1);
        }
      });
  }

  async guardarTesoreria() {
    if (!this.validarTransaccionTesoreria()) {
      return;
    }

    if (this.NaturalezaTransa == -1) {
      if (!this.validarTransaccionChequeConsigna()) {
        return;
      }
    }

    if (this.NaturalezaTransa == 1) {
      if (!this.validarTransaccionChequeRetiro()) {
        return;
      }
    }


    let autorizado = true;

    if (!this.validarMismoUsuario()) {
      autorizado = await this.validarGuardadoMismoUsuario();

      if (!autorizado) {
        return;
      }
    }

    this.loading.show();

    var transaccion = {
      idUsuario: this.IdUsuarioActual,
      idTransaccion: this.OtraTransaccionCodigo,
      idOficina: this.IdOficinaActual,
      idOficinaDestino: this.IdOficinaActual,
      idTercero: this.OtraTransaccionIdTercero,
      valorEfectivo: Number(this.TotalEfectivo) || 0,
      valorCheque: Number(this.TotalCheque) || 0,
      oficinaActual: this.OficinaActual,
      cuenta: this.CuentaSelected,
      comentario: this.OtraTransaccionComentario,
      documento: this.OtraTransaccionDocumento,
      codigoDescr: this.OtraTransaccionCodigoDescrip,
      factura: this.OtraTransaccionFactura,
      idUsuarioAutoriza: this.IdUsuarioAutoriza,
      naturaleza: this.NaturalezaTransa,
      idConvenio: 0, // dejar en cero por defecto
      idPuc: 0, // dejar en cero por defecto
      valorChequeCambio: 0, // dejar en cero por defecto
      valorEfectivoCambio: 0, // dejar en cero por defecto
      idCupoRota: 0, // dejar en cero por defecto
      valorAvance: 0, // dejar en cero por defecto
      tipoGravamen: 0, // dejar en cero por defecto
      valorDeducibles: 0, // dejar en cero por defecto
      idCuenta: 0, // dejar en cero por defecto
      idTipoTransa: this.IdTransaTeso
    }

    this.ListChequesUltimo = this.ListCheques; // Se hace copia del objeto
    this.ListChequesRetUltimo = this.ListChequesRet; // Se hace copia del objeto

    var cheque = this.ListCheques.map(c => ({
      intBanco: c.idBanco,
      strCheque: c.numeroCheque,
      strCtaCorriente: c.cuentaCorriente,
      curValor: c.valorCheque,
      intRemesaTipo: c.idRemesa
    }));

    var chequeRet = this.ListChequesRet.map(c => ({
      strCodigo: c.cuentaBanco,
      strNombre: c.nombreBanco,
      strBeneficiario: c.beneficiario,
      curValor: c.valorCheque,
      intBanco: c.idBanco,
      lngCheque: c.numeroCheque,
      intNaturaleza: -1,
      strObservacion: ''
    }));

    var sarlaft = this.formSarlaft?.getRawValue();

    switch (String(this.OtraTransaccionCodigo)) {
      case "16343": //GIROS
        transaccion.idTercero = this.OtraTransaccionIdTerceroRec;
        transaccion.idOficinaDestino = this.OtraTransaccionIdOficinaD;
        break;
      case "16177": //RECAUDO EMPRESARIAL
        transaccion.idConvenio = this.OtraTransaccionConvenioRe;
        break;
      case "16262": //SUSTITUIR CHEQUE
        const cuentaBanco = Number(this.formSustituir.get('cuentaBanco')?.value);
        const nombreBanco = this.formSustituir.get('nombreBanco')?.value;
        const chequeActual = Number(this.formSustituir.get('chequeActual')?.value);
        const idBanco = Number(this.formSustituir.get('idBanco')?.value);
        const observacion = this.formSustituir.get('observaciones')?.value;
        transaccion.idPuc = Number(this.formSustituir.get('idBanco')?.value) || 0;
        transaccion.comentario = observacion

        chequeRet.push({
          strCodigo: cuentaBanco,
          strNombre: nombreBanco,
          strBeneficiario: this.OtraTransaccionBeneficiarioSust,
          curValor: this.OtraTransaccionValorChequeSust,
          intBanco: idBanco,
          lngCheque: chequeActual,
          intNaturaleza: 1,
          strObservacion: observacion
        });
        break;
      case "16076": //CAMBIAR CHEQUE INTERNO
        const cuentaBancoCI = Number(this.formCambCheInt.get('cuentaBanco')?.value);
        const nombreBancoCI = this.formCambCheInt.get('nombreBanco')?.value;
        const chequeActualCI = Number(this.formCambCheInt.get('chequeActual')?.value);
        const idBancoCI = Number(this.formCambCheInt.get('idBanco')?.value);
        const valorCI = this.formCambCheInt.get('valor')?.value;
        const beneficiarioCI = this.formCambCheInt.get('beneficiario')?.value;
        const observacionCI = this.formCambCheInt.get('observaciones')?.value;
        transaccion.idPuc = Number(this.formCambCheInt.get('idBanco')?.value) || 0;
        transaccion.comentario = observacionCI;

        chequeRet.push({
          strCodigo: cuentaBancoCI,
          strNombre: nombreBancoCI,
          strBeneficiario: beneficiarioCI,
          curValor: valorCI,
          intBanco: idBancoCI,
          lngCheque: chequeActualCI,
          intNaturaleza: 1,
          strObservacion: observacionCI
        });
        break;
      case "16077": //CAMBIAR CHEQUE EXTERNO
        transaccion.valorChequeCambio = Number(this.formCambCheExt.get('valorCheques')?.value);
        transaccion.naturaleza = -1;
        break;
      case "16287": //CAMBIAR EFECTIVO POR CHEQUE
        transaccion.naturaleza = 1;
        break;
      case "16410": //CAMBIAR EFECTIVO POR CHEQUE SIN GMF
        transaccion.naturaleza = 1;
        break;
      case "16309": //AVANCE CREDITO ROTATORIO
        transaccion.idCupoRota = Number(this.formAvanceRota.get('idCupoRota')?.value);
        transaccion.valorAvance = Number(this.formAvanceRota.get('valorAvance')?.value);
        transaccion.tipoGravamen = Number(this.formAvanceRota.get('tipoGravamen')?.value);
        transaccion.valorDeducibles = Number(this.formAvanceRota.get('valorDeducibles')?.value);
        transaccion.idCuenta = Number(this.IdCuentaSelected);
        break;
    }



    this.transaccionesCajaService.GuardarTransaccion(transaccion, cheque, chequeRet, sarlaft).subscribe(
      result => {
        this.loading.hide();

        this.pdfTransBase64 = result.pdfTransaccion;
        this.ListDataSarlaft = result.impresionValidadoraSarlaft;
        this.generarImpresion();

        this.activarTransaTab(); //volver al tab
        this.notif.onSuccess('Exitoso', 'La transacción ' + result.transaccion + ' se guardó correctamente.');
        this.limpiarFormulario(2); //Limpieza campos efectivo total
        this.limpiarFormulario(1); //Limpieza general
        this.limpiarcamposOtraTransaDocNom(0); //Limpieza tab tesoreria
        this.limpiarcamposCheque(0); //Limpieza tab cheque
        this.limpiarcamposChequeRet(0);//Limpieza tab cheque retiros
        this.imprimirValidadoraTransa(result);
      },
      error => {
        this.loading.hide();
        let mensaje = error.mensaje;
        this.notif.onWarning('Advertencia', mensaje);
      }
    );
  }

  async guardarPagoObligacion() {
    var TipoPago = this.formPagoCupoTD.get('tipoPago')?.value;
    const ValorPagoMinimo = Number(this.formPagoCupoTD.get('valorPagoMinimo')?.value);
    const valorCuotaManejo = Number(this.formPagoCupoTD.get('valorCuotaManejo')?.value);
    const valorPagoTotal = Number(this.formPagoCupoTD.get('valorPagoTotal')?.value);
    const valorRediferir = Number(this.formPagoCupoTD.get('valorRediferir')?.value);
    const valorSaldoAhorroCM = Number(this.formPagoCupoTD.get('valorSaldoAhorroCM')?.value);

    if (this.TotalEfectivo > valorPagoTotal) {
      this.notif.onWarning('Advertencia', 'El valor ingresado no puede superar el pago total.');
      return;
    } else if (this.TotalEfectivo < valorCuotaManejo) {
      this.notif.onWarning('Advertencia', 'El valor de la transacción debe cubrir el pago de la cuota de manejo.');
      return;
    } else if (TipoPago == 'PagoMinimo' && this.TotalEfectivo == valorRediferir) {
      this.notif.onWarning('Advertencia', 'El valor ingresado coincide con el pago rediferir, seleccione la opción que corresponde.');
      return;
    } else if (TipoPago == 'PagoMinimo' && this.TotalEfectivo == valorPagoTotal) {
      this.notif.onWarning('Advertencia', 'El valor ingresado coincide con el pago total, seleccione la opción que corresponde.');
      return;
    } else if (TipoPago == 'PagoMinimo' && this.TotalEfectivo == ValorPagoMinimo) {
      TipoPago = 'pagoMinimo';
    } else if (TipoPago == 'PagoMinimo' && this.TotalEfectivo > ValorPagoMinimo) {
      TipoPago = 'pagoMayor';
    } else if (TipoPago == 'PagoMinimo' && this.TotalEfectivo < ValorPagoMinimo) {
      TipoPago = 'pagoMenor';
    }

    this.loading.show();

    const transaccion = {
      idUsuario: this.IdUsuarioActual,
      idTransaccion: this.CodigoTransa,
      idOficina: this.IdOficinaActual,
      idTercero: this.TerceroSelected,
      idCuenta: this.IdCuentaSelected,
      valorEfectivo: this.TotalEfectivo ?? 0,
      tipoPago: TipoPago,
      idUsuarioAutoriza: this.IdUsuarioAutoriza,
      valorCuotaManejo: valorCuotaManejo,
      valorSaldoAhorroCM: valorSaldoAhorroCM,
      oficinaActual: this.OficinaActual,
      idTipoTransa: this.IdTransaPreli
    }

    const sarlaft = this.formSarlaft?.getRawValue();

    const request = {
      Registros: this.ListRegistroPagoCupoTD,
      Transaccion: transaccion,
      sarlaft: sarlaft
    }


    this.transaccionesCajaService.GuardarTransaccionPagoObligacion(request).subscribe(
      result => {
        this.pdfTransBase64 = result.pdfTransaccion;
        this.ListDataSarlaft = result.impresionValidadoraSarlaft;
        this.generarImpresion();

        this.activarTransaTab(); //volver al tab
        this.loading.hide();
        this.notif.onSuccess('Exitoso', 'La transacción ' + result.transaccion + ' se guardó correctamente.');
        this.limpiarFormulario(2); //Limpieza campos efectivo total
        this.limpiarFormulario(1); //Limpieza general
        this.limpiarcamposOtraTransaDocNom(0); //Limpieza tab tesoreria
        this.limpiarcamposCheque(0); //Limpieza tab cheque
        this.limpiarcamposChequeRet(0);//Limpieza tab cheque retiros
        this.imprimirValidadoraTransa(result);
      },
      error => {
        this.loading.hide();
        let mensaje = error.mensaje;
        this.loading.hide();
        this.notif.onWarning('Advertencia', mensaje);
      }
    );
  }

  //#endregion

  //#region "Validaciones"
  async validarGuardadoMismoUsuario(): Promise<boolean> {
    const result = await swal.fire({
      title: 'Autorización requerida',
      html: `
            <form autocomplete="off">
            <p>La transacción involucra el usuario actual, se requiere autorización para guardar.</>
            <input type="text" id="usuarioAutMU" class="swal2-input" placeholder="Usuario" autocomplete="off">
            <input type="password" id="claveAutMU" class="swal2-input" placeholder="Clave" autocomplete="new-password">
            </form>
            `,
      confirmButtonText: 'Validar',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonColor: 'rgb(13,165,80)',
      cancelButtonColor: 'rgb(160,0,87)',
      allowOutsideClick: false,
      allowEscapeKey: false,

      preConfirm: async () => {
        const usuario = (document.getElementById('usuarioAutMU') as HTMLInputElement).value;
        const clave = (document.getElementById('claveAutMU') as HTMLInputElement).value;
        const claveEncriptada = btoa(btoa(clave)).toString();;

        try {
          this.loading.show();
          const token = await this.recaptcha.execute('login');
          const response: any = await lastValueFrom(
            this.loginService.userAuthentication({
              Usuario: usuario,
              clave: claveEncriptada,
              RecaptchaToken: token
            })
          );

          if (response?.ObjAlertasDto?.tipoAlerta === 'Error') {
            this.loading.hide();
            swal.showValidationMessage(response.ObjAlertasDto.mensaje);
            return false;
          }

          const response1: any = await lastValueFrom(
            this.transaccionesCajaService.ValidarAutorizaNovedad(usuario, this.IdAutorizaMismoUsuario)
          );

          this.loading.hide();
          if (response1?.ObjAlertasDto?.tipoAlerta === 'Error') {
            swal.showValidationMessage("Usuario no autorizado para guardar transacción.");
            return false;
          } else if (response1.resultado === false) {
            swal.showValidationMessage("Usuario no autorizado para guardar transacción.");
            return false;
          }

          this.IdUsuarioAutoriza = response1.codigoUsuario;
          this.loading.hide();
          return true;

        } catch (err: any) {
          this.loading.hide();
          swal.showValidationMessage(err?.mensaje || 'Error de autenticación.');
          return false;
        }
      }
    });

    return result.isConfirmed && result.value == true;
  }

  validarMismoUsuario(): boolean {

    const actual = this.DocumentoUsActual;

    const documentos = [
      this.OtraTransaccionDocumento,
      this.OtraTransaccionDocumentoRec,
      this.DocumentoSelected
    ].filter(d => d);

    const coincide = documentos.some(d => d === actual);

    if (coincide) {
      return false;
    }
    return true;
  }

  validarTransaccionTesoreria(): boolean {

    if (this.OtraTransaccionCodigo == null || this.OtraTransaccionCodigo == "") {
      this.notif.onWarning('Advertencia', 'Transacción no válida.');
      return false;
    }

    if (this.OtraTransaccionIdTercero == null || this.OtraTransaccionIdTercero == "") {
      this.notif.onWarning('Advertencia', 'Documento no válido.');
      return false;
    }


    switch (String(this.OtraTransaccionCodigo)) {
      case "16343": // GIROS
        if (this.OtraTransaccionIdTercero === this.OtraTransaccionIdTerceroRec) {
          this.notif.onWarning('Advertencia', 'Documento de quien envía y recibe debe ser diferente.');
          return false;
        }

        if (String(this.OtraTransaccionIdTerceroRec) === "0" || String(this.OtraTransaccionIdTerceroRec) === "") {
          this.notif.onWarning('Advertencia', 'Documento de quien recibe es obligatorio.');
          return false;
        }

        if (String(this.OtraTransaccionIdOficinaD) === "0" || String(this.OtraTransaccionIdOficinaD) === "") {
          this.notif.onWarning('Advertencia', 'Oficina donde se recibirá el giro es obligatoria.');
          return false;
        }
        break;
      case "16177": // RECAUDO EMPRESARIAL
        if (String(this.OtraTransaccionConvenioRe) === "0" || String(this.OtraTransaccionConvenioRe) === "") {
          this.notif.onWarning('Advertencia', 'Convenio es obligatorio.');
          return false;
        }
        break;
      case "16262": // SUSTITUIR CHEQUES
        const idPuc = this.formSustituir.get('idBanco')?.value;
        const chequeActual = this.formSustituir.get('chequeActual')?.value;
        const nombreBanco = this.formSustituir.get('nombreBanco')?.value.trim();
        const observaciones = this.formSustituir.get('observaciones')?.value.trim();

        if (Number(idPuc) <= 0) {
          this.notif.onWarning('Advertencia', 'Debe buscar un banco de origen válido.');
          return false;
        }

        if (Number(chequeActual) <= 0) {
          this.notif.onWarning('Advertencia', 'El cheque actual es obligatorio.');
          return false;
        }

        if (String(nombreBanco) === "") {
          this.notif.onWarning('Advertencia', 'El banco de origen es obligatorio.');
          return false;
        }

        if (String(observaciones) === "") {
          this.notif.onWarning('Advertencia', 'El campo observaciones es obligatorio.');
          return false;
        }
        break;
      case "16077": // CAMBIO CHEQUE EXTERNO
        const valorRelacionCh = this.formCambCheExt.get('valorCheques')?.value;
        const valorGMF = this.formCambCheExt.get('valorGMF')?.value;

        if (Number(valorRelacionCh) <= 0) {
          this.notif.onWarning('Advertencia', 'Transacción debe ser mayor a cero.');
          return false;
        }

        if (Number(valorGMF) <= 0) {
          this.notif.onWarning('Advertencia', 'El valor del GMF no es válido.');
          return false;
        }

        if (!this.validarTransaccionChequeConsigna(true)) {
          return false;
        }

        break;

      case "16287": // CAMBIO EFECTIVO POR CHEQUE
        const valorEfectivoCambEfeChe = this.formCambEfeChe.get('valorEfectivo')?.value;
        const valorGMFCambEfeChe = this.formCambEfeChe.get('valorGMF')?.value;
        const valorRealCambEfeChe = Number(valorEfectivoCambEfeChe) - Number(valorGMFCambEfeChe)
        if (Number(valorGMFCambEfeChe) <= 0) {
          this.notif.onWarning('Advertencia', 'El valor del GMF no es válido.');
          return false;
        }

        if (valorRealCambEfeChe !== this.TotalChequesRet) {
          this.notif.onWarning('Advertencia', 'La suma de los cheques debe ser $ ' + valorRealCambEfeChe.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
          return false;
        }

        break;
      case "16410": // CAMBIO EFECTIVO POR CHEQUE SIN GMF
        const valorEfectivoCambEfeCheSG = this.formCambEfeChe.get('valorEfectivo')?.value;

        if (Number(valorEfectivoCambEfeCheSG) !== this.TotalChequesRet) {
          this.notif.onWarning('Advertencia', 'La suma de los cheques debe ser $ ' + Number(valorEfectivoCambEfeCheSG).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
          return false;
        }

        break;

    }

    return true;
  }

  validarTransaccionChequeConsigna(exigirCheque: boolean = false): boolean {

    if (!exigirCheque) {
      if (!this.TotalCheque || Number(this.TotalCheque) === 0) {
        return true;
      }
    }

    if (!this.ListCheques || this.ListCheques.length === 0) {
      this.notif.onWarning('Advertencia', 'Debe ingresar al menos un cheque.');
      return false;
    }

    if (!exigirCheque) {
      if (Number(this.TotalCheque) !== Number(this.TotalCheques)) {
        this.notif.onWarning('Advertencia', 'El valor en cheque debe coincidir con el total de cheques agregados.');
        return false;
      }
    } else {
      const valorRelacionCh = this.formCambCheExt.get('valorCheques')?.value;
      if (Number(valorRelacionCh) !== Number(this.TotalCheques)) {
        this.notif.onWarning('Advertencia', 'La suma de los cheques debe ser $ ' + valorRelacionCh.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '.');
        return false;
      }
    }



    return true;
  }

  validarTransaccionChequeRetiro(): boolean {

    if (!this.TotalCheque || Number(this.TotalCheque) === 0) {
      return true;
    }

    if (this.ListChequesRet.length === 0) {
      this.notif.onWarning('Advertencia', 'Debe emitir al menos un cheque.');
      return false;
    }

    if (Number(this.TotalCheque) !== Number(this.TotalChequesRet)) {
      this.notif.onWarning('Advertencia', 'El valor en cheque debe coincidir con el total de cheques emitidos.');
      return false;
    }

    return true;
  }

  async validarTransaccionPersonalizada(): Promise<boolean> {
    const tipoTransaccion = Number(this.TipoTransaccionSelected);

    switch (tipoTransaccion) {

      case 6: // Avance Rotatorio

        const valorAvance = Number(this.formAvanceRota.get('valorAvance')?.value || 0);
        const valorGravamen = Number(this.formAvanceRota.get('valorGravamen')?.value || 0);
        const valorDeducibles = Number(this.formAvanceRota.get('valorDeducibles')?.value || 0);

        const valorEfectivo = Number(this.TotalEfectivo || 0);
        const valorCheque = Number(this.TotalCheque || 0);

        const valorTotalOp =
          valorEfectivo +
          valorCheque +
          valorGravamen +
          valorDeducibles;

        if (String(this.TerceroSelected) === '0' || String(this.TerceroSelected) === '') {
          this.notif.onWarning('Advertencia', 'Documento del titular es obligatorio.');
          return false;
        }

        if (valorTotalOp !== valorAvance) {
          this.notif.onWarning('Advertencia', 'El valor de la transacción no puede ser diferente al valor del avance ' +
            this.formatearMoneda(valorAvance) + '.');
          return false;
        }

        break;
    }

    return true;
  }


  //#endregion 
  formatearMoneda(valor: number): string {
    const numero = Number(valor);
    if (!isNaN(numero)) {
      return numero.toLocaleString('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    }
    return numero.toString();
  }

  simularAbono() {
    const idCuenta = Number(this.IdCuentaSelected);
    const valorAbono = Number(this.formCartera.get('valorPago')?.value);
    this.transaccionesCajaService.SimularPagoCuota(idCuenta, valorAbono).subscribe({
      next: (response) => {
        if (Array.isArray(response) && response.length > 0 && response[0]) {
          const datos = response[0];

          this.formCartera.patchValue({
            interesMora: datos.mora,
            diferidos: datos.deducibles,
            interesCorriente: datos.intereses,
            capital: datos.capital,
            interesAnticipado: datos.anticipado
          });
        } else {
         this.notif.onWarning('Advertencia', 'No se pudo realiza la simulación el abono.');
          this.limpiarSimulacion();
        }
      },
      error: (error) => {
        this.notif.onWarning('Advertencia', 'No se pudo realiza la simulación el abono.');
        console.error('Error al simular abono:', error);
        this.limpiarSimulacion();
      }
    });
  }

  limpiarSimulacion() {
    this.formCartera.patchValue({
      interesMora: 0,
      diferidos: 0,
      interesCorriente: 0,
      capital: 0,
      interesAnticipado: 0
    });
  }

  CalcularCuota(){}
CalcularSimularPago(){}
onCuotaCheck(){}
onCancelacionCheck(){}
ValidarNumeroCuota(){}
puedeCalcular(){}
CambiarColor(){}

}

