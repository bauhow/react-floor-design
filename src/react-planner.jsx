import React, { Component } from 'react';
import PropTypes from 'prop-types';

import Translator from './translator/translator';
import Catalog from './catalog/catalog';
import actions from './actions/export';
import { objectsMap } from './utils/objects-utils';
import {
  ToolbarComponents,
  Content,
  SidebarComponents,
  FooterBarComponents
} from './components/export';
import { VERSION } from './version';
import { createPlannerStore } from './store/createPlannerStore';
import './styles/export';

const { Toolbar } = ToolbarComponents;
const { Sidebar } = SidebarComponents;
const { FooterBar } = FooterBarComponents;

const toolbarW = 50;
const sidebarW = 300;
const footerBarH = 20;

const wrapperStyle = {
  display: 'flex',
  flexFlow: 'row nowrap'
};

const defaultStateExtractor = state => state;

class ReactPlanner extends Component {
  constructor(props) {
    super(props);
    this.plannerStore =
      props.plannerStore != null
        ? props.plannerStore
        : createPlannerStore(props.initialPlannerState);
    const { stateExtractor } = props;
    this.state = {
      extractedState: stateExtractor(this.plannerStore.getState())
    };
  }

  getChildContext() {
    return {
      ...objectsMap(actions, actionNamespace => this.plannerStore[actionNamespace]),
      translator: this.props.translator,
      catalog: this.props.catalog
    };
  }

  componentDidMount() {
    const { stateExtractor, catalog, plugins } = this.props;
    plugins.forEach(plugin => plugin(this.plannerStore, stateExtractor));
    this.plannerStore.projectActions.initCatalog(catalog);
    this.unsubscribe = this.plannerStore.subscribe(() => {
      const next = stateExtractor(this.plannerStore.getState());
      if (next !== this.state.extractedState) {
        this.setState({ extractedState: next });
      }
    });
    const { locale, translator } = this.props;
    if (locale) {
      translator.setLocale(locale);
    }
  }

  componentWillUnmount() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }

  componentDidUpdate(prevProps) {
    const { stateExtractor, catalog, locale, translator, plugins } = this.props;
    if (locale !== prevProps.locale && locale) {
      translator.setLocale(locale);
    }
    if (prevProps.plannerStore !== this.props.plannerStore) {
      if (this.unsubscribe) {
        this.unsubscribe();
      }
      this.plannerStore =
        this.props.plannerStore != null
          ? this.props.plannerStore
          : createPlannerStore(this.props.initialPlannerState);
      plugins.forEach(plugin => plugin(this.plannerStore, stateExtractor));
      this.plannerStore.projectActions.initCatalog(catalog);
      this.unsubscribe = this.plannerStore.subscribe(() => {
        const next = stateExtractor(this.plannerStore.getState());
        if (next !== this.state.extractedState) {
          this.setState({ extractedState: next });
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
    let plannerState = stateExtractor(this.plannerStore.getState());
    let catalogReady = plannerState.getIn(['catalog', 'ready']);
    if (!catalogReady) {
      this.plannerStore.projectActions.initCatalog(catalog);
    }
  }

  render() {
    let { width, height, stateExtractor, ...props } = this.props;
    void stateExtractor;

    let contentW = width - toolbarW - sidebarW;
    let toolbarH = height - footerBarH;
    let contentH = height - footerBarH;
    let sidebarH = height - footerBarH;

    let extractedState = this.state.extractedState;

    return (
      <div style={{ ...wrapperStyle, height }}>
        <Toolbar width={toolbarW} height={toolbarH} state={extractedState} {...props} />
        <Content
          width={contentW}
          height={contentH}
          state={extractedState}
          {...props}
          onWheel={event => event.preventDefault()}
        />
        <Sidebar width={sidebarW} height={sidebarH} state={extractedState} {...props} />
        <FooterBar width={width} height={footerBarH} state={extractedState} {...props} />
      </div>
    );
  }
}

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

ReactPlanner.childContextTypes = {
  ...objectsMap(actions, () => PropTypes.object),
  translator: PropTypes.object,
  catalog: PropTypes.object
};

ReactPlanner.defaultProps = {
  translator: new Translator(),
  catalog: new Catalog(),
  plugins: [],
  allowProjectFileSupport: true,
  softwareSignature: `React-Planner ${VERSION}`,
  toolbarButtons: [],
  sidebarComponents: [],
  footerbarComponents: [],
  customContents: {},
  stateExtractor: defaultStateExtractor
};

export default ReactPlanner;
