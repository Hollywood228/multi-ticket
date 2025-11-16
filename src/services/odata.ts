// OData API сервис с моковыми данными
import type {
  Route,
  Stop,
  RouteStop,
  Flight,
  FlightSchedule,
  ActualFlight,
  FlightSaleStatus,
  Tariff,
  FlightTariff,
  ActiveTariff,
  Benefit,
  Fee,
  SeatOccupancy,
  SeatBlock,
  FlightReservation,
  TicketOrder,
  Ticket,
  Payment,
  TicketRefund,
  PaymentRefund,
  CashShift,
  CashReceipt,
  CashExpense,
  Sale,
} from '../types'
import {
  mockStops,
  mockRoutes,
  mockTariffs,
  mockBenefits,
  mockFees,
  getMockFlightsByDate,
  getMockFlightTariffs,
  getMockSeatOccupancy,
} from '../data/mockData'

// Используем моковые данные вместо реального API
const USE_MOCK_DATA = true

// Кеш для расписания и тарифов
const cache = new Map<string, { data: unknown; timestamp: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 минут

// Функция кеширования
function getCached<T>(key: string): T | null {
  const cached = cache.get(key)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data as T
  }
  return null
}

function setCached<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() })
}

// OData API сервис
export const odataService = {
  // ========== МАРШРУТЫ И ОСТАНОВКИ ==========
  async getRoutes(): Promise<Route[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockRoutes)
    }
    // Реальный API код здесь (закомментирован)
    return mockRoutes
  },

  async getRouteStops(_routeKey: string): Promise<RouteStop[]> {
    // Моковые данные для остановок маршрута
    return Promise.resolve([])
  },

  async getStops(): Promise<Stop[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockStops)
    }
    return mockStops
  },

  async searchStops(query: string): Promise<Stop[]> {
    if (USE_MOCK_DATA) {
      const lowerQuery = query.toLowerCase()
      return Promise.resolve(
        mockStops.filter(
          stop =>
            stop.Description?.toLowerCase().includes(lowerQuery) ||
            stop.Code?.toLowerCase().includes(lowerQuery) ||
            stop.НаименованиеПолное?.toLowerCase().includes(lowerQuery)
        )
      )
    }
    return mockStops.filter(
      stop =>
        stop.Description?.toLowerCase().includes(query.toLowerCase()) ||
        stop.Code?.toLowerCase().includes(query.toLowerCase())
    )
  },

  // ========== РЕЙСЫ И РАСПИСАНИЕ ==========
  async getFlightsByDate(startDate: string, endDate: string): Promise<Flight[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(getMockFlightsByDate(startDate, endDate))
    }
    return getMockFlightsByDate(startDate, endDate)
  },

  async getSchedule(startDate: string, endDate: string): Promise<FlightSchedule[]> {
    const cacheKey = `schedule_${startDate}_${endDate}`
    const cached = getCached<FlightSchedule[]>(cacheKey)
    if (cached) return cached

    // Генерируем расписание из рейсов
    const flights = await this.getFlightsByDate(startDate, endDate)
    const schedule: FlightSchedule[] = flights.map(flight => ({
      Ref_Key: `schedule-${flight.Ref_Key}`,
      DataVersion: '1',
      DeletionMark: false,
      Code: flight.Number,
      Description: `Расписание ${flight.Number}`,
      Рейс_Key: flight.Ref_Key,
      ВремяОтправления: flight.ВремяОтправления,
      ВремяПрибытия: flight.ВремяПрибытия,
      ДатаНачалаДействия: startDate,
      ДатаОкончанияДействия: endDate,
    }))

    setCached(cacheKey, schedule)
    return schedule
  },

  async getActualFlights(startDate: string, endDate: string): Promise<ActualFlight[]> {
    const flights = await this.getFlightsByDate(startDate, endDate)
    return flights.map(flight => ({
      Period: `${flight.Date}T00:00:00`,
      РейсРасписания_Key: `schedule-${flight.Ref_Key}`,
      Рейс_Key: flight.Ref_Key,
      Дата: flight.Date,
      ВремяОтправления: flight.ВремяОтправления,
      ВремяПрибытия: flight.ВремяПрибытия,
    }))
  },

  async getFlightSaleStatus(flightKey: string): Promise<FlightSaleStatus | null> {
    const seatOccupancy = await this.getSeatOccupancy(flightKey)
    const availableSeats = seatOccupancy.filter(s => !s.Занято).length

    return {
      Period: new Date().toISOString(),
      Рейс_Key: flightKey,
      СостояниеПродажи: availableSeats > 0 ? 'Доступен' : 'Распродан',
      ДоступноМест: availableSeats,
    }
  },

  // ========== ТАРИФЫ, ЦЕНЫ, ЛЬГОТЫ, СБОРЫ ==========
  async getTariffs(): Promise<Tariff[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockTariffs)
    }
    return mockTariffs
  },

  async getActiveTariffs(startDate: string, endDate: string): Promise<ActiveTariff[]> {
    const cacheKey = `active_tariffs_${startDate}_${endDate}`
    const cached = getCached<ActiveTariff[]>(cacheKey)
    if (cached) return cached

    const activeTariffs: ActiveTariff[] = mockTariffs.map(tariff => ({
      Period: `${startDate}T00:00:00`,
      Тариф_Key: tariff.Ref_Key,
      ТарифнаяСетка_Key: tariff.ТарифнаяСетка_Key,
      Цена: tariff.Цена,
      ДатаНачала: startDate,
      ДатаОкончания: endDate,
    }))

    setCached(cacheKey, activeTariffs)
    return activeTariffs
  },

  async getFlightTariffs(
    flightKey: string,
    startDate: string,
    endDate: string
  ): Promise<FlightTariff[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(getMockFlightTariffs(flightKey, startDate, endDate))
    }
    return getMockFlightTariffs(flightKey, startDate, endDate)
  },

  async getBenefits(): Promise<Benefit[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockBenefits)
    }
    return mockBenefits
  },

  async getFees(): Promise<Fee[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockFees)
    }
    return mockFees
  },

  // ========== БРОНИРОВАНИЕ И ЗАНЯТОСТЬ МЕСТ ==========
  async getSeatOccupancy(flightKey: string): Promise<SeatOccupancy[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(getMockSeatOccupancy(flightKey))
    }
    return getMockSeatOccupancy(flightKey)
  },

  async getSeatBlocks(_flightKey: string): Promise<SeatBlock[]> {
    return Promise.resolve([])
  },

  async getFlightReservations(_flightKey: string): Promise<FlightReservation[]> {
    return Promise.resolve([])
  },

  // ========== БИЛЕТЫ, ЗАКАЗЫ, ПРОДАЖИ ==========
  async createTicketOrder(order: TicketOrder): Promise<TicketOrder> {
    // Симуляция создания заказа
    const createdOrder: TicketOrder = {
      ...order,
      Ref_Key: `order-${Date.now()}`,
      Number: `ORD-${Date.now()}`,
      Date: new Date().toISOString(),
      Статус: 'Создан',
    }
    return Promise.resolve(createdOrder)
  },

  async createPayment(payment: Partial<Payment>): Promise<Payment> {
    // Симуляция создания оплаты
    const createdPayment: Payment = {
      Ref_Key: `payment-${Date.now()}`,
      DataVersion: '1',
      DeletionMark: false,
      Date: new Date().toISOString(),
      Number: `PAY-${Date.now()}`,
      ...payment,
      Статус: 'Оплачен',
    } as Payment
    return Promise.resolve(createdPayment)
  },

  async getTicket(_ticketKey: string): Promise<Ticket | null> {
    return Promise.resolve(null)
  },

  async getTicketsByOrder(_orderKey: string): Promise<Ticket[]> {
    // Генерируем моковые билеты для заказа
    const tickets: Ticket[] = []
    // В реальности здесь будет запрос к API
    return Promise.resolve(tickets)
  },

  async getFlightTickets(_flightKey: string): Promise<Ticket[]> {
    return Promise.resolve([])
  },

  // ========== ВОЗВРАТЫ ==========
  async createTicketRefund(refund: Partial<TicketRefund>): Promise<TicketRefund> {
    const createdRefund: TicketRefund = {
      Ref_Key: `refund-${Date.now()}`,
      DataVersion: '1',
      DeletionMark: false,
      Date: new Date().toISOString(),
      Number: `REF-${Date.now()}`,
      ...refund,
      Статус: 'Создан',
    } as TicketRefund
    return Promise.resolve(createdRefund)
  },

  async createPaymentRefund(refund: Partial<PaymentRefund>): Promise<PaymentRefund> {
    const createdRefund: PaymentRefund = {
      Ref_Key: `payrefund-${Date.now()}`,
      DataVersion: '1',
      DeletionMark: false,
      Date: new Date().toISOString(),
      Number: `PAYREF-${Date.now()}`,
      ...refund,
      Статус: 'Создан',
    } as PaymentRefund
    return Promise.resolve(createdRefund)
  },

  async getRefundTypes(): Promise<unknown[]> {
    return Promise.resolve([])
  },

  // ========== КАССА И ФИНАНСЫ ==========
  async getCashShift(_shiftKey: string): Promise<CashShift | null> {
    return Promise.resolve(null)
  },

  async createCashReceipt(receipt: Partial<CashReceipt>): Promise<CashReceipt> {
    const createdReceipt: CashReceipt = {
      Ref_Key: `receipt-${Date.now()}`,
      DataVersion: '1',
      DeletionMark: false,
      Date: new Date().toISOString(),
      Number: `REC-${Date.now()}`,
      ...receipt,
    } as CashReceipt
    return Promise.resolve(createdReceipt)
  },

  async createCashExpense(expense: Partial<CashExpense>): Promise<CashExpense> {
    const createdExpense: CashExpense = {
      Ref_Key: `expense-${Date.now()}`,
      DataVersion: '1',
      DeletionMark: false,
      Date: new Date().toISOString(),
      Number: `EXP-${Date.now()}`,
      ...expense,
    } as CashExpense
    return Promise.resolve(createdExpense)
  },

  // ========== АНАЛИТИКА ==========
  async getSales(_startDate: string, _endDate: string): Promise<Sale[]> {
    return Promise.resolve([])
  },

  async getSalesByOrigin(_startDate: string, _endDate: string): Promise<Sale[]> {
    return Promise.resolve([])
  },

  // Получить метаданные
  async getMetadata(): Promise<unknown> {
    return Promise.resolve({})
  },

  // Очистить кеш
  clearCache(): void {
    cache.clear()
  },
}

export default odataService
