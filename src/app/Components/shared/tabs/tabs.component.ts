import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TabItem } from '../../../Models/shared/tabs.model';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.css'],
  standalone: false
})
export class TabsComponent {

  @Input() tabs: TabItem[] = [];
  @Input() tabActivo: string | number | null = null;

  @Output() tabChange = new EventEmitter<string | number>();

  seleccionarTab(tab: TabItem): void {
    if (tab.disabled || tab.visible === false || this.tabActivo === tab.id) return;

    this.tabChange.emit(tab.id);
  }
}