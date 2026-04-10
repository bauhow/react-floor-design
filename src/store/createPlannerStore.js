import { createStore as createZustandStore } from 'zustand/vanilla';
import { bindActionCreators } from './bindActionCreators';
import plannerReducer, { initialState } from '../reducers/reducer';
import actions from '../actions/export';

function bindAllActionNamespaces(dispatch) {
  const bound = {};
  for (const key in actions) {
    if (actions.hasOwnProperty(key)) {
      bound[key] = bindActionCreators(actions[key], dispatch);
    }
  }
  return bound;
}

/**
 * Zustand store holding Immutable planner state and Redux-compatible dispatch.
 * Plugins receive { dispatch, getState, subscribe } where getState() returns plannerState.
 */
export function createPlannerStore(initialPlannerState) {
  const getInitial = () =>
    initialPlannerState != null ? initialPlannerState : initialState;

  const vanilla = createZustandStore(set => ({
    plannerState: getInitial(),
    _setPlannerState: next => set({ plannerState: next })
  }));

  function dispatch(action) {
    const prev = vanilla.getState().plannerState;
    const next = plannerReducer(prev, action);
    if (next !== prev) {
      vanilla.getState()._setPlannerState(next);
    }
    return action;
  }

  const boundActions = bindAllActionNamespaces(dispatch);

  return {
    dispatch,
    getState: () => vanilla.getState().plannerState,
    subscribe: listener =>
      vanilla.subscribe((state, prevState) => {
        if (state.plannerState !== prevState.plannerState) {
          listener();
        }
      }),
    ...boundActions
  };
}
