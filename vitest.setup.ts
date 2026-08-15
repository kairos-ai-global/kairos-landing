import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import { installBrowserMocks, resetObservers } from './test/observer'

installBrowserMocks()

afterEach(() => {
  cleanup()
  resetObservers()
})
