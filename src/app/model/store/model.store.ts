
import { patchState, signalStore, type, withComputed, withHooks, withMethods, withProps, withState } from "@ngrx/signals";
import { IModel } from "../model.interface";
import { addEntities, addEntity, entityConfig, removeEntity, updateEntity, upsertEntity, withEntities } from "@ngrx/signals/entities";
import { computed, inject } from "@angular/core";
import { ModelService } from "../model.service";
import { rxMethod } from "@ngrx/signals/rxjs-interop";
import { concatMap, exhaustMap, filter, finalize, pipe, switchMap, tap } from "rxjs";

type State = {
    loading: boolean,
    selectedId: number | null,
    status: 'idle' | 'upsert'
}

export const modelEntity = entityConfig({
    entity: type<IModel>(),
    collection: 'model',
    selectId: (model) => model.id
})

export const ModelStore = signalStore(
    { providedIn: 'root' },

    withState<State>({
        loading: false,
        selectedId: null,
        status: 'idle'
    }),

    withEntities(modelEntity),

    withProps(() => ({
        modelService: inject(ModelService)
    })),

    withComputed((store) => ({
        selected: computed(() => {
            const id = store.selectedId();
            return id !== null ? store.modelEntityMap()[id] : null
        }),
        isUpserted: computed(() => store.status() === 'upsert')
    })),



    withMethods((store) => ({
        resetStatus() {
            patchState(store, { status: 'idle' });
        },

        loadData: rxMethod<void>(pipe(
            tap(() => patchState(store, { loading: true })),
            switchMap(() => store.modelService.getAll().pipe(
                tap({
                    next: modelData => patchState(store, addEntities(modelData, modelEntity))
                })
            )),
            finalize(() => patchState(store, { loading: false }))
        )),

        loadSingle: rxMethod<number>(pipe(
            tap(() => patchState(store, { loading: true })),
            switchMap(id => store.modelService.getById(id).pipe(
                filter(model => model !== null),
                tap({
                    next: model => patchState(store, upsertEntity(model, modelEntity), { selectedId: model.id })
                })
            )),
            finalize(() => patchState(store, { loading: false }))
        )
        ),

        add: rxMethod<IModel>(pipe(
            tap(() => patchState(store, { loading: true })),
            exhaustMap(model => store.modelService.create(model).pipe(
                tap({
                    next: newModel => patchState(store, addEntity(newModel, modelEntity), { status: 'upsert' })
                })
            )),
            finalize(() => patchState(store, { loading: false }))
        )),

        update: rxMethod<IModel>(pipe(

            exhaustMap(model => store.modelService.update(model).pipe(
                tap({
                    next: updatedModel => patchState(store, updateEntity({ id: updatedModel.id, changes: updatedModel }, modelEntity), { status: 'upsert' })
                })
            )),
            finalize(() => patchState(store, { loading: false }))
        )),

        delete: rxMethod<number>(pipe(
            tap(() => patchState(store, { loading: true })),
            concatMap(id => store.modelService.delete(id).pipe(
                tap({
                    next: deletedId => patchState(store, removeEntity(deletedId, modelEntity), { selectedId: null })
                })
            )),
            finalize(() => patchState(store, { loading: false }))
        )),
    })),

    withHooks({
        onInit(store) {
            store.loadData();
        }
    })
)




