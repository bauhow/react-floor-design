var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; };

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

function _objectWithoutProperties(obj, keys) { var target = {}; for (var i in obj) { if (keys.indexOf(i) >= 0) continue; if (!Object.prototype.hasOwnProperty.call(obj, i)) continue; target[i] = obj[i]; } return target; }

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

import React, { Component } from 'react';
import PropTypes from 'prop-types';

import Translator from './translator/translator';
import Catalog from './catalog/catalog';
import actions from './actions/export';
import { objectsMap } from './utils/objects-utils';
import { ToolbarComponents, Content, SidebarComponents, FooterBarComponents } from './components/export';
import { VERSION } from './version';
import { createPlannerStore } from './store/createPlannerStore';
import './styles/export';

var Toolbar = ToolbarComponents.Toolbar;
var Sidebar = SidebarComponents.Sidebar;
var FooterBar = FooterBarComponents.FooterBar;


var toolbarW = 50;
var sidebarW = 300;
var footerBarH = 20;

var wrapperStyle = {
  display: 'flex',
  flexFlow: 'row nowrap'
};

var defaultStateExtractor = function defaultStateExtractor(state) {
  return state;
};

var ReactPlanner = function (_Component) {
  _inherits(ReactPlanner, _Component);

  function ReactPlanner(props) {
    _classCallCheck(this, ReactPlanner);

    var _this = _possibleConstructorReturn(this, (ReactPlanner.__proto__ || Object.getPrototypeOf(ReactPlanner)).call(this, props));

    _this.plannerStore = props.plannerStore != null ? props.plannerStore : createPlannerStore(props.initialPlannerState);
    var stateExtractor = props.stateExtractor;

    _this.state = {
      extractedState: stateExtractor(_this.plannerStore.getState())
    };
    return _this;
  }

  _createClass(ReactPlanner, [{
    key: 'getChildContext',
    value: function getChildContext() {
      var _this2 = this;

      return _extends({}, objectsMap(actions, function (actionNamespace) {
        return _this2.plannerStore[actionNamespace];
      }), {
        translator: this.props.translator,
        catalog: this.props.catalog
      });
    }
  }, {
    key: 'componentDidMount',
    value: function componentDidMount() {
      var _this3 = this;

      var _props = this.props,
          stateExtractor = _props.stateExtractor,
          catalog = _props.catalog,
          plugins = _props.plugins;

      plugins.forEach(function (plugin) {
        return plugin(_this3.plannerStore, stateExtractor);
      });
      this.plannerStore.projectActions.initCatalog(catalog);
      this.unsubscribe = this.plannerStore.subscribe(function () {
        var next = stateExtractor(_this3.plannerStore.getState());
        if (next !== _this3.state.extractedState) {
          _this3.setState({ extractedState: next });
        }
      });
      var _props2 = this.props,
          locale = _props2.locale,
          translator = _props2.translator;

      if (locale) {
        translator.setLocale(locale);
      }
    }
  }, {
    key: 'componentWillUnmount',
    value: function componentWillUnmount() {
      if (this.unsubscribe) {
        this.unsubscribe();
      }
    }
  }, {
    key: 'componentDidUpdate',
    value: function componentDidUpdate(prevProps) {
      var _this4 = this;

      var _props3 = this.props,
          stateExtractor = _props3.stateExtractor,
          catalog = _props3.catalog,
          locale = _props3.locale,
          translator = _props3.translator,
          plugins = _props3.plugins;

      if (locale !== prevProps.locale && locale) {
        translator.setLocale(locale);
      }
      if (prevProps.plannerStore !== this.props.plannerStore) {
        if (this.unsubscribe) {
          this.unsubscribe();
        }
        this.plannerStore = this.props.plannerStore != null ? this.props.plannerStore : createPlannerStore(this.props.initialPlannerState);
        plugins.forEach(function (plugin) {
          return plugin(_this4.plannerStore, stateExtractor);
        });
        this.plannerStore.projectActions.initCatalog(catalog);
        this.unsubscribe = this.plannerStore.subscribe(function () {
          var next = stateExtractor(_this4.plannerStore.getState());
          if (next !== _this4.state.extractedState) {
            _this4.setState({ extractedState: next });
          }
        });
        this.setState({
          extractedState: stateExtractor(this.plannerStore.getState())
        });
        return;
      }
      if (prevProps.stateExtractor !== stateExtractor) {
        this.setState({
          extractedState: stateExtractor(this.plannerStore.getState())
        });
      }
      var plannerState = stateExtractor(this.plannerStore.getState());
      var catalogReady = plannerState.getIn(['catalog', 'ready']);
      if (!catalogReady) {
        this.plannerStore.projectActions.initCatalog(catalog);
      }
    }
  }, {
    key: 'render',
    value: function render() {
      var _props4 = this.props,
          width = _props4.width,
          height = _props4.height,
          stateExtractor = _props4.stateExtractor,
          props = _objectWithoutProperties(_props4, ['width', 'height', 'stateExtractor']);

      void stateExtractor;

      var contentW = width - toolbarW - sidebarW;
      var toolbarH = height - footerBarH;
      var contentH = height - footerBarH;
      var sidebarH = height - footerBarH;

      var extractedState = this.state.extractedState;

      return React.createElement(
        'div',
        { style: _extends({}, wrapperStyle, { height: height }) },
        React.createElement(Toolbar, _extends({ width: toolbarW, height: toolbarH, state: extractedState }, props)),
        React.createElement(Content, _extends({
          width: contentW,
          height: contentH,
          state: extractedState
        }, props, {
          onWheel: function onWheel(event) {
            return event.preventDefault();
          }
        })),
        React.createElement(Sidebar, _extends({ width: sidebarW, height: sidebarH, state: extractedState }, props)),
        React.createElement(FooterBar, _extends({ width: width, height: footerBarH, state: extractedState }, props))
      );
    }
  }]);

  return ReactPlanner;
}(Component);

ReactPlanner.propTypes = {
  translator: PropTypes.instanceOf(Translator),
  catalog: PropTypes.instanceOf(Catalog),
  allowProjectFileSupport: PropTypes.bool,
  plugins: PropTypes.arrayOf(PropTypes.func),
  autosaveKey: PropTypes.string,
  autosaveDelay: PropTypes.number,
  width: PropTypes.number.isRequired,
  height: PropTypes.number.isRequired,
  stateExtractor: PropTypes.func,
  plannerStore: PropTypes.shape({
    dispatch: PropTypes.func.isRequired,
    getState: PropTypes.func.isRequired,
    subscribe: PropTypes.func.isRequired
  }),
  initialPlannerState: PropTypes.object,
  locale: PropTypes.string,
  toolbarButtons: PropTypes.array,
  sidebarComponents: PropTypes.array,
  footerbarComponents: PropTypes.array,
  customContents: PropTypes.object,
  softwareSignature: PropTypes.string
};

ReactPlanner.childContextTypes = _extends({}, objectsMap(actions, function () {
  return PropTypes.object;
}), {
  translator: PropTypes.object,
  catalog: PropTypes.object
});

ReactPlanner.defaultProps = {
  translator: new Translator(),
  catalog: new Catalog(),
  plugins: [],
  allowProjectFileSupport: true,
  softwareSignature: 'React-Planner ' + VERSION,
  toolbarButtons: [],
  sidebarComponents: [],
  footerbarComponents: [],
  customContents: {},
  stateExtractor: defaultStateExtractor
};

export default ReactPlanner;