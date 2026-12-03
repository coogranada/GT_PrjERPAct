// messages.ts

export const ERP_MESSAGES = {
    REGISTRO_NO_ENCONTRADO: 'No se encontró registro.',
    REGISTROS_NO_ENCONTRADOS: 'No se encontraron registros.',
    FORMATO_CUENTA_INVALIDO: 'La cuenta debe tener el formato 000-000-0000000-0.',
    FECHA_MAYOR_ACTUAL: 'La fecha no puede ser mayor a la fecha actual.',
    FECHA_MENOR_PERMITIDA: 'La fecha no puede ser menor al 01/01/2000.',
    FILTRO_DUPLICADO: 'Filtro seleccionado ya existe.',
    ACTUALIZACION_DEMORADA: 'Asociado no se ha actualizado en los últimos 6 meses.',
    CUENTA_REQUERIDA: 'Debe buscar una cuenta para realizar esta operación.',
    ASESORIA_REQUERIDA: 'Debe buscar una asesoria para realizar esta operación.',
    CAMBIO_EXITOSO: 'El cambio de {0} se realizó correctamente.',
    CAMBIO_NO_EXITOSO: 'El cambio de {0} no se realizó correctamente.',
    ACTUALIZACION_NO_EXITOSA: 'El cambio de {0} no se realizó correctamente.',
    ACTUALIZACION_EXITOSA: 'La actualización de {0} se realizó correctamente.',
    PERSONA_VETADA_CONTACTO: 'Se encontraron coincidencias en la lista de <b>personas vetadas</b> por favor comuníquese con </b>',
    ASOCIADO_NO_ENCONTRADO: 'No se encontró el asociado.',
    ASESOR_EXT_NO_ENCONTRADO: 'No se encontró el asesor externo.',
    CONSULTA_CREDITOS_ASOCIADOS_ERROR: 'No fue posible consultar los créditos asociados.',
    CAMPOS_REQUERIDOS: 'Debe seleccionar campos.',
    ERROR_INESPERADO: 'Ha ocurrido un error inesperado.',
    CUENTA_ESTADO_NO_VALIDO: 'Cuenta no se puede editar, estado no válido.',
    GARANTIA_NO_CUBRE_CREDITO: 'Garantía no cubre el valor del crédito.',
    VALOR_INGRESADO_FORMATO_INCORRECTO: 'El valor ingresado no tiene el formato correcto.',
    FCHA_MAYOR_A_ACTUAL: 'La fecha final no puede ser mayor a la fecha actual.',
    FECHA_FINAL_MAYOR_A_INICIAL:'La fecha final debe ser mayor o igual a la fecha inicial.',
    FECHA_INICIAL_MENOR_A_FINAL: 'La fecha inicial debe ser menor o igual a la fecha final.',
    FECHA_FINAL_OBLIGATORIA: 'La fecha final es obligatoria.',
    FECHA_INICIAL_OBLIGATORIA: 'La fecha inicial es obligatoria.',
    CREDITO_EN_MORA: 'No se puede realizar esta operación, crédito en mora.',
};

export const ERP_TOAST = {
    WARNING: 'Advertencia',
    ERROR: 'Error',
    SUCCESS: 'Exitoso'
};