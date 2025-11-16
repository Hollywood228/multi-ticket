import { configureStore } from '@reduxjs/toolkit'
import searchReducer from './slices/searchSlice'
import routesReducer from './slices/routesSlice'
import bookingReducer from './slices/bookingSlice'
import ticketsReducer from './slices/ticketsSlice'
import refundsReducer from './slices/refundsSlice'
import authReducer from './slices/authSlice'

export const store = configureStore({
  reducer: {
    search: searchReducer,
    routes: routesReducer,
    booking: bookingReducer,
    tickets: ticketsReducer,
    refunds: refundsReducer,
    auth: authReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

