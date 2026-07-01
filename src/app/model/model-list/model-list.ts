import { Component, inject } from '@angular/core';
import { ModelStore } from '../store/model.store';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-model-list',
  imports: [RouterLink],
  templateUrl: './model-list.html',
  styleUrl: './model-list.scss',
})
export class ModelList {
  public store = inject(ModelStore);
}
