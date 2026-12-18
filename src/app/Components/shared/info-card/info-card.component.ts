import { Component, Input } from '@angular/core';
import { InfoCardItem } from '../../../Models/shared/info-card.model';

@Component({
  selector: 'app-info-card',
  templateUrl: './info-card.component.html',
  styleUrls: ['./info-card.component.css'],
  standalone: false
})
export class InfoCardComponent {

  @Input() items: InfoCardItem[] = [];

  @Input() negrita: 'titulo' | 'descripcion' = 'titulo';

  @Input() bordeSuperior = false;
  @Input() bordeInferior = false;
  @Input() fondoBlanco = false;
}