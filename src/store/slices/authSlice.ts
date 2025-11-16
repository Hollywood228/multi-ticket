import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'

interface User {
  id: string
  email: string
  name: string
  phone?: string
}

interface AuthState {
  user: User | null
  token: string | null
  loading: boolean
  error: string | null
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('token'),
  loading: false,
  error: null,
}

// Регистрация
export const register = createAsyncThunk(
  'auth/register',
  async (data: { email: string; password: string; name: string; phone?: string }) => {
    // Симуляция регистрации
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const user: User = {
      id: `user-${Date.now()}`,
      email: data.email,
      name: data.name,
      phone: data.phone,
    }
    
    const token = `token-${Date.now()}`
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    
    return { user, token }
  }
)

// Вход
export const login = createAsyncThunk(
  'auth/login',
  async (data: { email: string; password: string }) => {
    // Симуляция входа
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Проверяем сохраненных пользователей
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      const user = JSON.parse(savedUser)
      if (user.email === data.email) {
        const token = localStorage.getItem('token') || `token-${Date.now()}`
        localStorage.setItem('token', token)
        return { user, token }
      }
    }
    
    // Создаем нового пользователя для демо
    const user: User = {
      id: `user-${Date.now()}`,
      email: data.email,
      name: data.email.split('@')[0],
    }
    
    const token = `token-${Date.now()}`
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    
    return { user, token }
  }
)

// Выход
export const logout = createAsyncThunk('auth/logout', async () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  return null
})

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    ...initialState,
    user: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null,
  },
  reducers: {
    clearError: state => {
      state.error = null
    },
  },
  extraReducers: builder => {
    builder
      // Регистрация
      .addCase(register.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.user
        state.token = action.payload.token
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Ошибка регистрации'
      })
      // Вход
      .addCase(login.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.user
        state.token = action.payload.token
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Ошибка входа'
      })
      // Выход
      .addCase(logout.fulfilled, state => {
        state.user = null
        state.token = null
      })
  },
})

export const { clearError } = authSlice.actions
export default authSlice.reducer

