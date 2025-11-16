import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import odataService from '../../services/odata'
import { buildMultimodalRoute } from '../../services/routeBuilder'
import type { RouteOption, Flight, MultimodalRoute, Stop } from '../../types'

interface RoutesState {
  routes: RouteOption[]
  loading: boolean
  error: string | null
}

const initialState: RoutesState = {
  routes: [],
  loading: false,
  error: null,
}

// Извлечение названия города из остановки (убираем "Вокзал", "Аэропорт" и т.д.)
function extractCityName(stop: Stop): string {
  const desc = stop.Description || ''
  // Убираем все после запятой (например, "Москва, Центральный вокзал" -> "Москва")
  const cityName = desc.split(',')[0].trim()
  return cityName.toLowerCase()
}

// Поиск всех остановок в городе
function findStopsInCity(stops: Stop[], cityQuery: string): Stop[] {
  const cityLower = cityQuery.toLowerCase().trim()
  
  return stops.filter(stop => {
    const desc = stop.Description?.toLowerCase() || ''
    const code = stop.Code?.toLowerCase() || ''
    const full = stop.НаименованиеПолное?.toLowerCase() || ''
    const cityName = extractCityName(stop)
    
    // Проверяем по названию города (без вокзала)
    return (
      cityName.includes(cityLower) ||
      cityLower.includes(cityName) ||
      desc.includes(cityLower) ||
      code.includes(cityLower) ||
      full.includes(cityLower) ||
      cityLower === cityName ||
      cityLower === desc ||
      cityLower === code
    )
  })
}

// Поиск маршрутов с мультимодальной поддержкой
export const searchRoutes = createAsyncThunk(
  'routes/search',
  async (params: { origin: string; destination: string; date: string }) => {
    const [year, month, day] = params.date.split('-')
    const startDate = `${year}-${month}-${day}`
    const endDate = startDate

    // Получаем данные
    const [flights, stops, routes] = await Promise.all([
      odataService.getFlightsByDate(startDate, endDate),
      odataService.getStops(),
      odataService.getRoutes(),
    ])

    // Нормализуем поисковые запросы
    const originLower = params.origin.toLowerCase().trim()
    const destLower = params.destination.toLowerCase().trim()

    // Находим ВСЕ остановки в городах отправления и назначения
    const originStops = findStopsInCity(stops, originLower)
    const destStops = findStopsInCity(stops, destLower)

    if (originStops.length === 0 || destStops.length === 0) {
      console.log('Не найдены остановки в городах:', {
        origin: params.origin,
        destination: params.destination,
        originStops: originStops.length,
        destStops: destStops.length,
      })
      return []
    }

    console.log('Найдены остановки:', {
      originCity: params.origin,
      originStops: originStops.map(s => s.Description),
      destCity: params.destination,
      destStops: destStops.map(s => s.Description),
    })

    // Собираем все маршруты между любыми остановками этих городов
    const allMultimodalRoutes: MultimodalRoute[] = []

    for (const originStop of originStops) {
      for (const destStop of destStops) {
        // Пропускаем если это одна и та же остановка
        if (originStop.Ref_Key === destStop.Ref_Key) continue

        // Строим маршруты между этими остановками
        const routesBetween = await buildMultimodalRoute(
          originStop,
          destStop,
          startDate,
          flights,
          routes,
          stops
        )

        allMultimodalRoutes.push(...routesBetween)
      }
    }

    if (allMultimodalRoutes.length === 0) {
      console.log('Не найдены маршруты между городами')
      return []
    }

    // Преобразуем мультимодальные маршруты в RouteOption
    const routeOptions: RouteOption[] = allMultimodalRoutes.map((mmRoute: MultimodalRoute) => {
      const firstSegment = mmRoute.segments[0]
      const lastSegment = mmRoute.segments[mmRoute.segments.length - 1]

      return {
        id: mmRoute.id,
        origin: firstSegment.origin,
        destination: lastSegment.destination,
        departureTime: firstSegment.departureTime,
        arrivalTime: lastSegment.arrivalTime,
        duration: mmRoute.totalDuration,
        price: mmRoute.totalPrice,
        availableSeats: Math.min(...mmRoute.segments.map(s => s.availableSeats)),
        routeNumber: mmRoute.segments.map(s => s.routeNumber).join(' → '),
        transportType: firstSegment.transportType,
        flightKey: firstSegment.flightKey,
        originStopKey: firstSegment.originKey,
        destStopKey: lastSegment.destKey,
        // Помечаем как мультимодальный если больше одного сегмента
        isMultimodal: mmRoute.segments.length > 1 || mmRoute.transfers > 0,
        multimodalRoute: mmRoute,
      }
    })

    // Удаляем дубликаты по ID
    const uniqueRoutes = routeOptions.filter(
      (route, index, self) => index === self.findIndex(r => r.id === route.id)
    )

    // Сортируем по цене и времени отправления
    return uniqueRoutes.sort((a, b) => {
      if (a.price !== b.price) return a.price - b.price
      return a.departureTime.localeCompare(b.departureTime)
    })
  }
)

const routesSlice = createSlice({
  name: 'routes',
  initialState,
  reducers: {
    clearRoutes: state => {
      state.routes = []
      state.error = null
    },
  },
  extraReducers: builder => {
    builder
      .addCase(searchRoutes.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(searchRoutes.fulfilled, (state, action) => {
        state.loading = false
        state.routes = action.payload
      })
      .addCase(searchRoutes.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Ошибка поиска маршрутов'
      })
  },
})

export const { clearRoutes } = routesSlice.actions
export default routesSlice.reducer
