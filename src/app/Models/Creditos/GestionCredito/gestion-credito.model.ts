import { FormControl, FormGroup } from "@angular/forms"
import { FormaPagoEnum, GarantiaEnum, PeriodoPagoEnum, TipoSistemas } from "../../Productos/cartera/gestion-credito.enum";
import { CriterioBusquedaAsesoria } from "./gestion-credito-enum";
import { CANALES_CONTACTO } from "./gestion-credito-constants";


export interface AsesoriaEncabezadoForm {
    idOperacion: FormControl<number | null>;
    idOficinaAsociado: FormControl<number | null>;
    nombreOficinaAsociado: FormControl<string>;
    idAsesoria: FormControl<number | null>;
    tipoDocumento: FormControl<string>;
    numeroDocumento: FormControl<string>;
    nombreAsociado: FormControl<string>;
    criterioBusqueda: FormControl<CriterioBusquedaAsesoria>;
    busqueda: FormControl<string>;
    estado: FormControl<string>;
    relacion: FormControl<string>;
    idOficina: FormControl<number | null>;
    nombreOficina: FormControl<string>;
}

export interface NegociacionForm {
    idProducto: FormControl<number | null>;
    producto: FormControl<string>;
    idLinea: FormControl<number | null>;
    linea: FormControl<string>;
    sistema: FormControl<string>;
    selectSistema: FormControl<TipoSistemas | null>;
    idSistema: FormControl<TipoSistemas | null>;
    formaPago: FormControl<string>;
    selectFormaPago: FormControl<FormaPagoEnum | null>;
    idFormaPago: FormControl<FormaPagoEnum | null>;
    periodoCapital: FormControl<string>;
    selectPeriodoCapital: FormControl<PeriodoPagoEnum | null>;
    idPeriodoCapital: FormControl<PeriodoPagoEnum | null>;
    periodoInteres: FormControl<string>;
    selectPeriodoInteres: FormControl<PeriodoPagoEnum | null>;
    idPeriodoInteres: FormControl<PeriodoPagoEnum | null>;
    monto: FormControl<string>;
    plazo: FormControl<string>;
    periodoGracia: FormControl<string>;
    idGarantia: FormControl<GarantiaEnum | null>;
    garantia: FormControl<string>;
    selectGarantia: FormControl<GarantiaEnum | null>;
    idTipoGarantia: FormControl<number | null>;
    tipoGarantia: FormControl<string>;
    idAsesor: FormControl<number | null>;
    nombreAsesor: FormControl<string>;
    idAsesorExterno: FormControl<number | null>;
    nombreAsesorExterno: FormControl<string>;
    tasaPeriodica: FormControl<number | null>;
    tasaNominal: FormControl<number | null>;
    tasaEfectiva: FormControl<number | null>;
    indicador: FormControl<string>;
    puntos: FormControl<number | null>;
}

export type NombreControl = keyof NegociacionForm;
      
export interface ProductoCredito {
    idProducto: number;
    DescripcionProducto: string;
}

export interface LineaResponse {
    idLinea: number;
    linea: string;
    idProducto: number;
    sigla: string;
    tipoConfiguracionSistema: number;
    diasGracia: number | null;
}

export interface TiposGarantiasResponse {
    idTipoGarantia: number;
    tipoGarantia: string;
}

export interface CombinacionResponse {
  plazoMinimo: number;
  plazoMaximo: number;
  montoMinimo: number;
  montoMaximo: number;
  idGarantia: number;
  idFormaPago: number;
  idPeriodoPagoInteres: number;
  tasaEfectiva: number;
}

export interface FormaPagoResponse {
    IdFormaPago: number;
    DescripcionFormaPago: string;
}

export interface Asesor {
    Nombre: string;
    intAreaTipo: number;
    intIdAsesor: number;
    lngTercero: number;
}

export interface BuscarAsesorRequest {
    strCodigo: number | null;
    strNombre: string | null;
}

export interface BuscarAsesoriasResponse {
    idAsesoria: number;
    idTercero: number;
    documento: string;
    primerNombre: string;
    segundoNombre?: string;
    primerApellido: string;
    segundoApellido?: string;
    idEstado: number;
    estado: string;
    fechaMatricula: string;
    idLinea: number;
}

export interface BuscarAsesoriasResponseTabla {
    Asesoria: number;
    Documento: number;
    ['Nombre Asociado']: string;
    Estado: string;
    Fecha: Date;
    Linea: string;
}

// export interface ConsultarAsesoriaResponse {
//     idAsesoria: number;
//     idTercero: number;
//     idOficinaAsociado: number;
//     oficinaAsociado: string;
//     idRelacion: number;
//     relacion: string;
//     idTipoDocumento: number;
//     documento: string;
//     primerNombre: string;
//     segundoNombre: string;
//     primerApellido: string;
//     segundoApellido: string;
//     idEstado: number;
//     estado: string;
//     fechaMatricula: string;
//     idLinea: number;
//     idOficinaAsesoria: number;
//     oficinaAsesoria: string;
// }

export interface ConsultarAsesoriaResponse {
    idAsesoria: number;
    idEstado: number;
    estado: string;
    fechaMatricula: string;
    idLinea: number;
    idOficina: number;
    oficina: string;
    asociado: AsociadoAsesoria;
    negociacion: ConsultarNegociacionAsesoriaCreditoResponse;
    deducibles: DeduciblesResponse[];
    saldosVigentes: SaldosVigentesResponse[];
}

export interface AsociadoAsesoria {
    idTercero: number;
    idOficina: number;
    oficina: string;
    idRelacion: number;
    relacion: string;
    idTipoDocumento: number;
    documento: string;
    primerNombre: string;
    segundoNombre: string;
    primerApellido: string;
    segundoApellido: string;
    canalesContacto: number[];
}

export interface ConsultarNegociacionAsesoriaCreditoResponse {
    idProducto: number;
    producto: string;
    idLinea: number;
    linea: string;
    idSistema: number;
    sistema: string;
    idFormaPago: number;
    formaPago: string;
    idPeriodoCapital: number;
    periodoCapital: string;
    idPeriodoInteres: number;
    periodoInteres: string;
    monto: number;
    plazo: number;
    diasGracia: number;
    idGarantia: number;
    garantia: string;
    idTipoGarantia: number;
    tipoGarantia: string;
    idAsesor: number;
    primerNombreAsesor: string;
    segundoNombreAsesor: string;
    primerApellidoAsesor: string;
    segundoApellidoAsesor: string;
    idAsesorExterno: number;
    primerNombreAsesorExterno: string;
    segundoNombreAsesorExterno: string;
    primerApellidoAsesorExterno: string;
    segundoApellidoAsesorExterno: string;
    tasaPeriodica: number;
    tasaNominal: number;
    tasaEfectiva: number;
    idIndicador: number;
    siglaIndicador: string;
    indicador: string;
    puntos: number;
    cuota: number;
    tieneOtrosCobros: boolean;
}

export interface DeduciblesResponse {
    idProducto: number;
    idLinea: number;
    codigo: number;
    nombre: string;
    obliga: string;
    plazo: number;
    valor: number;
    cuota: number;
    esDiferidos: boolean;
    formula: string;
}

export interface SaldosVigentesResponse {
  intOficina: number;
  intProducto: number;
  lngConsecutivo: number;
  intDigito: number;

  curEfectivo: number;
  curIntVencidos: number;
  curIntMora: number;
  curCanje: number;

  saldoTotalDeuda: number; 

  lngRadicado: number;
  curCuota: number;

  intLinea: number;
  lngIdCuenta: number;
  seleccionado?: boolean;
}

export interface InfoAsociadoForm {
    idTipoDocumento: FormControl<number | null>;
    tipoDocumento: FormControl<string>;
    primerApellido: FormControl<string>;
    segundoApellido: FormControl<string>;
    primerNombre: FormControl<string>;
    segundoNombre: FormControl<string>;
    celular: FormControl<string>;
    correo: FormControl<string>;
    canalesContacto: FormGroup<CanalesContactoForm>;
    peso: FormControl<string>;
    talla: FormControl<string>;
}

export interface CanalesContactoForm {
    canalCorreo: FormControl<boolean>;
    canalMensajeTexto: FormControl<boolean>;
    canalWhatsapp: FormControl<boolean>;
    canalTelPersonal: FormControl<boolean>;
    canalTelCelular: FormControl<boolean>;
    canalVisita: FormControl<boolean>;
    canalNotificacion: FormControl<boolean>;
}

export interface CalcularCreditoRequest {
    numeroDocumento: string;
    idLinea: number;
    idSistema: TipoSistemas;
    idFormaPago: number;
    idPeriodoCapital: PeriodoPagoEnum;
    idPeriodoInteres: PeriodoPagoEnum;
    monto: number;
    plazo: number;
    idGarantia: GarantiaEnum;
    periodoGracia?: number;
}

export interface CalcularCreditoResponse {
    tasaEfectiva: number;
    tasaNominal: number;
    tasaPeriodica: number;
    idIndicador: number;
    indicador: string;
    puntosIndicador: number;
    tasaIndicador: number;
    cuota: number;
    deducibles: DeduciblesResponse[];
}

export interface PersonaParcial {
    idTipoDocumento: number;
    tipoDocumento: string;
    primerApellido: string;
    segundoApellido: string;
    primerNombre: string;
    segundoNombre: string;
    celular: string;
    correo: string;
}


export interface GuardarAsesoriaCreditoReq {
    idOficina: number;
    idAsesor: number;
    idAsesorExterno: number;
    idTipoGarantia: number;
    tieneOtrosCobros: boolean;
    calcularData: CalcularCreditoRequest;
    nuevaPersonaInfo?: PersonaParcial;
    saldosVigentesIdCuenta: number[];
    canalesContacto: number[];
}

export interface CanalesContactoResponse {
    idCanalContacto: number;
    idTercero: number;
}

export type AccionAsesoria = 'CREADA' | 'EDITADA' | 'ELIMINADA';

export interface AsesoriaEvento {
    idAsesoria: number; 
    asesoriaRequest?: GuardarAsesoriaCreditoReq;
    accion: AccionAsesoria;
}

type CanalesContactoType = typeof CANALES_CONTACTO[keyof typeof CANALES_CONTACTO];

export interface AsesoriaLog {
    idProducto: number;
    idLinea: number;
    sistema: string;
    periodoCapital: string;
    periodoInteres: string;
    formaPago: string;
    monto: string;
    plazo: number;
    periodoGracia: number;
    garantia: string;
    tipoGarantia: string;
    tasaPeriodica: string;
    tasaEfectiva: string;
    tasaNominal: string;
    indicador: string;
    puntos: string;
    valorPrestamo: string;
    deducciones: string;
    otrosCobros: string;
    saldoACancelar: string;
    desembolso: string;
    cuotaSinDeducibles: string;
    cuotaConDeducibles: string; 

    asesor: string;
    idAsesorExterno: number;
    asesorExterno: string;

    canalesContacto: CanalesContactoType[],
    peso?: number;
    talla?: number;
}

export interface LogGestionCreditoResponseDto {
  idAsesor: number;
  idOficina: number;
  oficina: string;
  idOperacion: number;
  operacion: string;
  nombreAsesor: string;
  fechaModificacion: string | Date;
  detalles?: string | null;
}


export interface ActualizarAsesoriaCreditoReq {
    idAsesoria: number;
    idOficina: number;
    idAsesor: number;
    idTipoGarantia: number;
    tieneOtrosCobros: boolean;
    calcularData: CalcularCreditoRequest;
    saldosVigentesIdCuenta: number[];
    canalesContacto: number[];
}

export interface CobroUnionCoop {
    tasa: number;
    tope: number;
}
