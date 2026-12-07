import { Component } from '@angular/core';

@Component({
  selector: 'app-radicacion',
  imports: [],
  templateUrl: './radicacion.component.html',
  styleUrl: './radicacion.component.css'
})
export class RadicacionComponent {
  activeTab = 'negociacion';

  changeTab(tab: string) {
    this.activeTab = tab;
  }
}
