import { Card, Button, Typography, Space, Tag, Collapse } from 'antd'
import {
  ArrowRightOutlined,
  ClockCircleOutlined,
  UserOutlined,
  SwapOutlined,
} from '@ant-design/icons'
import type { RouteOption, TransportType } from '../types'

const { Text, Title } = Typography
const { Panel } = Collapse

interface RouteCardProps {
  route: RouteOption
  onSelect: () => void
}

const transportIcons: Record<TransportType, string> = {
  bus: '🚌',
  train: '🚂',
  plane: '✈️',
  ship: '🚢',
  taxi: '🚕',
}

const transportNames: Record<TransportType, string> = {
  bus: 'Автобус',
  train: 'Поезд',
  plane: 'Самолет',
  ship: 'Речной',
  taxi: 'Такси',
}

const transportColors: Record<TransportType, string> = {
  bus: 'blue',
  train: 'green',
  plane: 'purple',
  ship: 'cyan',
  taxi: 'orange',
}

const RouteCard = ({ route, onSelect }: RouteCardProps) => {
  const formatTime = (time: string) => {
    if (!time) return '--:--'
    return time.substring(0, 5)
  }

  const transportType = route.transportType || 'bus'
  const isMultimodal = route.isMultimodal && route.multimodalRoute

  return (
    <Card
      hoverable
      style={{
        borderRadius: '16px',
        marginBottom: '16px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        transition: 'all 0.3s ease',
        border: 'none',
        overflow: 'hidden',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)'
        e.currentTarget.style.transform = 'translateY(-4px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            {isMultimodal && route.multimodalRoute ? (
              <>
                <Tag
                  color="purple"
                  style={{
                    borderRadius: '8px',
                    padding: '4px 12px',
                    fontSize: '14px',
                    fontWeight: 600,
                  }}
                >
                  🎫 Комбинированный маршрут
                </Tag>
                {route.multimodalRoute.segments.map((segment, index) => (
                  <Tag
                    key={index}
                    color={transportColors[segment.transportType]}
                    style={{
                      borderRadius: '8px',
                      padding: '4px 12px',
                      fontSize: '14px',
                      fontWeight: 600,
                    }}
                  >
                    {transportIcons[segment.transportType]} {transportNames[segment.transportType]}
                  </Tag>
                ))}
                {route.multimodalRoute.transfers > 0 && (
                  <Tag color="orange" style={{ borderRadius: '8px', padding: '4px 12px' }}>
                    <SwapOutlined /> {route.multimodalRoute.transfers} пересадка
                  </Tag>
                )}
              </>
            ) : (
              <Tag
                color={transportColors[transportType]}
                style={{
                  borderRadius: '8px',
                  padding: '4px 12px',
                  fontSize: '14px',
                  fontWeight: 600,
                }}
              >
                {transportIcons[transportType]} {transportNames[transportType]}
              </Tag>
            )}
          </div>
          {route.availableSeats > 0 ? (
            <Tag color="green" style={{ borderRadius: '8px', padding: '4px 12px' }}>
              <UserOutlined /> {route.availableSeats} мест
            </Tag>
          ) : (
            <Tag color="red" style={{ borderRadius: '8px', padding: '4px 12px' }}>
              Нет мест
            </Tag>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <Text strong style={{ fontSize: '18px', color: '#1a1a1a' }}>
              {route.origin}
            </Text>
            <br />
            <Text type="secondary" style={{ fontSize: '16px', fontWeight: 500 }}>
              {formatTime(route.departureTime)}
            </Text>
          </div>
          <ArrowRightOutlined style={{ fontSize: '24px', color: '#667eea' }} />
          <div style={{ textAlign: 'right' }}>
            <Text strong style={{ fontSize: '18px', color: '#1a1a1a' }}>
              {route.destination}
            </Text>
            <br />
            <Text type="secondary" style={{ fontSize: '16px', fontWeight: 500 }}>
              {formatTime(route.arrivalTime)}
            </Text>
          </div>
        </div>

        {route.duration > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              background: '#f5f5f5',
              borderRadius: '8px',
            }}
          >
            <ClockCircleOutlined style={{ color: '#667eea' }} />
            <Text type="secondary">
              В пути: {Math.floor(route.duration / 60)}ч {route.duration % 60}м
            </Text>
          </div>
        )}

        {/* Детализация цены для мультимодальных маршрутов */}
        {isMultimodal && route.multimodalRoute && (
          <Collapse
            ghost
            defaultActiveKey={['1']}
            style={{
              background: '#f9f9f9',
              borderRadius: '8px',
              border: '1px solid #f0f0f0',
              marginTop: '12px',
            }}
          >
            <Panel header="📋 Детализация маршрута и цены" key="1">
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                {route.multimodalRoute.segments.map((segment, index) => (
                  <div
                    key={index}
                    style={{
                      padding: '12px',
                      background: 'white',
                      borderRadius: '8px',
                      border: '1px solid #e8e8e8',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '8px',
                      }}
                    >
                      <Text strong>
                        {segment.origin} → {segment.destination}
                      </Text>
                      <Tag color={transportColors[segment.transportType]}>
                        {transportIcons[segment.transportType]}{' '}
                        {transportNames[segment.transportType]}
                      </Tag>
                    </div>
                    <div
                      style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}
                    >
                      <Text type="secondary">
                        {formatTime(segment.departureTime)} - {formatTime(segment.arrivalTime)}
                      </Text>
                      <Text strong>{segment.price.toLocaleString('ru-RU')} ₽</Text>
                    </div>
                    {segment.insurancePrice && (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '12px',
                          marginTop: '4px',
                        }}
                      >
                        <Text type="secondary">Страховка на опоздание</Text>
                        <Text>{segment.insurancePrice.toLocaleString('ru-RU')} ₽</Text>
                      </div>
                    )}
                  </div>
                ))}
                {route.multimodalRoute.transferTimes.map((transfer, index) => (
                  <div
                    key={`transfer-${index}`}
                    style={{
                      padding: '12px',
                      background: '#fff7e6',
                      borderRadius: '8px',
                      border: '1px solid #ffe58f',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <SwapOutlined style={{ color: '#faad14', marginRight: '8px' }} />
                        <Text type="secondary">Пересадка в {transfer.from}</Text>
                        <br />
                        <Text style={{ fontSize: '12px' }}>
                          Ожидание: {Math.floor(transfer.duration / 60)}ч {transfer.duration % 60}м
                        </Text>
                      </div>
                      {transfer.taxiNeeded && transfer.taxiPrice && (
                        <div style={{ textAlign: 'right' }}>
                          <Tag color="orange">🚕 Такси</Tag>
                          <br />
                          <Text strong style={{ fontSize: '12px' }}>
                            {transfer.taxiPrice.toLocaleString('ru-RU')} ₽
                          </Text>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div
                  style={{
                    padding: '12px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '8px',
                    color: 'white',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '4px',
                    }}
                  >
                    <Text style={{ color: 'white' }}>Билеты:</Text>
                    <Text strong style={{ color: 'white' }}>
                      {route.multimodalRoute.priceBreakdown.tickets.toLocaleString('ru-RU')} ₽
                    </Text>
                  </div>
                  {route.multimodalRoute.priceBreakdown.taxi > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '4px',
                      }}
                    >
                      <Text style={{ color: 'white' }}>Такси:</Text>
                      <Text strong style={{ color: 'white' }}>
                        {route.multimodalRoute.priceBreakdown.taxi.toLocaleString('ru-RU')} ₽
                      </Text>
                    </div>
                  )}
                  {route.multimodalRoute.priceBreakdown.insurance > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '4px',
                      }}
                    >
                      <Text style={{ color: 'white' }}>Страховка:</Text>
                      <Text strong style={{ color: 'white' }}>
                        {route.multimodalRoute.priceBreakdown.insurance.toLocaleString('ru-RU')} ₽
                      </Text>
                    </div>
                  )}
                  {route.multimodalRoute.hotel &&
                    route.multimodalRoute.priceBreakdown.hotel > 0 && (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginBottom: '4px',
                        }}
                      >
                        <Text style={{ color: 'white' }}>
                          🏨 Отель ({route.multimodalRoute.hotel.name}):
                        </Text>
                        <Text strong style={{ color: 'white' }}>
                          {route.multimodalRoute.priceBreakdown.hotel.toLocaleString('ru-RU')}{' '}
                          ₽/ночь
                        </Text>
                      </div>
                    )}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginTop: '8px',
                      paddingTop: '8px',
                      borderTop: '1px solid rgba(255,255,255,0.3)',
                    }}
                  >
                    <Text strong style={{ color: 'white', fontSize: '16px' }}>
                      Итого:
                    </Text>
                    <Text strong style={{ color: 'white', fontSize: '18px' }}>
                      {route.multimodalRoute.priceBreakdown.total.toLocaleString('ru-RU')} ₽
                    </Text>
                  </div>
                </div>
              </Space>
            </Panel>
          </Collapse>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '8px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0',
          }}
        >
          <div>
            <Title
              level={4}
              style={{
                margin: 0,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: 700,
              }}
            >
              {route.price > 0 ? `${route.price.toLocaleString('ru-RU')} ₽` : 'Цена по запросу'}
            </Title>
            {isMultimodal && route.multimodalRoute && (
              <Text type="secondary" style={{ fontSize: '12px' }}>
                Включает билеты, такси и страховку
              </Text>
            )}
          </div>
          <Button
            type="primary"
            onClick={onSelect}
            style={{
              borderRadius: '12px',
              height: '40px',
              padding: '0 24px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              fontWeight: 600,
            }}
          >
            Выбрать
          </Button>
        </div>
      </Space>
    </Card>
  )
}

export default RouteCard
