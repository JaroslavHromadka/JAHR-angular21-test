import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        redirectTo: 'model'
    },
    {
        path: 'model',
        loadChildren: () => import('./model/model.routes').then(m => m.MODEL_ROUTES)
    }
];
