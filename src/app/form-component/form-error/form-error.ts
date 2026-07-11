import { Component, input } from '@angular/core';
import { FieldState, FieldTree } from '@angular/forms/signals';

@Component({
  selector: 'app-form-error',
  imports: [],
  templateUrl: './form-error.html',
  styleUrl: './form-error.scss',
  host: { class: 'invalid-feedback' },
})
export class FormError {
  public field = input.required<FieldState<string | number, string>>()
}
