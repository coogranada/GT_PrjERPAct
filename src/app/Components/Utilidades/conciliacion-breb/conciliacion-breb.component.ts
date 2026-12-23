import { Component, ElementRef, ViewChild } from '@angular/core';
import { StorageSecurity } from '../../../utils/storage-security.util';
import { OperacionesService } from '../../../Services/Maestros/operaciones.service';
import { ToastrService } from 'ngx-toastr';
import { ConfiguracionNotificacion } from '../../../../environments/config.noticaciones';

@Component({
  selector: 'app-conciliacion-breb',
  templateUrl: './conciliacion-breb.component.html',
  styleUrl: './conciliacion-breb.component.css',
  standalone: false,
  providers: [OperacionesService]
  
})
export class ConciliacionBrebComponent {

  @ViewChild('InputTxt', { static: false }) InputTxt!: ElementRef;
  
  private CodModulo = 97;

  public valueSelected: string = '';
  public resultOperaciones: any;

  vblePanelDatos: boolean = false;
  isDisabled: boolean = false;

  fileName: string = 'No ha seleccionado ningún archivo';
  fileName1: string = 'No ha seleccionado ningún archivo';
  fileName2: string = 'No ha seleccionado ningún archivo';
  step = 0;
  

  toggleDisable() {
    this.isDisabled = !this.isDisabled;
  }

constructor(
  private operacionesService: OperacionesService,
  private notif: ToastrService,
){
  
}

ngOnInit() {

}

  Operaciones() {
    const DatosUsuario = StorageSecurity.getData() || {};
    const arrayExample = [{
      'IdModulo': this.CodModulo,
      'IdUsuario': DatosUsuario.IdUsuario,
      'IdOperaciones': '',
      'IdOperacionesPerfil': '',
      'IdPerfil': DatosUsuario.idPerfilUsuario
    }];
    this.operacionesService.OperacionesPermitidas(JSON.stringify(arrayExample[0])).subscribe(
      result => {
        this.resultOperaciones = result;
      },
      error => {
        const errorMessage = <any>error;
        console.log(errorMessage);
      }
    );
  }

  opcionSelected(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.valueSelected = selectElement.value;
    this.vblePanelDatos = false;

    if (this.valueSelected == '90' && this.isDisabled) {
      this.toggleDisable();
    }

    
  }

  file: any;
  fileChanged(e: any) {
    try {
      let file = e.target.files[0];
      let reader = new FileReader();

      if (file) {
        this.fileName = file.name;

        if (!this.fileName.toUpperCase().endsWith('.TXT')) {
          this.LimpiarArchivoTxt();
          this.notif.warning(
            'Advertencia',
            'El archivo no tiene la extensión correcta.',
            ConfiguracionNotificacion.configRightTop
          );
        } else {
          reader.onloadend = () => this.printFileContentsTxt(reader.result);
          reader.readAsText(file);
        }
      } else {
        this.LimpiarArchivoTxt();
      }
    } catch {
      this.LimpiarArchivoTxt();
    }
  }

  LimpiarArchivoTxt() {
    this.InputTxt!.nativeElement.value = '';
    this.fileName = 'No ha seleccionado ningún archivo';
    // this.fechaIdentificadaComCont = '';
    // this.fechaIdentificadaComContStr = '';
  }

  arrayBreb: any[] = [];
  printFileContentsTxt(contents: any) {
    try {
      // Separar el archivo por líneas
      let lines = contents.split(/\r?\n/);
      let arr = [];
      // Recorrer todas las líneas
      for (let i of lines) {
        if (i.trim() !== '') {
          // Separar las columnas por punto y coma
          arr.push(i.split(';'));
        }
      }
      // Validar que existan registros
      if (arr.length === 0) {
        this.notif.warning(
          'Advertencia',
          'El archivo TXT no contiene registros.',
          ConfiguracionNotificacion.configRightTop
        );
        return;
      }
      // Guardar todos los registros
      this.arrayBreb = arr;
      console.log('Registros TXT:', this.arrayBreb);
      console.log('Cantidad de registros:', this.arrayBreb.length);
      this.notif.success(
        'Exitoso',
        'Archivo TXT leído correctamente.',
        ConfiguracionNotificacion.configRightTop
      );
    } catch (error) {
      console.error('Error al procesar TXT:', error);
      this.notif.warning(
        'Advertencia',
        'El archivo tiene problemas de estructura.',
        ConfiguracionNotificacion.configRightTop
      );
    }
  }


 


  

}
