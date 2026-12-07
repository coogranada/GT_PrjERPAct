import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { GestionGarantiasComponent } from '../Components/garantias/gestion-garantias/gestion-garantias.component';
import { GarantiasRoutingModule } from '../Routes/garantias-routing.module';
import { ShareComponentModule } from './share-component.module';
import { AdministracionGarantiasComponent } from '../Components/garantias/administracion-garantias/administracion-garantias.component';

@NgModule({
  declarations: [
    GestionGarantiasComponent,
    AdministracionGarantiasComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    GarantiasRoutingModule,
    ShareComponentModule
  ]
})
export class GarantiasModule { }
