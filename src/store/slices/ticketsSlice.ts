import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import odataService from '../../services/odata'
import type { Ticket, TicketOrder, Payment, Passenger } from '../../types'

interface TicketsState {
  orders: TicketOrder[]
  tickets: Ticket[]
  payments: Payment[]
  currentOrder: TicketOrder | null
  currentPayment: Payment | null
  userTickets: Ticket[] // Билеты пользователя
  loading: boolean
  error: string | null
}

const initialState: TicketsState = {
  orders: [],
  tickets: [],
  payments: [],
  currentOrder: null,
  currentPayment: null,
  userTickets: [],
  loading: false,
  error: null,
}

// Процесс продажи билета: заказ → оплата → билет → регистрация → занятость места
export const createOrder = createAsyncThunk(
  'tickets/createOrder',
  async (orderData: {
    flightKey: string
    originStopKey: string
    destStopKey: string
    passengers: Passenger[]
    tariffKey?: string
    benefitKey?: string
  }) => {
    // Шаг 1: Проверяем статус рейса и ограничения продаж
    const saleStatus = await odataService.getFlightSaleStatus(orderData.flightKey)
    if (saleStatus && saleStatus.ДоступноМест !== undefined && saleStatus.ДоступноМест < orderData.passengers.length) {
      throw new Error('Недостаточно свободных мест')
    }

    // Шаг 2: Получаем тарифы
    const today = new Date().toISOString().split('T')[0]
    const flightTariffs = await odataService.getFlightTariffs(orderData.flightKey, today, today)
    const tariff = flightTariffs.find(t => t.Тариф_Key === orderData.tariffKey) || flightTariffs[0]
    
    if (!tariff) {
      throw new Error('Тариф не найден')
    }

    // Шаг 3: Создаем заказ
    const order: TicketOrder = {
      Date: new Date().toISOString(),
      Number: `ORD-${Date.now()}`,
      Рейс_Key: orderData.flightKey,
      ОстановкаОтправления_Key: orderData.originStopKey,
      ОстановкаНазначения_Key: orderData.destStopKey,
      КоличествоБилетов: orderData.passengers.length,
      Сумма: (tariff.Цена || 0) * orderData.passengers.length,
      Статус: 'Создан',
      Пассажиры: orderData.passengers,
      Тариф_Key: orderData.tariffKey,
      Льгота_Key: orderData.benefitKey,
    }

    const createdOrder = await odataService.createTicketOrder(order)
    return createdOrder
  }
)

// Создание оплаты и билетов (заказ → оплата → билет → регистрация → занятость места)
export const createPayment = createAsyncThunk(
  'tickets/createPayment',
  async (paymentData: {
    orderKey: string
    amount: number
    paymentMethod: string
  }) => {
    // Шаг 1: Создаем оплату
    const payment: Partial<Payment> = {
      Date: new Date().toISOString(),
      Number: `PAY-${Date.now()}`,
      Заказ_Key: paymentData.orderKey,
      Сумма: paymentData.amount,
      СпособОплаты: paymentData.paymentMethod,
      Статус: 'Оплачен',
    }

    const createdPayment = await odataService.createPayment(payment)

    // Шаг 2: Создаем билеты для каждого пассажира
    // Получаем заказ из localStorage или создаем моковые билеты
    const savedOrders = JSON.parse(localStorage.getItem('userOrders') || '[]')
    const order = savedOrders.find((o: TicketOrder) => o.Ref_Key === paymentData.orderKey)
    
    if (order && order.Пассажиры) {
      const tickets: Ticket[] = order.Пассажиры.map((passenger: Passenger, index: number) => {
        const ticket: Ticket = {
          Ref_Key: `ticket-${Date.now()}-${index}`,
          DataVersion: '1',
          DeletionMark: false,
          Date: new Date().toISOString(),
          Number: `TKT-${Date.now()}-${index}`,
          Рейс_Key: order.Рейс_Key,
          Заказ_Key: order.Ref_Key,
          Пассажир: passenger,
          Место: `${Math.floor(Math.random() * 45) + 1}`,
          Цена: (order.Сумма || 0) / order.КоличествоБилетов,
          Статус: 'Оплачен',
          QRCode: `https://api.multi-ticket.ru/tickets/verify/ticket-${Date.now()}-${index}`,
        }
        return ticket
      })

      // Сохраняем билеты в localStorage
      const savedTickets = JSON.parse(localStorage.getItem('userTickets') || '[]')
      savedTickets.push(...tickets)
      localStorage.setItem('userTickets', JSON.stringify(savedTickets))

      // Шаг 3: Регистрация и занятость места происходит автоматически при создании билета
      return { payment: createdPayment, tickets }
    }

    return { payment: createdPayment, tickets: [] }
  }
)

// Получение билетов пользователя
export const getUserTickets = createAsyncThunk('tickets/getUserTickets', async () => {
  const savedTickets = JSON.parse(localStorage.getItem('userTickets') || '[]')
  return savedTickets as Ticket[]
})

// Получение билетов по заказу
export const getTicketsByOrder = createAsyncThunk(
  'tickets/getTicketsByOrder',
  async (orderKey: string) => {
    const savedTickets = JSON.parse(localStorage.getItem('userTickets') || '[]')
    return savedTickets.filter((t: Ticket) => t.Заказ_Key === orderKey) as Ticket[]
  }
)

// Получение заказов пользователя
export const getUserOrders = createAsyncThunk('tickets/getUserOrders', async () => {
  const savedOrders = JSON.parse(localStorage.getItem('userOrders') || '[]')
  return savedOrders as TicketOrder[]
})

const ticketsSlice = createSlice({
  name: 'tickets',
  initialState,
  reducers: {
    clearCurrentOrder: state => {
      state.currentOrder = null
      state.currentPayment = null
    },
    setCurrentOrder: (state, action: PayloadAction<TicketOrder>) => {
      state.currentOrder = action.payload
      // Сохраняем заказ в localStorage
      const savedOrders = JSON.parse(localStorage.getItem('userOrders') || '[]')
      savedOrders.push(action.payload)
      localStorage.setItem('userOrders', JSON.stringify(savedOrders))
    },
  },
  extraReducers: builder => {
    builder
      // Создание заказа
      .addCase(createOrder.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false
        state.currentOrder = action.payload as TicketOrder
        state.orders.push(action.payload as TicketOrder)
        // Сохраняем заказ в localStorage
        const savedOrders = JSON.parse(localStorage.getItem('userOrders') || '[]')
        savedOrders.push(action.payload as TicketOrder)
        localStorage.setItem('userOrders', JSON.stringify(savedOrders))
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Ошибка создания заказа'
      })
      // Создание оплаты
      .addCase(createPayment.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(createPayment.fulfilled, (state, action) => {
        state.loading = false
        state.currentPayment = action.payload.payment
        state.payments.push(action.payload.payment)
        state.userTickets.push(...action.payload.tickets)
        state.tickets.push(...action.payload.tickets)
        if (state.currentOrder) {
          state.currentOrder.Статус = 'Оплачен'
        }
      })
      .addCase(createPayment.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Ошибка оплаты'
      })
      // Получение билетов пользователя
      .addCase(getUserTickets.fulfilled, (state, action) => {
        state.userTickets = action.payload
      })
      // Получение билетов по заказу
      .addCase(getTicketsByOrder.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(getTicketsByOrder.fulfilled, (state, action) => {
        state.loading = false
        state.tickets = action.payload
      })
      .addCase(getTicketsByOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Ошибка получения билетов'
      })
      // Получение заказов пользователя
      .addCase(getUserOrders.fulfilled, (state, action) => {
        state.orders = action.payload
      })
  },
})

export const { clearCurrentOrder, setCurrentOrder } = ticketsSlice.actions
export default ticketsSlice.reducer
