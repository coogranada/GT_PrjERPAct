export interface ConsultaRadicadoDto {
  idAsesoria: number;
  idRadicado?: number | null;
  idTercero: number;
  idOficinaAsociado: number;
  oficinaAsociado: string;
  idRelacion: number;
  relacion: string;
  idTipoDocumento: number;
  documento: string;
  primerNombre: string;
  segundoNombre: string | null;
  primerApellido: string;
  segundoApellido: string | null;
  idEstado: number;
  estado: string;
  fechaMatricula: string;
  idLinea: number;
  idOficinaAsesoria: number;
  oficinaAsesoria: string;
}


