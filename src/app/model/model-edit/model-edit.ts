import { routes } from './../../app.routes';
import { Component, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { IModel } from '../model.interface';
import { form, FormField, required } from '@angular/forms/signals';
import { ModelStore } from '../store/model.store';

@Component({
  selector: 'app-model-edit',
  imports: [FormField],
  templateUrl: './model-edit.html',
  styleUrl: './model-edit.scss',
})
export class ModelEdit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private store = inject(ModelStore);

  private id = toSignal(this.route.paramMap.pipe(map(params => Number(params.get('id')))), { initialValue: 0 });

  private formModel = signal<IModel>({
    id: 0,
    name: '',
    producer: '',
    code: ''
  });

public form = form(this.formModel, schema => {
  required(schema.name);
  required(schema.producer);
  required(schema.code);
});

  constructor() {
    effect(() => {
      const id = this.id();

      if (id !== 0) {
        this.store.loadSingle(id);
      }
    });

    effect(() => {
      const entity = this.store.selected();

      if (entity != null) {
        this.formModel.set(entity);
      }
    })

    effect(() => {
      const isUpserted = this.store.isUpserted();
      if (isUpserted) {
        this.store.resetStatus();
        this.router.navigate(['/model']);

      }
    })
  }

  save() {
    const value = this.formModel();

    if (value.id === 0) {
      this.store.add(value);
    }
    else {
      this.store.update(value);
    }
  }
}
