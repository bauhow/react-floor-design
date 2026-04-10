var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; };

import { createStore as createZustandStore } from 'zustand/vanilla';
import { bindActionCreators } from './bindActionCreators';
import plannerReducer, { initialState } from '../reducers/reducer';
import actions from '../actions/export';

function bindAllActionNamespaces(dispatch) {
  var bound = {};
  for (var key in actions) {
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
  var getInitial = function getInitial() {
    return initialPlannerState != null ? initialPlannerState : initialState;
  };

  var vanilla = createZustandStore(function (set) {
    return {
      plannerState: getInitial(),
      _setPlannerState: function _setPlannerState(next) {
        return set({ plannerState: next });
      }
    };
  });

  function dispatch(action) {
    var prev = vanilla.getState().plannerState;
    var next = plannerReducer(prev, action);
    if (next !== prev) {
      vanilla.getState()._setPlannerState(next);
    }
    return action;
  }

  var boundActions = bindAllActionNamespaces(dispatch);

  return _extends({
    dispatch: dispatch,
    getState: function getState() {
      return vanilla.getState().plannerState;
    },
    subscribe: function subscribe(listener) {
      return vanilla.subscribe(function (state, prevState) {
        if (state.plannerState !== prevState.plannerState) {
          listener();
        }
      });
    }
  }, boundActions);
}