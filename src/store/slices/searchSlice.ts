import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { SearchParams } from '../../types'

interface SearchState {
  params: SearchParams | null
  loading: boolean
  error: string | null
}

const initialState: SearchState = {
  params: null,
  loading: false,
  error: null,
}

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setSearchParams: (state, action: PayloadAction<SearchParams>) => {
      state.params = action.payload
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearSearch: (state) => {
      state.params = null
      state.error = null
    },
  },
})

export const { setSearchParams, setLoading, setError, clearSearch } = searchSlice.actions
export default searchSlice.reducer

