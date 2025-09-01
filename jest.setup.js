import '@testing-library/jest-dom'

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}))

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}))

// Mock Web APIs for Node.js environment
global.TextDecoder = global.TextDecoder || globalThis.TextDecoder
global.TextEncoder = global.TextEncoder || globalThis.TextEncoder  
global.Request = global.Request || globalThis.Request
global.Response = global.Response || globalThis.Response
global.fetch = global.fetch || jest.fn()