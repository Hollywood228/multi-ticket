import { Card, Typography, Row, Col, Button, AutoComplete, DatePicker } from 'antd'
import { useNavigate } from 'react-router-dom'
import { SearchOutlined, CarOutlined, ClockCircleOutlined, SafetyOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import odataService from '../services/odata'
import type { Stop } from '../types'

const { Title, Paragraph } = Typography

const HomePage = () => {
  const navigate = useNavigate()
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [date, setDate] = useState(dayjs())
  const [originOptions, setOriginOptions] = useState<{ value: string; label: string }[]>([])
  const [destOptions, setDestOptions] = useState<{ value: string; label: string }[]>([])

  useEffect(() => {
    const loadStops = async () => {
      const stops = await odataService.getStops()
      const options = stops.map(stop => ({
        value: stop.Description || stop.Code,
        label: `${stop.Description}${stop.НаименованиеПолное ? ` - ${stop.НаименованиеПолное}` : ''}`,
      }))
      setOriginOptions(options)
      setDestOptions(options)
    }
    loadStops()
  }, [])

  const handleSearch = () => {
    if (origin && destination && date) {
      navigate(`/search?from=${origin}&to=${destination}&date=${date.format('YYYY-MM-DD')}`)
    }
  }

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        minHeight: 'calc(100vh - 64px)',
        padding: '60px 20px',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <Row gutter={[24, 24]}>
          <Col span={24}>
            <Card
              style={{
                borderRadius: '20px',
                boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                border: 'none',
                background: 'rgba(255,255,255,0.98)',
              }}
            >
              <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <Title
                  level={1}
                  style={{
                    marginBottom: '16px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: 700,
                  }}
                >
                  Путешествуйте с Multi-Ticket
                </Title>
                <Paragraph style={{ fontSize: '20px', color: '#666', fontWeight: 500 }}>
                  Единый сервис для бронирования билетов на все виды транспорта
                </Paragraph>
              </div>

              <Row gutter={16}>
                <Col xs={24} sm={12} md={6}>
                  <AutoComplete
                    size="large"
                    placeholder="Откуда"
                    value={origin}
                    onChange={setOrigin}
                    options={originOptions}
                    style={{ width: '100%', borderRadius: '12px' }}
                    filterOption={(inputValue, option) =>
                      option?.label?.toLowerCase().includes(inputValue.toLowerCase()) || false
                    }
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <AutoComplete
                    size="large"
                    placeholder="Куда"
                    value={destination}
                    onChange={setDestination}
                    options={destOptions}
                    style={{ width: '100%', borderRadius: '12px' }}
                    filterOption={(inputValue, option) =>
                      option?.label?.toLowerCase().includes(inputValue.toLowerCase()) || false
                    }
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <DatePicker
                    size="large"
                    style={{ width: '100%', borderRadius: '12px' }}
                    value={date}
                    onChange={date => setDate(date || dayjs())}
                    format="DD.MM.YYYY"
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Button
                    type="primary"
                    size="large"
                    icon={<SearchOutlined />}
                    onClick={handleSearch}
                    block
                    style={{
                      borderRadius: '12px',
                      height: '40px',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      border: 'none',
                      fontWeight: 600,
                    }}
                  >
                    Найти билеты
                  </Button>
                </Col>
              </Row>
            </Card>
          </Col>

          <Col span={24}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={8}>
                <Card
                  hoverable
                  style={{
                    borderRadius: '16px',
                    textAlign: 'center',
                    height: '220px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    border: 'none',
                    transition: 'all 0.3s',
                  }}
                >
                  <CarOutlined
                    style={{
                      fontSize: '56px',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      marginBottom: '20px',
                    }}
                  />
                  <Title level={4} style={{ color: '#1a1a1a' }}>
                    Удобно
                  </Title>
                  <Paragraph style={{ color: '#666' }}>
                    Быстрый поиск и бронирование билетов
                  </Paragraph>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Card
                  hoverable
                  style={{
                    borderRadius: '16px',
                    textAlign: 'center',
                    height: '220px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    border: 'none',
                    transition: 'all 0.3s',
                  }}
                >
                  <ClockCircleOutlined
                    style={{
                      fontSize: '56px',
                      color: '#52c41a',
                      marginBottom: '20px',
                    }}
                  />
                  <Title level={4} style={{ color: '#1a1a1a' }}>
                    Быстро
                  </Title>
                  <Paragraph style={{ color: '#666' }}>
                    Актуальное расписание и наличие мест
                  </Paragraph>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Card
                  hoverable
                  style={{
                    borderRadius: '16px',
                    textAlign: 'center',
                    height: '220px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    border: 'none',
                    transition: 'all 0.3s',
                  }}
                >
                  <SafetyOutlined
                    style={{
                      fontSize: '56px',
                      color: '#faad14',
                      marginBottom: '20px',
                    }}
                  />
                  <Title level={4} style={{ color: '#1a1a1a' }}>
                    Надежно
                  </Title>
                  <Paragraph style={{ color: '#666' }}>
                    Безопасная оплата и гарантия возврата
                  </Paragraph>
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>
      </div>
    </div>
  )
}

export default HomePage
