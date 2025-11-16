import { useEffect, useState } from 'react'
import { Card, Typography, Button, Space, Tag, Modal, Input, Row, Col, Empty, Spin, Divider } from 'antd'
import {
  UserOutlined,
  DeleteOutlined,
  QrcodeOutlined,
  PrinterOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from '../store'
import { getUserTickets, getUserOrders } from '../store/slices/ticketsSlice'
import { processFullRefund } from '../store/slices/refundsSlice'
import QRCode from '../components/QRCode'
import type { Ticket, TicketOrder } from '../types'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { TextArea } = Input

const ProfilePage = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { user } = useSelector((state: RootState) => state.auth)
  const { userTickets, orders, loading } = useSelector((state: RootState) => state.tickets)
  const [refundModalVisible, setRefundModalVisible] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [refundReason, setRefundReason] = useState('')

  useEffect(() => {
    dispatch(getUserTickets())
    dispatch(getUserOrders())
  }, [dispatch])

  const handleRefund = async () => {
    if (!selectedTicket) return

    const order = orders.find(o => o.Ref_Key === selectedTicket.Заказ_Key)
    const payment = JSON.parse(localStorage.getItem('userPayments') || '[]').find(
      (p: { Заказ_Key?: string }) => p.Заказ_Key === selectedTicket.Заказ_Key
    )

    if (order && payment) {
      try {
        await dispatch(
          processFullRefund({
            ticketKey: selectedTicket.Ref_Key,
            paymentKey: payment.Ref_Key,
            reason: refundReason || 'Отмена пользователем',
            refundAmount: selectedTicket.Цена || 0,
          })
        ).unwrap()

        // Удаляем билет из localStorage
        const savedTickets = JSON.parse(localStorage.getItem('userTickets') || '[]')
        const updatedTickets = savedTickets.filter((t: Ticket) => t.Ref_Key !== selectedTicket.Ref_Key)
        localStorage.setItem('userTickets', JSON.stringify(updatedTickets))

        // Обновляем статус билета
        selectedTicket.Статус = 'Возвращен'

        setRefundModalVisible(false)
        setSelectedTicket(null)
        setRefundReason('')
        dispatch(getUserTickets())
      } catch (error) {
        console.error('Ошибка возврата:', error)
      }
    }
  }

  const openRefundModal = (ticket: Ticket) => {
    setSelectedTicket(ticket)
    setRefundModalVisible(true)
  }

  const transportIcons: Record<string, string> = {
    bus: '🚌',
    train: '🚂',
    plane: '✈️',
    ship: '🚢',
    taxi: '🚕',
  }

  const getTicketStatusColor = (status?: string) => {
    switch (status) {
      case 'Оплачен':
        return 'green'
      case 'Возвращен':
        return 'red'
      case 'Использован':
        return 'blue'
      default:
        return 'default'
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
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <UserOutlined style={{ fontSize: '32px', color: '#667eea' }} />
            <div>
              <Title level={2} style={{ margin: 0 }}>
                Профиль
              </Title>
              <Text type="secondary">{user?.email}</Text>
            </div>
          </div>
        </Space>
      </Card>

      {loading ? (
        <Card style={{ borderRadius: '20px', textAlign: 'center', padding: '40px' }}>
          <Spin size="large" />
        </Card>
      ) : userTickets.length === 0 ? (
        <Card
          style={{
            borderRadius: '20px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            border: 'none',
          }}
        >
          <Empty description="У вас пока нет купленных билетов" />
        </Card>
      ) : (
        <div>
          <Title level={3} style={{ color: '#fff', marginBottom: '16px' }}>
            Мои билеты ({userTickets.length})
          </Title>
          <Row gutter={[16, 16]}>
            {userTickets.map((ticket: Ticket) => (
              <Col xs={24} sm={12} lg={8} key={ticket.Ref_Key}>
                <Card
                  style={{
                    borderRadius: '16px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    border: 'none',
                    height: '100%',
                  }}
                >
                  <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Tag color={getTicketStatusColor(ticket.Статус)} style={{ borderRadius: '8px' }}>
                        {ticket.Статус || 'Оплачен'}
                      </Tag>
                      <Text strong>Билет №{ticket.Number}</Text>
                    </div>

                    {ticket.Пассажир && (
                      <div>
                        <Text type="secondary">Пассажир:</Text>
                        <br />
                        <Text strong>
                          {ticket.Пассажир.Фамилия} {ticket.Пассажир.Имя} {ticket.Пассажир.Отчество || ''}
                        </Text>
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
                        <Text strong style={{ fontSize: '18px', color: '#667eea' }}>
                          {ticket.Цена.toLocaleString('ru-RU')} ₽
                        </Text>
                      </div>
                    )}

                    <Divider style={{ margin: '12px 0' }} />

                    <div style={{ textAlign: 'center' }}>
                      {ticket.QRCode && (
                        <div style={{ marginBottom: '16px' }}>
                          <QRCode value={ticket.QRCode} size={120} />
                        </div>
                      )}
                      <Space direction="vertical" size="small" style={{ width: '100%' }}>
                        <Button
                          type="primary"
                          icon={<QrcodeOutlined />}
                          block
                          style={{
                            borderRadius: '12px',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            border: 'none',
                          }}
                        >
                          Показать QR-код
                        </Button>
                        <Button
                          icon={<PrinterOutlined />}
                          block
                          style={{ borderRadius: '12px' }}
                        >
                          Распечатать
                        </Button>
                        {ticket.Статус !== 'Возвращен' && (
                          <Button
                            danger
                            icon={<DeleteOutlined />}
                            block
                            onClick={() => openRefundModal(ticket)}
                            style={{ borderRadius: '12px' }}
                          >
                            Отменить билет
                          </Button>
                        )}
                      </Space>
                    </div>
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      <Modal
        title="Отмена билета"
        open={refundModalVisible}
        onOk={handleRefund}
        onCancel={() => {
          setRefundModalVisible(false)
          setSelectedTicket(null)
          setRefundReason('')
        }}
        okText="Отменить билет"
        cancelText="Закрыть"
        okButtonProps={{
          danger: true,
          style: { borderRadius: '8px' },
        }}
        cancelButtonProps={{
          style: { borderRadius: '8px' },
        }}
      >
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div>
            <Text strong>Билет №{selectedTicket?.Number}</Text>
            <br />
            {selectedTicket?.Пассажир && (
              <Text>
                Пассажир: {selectedTicket.Пассажир.Фамилия} {selectedTicket.Пассажир.Имя}
              </Text>
            )}
            <br />
            {selectedTicket?.Цена && (
              <Text>
                Сумма возврата: <Text strong>{selectedTicket.Цена.toLocaleString('ru-RU')} ₽</Text>
              </Text>
            )}
          </div>
          <div>
            <Text>Причина отмены:</Text>
            <TextArea
              rows={4}
              value={refundReason}
              onChange={e => setRefundReason(e.target.value)}
              placeholder="Укажите причину отмены билета"
              style={{ marginTop: '8px', borderRadius: '8px' }}
            />
          </div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            После отмены билета средства будут возвращены на ваш счет в течение 3-5 рабочих дней.
          </Text>
        </Space>
      </Modal>
    </div>
  )
}

export default ProfilePage

