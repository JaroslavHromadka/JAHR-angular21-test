import { Routes } from "@angular/router";

export const MODEL_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./model-list/model-list').then(m => m.ModelList)
    },
    {
        path: 'detail',
        loadComponent: () => import('./model-detail/model-detail').then(m => m.ModelDetail)
    },
    {
        path: 'add',
        loadComponent: () => import('./model-edit/model-edit').then(m => m.ModelEdit)
    },
    {
        path: 'edit/:id',
        loadComponent: () => import('./model-edit/model-edit').then(m => m.ModelEdit)
    }
]