import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SolicitudesGestionesComponent } from '../Components/GestionesOperaciones/solicitudes-gestiones/solicitudes-gestiones.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxLoadingModule } from 'ngx-loading';
import { NguiAutoCompleteModule } from '@ngui/auto-complete';
import { TagInputModule } from 'ngx-chips';
import { TablaVirtualComponent } from '../Components/Tabla-virtual/tabla-virtual/tabla-virtual.component';
import { LoadingComponent } from '../Components/shared/loading/Components/shared/loading/loading/loading.component';
import { MonedaDirectivaDirective } from '../Components/shared/directives/moneda-directiva.directive';
import { SoloNumeroDirective } from '../Components/shared/directives/solo-numero.directive';
import { TableSkeletonComponent } from '../Components/shared/skeletons/table-skeleton/table-skeleton.component';
import { ToggleSegmentadoComponent } from '../Components/shared/toggle-segmentado/toggle-segmentado.component';
import { BarraProgresoComponent } from '../Components/shared/barra-progreso/barra-progreso.component';
import { TabsComponent } from '../Components/shared/tabs/tabs.component';
import { InfoCardComponent } from '../Components/shared/info-card/info-card.component';


@NgModule({
  declarations: [SolicitudesGestionesComponent, TablaVirtualComponent, LoadingComponent, MonedaDirectivaDirective, SoloNumeroDirective, TableSkeletonComponent, ToggleSegmentadoComponent, BarraProgresoComponent, TabsComponent, InfoCardComponent],
  imports: [
    CommonModule,
    FormsModule,
    NgxLoadingModule.forRoot({
      backdropBackgroundColour: 'rgba(255,255,255,0.8)'
    }),
    NguiAutoCompleteModule,
    TagInputModule ,
    ReactiveFormsModule.withConfig({callSetDisabledState: 'whenDisabledForLegacyCode'})
  ],exports:[
    SolicitudesGestionesComponent,
    TablaVirtualComponent,
    LoadingComponent,
    MonedaDirectivaDirective,
    SoloNumeroDirective,
    TableSkeletonComponent,
    ToggleSegmentadoComponent,
    BarraProgresoComponent,
    TabsComponent,
    InfoCardComponent,
  ]
})
export class ShareComponentModule { }
