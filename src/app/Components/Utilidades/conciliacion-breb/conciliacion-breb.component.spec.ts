import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConciliacionBrebComponent } from './conciliacion-breb.component';

describe('ConciliacionBrebComponent', () => {
  let component: ConciliacionBrebComponent;
  let fixture: ComponentFixture<ConciliacionBrebComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConciliacionBrebComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConciliacionBrebComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
