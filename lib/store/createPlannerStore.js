'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; };

exports.createPlannerStore = createPlannerStore;

var _vanilla = require('zustand/vanilla');

var _bindActionCreators = require('./bindActionCreators');

var _reducer = require('../reducers/reducer');

var _reducer2 = _interopRequireDefault(_reducer);

var _export = require('../actions/export');

var _export2 = _interopRequireDefault(_export);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function bindAllActionNamespaces(dispatch) {
  var bound = {};
  for (var key in _export2.default) {
    if (_export2.default.hasOwnProperty(key)) {
      bound[key] = (0, _bindActionCreators.bindActionCreators)(_export2.default[key], dispatch);
    }
  }
  return bound;
}

/**
 * Zustand store holding Immutable planner state and Redux-compatible dispatch.
 * Plugins receive { dispatch, getState, subscribe } where getState() returns plannerState.
 */
function createPlannerStore(initialPlannerState) {
  var getInitial = function getInitial() {
    return initialPlannerState != null ? initialPlannerState : _reducer.initialState;
  };

  var vanilla = (0, _vanilla.createStore)(function (set) {
    return {
      plannerState: getInitial(),
      _setPlannerState: function _setPlannerState(next) {
        return set({ plannerState: next });
      }
    };
  });

  function dispatch(action) {
    var prev = vanilla.getState().plannerState;
    var next = (0, _reducer2.default)(prev, action);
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