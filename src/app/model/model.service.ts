import { Injectable } from '@angular/core';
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
      code: 'AS',
      year: 2000,
      price: 12,
      couponCode: ''
    },
    {
      id: 2,
      name: 'Hurricane',
      producer: 'Eduard',
      code: 'HU',
      year: 2000,
      price: 45,
      couponCode: ''
    },
    {
      id: 3,
      name: 'Spitfire',
      producer: 'Eduard',
      code: 'SU',
      year: 2000,
      price: 54,
      couponCode: ''
    },
    {
      id: 4,
      name: 'Corsaire',
      producer: 'Eduard',
      code: 'Co',
      year: 2000,
      price: 15,
      couponCode: ''
    },
    {
      id: 5,
      name: 'Mustang',
      producer: 'Eduard',
      code: 'MU',
      year: 2000,
      price: 23,
      couponCode: ''
    },
    {
      id: 6,
      name: 'Hellcat',
      producer: 'Eduard',
      code: 'HC',
      year: 2000,
      price: 19,
      couponCode: ''
    },
    {
      id: 7,
      name: 'Lighting',
      producer: 'Eduard',
      code: 'LI',
      year: 2000,
      price: 21,
      couponCode: ''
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

  getAllByName(filter: string): Observable<IModel[]> {
    return of(this.modelList.filter(o => o.name.toLowerCase().includes(filter.toLowerCase())));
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
