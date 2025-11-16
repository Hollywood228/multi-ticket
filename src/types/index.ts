// OData API типы
export interface ODataResponse<T> {
  value: T[]
  '@odata.context'?: string
}

// ========== МАРШРУТЫ И ОСТАНОВКИ ==========
export interface Route {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Code: string
  Description: string
  Маршрут_Key?: string
  ОстановкаОтправления?: string
  ОстановкаНазначения?: string
  ТипТранспорта?: string
}

export interface RouteStop {
  Ref_Key: string
  LineNumber: number
  Маршрут_Key: string
  Остановка_Key: string
  ВремяПрибытия?: string
  ВремяОтправления?: string
  Порядок?: number
}

export interface Stop {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Code: string
  Description: string
  НаименованиеПолное?: string
  Широта?: number
  Долгота?: number
}

// ========== РЕЙСЫ И РАСПИСАНИЕ ==========
export interface Flight {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Date: string
  Number: string
  Рейс_Key?: string
  Маршрут_Key?: string
  ВремяОтправления?: string
  ВремяПрибытия?: string
  НомерРейса?: string
  РейсРасписания_Key?: string
  ТипТранспорта?: string
}

export interface FlightSchedule {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Code: string
  Description: string
  Рейс_Key?: string
  ДеньНедели?: number
  ВремяОтправления?: string
  ВремяПрибытия?: string
  ДатаНачалаДействия?: string
  ДатаОкончанияДействия?: string
}

export interface ActualFlight {
  Period: string
  РейсРасписания_Key: string
  Рейс_Key?: string
  Дата?: string
  ВремяОтправления?: string
  ВремяПрибытия?: string
}

export interface FlightSaleStatus {
  Period: string
  Рейс_Key: string
  СостояниеПродажи?: string
  ДоступноМест?: number
}

// ========== ТАРИФЫ, ЦЕНЫ, ЛЬГОТЫ, СБОРЫ ==========
export interface ActiveTariff {
  Period: string
  Тариф_Key: string
  ТарифнаяСетка_Key?: string
  Цена?: number
  ДатаНачала?: string
  ДатаОкончания?: string
}

export interface FlightTariff {
  Period: string
  Рейс_Key: string
  Тариф_Key: string
  Цена?: number
  ДатаНачала?: string
  ДатаОкончания?: string
}

export interface Tariff {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Code: string
  Description: string
  ТарифнаяСетка_Key?: string
  Цена?: number
}

export interface Benefit {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Code: string
  Description: string
  ПроцентСкидки?: number
}

export interface Fee {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Code: string
  Description: string
  Сумма?: number
}

// ========== БРОНИРОВАНИЕ И ЗАНЯТОСТЬ МЕСТ ==========
export interface SeatOccupancy {
  Period: string
  Рейс_Key: string
  Место?: string
  Занято?: boolean
  Билет_Key?: string
}

export interface SeatBlock {
  Period: string
  Рейс_Key: string
  Место?: string
  Заблокировано?: boolean
  ВремяБлокировки?: string
}

export interface FlightReservation {
  Period: string
  Рейс_Key: string
  КоличествоМест?: number
  ВремяБронирования?: string
  Статус?: string
}

// ========== БИЛЕТЫ, ЗАКАЗЫ, ПРОДАЖИ ==========
export interface TicketOrder {
  Ref_Key?: string
  DataVersion?: string
  DeletionMark?: boolean
  Date: string
  Number: string
  Рейс_Key: string
  ОстановкаОтправления_Key: string
  ОстановкаНазначения_Key: string
  КоличествоБилетов: number
  Сумма?: number
  Статус?: string
  Пассажиры?: Passenger[]
  Тариф_Key?: string
  Льгота_Key?: string
}

export interface Ticket {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Date: string
  Number: string
  Рейс_Key: string
  Заказ_Key?: string
  Пассажир?: Passenger
  Место?: string
  Цена?: number
  Статус?: string
  QRCode?: string
}

export interface Payment {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Date: string
  Number: string
  Заказ_Key?: string
  Сумма?: number
  СпособОплаты?: string
  Статус?: string
}

// ========== ВОЗВРАТЫ ==========
export interface TicketRefund {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Date: string
  Number: string
  Билет_Key: string
  Причина?: string
  СуммаВозврата?: number
  Статус?: string
}

export interface PaymentRefund {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Date: string
  Number: string
  Оплата_Key: string
  СуммаВозврата?: number
  Статус?: string
}

// ========== КАССА И ФИНАНСЫ ==========
export interface CashShift {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Date: string
  Number: string
  ДатаОткрытия?: string
  ДатаЗакрытия?: string
  СуммаВКассе?: number
  Статус?: string
}

export interface CashReceipt {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Date: string
  Number: string
  Сумма?: number
  Назначение?: string
  КассоваяСмена_Key?: string
}

export interface CashExpense {
  Ref_Key: string
  DataVersion: string
  DeletionMark: boolean
  Date: string
  Number: string
  Сумма?: number
  Назначение?: string
  КассоваяСмена_Key?: string
}

export interface Sale {
  Period: string
  Рейс_Key: string
  Билет_Key: string
  Сумма?: number
  Дата?: string
}

// ========== ПАССАЖИР ==========
export interface Passenger {
  Фамилия: string
  Имя: string
  Отчество?: string
  Документ?: string
  Телефон?: string
  Email?: string
  ДатаРождения?: string
  Льгота_Key?: string
}

// ========== UI ТИПЫ ==========
export interface SearchParams {
  origin: string
  destination: string
  date: string
  passengers: number
}

export type TransportType = 'bus' | 'train' | 'plane' | 'ship' | 'taxi'

// Сегмент маршрута
export interface RouteSegment {
  id: string
  transportType: TransportType
  origin: string
  destination: string
  originKey: string
  destKey: string
  departureTime: string
  arrivalTime: string
  duration: number
  price: number
  routeNumber: string
  flightKey?: string
  routeKey?: string
  availableSeats: number
  // Для такси
  taxiPrice?: number
  taxiDistance?: number
  // Для страховки
  insurancePrice?: number
  insuranceType?: string
}

// Отель
export interface Hotel {
  id: string
  name: string
  city: string
  address: string
  pricePerNight: number
  rating?: number
  image?: string
  amenities?: string[]
}

// Мультимодальный маршрут
export interface MultimodalRoute {
  id: string
  segments: RouteSegment[]
  totalDuration: number
  totalPrice: number
  transfers: number
  // Детализация цены
  priceBreakdown: {
    tickets: number // Сумма билетов
    taxi: number // Сумма такси для пересадок
    insurance: number // Сумма страховок
    hotel: number // Сумма отеля
    total: number // Итоговая сумма
  }
  // Время пересадок
  transferTimes: Array<{
    from: string
    to: string
    duration: number // Время ожидания в минутах
    taxiNeeded: boolean
    taxiPrice?: number
  }>
  // Отель в конечном пункте
  hotel?: Hotel
}

export interface RouteOption {
  id: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  duration: number
  price: number
  availableSeats: number
  routeNumber: string
  transportType: TransportType
  stops?: string[]
  flightKey?: string
  routeKey?: string
  originStopKey?: string
  destStopKey?: string
  tariff?: Tariff
  benefits?: Benefit[]
  fees?: Fee[]
  // Для мультимодальных маршрутов
  isMultimodal?: boolean
  multimodalRoute?: MultimodalRoute
}

export interface BookingData {
  route: RouteOption
  passengers: Passenger[]
  tariff?: Tariff
  benefit?: Benefit
  totalPrice: number
  // Дополнительные услуги
  taxiServices?: Array<{
    from: string
    to: string
    price: number
  }>
  insurance?: Array<{
    segmentId: string
    type: string
    price: number
  }>
}

export interface OrderData {
  order: TicketOrder
  tickets: Ticket[]
  payment?: Payment
  qrCode?: string
}
