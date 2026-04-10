'use strict';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.bindActionCreators = bindActionCreators;
/**
 * Mirrors redux bindActionCreators for plain action objects (no thunks).
 */
function bindActionCreators(actionCreators, dispatch) {
  if (typeof actionCreators === 'function') {
    return function () {
      return dispatch(actionCreators.apply(undefined, arguments));
    };
  }
  var bound = {};
  for (var key in actionCreators) {
    if (actionCreators.hasOwnProperty(key)) {
      (function () {
        var fn = actionCreators[key];
        bound[key] = function () {
          return dispatch(fn.apply(undefined, arguments));
        };
      })();
    }
  }
  return bound;
}