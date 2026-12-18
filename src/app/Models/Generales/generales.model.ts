export interface TiposDocumentoResponse {
    Clase: number;
    Descripcion: string;
}

export interface AsociadoResponse {
    IdTipoDocumento: number;
    NumeroDocumento: string;
    PrimerApellido: string;
    SegundoApellido: string;
    PrimerNombre: string;
    SegundoNombre: string;
    IdOficina?: number;
    NombreOficina?: string;
    DescripcionRelacionTipo?: string;
}

export interface LogResponse {
    fechaModificacion: string;
    idAsesor: number;
    idCuenta: number;
    idJuridico: number;
    idLog: number;
    idModulo: number;
    idOficina: number;
    idOperacion: number;
    idTercero: number;
    idUsuarioErp: number;
    jsonDto: string;
    numeroDocumento: string;
}