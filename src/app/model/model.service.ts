import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { IModel } from './model.interface';

@Injectable({
  providedIn: 'root'
})
export class ModelService {
  private modelList: Array<IModel> = [
    {
      id: 1,
      name: 'Avia S-119',
      producer: 'Eduard',
      code: 'XX'
    }
  ]

  constructor() { }

  // CREATE
  create(model: IModel): Observable<IModel> {
    const newId = (this.modelList.length > 0 ? this.modelList.reduce((max, curr) => max > curr.id ? max : curr.id, 0) : 0) + 1;
    model.id = newId;
    this.modelList = [...this.modelList, model];
    return of(model);
  }

  // READ (all)
  getAll(): Observable<IModel[]> {
    return of(this.modelList);
  }

  // READ (by id)
  getById(id: number): Observable<IModel | null> {
    return of(this.modelList.find(o => o.id === id) ?? null)
  }

  // UPDATE
  update(model: IModel): Observable<IModel> {
    this.modelList = [...this.modelList.filter(o => o.id !== model.id), model];
    return of(model);
  }

  // DELETE
  delete(id: number): Observable<number> {
    this.modelList = this.modelList.filter(o => o.id !== id);
    return of(id);
  }
}
