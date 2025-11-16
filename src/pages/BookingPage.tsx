import { useState, useEffect } from 'react'
import {
  Card,
  Form,
  Input,
  Button,
  Row,
  Col,
  Typography,
  Steps,
  Space,
  Divider,
  Select,
  Alert,
  Checkbox,
  Descriptions,
} from 'antd'
import { UserOutlined, CreditCardOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { AppDispatch, RootState } from '../store'
import { addPassenger } from '../store/slices/bookingSlice'
import { createOrder, createPayment } from '../store/slices/ticketsSlice'
import odataService from '../services/odata'
import RouteMap from '../components/RouteMap'
import type { Passenger, Tariff, Benefit } from '../types'

const { Title, Text } = Typography
const { Step } = Steps

const BookingPage = () => {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const { selectedRoute, passengers } = useSelector((state: RootState) => state.booking)
  const { currentOrder, loading, error } = useSelector((state: RootState) => state.tickets)
  const [currentStep, setCurrentStep] = useState(0)
  const [tariffs, setTariffs] = useState<Tariff[]>([])
  const [benefits, setBenefits] = useState<Benefit[]>([])
  const [selectedTariff, setSelectedTariff] = useState<string>('')
  const [selectedBenefit, setSelectedBenefit] = useState<string>('')
  const [paymentMethod, setPaymentMethod] = useState<string>('card')
  const [includeInsurance, setIncludeInsurance] = useState<boolean>(true)

  useEffect(() => {
    // Загружаем тарифы и льготы
    const loadData = async () => {
      const [tariffsData, benefitsData] = await Promise.all([
        odataService.getTariffs(),
        odataService.getBenefits(),
      ])
      setTariffs(tariffsData)
      setBenefits(benefitsData)
    }
    loadData()
  }, [])

  if (!selectedRoute) {
    navigate('/search')
    return null
  }

  const handleAddPassenger = (values: Passenger) => {
    dispatch(addPassenger(values))
    form.resetFields()
  }

  const handleCreateOrder = async () => {
    if (passengers.length === 0) {
      return
    }

    // Для мультимодальных маршрутов используем первый сегмент
    const flightKey =
      selectedRoute.isMultimodal && selectedRoute.multimodalRoute
        ? selectedRoute.multimodalRoute.segments[0].flightKey || ''
        : selectedRoute.flightKey || ''

    const originStopKey =
      selectedRoute.isMultimodal && selectedRoute.multimodalRoute
        ? selectedRoute.multimodalRoute.segments[0].originKey
        : selectedRoute.originStopKey || ''

    const destStopKey =
      selectedRoute.isMultimodal && selectedRoute.multimodalRoute
        ? selectedRoute.multimodalRoute.segments[selectedRoute.multimodalRoute.segments.length - 1]
            .destKey
        : selectedRoute.destStopKey || ''

    if (!flightKey || !originStopKey || !destStopKey) {
      return
    }

    try {
      await dispatch(
        createOrder({
          flightKey,
          originStopKey,
          destStopKey,
          passengers,
          tariffKey: selectedTariff || undefined,
          benefitKey: selectedBenefit || undefined,
        })
      ).unwrap()

      setCurrentStep(1)
    } catch (err) {
      console.error('Ошибка создания заказа:', err)
    }
  }

  const handlePayment = async () => {
    if (!currentOrder) return

    try {
      const result = await dispatch(
        createPayment({
          orderKey: currentOrder.Ref_Key || '',
          amount: currentOrder.Сумма || 0,
          paymentMethod,
        })
      ).unwrap()

      // Сохраняем оплату в localStorage
      const savedPayments = JSON.parse(localStorage.getItem('userPayments') || '[]')
      savedPayments.push(result.payment)
      localStorage.setItem('userPayments', JSON.stringify(savedPayments))

      // После оплаты переходим на страницу заказа
      navigate(`/order/${currentOrder.Ref_Key || 'success'}`)
    } catch (err) {
      console.error('Ошибка оплаты:', err)
    }
  }

  const calculateTotal = () => {
    const breakdown = getPriceBreakdown()
    let total = breakdown.total

    // Применяем льготу если есть
    if (selectedBenefit) {
      const benefit = benefits.find(b => b.Ref_Key === selectedBenefit)
      if (benefit && benefit.ПроцентСкидки) {
        total = total * (1 - benefit.ПроцентСкидки / 100)
      }
    }

    return Math.round(total)
  }

  const getPriceBreakdown = () => {
    if (selectedRoute.isMultimodal && selectedRoute.multimodalRoute) {
      const breakdown = selectedRoute.multimodalRoute.priceBreakdown
      // Страховка рассчитывается на каждого пассажира, но только если включена
      const insurancePerPassenger = includeInsurance ? breakdown.insurance : 0
      const insuranceAmount = insurancePerPassenger * passengers.length

      const ticketsTotal = breakdown.tickets * passengers.length
      const taxiTotal = breakdown.taxi * passengers.length
      const hotelTotal = breakdown.hotel || 0 // Отель на всех пассажиров
      const total = ticketsTotal + taxiTotal + insuranceAmount + hotelTotal

      return {
        tickets: ticketsTotal,
        taxi: taxiTotal,
        insurance: insuranceAmount,
        hotel: hotelTotal,
        total,
      }
    }

    // Для обычных маршрутов тоже добавляем страховку если нужно
    const basePrice = selectedRoute.price * passengers.length
    const insuranceAmount = includeInsurance ? Math.round(basePrice * 0.05) : 0

    return {
      tickets: basePrice,
      taxi: 0,
      insurance: insuranceAmount,
      hotel: 0,
      total: basePrice + insuranceAmount,
    }
  }

  return (
    <div
      style={{
        padding: '24px',
        maxWidth: '1200px',
        margin: '0 auto',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        minHeight: 'calc(100vh - 64px)',
      }}
    >
      <Card
        style={{
          marginBottom: '24px',
          borderRadius: '20px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          border: 'none',
        }}
      >
        <Title level={2}>Оформление заказа</Title>
        <Steps current={currentStep} style={{ marginTop: '24px' }}>
          <Step title="Данные пассажиров" icon={<UserOutlined />} />
          <Step title="Оплата" icon={<CreditCardOutlined />} />
          <Step title="Подтверждение" icon={<CheckCircleOutlined />} />
        </Steps>
      </Card>

      {error && (
        <Alert
          message="Ошибка"
          description={error}
          type="error"
          showIcon
          closable
          style={{ marginBottom: '24px' }}
        />
      )}

      <Row gutter={24}>
        <Col xs={24} lg={16}>
          {currentStep === 0 && (
            <Card
              title="Данные пассажиров"
              style={{
                borderRadius: '16px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: 'none',
              }}
            >
              <Form form={form} onFinish={handleAddPassenger} layout="vertical">
                <Row gutter={16}>
                  <Col xs={24} sm={8}>
                    <Form.Item
                      name="Фамилия"
                      rules={[{ required: true, message: 'Введите фамилию' }]}
                    >
                      <Input placeholder="Фамилия" size="large" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={8}>
                    <Form.Item name="Имя" rules={[{ required: true, message: 'Введите имя' }]}>
                      <Input placeholder="Имя" size="large" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={8}>
                    <Form.Item name="Отчество">
                      <Input placeholder="Отчество" size="large" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="Документ"
                      rules={[{ required: true, message: 'Введите номер документа' }]}
                    >
                      <Input placeholder="Серия и номер документа" size="large" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item name="Телефон">
                      <Input placeholder="Телефон" size="large" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} sm={12}>
                    <Form.Item name="Email">
                      <Input placeholder="Email" size="large" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item name="ДатаРождения">
                      <Input placeholder="Дата рождения (ДД.ММ.ГГГГ)" size="large" />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item>
                  <Button type="primary" htmlType="submit" block size="large">
                    Добавить пассажира
                  </Button>
                </Form.Item>
              </Form>

              {passengers.length > 0 && (
                <>
                  <Divider />
                  <Title level={4}>Добавленные пассажиры ({passengers.length})</Title>
                  {passengers.map((p, index) => (
                    <Card key={index} style={{ marginBottom: '12px' }}>
                      <Text strong>
                        {p.Фамилия} {p.Имя} {p.Отчество || ''}
                      </Text>
                      <br />
                      <Text type="secondary">Документ: {p.Документ}</Text>
                    </Card>
                  ))}

                  <Divider />
                  <Title level={4}>Тариф и льготы</Title>
                  <Row gutter={16}>
                    <Col xs={24} sm={12}>
                      <Select
                        placeholder="Выберите тариф"
                        size="large"
                        style={{ width: '100%', borderRadius: '12px' }}
                        value={selectedTariff}
                        onChange={setSelectedTariff}
                      >
                        {tariffs.map(tariff => (
                          <Select.Option key={tariff.Ref_Key} value={tariff.Ref_Key}>
                            {tariff.Description} {tariff.Цена ? `(${tariff.Цена} ₽)` : ''}
                          </Select.Option>
                        ))}
                      </Select>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Select
                        placeholder="Выберите льготу"
                        size="large"
                        style={{ width: '100%', borderRadius: '12px' }}
                        value={selectedBenefit}
                        onChange={setSelectedBenefit}
                        allowClear
                      >
                        {benefits.map(benefit => (
                          <Select.Option key={benefit.Ref_Key} value={benefit.Ref_Key}>
                            {benefit.Description}{' '}
                            {benefit.ПроцентСкидки ? `(${benefit.ПроцентСкидки}%)` : ''}
                          </Select.Option>
                        ))}
                      </Select>
                    </Col>
                  </Row>

                  {/* Страховка на опоздание */}
                  {selectedRoute.isMultimodal && selectedRoute.multimodalRoute && (
                    <div
                      style={{
                        marginTop: '16px',
                        padding: '12px',
                        background: '#f0f5ff',
                        borderRadius: '12px',
                      }}
                    >
                      <Checkbox
                        checked={includeInsurance}
                        onChange={e => setIncludeInsurance(e.target.checked)}
                        style={{ fontSize: '16px' }}
                      >
                        <Text strong>Страховка на опоздание транспорта</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          Покрывает задержки рейсов, поездов, автобусов
                        </Text>
                        <br />
                        <Text strong style={{ color: '#1890ff' }}>
                          +{getPriceBreakdown().insurance.toLocaleString('ru-RU')} ₽
                        </Text>
                      </Checkbox>
                    </div>
                  )}

                  <Button
                    type="primary"
                    size="large"
                    block
                    onClick={handleCreateOrder}
                    loading={loading}
                    style={{ marginTop: '16px' }}
                  >
                    Создать заказ и перейти к оплате
                  </Button>
                </>
              )}
            </Card>
          )}

          {currentStep === 1 && currentOrder && (
            <Card
              title="Оплата"
              style={{
                borderRadius: '16px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: 'none',
              }}
            >
              <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <div>
                  <Text strong>Номер заказа:</Text>
                  <br />
                  <Text>{currentOrder.Number}</Text>
                </div>

                {/* Детализация цены */}
                <Card
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '12px',
                    border: 'none',
                  }}
                >
                  <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                    <Title level={4} style={{ color: 'white', margin: 0 }}>
                      Детализация платежа
                    </Title>
                    <div
                      style={{ display: 'flex', justifyContent: 'space-between', color: 'white' }}
                    >
                      <Text style={{ color: 'white' }}>Билеты ({passengers.length} шт.):</Text>
                      <Text strong style={{ color: 'white' }}>
                        {getPriceBreakdown().tickets.toLocaleString('ru-RU')} ₽
                      </Text>
                    </div>
                    {getPriceBreakdown().taxi > 0 && (
                      <div
                        style={{ display: 'flex', justifyContent: 'space-between', color: 'white' }}
                      >
                        <Text style={{ color: 'white' }}>Такси для пересадок:</Text>
                        <Text strong style={{ color: 'white' }}>
                          {getPriceBreakdown().taxi.toLocaleString('ru-RU')} ₽
                        </Text>
                      </div>
                    )}
                    {getPriceBreakdown().insurance > 0 && (
                      <div
                        style={{ display: 'flex', justifyContent: 'space-between', color: 'white' }}
                      >
                        <Text style={{ color: 'white' }}>Страховка на опоздание:</Text>
                        <Text strong style={{ color: 'white' }}>
                          {getPriceBreakdown().insurance.toLocaleString('ru-RU')} ₽
                        </Text>
                      </div>
                    )}
                    {getPriceBreakdown().hotel > 0 && selectedRoute.multimodalRoute?.hotel && (
                      <div
                        style={{ display: 'flex', justifyContent: 'space-between', color: 'white' }}
                      >
                        <Text style={{ color: 'white' }}>
                          🏨 Отель ({selectedRoute.multimodalRoute.hotel.name}):
                        </Text>
                        <Text strong style={{ color: 'white' }}>
                          {getPriceBreakdown().hotel.toLocaleString('ru-RU')} ₽/ночь
                        </Text>
                      </div>
                    )}
                    <Divider style={{ borderColor: 'rgba(255,255,255,0.3)', margin: '12px 0' }} />
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        paddingTop: '12px',
                        borderTop: '2px solid rgba(255,255,255,0.3)',
                      }}
                    >
                      <Title level={3} style={{ color: 'white', margin: 0 }}>
                        Итого к оплате:
                      </Title>
                      <Title
                        level={3}
                        style={{
                          margin: 0,
                          color: 'white',
                          fontWeight: 700,
                        }}
                      >
                        {getPriceBreakdown().total.toLocaleString('ru-RU')} ₽
                      </Title>
                    </div>
                  </Space>
                </Card>
                <div>
                  <Text strong>Способ оплаты:</Text>
                  <Select
                    value={paymentMethod}
                    onChange={setPaymentMethod}
                    style={{ width: '100%', marginTop: '8px' }}
                    size="large"
                  >
                    <Select.Option value="card">Банковская карта</Select.Option>
                    <Select.Option value="cash">Наличные</Select.Option>
                    <Select.Option value="online">Онлайн оплата</Select.Option>
                  </Select>
                </div>
                <Button type="primary" size="large" block onClick={handlePayment} loading={loading}>
                  Оплатить
                </Button>
                <Button block onClick={() => setCurrentStep(0)}>
                  Назад
                </Button>
              </Space>
            </Card>
          )}
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title="Детали маршрута"
            style={{
              borderRadius: '16px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              border: 'none',
              marginBottom: '16px',
            }}
          >
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <div>
                <Text type="secondary">Откуда</Text>
                <br />
                <Text strong>{selectedRoute.origin}</Text>
              </div>
              <div>
                <Text type="secondary">Куда</Text>
                <br />
                <Text strong>{selectedRoute.destination}</Text>
              </div>
              <div>
                <Text type="secondary">Время отправления</Text>
                <br />
                <Text strong>{selectedRoute.departureTime}</Text>
              </div>
              <div>
                <Text type="secondary">Время прибытия</Text>
                <br />
                <Text strong>{selectedRoute.arrivalTime}</Text>
              </div>
              <Divider />
              <div>
                <Text type="secondary">Количество билетов</Text>
                <br />
                <Text strong>{passengers.length}</Text>
              </div>
              <div>
                <Text type="secondary">Стоимость</Text>
                <br />
                <Text strong>{calculateTotal()} ₽</Text>
              </div>
            </Space>
          </Card>

          {/* Детализация маршрута с сегментами */}
          {selectedRoute.isMultimodal && selectedRoute.multimodalRoute && (
            <Card
              title="Детализация маршрута"
              style={{
                borderRadius: '16px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: 'none',
                marginBottom: '16px',
              }}
            >
              <Descriptions column={1} size="small">
                {selectedRoute.multimodalRoute.segments.map((segment, index) => (
                  <Descriptions.Item
                    key={index}
                    label={
                      <Space>
                        <span>
                          {index === 0 ? '🚌' : index === 1 ? '🚂' : index === 2 ? '✈️' : '🚢'}
                        </span>
                        <span>
                          {segment.origin} → {segment.destination}
                        </span>
                      </Space>
                    }
                  >
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <Text>
                        {segment.departureTime} - {segment.arrivalTime}
                      </Text>
                      <Text strong style={{ color: '#1890ff' }}>
                        {segment.price.toLocaleString('ru-RU')} ₽
                      </Text>
                      {segment.insurancePrice && (
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          Страховка: {segment.insurancePrice.toLocaleString('ru-RU')} ₽
                        </Text>
                      )}
                    </Space>
                  </Descriptions.Item>
                ))}
                {selectedRoute.multimodalRoute.transferTimes.map((transfer, index) => (
                  <Descriptions.Item
                    key={`transfer-${index}`}
                    label={<span>🔄 Пересадка в {transfer.from}</span>}
                  >
                    <Space direction="vertical" size="small">
                      <Text>
                        Ожидание: {Math.floor(transfer.duration / 60)}ч {transfer.duration % 60}м
                      </Text>
                      {transfer.taxiNeeded && transfer.taxiPrice && (
                        <Text strong style={{ color: '#fa8c16' }}>
                          🚕 Такси: {transfer.taxiPrice.toLocaleString('ru-RU')} ₽
                        </Text>
                      )}
                    </Space>
                  </Descriptions.Item>
                ))}
                {selectedRoute.multimodalRoute.hotel && (
                  <Descriptions.Item label={<span>🏨 Отель</span>}>
                    <Space direction="vertical" size="small">
                      <Text strong>{selectedRoute.multimodalRoute.hotel.name}</Text>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {selectedRoute.multimodalRoute.hotel.address}
                      </Text>
                      <Text strong style={{ color: '#52c41a' }}>
                        {selectedRoute.multimodalRoute.hotel.pricePerNight.toLocaleString('ru-RU')}{' '}
                        ₽/ночь
                      </Text>
                    </Space>
                  </Descriptions.Item>
                )}
              </Descriptions>
            </Card>
          )}

          {/* Карта маршрута - показываем для всех маршрутов */}
          {selectedRoute.multimodalRoute ? (
            <RouteMap route={selectedRoute.multimodalRoute} />
          ) : (
            // Для обычных маршрутов тоже показываем карту
            selectedRoute.originStopKey &&
            selectedRoute.destStopKey && (
              <Card
                title="Карта маршрута"
                style={{
                  borderRadius: '16px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  border: 'none',
                  marginTop: '16px',
                }}
              >
                <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
                  <Text>Карта будет доступна для комбинированных маршрутов</Text>
                </div>
              </Card>
            )
          )}
        </Col>
      </Row>
    </div>
  )
}

export default BookingPage
