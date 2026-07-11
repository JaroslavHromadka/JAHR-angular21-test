import { routes } from './../../app.routes';
import { Component, effect, inject, signal, ChangeDetectionStrategy, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { IModel } from '../model.interface';
import { disabled, form, FormField, min, minLength, required, submit } from '@angular/forms/signals';
import { ModelStore } from '../store/model-store';
import { NgClass } from '@angular/common';
import { FormError } from '../../form-component/form-error/form-error';

@Component({
  selector: 'app-model-edit',
  imports: [FormField, RouterLink, NgClass, FormError],
  templateUrl: './model-edit.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './model-edit.scss',
})
export class ModelEdit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private store = inject(ModelStore);

  private readonly minForCoupon = 20;

  private id = toSignal(this.route.paramMap.pipe(map((params) => Number(params.get('id')))), {
    initialValue: 0,
  });

  public submitted = signal(false);

  private formModel = signal<IModel>({
    id: 0,
    name: '',
    producer: '',
    code: '',
    year: 2000,
    price: 0,
    couponCode: ''
  });

  public form = form(this.formModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    required(schema.producer, { message: 'Producer is required' });
    required(schema.code, { message: 'Code is required' });
    required(schema.year, { message: 'Year is required' });
    required(schema.price, { message: 'Price is required' });
    min(schema.year, 1975, { message: 'Minimum is 1975' });
    minLength(schema.code, 2, { message: 'Minimal length is 2' });
    disabled(schema.couponCode, { when: ({ valueOf }) => valueOf(schema.price) < this.minForCoupon ? 'Price must be 20 or more' : false })
  });

  private fields = [
    this.form.name,
    this.form.producer,
    this.form.code,
    this.form.year,
    this.form.price,
    this.form.couponCode
  ];

  public allErrors = computed(() => this.fields.flatMap(field => field().errors()));

  constructor() {
    effect(() => {
      const id = this.id();

      if (id !== 0) {
        this.store.loadSingle(id);

        const entity = this.store.edit();

        if (entity != null) {
          this.formModel.set(entity);
        }
      }
    });

    effect(() => {
      const isUpserted = this.store.isUpserted();
      if (isUpserted) {
        this.store.resetStatus();
        this.router.navigate(['model']);
      }
    });

    effect(() => {
      if (this.formModel().price < this.minForCoupon && this.formModel().couponCode?.length) {
        this.formModel.update(value => ({
          ...value,
          couponCode: ''
        }))
      }
    })
  }

  async save() {
    const success = await submit(this.form, {
      action: async (field) => {
        this.submitted.set(true);
        
        const value = field().value();
        if (value.id === 0) {
          this.store.add(value);
        } else {
          this.store.update(value);
        }
      }
    });

    this.submitted.set(true);

    if (!success) {
      const firstError = this.form().errorSummary()[0];
      if (firstError?.fieldTree) {
        firstError.fieldTree().focusBoundControl();
      }
    }
  }
}
