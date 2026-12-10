import React, { createContext, useContext, useReducer, useEffect } from 'react';

const STORAGE_KEY = 'library_reading_list';

const initialState = {
  items: [],
};

function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return { items: parsed };
      }
    }
  } catch (err) {
    console.error('Failed to parse reading list from localStorage:', err);
  }
  return initialState;
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload;
      if (!book || !book.id) return state;
      const exists = state.items.some((item) => item.id === book.id);
      if (exists) return state;
      return {
        ...state,
        items: [...state.items, book],
      };
    }
    case 'REMOVE_BOOK': {
      const bookId = typeof action.payload === 'object' ? action.payload.id : action.payload;
      return {
        ...state,
        items: state.items.filter((item) => item.id !== bookId),
      };
    }
    case 'CLEAR_LIST': {
      return {
        ...state,
        items: [],
      };
    }
    case 'SET_LIST': {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const mergedMap = new Map();
      [...state.items, ...incoming].forEach((book) => {
        if (book && book.id) {
          mergedMap.set(book.id, book);
        }
      });
      return {
        ...state,
        items: Array.from(mergedMap.values()),
      };
    }
    default:
      return state;
  }
}

const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const [state, dispatch] = useReducer(readingListReducer, undefined, loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch (err) {
      console.error('Failed to save reading list to localStorage:', err);
    }
  }, [state.items]);

  const addBook = (book) => dispatch({ type: 'ADD_BOOK', payload: book });
  const removeBook = (bookId) => dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  const clearList = () => dispatch({ type: 'CLEAR_LIST' });
  const mergeGuestList = (accountItems = []) =>
    dispatch({ type: 'SET_LIST', payload: accountItems });

  return (
    <ReadingListContext.Provider
      value={{
        readingList: state.items,
        count: state.items.length,
        dispatch,
        addBook,
        removeBook,
        clearList,
        mergeGuestList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return context;
}

export default ReadingListContext;
