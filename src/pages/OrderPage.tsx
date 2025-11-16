import { useEffect } from 'react'
import { Card, Typography, Button, Space, Result, Row, Col, Divider, Spin, Alert } from 'antd'
import { CheckCircleOutlined, PrinterOutlined, HomeOutlined, QrcodeOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from '../store'
import { getTicketsByOrder } from '../store/slices/ticketsSlice'
import QRCode from '../components/QRCode'
import type { Ticket } from '../types'

const { Title, Text } = Typography

const OrderPage = () => {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  const { tickets, loading, error, currentOrder } = useSelector((state: RootState) => state.tickets)

  useEffect(() => {
    if (orderId) {
      dispatch(getTicketsByOrder(orderId))
    }
  }, [orderId, dispatch])

  const generateQRCode = (ticket: Ticket): string => {
    // Генерируем QR-код для проверки статуса билета
    // В реальном приложении это будет ссылка на API проверки
    const baseUrl = window.location.origin
    return `${baseUrl}/api/tickets/verify/${ticket.Ref_Key}`
  }

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
        <Alert message="Ошибка" description={error} type="error" showIcon />
      </div>
    )
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', background: '#f5f5f5', minHeight: 'calc(100vh - 64px)' }}>
      <Result
        icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
        status="success"
        title="Заказ успешно оформлен!"
        subTitle={currentOrder ? `Номер заказа: ${currentOrder.Number}` : `Номер заказа: ${orderId}`}
        extra={[
          <Button type="primary" key="print" icon={<PrinterOutlined />} onClick={handlePrint}>
            Распечатать билеты
          </Button>,
          <Button key="home" icon={<HomeOutlined />} onClick={() => navigate('/')}>
            На главную
          </Button>,
        ]}
      />

      {tickets.length > 0 && (
        <Card style={{ marginTop: '24px', borderRadius: '12px' }}>
          <Title level={3}>Ваши билеты</Title>
          <Row gutter={[24, 24]}>
            {tickets.map((ticket: Ticket) => (
              <Col xs={24} sm={12} lg={8} key={ticket.Ref_Key}>
                <Card
                  style={{
                    border: '2px solid #1890ff',
                    borderRadius: '12px',
                  }}
                >
                  <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                    <div style={{ textAlign: 'center' }}>
                      <Title level={4} style={{ margin: 0 }}>
                        Билет №{ticket.Number}
                      </Title>
                      <Text type="secondary">Статус: {ticket.Статус || 'Оплачен'}</Text>
                    </div>

                    <Divider style={{ margin: '12px 0' }} />

                    {ticket.Пассажир && (
                      <div>
                        <Text type="secondary">Пассажир:</Text>
                        <br />
                        <Text strong>
                          {ticket.Пассажир.Фамилия} {ticket.Пассажир.Имя} {ticket.Пассажир.Отчество || ''}
                        </Text>
                        {ticket.Пассажир.Документ && (
                          <>
                            <br />
                            <Text type="secondary">Документ: {ticket.Пассажир.Документ}</Text>
                          </>
                        )}
                      </div>
                    )}

                    {ticket.Место && (
                      <div>
                        <Text type="secondary">Место:</Text>
                        <br />
                        <Text strong>{ticket.Место}</Text>
                      </div>
                    )}

                    {ticket.Цена && (
                      <div>
                        <Text type="secondary">Стоимость:</Text>
                        <br />
                        <Text strong>{ticket.Цена} ₽</Text>
                      </div>
                    )}

                    <Divider style={{ margin: '12px 0' }} />

                    <div style={{ textAlign: 'center' }}>
                      <Text strong style={{ display: 'block', marginBottom: '12px' }}>
                        QR-код для посадки
                      </Text>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <QRCode value={generateQRCode(ticket)} size={150} />
                      </div>
                      <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginTop: '8px' }}>
                        Покажите QR-код при посадке
                      </Text>
                    </div>
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}

      <Card style={{ marginTop: '24px', borderRadius: '12px' }}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div>
            <Text strong>Информация:</Text>
            <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
              <li>
                <Text>Билеты отправлены на email (если указан)</Text>
              </li>
              <li>
                <Text>QR-код для посадки доступен сразу после оплаты</Text>
              </li>
              <li>
                <Text>При посадке покажите QR-код или номер билета</Text>
              </li>
              <li>
                <Text>Проверьте статус рейса перед поездкой</Text>
              </li>
            </ul>
          </div>
        </Space>
      </Card>
    </div>
  )
}

export default OrderPage
