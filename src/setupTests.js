// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

if (typeof window !== 'undefined' && !window.crypto) {
  Object.defineProperty(window, 'crypto', { configurable: true, value: {} });
}

if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.getRandomValues !== 'function') {
  Object.defineProperty(window.crypto, 'getRandomValues', {
    configurable: true,
    value: (values) => {
      for (let index = 0; index < values.length; index += 1) {
        values[index] = Math.floor(Math.random() * 256);
      }
      return values;
    },
  });
}
