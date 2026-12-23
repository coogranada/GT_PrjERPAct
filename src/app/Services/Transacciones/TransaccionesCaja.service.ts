import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { EnvironmentService } from '../Enviroment/enviroment.service';
import { Observable, of } from 'rxjs';

@Injectable({
    providedIn: 'root'
})



export class TransaccionesCajaService {
    private url: string = "";
    private urlCoreRoute: string = "";
    private urlCoreRouteConv: string = "";
    private urlFramewRoute: string = "";



    constructor(private _http: HttpClient, private environment: EnvironmentService) {
        this.urlCoreRoute = this.environment.UrlCore + '/api/TransaccionesCaja';
        this.urlCoreRouteConv = this.environment.UrlCore + '/api/TransaccionesConvenios';
        this.urlFramewRoute = this.environment.Url;
    }


    ObtenerListaCatProductos(): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerListaCatProductos`;
        return this._http.get<any>(this.url);
    }

    BuscarProductosTransa(codProducto: number, Documento: string, Tipo: number): Observable<any> {
        if (codProducto === 4) {
            return this.ObtenerProductoAporteTransa(Documento);
        } else if (codProducto === 1 || codProducto === 2 || codProducto === 3) {
            return this.ObtenerProductosAhorroTransa(Documento, Tipo);
        } else if (codProducto === 9) {
            return this.ObtenerProductoSeguroTransa(Documento);
        } else if (codProducto === 10) {
            return this.ObtenerProductosCarteraTransa(Documento);
        } else if (codProducto === 11) {
            return this.ObtenerProductosConveniosTransa(Documento);
        } else {
            return of([]);
        }
    }


    ObtenerProductosAhorroTransa(Documento: string, Tipo: number): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerProductosAhorroTransa?Documento=` + Documento + `&Tipo=` + Tipo;
        return this._http.get<any>(this.url);
    }

    ObtenerProductoAporteTransa(Documento: string): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerProductoAporteTransa?Documento=` + Documento;
        return this._http.get<any>(this.url);
    }

    ObtenerProductosCarteraTransa(Documento: string): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerProductosCarteraTransa?Documento=` + Documento;
        return this._http.get<any>(this.url);
    }

    ObtenerProductoSeguroTransa(Documento: string): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerProductoSeguroTransa?Documento=` + Documento;
        return this._http.get<any>(this.url);
    }

    ObtenerProductosConveniosTransa(Documento: string): Observable<any> {
        this.url = `${this.urlCoreRouteConv}/ObtenerResumenContrato?Documento=` + Documento;
        return this._http.get<any>(this.url);
    }

    ObtenerEncabezadoTransa(Documento: string, IdOficina: number): Observable<any> {
        const params = {
            Documento: Documento,
            IdOficina: IdOficina
        };

        return this._http.get<any>(
            `${this.urlCoreRoute}/ObtenerEncabezadoTransa`,
            { params }
        );
    }

    ObtenerEncabezadoNombreTransa(Nombre: string, IdOficina: number): Observable<any> {
        const params = {
            Nombre: Nombre,
            IdOficina: IdOficina
        };

        return this._http.get<any>(
            `${this.urlCoreRoute}/ObtenerEncabezadoNombreTransa`,
            { params }
        );
    }

    RecaudarOlivos(Solicitud: any): Observable<any> {
        this.url = `${this.urlCoreRouteConv}/RecaudarOlivos`;
        return this._http.post<any>(this.url, Solicitud);
    }

    GenerarPDFTransaccion(data: any): Observable<any> {
        this.url = `${this.urlCoreRoute}/GenerarPDFTransaccion`;
        return this._http.post<any>(this.url, data);
    }

    ObtenerTransaccionxPerfil(IdPerfil: any): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerTransaccionxPerfil`;
        return this._http.post<any>(this.url, IdPerfil);
    }

    ObtenerAutorizadosTransa(IdCuenta: number): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerAutorizados?lngCuenta=` + IdCuenta;
        return this._http.get<any>(this.url);
    }

    ValidarEstadoTaquilla(IdOficina: number, IdUsuario: number): Observable<any> {
        const params = {
            IdOficina: IdOficina.toString(),
            IdUsuario: IdUsuario.toString()
        };

        return this._http.get<any>(
            `${this.urlCoreRoute}/ValidarEstadoTaquilla`,
            { params }
        );
    }

    ObtenerIndicadores(): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerIndicadores`;
        return this._http.get<any>(this.url);
    }

    ObtenerCuentaTesoreria(IdOficina: number): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerCuentaTesoreria?IdOficina=` + IdOficina;
        return this._http.get<any>(this.url);
    }

    ObtenerProductoCuentaTransa(IdOficina: string, IdProducto: string, Consecutivo: string, Digito: string, IdOficinaActual: string): Observable<any> {
        const params = {
            PstrIdOficina: IdOficina,
            PstrIdProducto: IdProducto,
            PstrIdConsecutivo: Consecutivo,
            PstrIdDigito: Digito,
            PstrOficinaActual: IdOficinaActual
        };

        return this._http.get<any>(
            `${this.urlCoreRoute}/ObtenerProductoCuentaTransa`,
            { params }
        );
    }

    ObtenerOtrasTransacciones(IdPerfil: any): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerOtrasTransacciones`;
        return this._http.post<any>(this.url, IdPerfil);
    }

    GuardarTransaccion(Solicitud: any, Cheque: any, ChequeRet: any, Sarlaft: any): Observable<any> {
        this.url = `${this.urlCoreRoute}/GuardarTransaccion`;

        const body = {
            transaccion: Solicitud,
            chequeDto: Cheque,
            chequeRetDto: ChequeRet,
            sarlaft: Sarlaft
        };

        return this._http.post<any>(this.url, body);
    }

    GuardarTransaccionPagoObligacion(Solicitud: any): Observable<any> {
        this.url = `${this.urlCoreRoute}/GuardarTransaccionPagoObligacion`;

        const body = {
            Data: Solicitud
        };

        return this._http.post<any>(this.url, body);
    }

    ValidarAutorizaNovedad(Usuario: string, IdNovedad: number): Observable<any> {
        const params = {
            Usuario: Usuario,
            IdNovedad: IdNovedad
        };

        return this._http.get<any>(
            `${this.urlCoreRoute}/ValidarAutorizaNovedad`,
            { params }
        );
    }

    ValidarCheque(IdBanco: number, Cheque: string): Observable<any> {
        const params = {
            IdBanco: IdBanco,
            Cheque: Cheque
        };

        return this._http.get<any>(
            `${this.urlCoreRoute}/ValidarCheque`,
            { params }
        );
    }

    ObtenerValidadora(IdUsuario: number): Observable<string> {
        this.url = `${this.urlCoreRoute}/ObtenerValidadora?IdUsuario=${IdUsuario}`;

        return this._http.get(this.url, {
            responseType: 'text'
        });
    }

    ObtenerListas(): Observable<any> {
        this.url = `${this.urlFramewRoute}/ObtenerListas`;
        return this._http.get<any>(this.url);
    }

    ObtenerRemesas(): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerRemesas`;
        return this._http.get<any>(this.url);
    }

    ObtenerConvenioRecaudo(IdConvenio: number, Nombre: string): Observable<any[]> {
        const url = `${this.urlCoreRoute}/ObtenerConvenioRecaudo`;

        const params = new HttpParams()
            .set('IdConvenio', IdConvenio)
            .set('Nombre', Nombre);

        return this._http.get<any[]>(url, { params });
    }

    ObtenerBancos(): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerBancos`;
        return this._http.get<any>(this.url);
    }

    ObtenerBancosPuc(): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerBancosPuc`;
        return this._http.get<any>(this.url);
    }

    ObtenerCuentasBancos(IdUsuario: number): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerCuentasBancos?IdUsuario=` + IdUsuario;
        return this._http.get<any>(this.url);
    }

    ValidarChequeEmitido(CuentaPuc: number, Cheque: number): Observable<any[]> {
        const url = `${this.urlCoreRoute}/ValidarChequeEmitido`;

        const params = new HttpParams()
            .set('CuentaPuc', CuentaPuc)
            .set('Cheque', Cheque);

        return this._http.get<any[]>(url, { params });
    }

    ObtenerChequeEmitido(IdPuc: number, Cheque: number): Observable<any[]> {
        const url = `${this.urlCoreRoute}/ObtenerChequeEmitido`;

        const params = new HttpParams()
            .set('IdPuc', IdPuc)
            .set('Cheque', Cheque);

        return this._http.get<any[]>(url, { params });
    }

    ObtenerReembolso(IdOficina: number): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerReembolso?IdOficina=` + IdOficina;
        return this._http.get<any>(this.url);
    }

    ObtenerPagoCuposTD(IdCuenta: number, Desembolso: number, Corte: number, Compra: number, IdOficina: number, IdProducto: number, Consecutivo: number): Observable<any> {
        const url = `${this.urlCoreRoute}/ObtenerPagoCuposTD`;
        const params = new HttpParams()
            .set('IdCuenta', IdCuenta)
            .set('Desembolso', Desembolso)
            .set('Corte', Corte)
            .set('Compra', Compra)
            .set('IdOficina', IdOficina)
            .set('IdProducto', IdProducto)
            .set('Consecutivo', Consecutivo);
        return this._http.get<any[]>(url, { params });
    }

    ObtenerParametrosCompania(): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerParametrosCompania`;
        return this._http.get<any>(this.url);
    }

    ObtenerDatosTerceroSarlaft(Documento: string): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerDatosTerceroSarlaft?Documento=` + Documento;
        return this._http.get<any>(this.url);
    }

    ObtenerTiposGMF(): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerTiposGMF`;
        return this._http.get<any>(this.url);
    }

    ObtenerParamLineasCupo(): Observable<any> {
        this.url = `${this.urlCoreRoute}/ObtenerParamLineasCupo`;
        return this._http.get<any>(this.url);
    }

    ObtenerDatosRotatorio(IdCupo: number): Observable<any> {
        const url = `${this.urlCoreRoute}/ObtenerDatosRotatorio?idCupo=` + IdCupo;
        return this._http.get<any[]>(url);
    }

    ObtenerDeduciblesCupo(idProducto: number, idLinea: number, valorEfectivo: number): Observable<any> {
        const url = `${this.urlCoreRoute}/ObtenerDeduciblesCupo`;
        const params = new HttpParams()
            .set('idProducto', idProducto)
            .set('idLinea', idLinea)
            .set('valorEfectivo', valorEfectivo)
        return this._http.get<any[]>(url, { params });
    }

    SimularPagoCuota(idCuenta: number, valorAbono: number): Observable<any> {
        const url = `${this.urlCoreRoute}/SimularPagoCuota`;
        const params = new HttpParams()
            .set('idCuenta', idCuenta)
            .set('valorAbono', valorAbono)
        return this._http.get<any[]>(url, { params });
    }

}