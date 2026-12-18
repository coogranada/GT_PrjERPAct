export interface ConsultarCreditosGarantiasResponse {
    idTercero: number;
    numeroDocumento: string;
    nombreAsociado: string;
    idCuenta: number;
    idOficinaCuenta: number;
    idProducto: number;
    idConsecutivo: number;
    idDigito: number;
    cuenta: string;
    idLinea: number;
    linea: string;
    codigoNombreLinea: string;
    sigla: string | null;
    saldoDeuda: number;
    plazo: number;
    idEstado: number;
    estado: string;
    fechaApertura: string;
    fechaCancelacion: string | null;
    idGarantiaCredito: number | null;
    idTipoGarantia: number | null;
    esCreditoPadreCTD: boolean;
    cantidadCreditosHijos: number;
    saldoPadreCTD: number | null;
    saldoHijosCTD: number | null;
    cupoAprobadoCTD: number | null;
}

export interface GarantiaDisponible {
    consecutivo: number;
    matricula: string;
    tipo: string;
    respalda: number;
    cobertura: number;
    clase: string;
    cantidadCreditos: number;
    descripcion: string;
    fechaUltimoAvaluo: string | null;
    fechaMatricula: string | null;
    propietariosGarantia: string;
}

export interface GarantiaAsignada {
    consecutivo: number;
    matricula: string;
    tipo: string;
    respalda: number;
    cobertura: number;
    totalDeuda: number;
    clase: string;
    cantidadCreditos: number;
    idTercero: number;
    descripcion: string;
    fechaUltimoAvaluo: string | null;
    fechaMatricula: string | null;
    propietariosGarantia: string;
}

export interface GarantiaMatricular {
  idGarantia: number;
  tipo: string;
  valor: number;
}

export interface MatricularGarantiasRequest {
  idTercero: number;
  idUsuario: number;
  garantias: GarantiaMatricular[];
}

export interface LiberarGarantiaRequest {
  idTercero: number;
  idGarantia: number;
  tipo: string;
  idUsuario: number;
}

export interface LiberarGarantiasRequest {
  idTercero: number;
  idUsuario: number;
}

export interface GarantiaDisponibleVista extends GarantiaDisponible {
  idTerceroPropietario: number;
  numeroDocumentoPropietario: string;
  nombrePropietario: string;
}




// Administración de garantias

export type TipoGarantia = 'H' | 'P' | 'T';
export type ModoDistribucion = 'E' | 'P';
export type SeccionAdministracion =
  'propietarios' |
  'distribucion' |
  'relaciones' |
  'historial';

export interface GarantiaAdministracion {
  consecutivo: number;
  matricula: string;
  tipo: TipoGarantia;
  clase: string;
  descripcion: string;
  cobertura: number;
  fechaMatricula: string | null;
  fechaUltimoAvaluo: string | null;
  estado: string;
  modoDistribucion: ModoDistribucion;
}

export interface PropietarioGarantiaAdministracion {
  idTercero: number;
  numeroDocumento: string;
  nombreCompleto: string;
  porcentaje: number;
  valorAutorizado: number;
  valorUtilizado: number;
  valorDisponible: number;
  estado: 'Activo' | 'Retirado';
  fechaIngreso: string;
  seleccionado: boolean;
  nuevo: boolean;
}

export interface RelacionGarantiaCredito {
  idCuenta: number;
  cuenta: string;
  codigoNombreLinea: string;
  estado: string;
  saldoDeuda: number;
  fechaMatricula: string;
}

export interface HistorialGarantia {
  fecha: string;
  usuario: string;
  operacion: string;
  detalleAnterior: string;
  detalleActual: string;
}