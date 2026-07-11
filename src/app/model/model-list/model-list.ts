import { Component, inject, ChangeDetectionStrategy, NgModule, OnInit, effect, signal } from '@angular/core';
import { ModelStore } from '../store/model-store';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Confirm } from '../../dialog/confirm/confirm';


@Component({
  selector: 'app-model-list',
  imports: [FormsModule, RouterLink, Confirm],
  templateUrl: './model-list.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './model-list.scss',
})
export class ModelList {

  public store = inject(ModelStore);

  public dialogHeader = signal('Model list');
  public dialogTitleDelete = signal('Are you sure to delete');

  constructor() {
    this.store.search(this.store.filter);
  }

  deleteDialogResult(confirm: boolean) {
    if (confirm) {
      this.store.delete();
    }
    this.store.clearDeleteTarget();
  }

  delete(id: number) {
    this.store.setDeleteTarget(id);
  }
}
