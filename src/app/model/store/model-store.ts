
import { patchState, signalStore, StateSource, type, withComputed, withHooks, withMethods, withProps, withState } from "@ngrx/signals";
import { IModel } from "../model.interface";
import { addEntities, addEntity, entityConfig, prependEntities, removeEntity, setAllEntities, updateEntity, upsertEntities, upsertEntity, withEntities } from "@ngrx/signals/entities";
import { computed, inject } from "@angular/core";
import { ModelService } from "../model.service";
import { rxMethod } from "@ngrx/signals/rxjs-interop";
import { concatMap, debounce, debounceTime, distinctUntilChanged, exhaustMap, filter, finalize, interval, map, pipe, switchMap, tap } from "rxjs";

export type ModelState = {
    loading: boolean,
    editId: number | null,
    status: 'idle' | 'upsert',
    filter: string,
    idToDelete: number | null
}

export const modelEntity = entityConfig({
    entity: type<IModel>(),
    collection: 'model',
    selectId: (model) => model.id
})

export const ModelStore = signalStore(
    { providedIn: 'root' },

    withState<ModelState>({
        loading: false,
        editId: null,
        status: 'idle',
        filter: '',
        idToDelete: null
    }),

    withEntities(modelEntity),

    withProps(() => ({
        modelService: inject(ModelService)
    })),

    withComputed((store) => ({
        edit: computed(() => {
            const id = store.editId();
            return id !== null ? store.modelEntityMap()[id] : null
        }),
        isUpserted: computed(() => store.status() === 'upsert')
    })),

    withMethods((store) => ({
        resetStatus() {
            patchState(store, { status: 'idle' });
        },

        updateFilter(filter: string) {
            patchState(store, { filter });
        },

        setDeleteTarget(id: number) {
            patchState(store, { idToDelete: id });
        },

        clearDeleteTarget() {
            patchState(store, { idToDelete: null });
        },

        loadData: rxMethod<void>(pipe(
            tap(() => patchState(store, { loading: true })),
            switchMap(() => store.modelService.getAll().pipe(
                tap({
                    next: modelData => patchState(store, addEntities(modelData, modelEntity))
                }),
                finalize(() => patchState(store, { loading: false }))
            ))
        )),

        search: rxMethod<string>(pipe(
            tap(filter => console.log(filter)),
            debounceTime(500),
            distinctUntilChanged(),
            tap(() => patchState(store, { loading: true })),
            switchMap(filter => store.modelService.getAllByName(filter).pipe(
                tap({
                    next: modelData => patchState(store, setAllEntities(modelData, modelEntity))
                }),
                finalize(() => patchState(store, { loading: false }))
            ))
        )),

        loadSingle: rxMethod<number>(pipe(
            tap(() => patchState(store, { loading: true })),
            switchMap(id => store.modelService.getById(id).pipe(
                filter(model => model !== null),
                tap({
                    next: model => patchState(store, upsertEntity(model, modelEntity), { editId: model.id })
                }),
                finalize(() => patchState(store, { loading: false }))
            ))
        )),

        add: rxMethod<IModel>(pipe(
            tap(() => patchState(store, { loading: true })),
            exhaustMap(model => store.modelService.create(model).pipe(
                tap({
                    next: newModel => patchState(store, addEntity(newModel, modelEntity), { status: 'upsert' })
                }),
                finalize(() => patchState(store, { loading: false }))
            ))
        )),

        update: rxMethod<IModel>(pipe(
            tap(() => patchState(store, { loading: true })),
            exhaustMap(model => store.modelService.update(model).pipe(
                tap({
                    next: updatedModel => patchState(store, updateEntity({ id: updatedModel.id, changes: updatedModel }, modelEntity), { status: 'upsert', editId: null })
                }),
                finalize(() => patchState(store, { loading: false }))
            ))
        )),

        delete: rxMethod<void>(pipe(
            tap(() => patchState(store, { loading: true })),
            map(() => store.idToDelete()),
            filter(id => id !== null),
            concatMap(id => store.modelService.delete(id).pipe(
                tap({
                    next: deletedId => patchState(store, removeEntity(deletedId, modelEntity))
                }),
                finalize(() => patchState(store, { loading: false }))
            )),
        )),
    })),

    withHooks({
        onInit(store) {
            store.loadData();
        }
    })
)