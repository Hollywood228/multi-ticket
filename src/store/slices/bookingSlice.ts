import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { RouteOption, Passenger, TicketOrder } from '../../types'

interface BookingState {
  selectedRoute: RouteOption | null
  passengers: Passenger[]
  order: TicketOrder | null
  loading: boolean
  error: string | null
}

const initialState: BookingState = {
  selectedRoute: null,
  passengers: [],
  order: null,
  loading: false,
  error: null,
}

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    setSelectedRoute: (state, action: PayloadAction<RouteOption>) => {
      state.selectedRoute = action.payload
    },
    addPassenger: (state, action: PayloadAction<Passenger>) => {
      state.passengers.push(action.payload)
    },
    removePassenger: (state, action: PayloadAction<number>) => {
      state.passengers.splice(action.payload, 1)
    },
    updatePassenger: (state, action: PayloadAction<{ index: number; passenger: Passenger }>) => {
      state.passengers[action.payload.index] = action.payload.passenger
    },
    setOrder: (state, action: PayloadAction<TicketOrder>) => {
      state.order = action.payload
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearBooking: (state) => {
      state.selectedRoute = null
      state.passengers = []
      state.order = null
      state.error = null
    },
  },
})

export const {
  setSelectedRoute,
  addPassenger,
  removePassenger,
  updatePassenger,
  setOrder,
  setLoading,
  setError,
  clearBooking,
} = bookingSlice.actions
export default bookingSlice.reducer

