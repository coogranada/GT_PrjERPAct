import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { GestionGarantiasComponent } from '../Components/garantias/gestion-garantias/gestion-garantias.component';
import { AdministracionGarantiasComponent } from '../Components/garantias/administracion-garantias/administracion-garantias.component';

const routes: Routes = [
  {
    path: 'Administracion',
    component: AdministracionGarantiasComponent,
    data: {
      breadcrumb: 'Administración de garantías'
    }
  },
  {
    path: '',
    component: GestionGarantiasComponent,
    pathMatch: 'full',
    data: {
      breadcrumb: 'Bolsa de garantías'
    }
  }
];

@NgModule({
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [
    RouterModule
  ]
})
export class GarantiasRoutingModule { }