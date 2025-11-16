import { useState, useEffect, useRef } from 'react'
import { Card, Input, DatePicker, Button, Row, Col, Spin, Empty, Typography, AutoComplete } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { AppDispatch, RootState } from '../store'
import { searchRoutes } from '../store/slices/routesSlice'
import { setSelectedRoute } from '../store/slices/bookingSlice'
import odataService from '../services/odata'
import type { Stop, RouteOption } from '../types'
import RouteCard from '../components/RouteCard'
import dayjs from 'dayjs'

const { Title } = Typography

// Извлечение названия города из остановки
function extractCityName(stop: Stop): string {
  const desc = stop.Description || ''
  return desc.split(',')[0].trim()
}

// Получение уникальных городов из остановок
function getUniqueCities(stops: Stop[]): string[] {
  const cities = new Set<string>()
  stops.forEach(stop => {
    const cityName = extractCityName(stop)
    if (cityName) {
      cities.add(cityName)
    }
  })
  return Array.from(cities).sort()
}

const SearchPage = () => {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const { routes, loading, error } = useSelector((state: RootState) => state.routes)
  const [origin, setOrigin] = useState(searchParams.get('from') || '')
  const [destination, setDestination] = useState(searchParams.get('to') || '')
  const [date, setDate] = useState(searchParams.get('date') ? dayjs(searchParams.get('date')) : dayjs())
  const [passengers, setPassengers] = useState(1)
  const [originOptions, setOriginOptions] = useState<{ value: string; label: string }[]>([])
  const [destOptions, setDestOptions] = useState<{ value: string; label: string }[]>([])
  const [allCities, setAllCities] = useState<string[]>([])

  // Загрузка всех городов для автодополнения
  useEffect(() => {
    const loadCities = async () => {
      const stops = await odataService.getStops()
      const cities = getUniqueCities(stops)
      setAllCities(cities)

      // Создаем опции для автодополнения
      const cityOptions = cities.map(city => ({
        value: city,
        label: city,
      }))
      setOriginOptions(cityOptions)
      setDestOptions(cityOptions)
    }
    loadCities()
  }, [])

  // Фильтрация городов при вводе
  useEffect(() => {
    const filterCities = (query: string, type: 'origin' | 'dest') => {
      if (query.length >= 1) {
        const filtered = allCities
          .filter(city => city.toLowerCase().includes(query.toLowerCase()))
          .map(city => ({
            value: city,
            label: city,
          }))
        if (type === 'origin') {
          setOriginOptions(filtered)
        } else {
          setDestOptions(filtered)
        }
      } else {
        // Показываем все города если поле пустое
        const allOptions = allCities.map(city => ({
          value: city,
          label: city,
        }))
        if (type === 'origin') {
          setOriginOptions(allOptions)
        } else {
          setDestOptions(allOptions)
        }
      }
    }

    const timeoutId = setTimeout(() => {
      filterCities(origin, 'origin')
      filterCities(destination, 'dest')
    }, 200)

    return () => clearTimeout(timeoutId)
  }, [origin, destination, allCities])

  const handleSearch = async () => {
    if (origin && destination && date) {
      await dispatch(
        searchRoutes({
          origin,
          destination,
          date: date.format('YYYY-MM-DD'),
        })
      )
    }
  }

  const handleRouteSelect = (route: RouteOption) => {
    dispatch(setSelectedRoute(route))
    navigate('/booking')
  }

  return (
    <div
      style={{
        padding: '24px',
        maxWidth: '1400px',
        margin: '0 auto',
        background: '#f5f5f5',
        minHeight: 'calc(100vh - 64px)',
      }}
    >
      <Card
        style={{
          marginBottom: '24px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
      >
        <Title level={2} style={{ marginBottom: '24px' }}>
          Поиск билетов
        </Title>
        <Row gutter={16}>
          <Col xs={24} sm={12} md={6}>
            <AutoComplete
              options={originOptions}
              value={origin}
              onChange={setOrigin}
              onSelect={setOrigin}
              placeholder="Откуда (город)"
              size="large"
              style={{ width: '100%' }}
              filterOption={(inputValue, option) =>
                option?.value?.toLowerCase().includes(inputValue.toLowerCase()) || false
              }
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <AutoComplete
              options={destOptions}
              value={destination}
              onChange={setDestination}
              onSelect={setDestination}
              placeholder="Куда (город)"
              size="large"
              style={{ width: '100%' }}
              filterOption={(inputValue, option) =>
                option?.value?.toLowerCase().includes(inputValue.toLowerCase()) || false
              }
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <DatePicker
              value={date}
              onChange={date => date && setDate(date)}
              size="large"
              style={{ width: '100%' }}
              format="DD.MM.YYYY"
              placeholder="Дата поездки"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Button
              type="primary"
              icon={<SearchOutlined />}
              size="large"
              onClick={handleSearch}
              loading={loading}
              block
              style={{
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
              }}
            >
              Найти
            </Button>
          </Col>
        </Row>
      </Card>

      {error && (
        <Card
          style={{
            marginBottom: '24px',
            borderRadius: '12px',
            background: '#fff2f0',
            border: '1px solid #ffccc7',
          }}
        >
          <Typography.Text type="danger">{error}</Typography.Text>
        </Card>
      )}

      {loading && (
        <Card style={{ borderRadius: '12px', textAlign: 'center', padding: '40px' }}>
          <Spin size="large" />
        </Card>
      )}

      {!loading && routes.length === 0 && !error && (
        <Card style={{ borderRadius: '12px', textAlign: 'center', padding: '40px' }}>
          <Empty description="Введите города и нажмите 'Найти' для поиска маршрутов" />
        </Card>
      )}

      {!loading && routes.length > 0 && (
        <Card
          style={{
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <Title level={3} style={{ marginBottom: '16px' }}>
            Найдено маршрутов: {routes.length}
          </Title>
          {routes.map(route => (
            <RouteCard key={route.id} route={route} onSelect={() => handleRouteSelect(route)} />
          ))}
        </Card>
      )}
    </div>
  )
}

export default SearchPage
