import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import odataService from '../../services/odata'
import type { TicketRefund, PaymentRefund } from '../../types'

interface RefundsState {
  ticketRefunds: TicketRefund[]
  paymentRefunds: PaymentRefund[]
  loading: boolean
  error: string | null
}

const initialState: RefundsState = {
  ticketRefunds: [],
  paymentRefunds: [],
  loading: false,
  error: null,
}

// Возврат билета: возврат билета → возврат оплаты → освобождение места
export const createTicketRefund = createAsyncThunk(
  'refunds/createTicketRefund',
  async (refundData: {
    ticketKey: string
    reason: string
    refundAmount?: number
  }) => {
    // Шаг 1: Создаем возврат билета
    const ticketRefund: Partial<TicketRefund> = {
      Date: new Date().toISOString(),
      Number: `REF-${Date.now()}`,
      Билет_Key: refundData.ticketKey,
      Причина: refundData.reason,
      СуммаВозврата: refundData.refundAmount,
      Статус: 'Создан',
    }

    const createdRefund = await odataService.createTicketRefund(ticketRefund)
    return createdRefund
  }
)

// Возврат оплаты
export const createPaymentRefund = createAsyncThunk(
  'refunds/createPaymentRefund',
  async (refundData: {
    paymentKey: string
    refundAmount: number
    reason?: string
  }) => {
    const paymentRefund: Partial<PaymentRefund> = {
      Date: new Date().toISOString(),
      Number: `PAYREF-${Date.now()}`,
      Оплата_Key: refundData.paymentKey,
      СуммаВозврата: refundData.refundAmount,
      Статус: 'Создан',
    }

    const createdRefund = await odataService.createPaymentRefund(paymentRefund)
    return createdRefund
  }
)

// Полный процесс возврата: билет + оплата
export const processFullRefund = createAsyncThunk(
  'refunds/processFullRefund',
  async (refundData: {
    ticketKey: string
    paymentKey: string
    reason: string
    refundAmount: number
  }) => {
    // Шаг 1: Возврат билета
    const ticketRefund = await odataService.createTicketRefund({
      Date: new Date().toISOString(),
      Number: `REF-${Date.now()}`,
      Билет_Key: refundData.ticketKey,
      Причина: refundData.reason,
      СуммаВозврата: refundData.refundAmount,
      Статус: 'Создан',
    })

    // Шаг 2: Возврат оплаты
    const paymentRefund = await odataService.createPaymentRefund({
      Date: new Date().toISOString(),
      Number: `PAYREF-${Date.now()}`,
      Оплата_Key: refundData.paymentKey,
      СуммаВозврата: refundData.refundAmount,
      Статус: 'Создан',
    })

    // Шаг 3: Освобождение места (происходит автоматически при возврате билета)
    return { ticketRefund, paymentRefund }
  }
)

const refundsSlice = createSlice({
  name: 'refunds',
  initialState,
  reducers: {
    clearRefunds: (state) => {
      state.ticketRefunds = []
      state.paymentRefunds = []
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createTicketRefund.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createTicketRefund.fulfilled, (state, action) => {
        state.loading = false
        state.ticketRefunds.push(action.payload)
      })
      .addCase(createTicketRefund.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Ошибка возврата билета'
      })
      .addCase(createPaymentRefund.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createPaymentRefund.fulfilled, (state, action) => {
        state.loading = false
        state.paymentRefunds.push(action.payload)
      })
      .addCase(createPaymentRefund.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Ошибка возврата оплаты'
      })
      .addCase(processFullRefund.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(processFullRefund.fulfilled, (state, action) => {
        state.loading = false
        state.ticketRefunds.push(action.payload.ticketRefund)
        state.paymentRefunds.push(action.payload.paymentRefund)
      })
      .addCase(processFullRefund.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Ошибка полного возврата'
      })
  },
})

export const { clearRefunds } = refundsSlice.actions
export default refundsSlice.reducer

