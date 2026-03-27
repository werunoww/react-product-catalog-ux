import { useReducer, useEffect } from "react";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import PriceFilter from "./components/PriceFilter";
import ProductModal from "./components/ProductModal";
import EventLog from "./components/EventLog";
import { products as allProducts } from "./data/products";

// СОСТОЯНИЯ
export const APP_STATES = {
  LOADING:      "LOADING",
  CATALOG:      "CATALOG",
  EMPTY_RESULT: "EMPTY_RESULT",
  CARD_VIEW:    "CARD_VIEW",
  ERROR:        "ERROR",
};

// СОБЫТИЯ
export const EVENTS = {
  DATA_LOADED:    "DATA_LOADED",
  DATA_ERROR:     "DATA_ERROR",
  SEARCH_INPUT:   "SEARCH_INPUT",
  SEARCH_CLEAR:   "SEARCH_CLEAR",
  FILTER_CHANGE:  "FILTER_CHANGE",
  SELECT_PRODUCT: "SELECT_PRODUCT",
  CLOSE_CARD:     "CLOSE_CARD",
  RETRY:          "RETRY",
};

// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ 
function applyFilters(products, search, maxPrice) {
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      p.price <= maxPrice
  );
}

function addLog(log, event, from, to) {
  const entry = {
    id: Date.now(),
    event,
    from,
    to,
    time: new Date().toLocaleTimeString("ru-RU"),
  };
  return [entry, ...log].slice(0, 6);
}

// НАЧАЛЬНОЕ СОСТОЯНИЕ
const initialState = {
  appState:         APP_STATES.LOADING,
  products:         [],
  filteredProducts: [],
  search:           "",
  maxPrice:         Infinity,
  selectedProduct:  null,
  error:            null,
  eventLog:         [],
};

// РЕДЮСЕР (МАШИНА СОСТОЯНИЙ) 
function reducer(state, action) {
  const { appState } = state;

  switch (action.type) {

    case EVENTS.DATA_LOADED: {
      const filtered = applyFilters(action.payload, state.search, state.maxPrice);
      const next = filtered.length > 0 ? APP_STATES.CATALOG : APP_STATES.EMPTY_RESULT;
      return {
        ...state,
        appState: next,
        products: action.payload,
        filteredProducts: filtered,
        eventLog: addLog(state.eventLog, action.type, appState, next),
      };
    }

    case EVENTS.DATA_ERROR: {
      return {
        ...state,
        appState: APP_STATES.ERROR,
        error: action.payload,
        eventLog: addLog(state.eventLog, action.type, appState, APP_STATES.ERROR),
      };
    }

    case EVENTS.SEARCH_INPUT: {
      if ([APP_STATES.LOADING, APP_STATES.ERROR].includes(appState)) return state;
      const filtered = applyFilters(state.products, action.payload, state.maxPrice);
      const next = filtered.length > 0 ? APP_STATES.CATALOG : APP_STATES.EMPTY_RESULT;
      return {
        ...state,
        appState: next,
        search: action.payload,
        filteredProducts: filtered,
        selectedProduct: null,
        eventLog: addLog(state.eventLog, action.type, appState, next),
      };
    }

    case EVENTS.SEARCH_CLEAR: {
      if ([APP_STATES.LOADING, APP_STATES.ERROR].includes(appState)) return state;
      const filtered = applyFilters(state.products, "", state.maxPrice);
      const next = filtered.length > 0 ? APP_STATES.CATALOG : APP_STATES.EMPTY_RESULT;
      return {
        ...state,
        appState: next,
        search: "",
        filteredProducts: filtered,
        selectedProduct: null,
        eventLog: addLog(state.eventLog, action.type, appState, next),
      };
    }

    case EVENTS.FILTER_CHANGE: {
      if ([APP_STATES.LOADING, APP_STATES.ERROR].includes(appState)) return state;
      const filtered = applyFilters(state.products, state.search, action.payload);
      const next = filtered.length > 0 ? APP_STATES.CATALOG : APP_STATES.EMPTY_RESULT;
      return {
        ...state,
        appState: next,
        maxPrice: action.payload,
        filteredProducts: filtered,
        selectedProduct: null,
        eventLog: addLog(state.eventLog, action.type, appState, next),
      };
    }

    case EVENTS.SELECT_PRODUCT: {
      if (appState !== APP_STATES.CATALOG) return state;
      return {
        ...state,
        appState: APP_STATES.CARD_VIEW,
        selectedProduct: action.payload,
        eventLog: addLog(state.eventLog, action.type, appState, APP_STATES.CARD_VIEW),
      };
    }

    case EVENTS.CLOSE_CARD: {
      if (appState !== APP_STATES.CARD_VIEW) return state;
      const next = state.filteredProducts.length > 0
        ? APP_STATES.CATALOG
        : APP_STATES.EMPTY_RESULT;
      return {
        ...state,
        appState: next,
        selectedProduct: null,
        eventLog: addLog(state.eventLog, action.type, appState, next),
      };
    }

    case EVENTS.RETRY: {
      return {
        ...initialState,
        eventLog: addLog(state.eventLog, action.type, appState, APP_STATES.LOADING),
      };
    }

    default:
      return state;
  }
}

// ─── КОМПОНЕНТ APP ───────────────────────────────────────────────────────────
function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    appState, filteredProducts, search,
    maxPrice, selectedProduct, error, eventLog,
  } = state;

  // Симуляция загрузки данных
  useEffect(() => {
    const timer = setTimeout(() => {
      // Чтобы симулировать ошибку — заменить строку ниже на:
      // dispatch({ type: EVENTS.DATA_ERROR, payload: "Сервер недоступен" });
      dispatch({ type: EVENTS.DATA_LOADED, payload: allProducts });
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="container">
      <Header />

      {/* LOADING */}
      {appState === APP_STATES.LOADING && (
        <div className="state-loading">
          <div className="spinner" />
          <p>Загрузка каталога...</p>
        </div>
      )}

      {/* ERROR */}
      {appState === APP_STATES.ERROR && (
        <div className="state-error">
          <p>⚠️ Ошибка загрузки: {error}</p>
          <button onClick={() => dispatch({ type: EVENTS.RETRY })}>
            Повторить
          </button>
        </div>
      )}

      {/* CATALOG / EMPTY_RESULT / CARD_VIEW */}
      {[APP_STATES.CATALOG, APP_STATES.EMPTY_RESULT, APP_STATES.CARD_VIEW].includes(appState) && (
        <>
          <SearchBar
            search={search}
            setSearch={(value) =>
              value === ""
                ? dispatch({ type: EVENTS.SEARCH_CLEAR })
                : dispatch({ type: EVENTS.SEARCH_INPUT, payload: value })
            }
          />
          <PriceFilter
            maxPrice={maxPrice}
            setMaxPrice={(value) =>
              dispatch({ type: EVENTS.FILTER_CHANGE, payload: value })
            }
          />

          {appState === APP_STATES.EMPTY_RESULT && (
            <div className="state-empty">
              <p>По вашему запросу ничего не найдено</p>
            </div>
          )}

          {(appState === APP_STATES.CATALOG || appState === APP_STATES.CARD_VIEW) && (
            <ProductList
              products={filteredProducts}
              onSelect={(product) =>
                dispatch({ type: EVENTS.SELECT_PRODUCT, payload: product })
              }
            />
          )}
        </>
      )}

      {/* МОДАЛЬНОЕ ОКНО — CARD_VIEW */}
      {appState === APP_STATES.CARD_VIEW && selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => dispatch({ type: EVENTS.CLOSE_CARD })}
        />
      )}

      {/* ЖУРНАЛ ПЕРЕХОДОВ */}
      <EventLog log={eventLog} appState={appState} />
    </div>
  );
}

export default App;