import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModelEdit } from './model-edit';

describe('ModelEdit', () => {
  let component: ModelEdit;
  let fixture: ComponentFixture<ModelEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModelEdit],
    }).compileComponents();

    fixture = TestBed.createComponent(ModelEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
