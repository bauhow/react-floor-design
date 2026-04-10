/**
 * Mirrors redux bindActionCreators for plain action objects (no thunks).
 */
export function bindActionCreators(actionCreators, dispatch) {
  if (typeof actionCreators === 'function') {
    return (...args) => dispatch(actionCreators(...args));
  }
  const bound = {};
  for (const key in actionCreators) {
    if (actionCreators.hasOwnProperty(key)) {
      const fn = actionCreators[key];
      bound[key] = (...args) => dispatch(fn(...args));
    }
  }
  return bound;
}
