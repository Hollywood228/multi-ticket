import { useState } from 'react'
import { Card, Form, Input, Button, Typography, message, Space } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { AppDispatch, RootState } from '../store'
import { register, clearError } from '../store/slices/authSlice'

const { Title, Text } = Typography

const RegisterPage = () => {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { loading, error } = useSelector((state: RootState) => state.auth)
  const [form] = Form.useForm()

  const handleRegister = async (values: {
    email: string
    password: string
    name: string
    phone?: string
  }) => {
    try {
      await dispatch(register(values)).unwrap()
      message.success('Регистрация успешна!')
      navigate('/')
    } catch (err) {
      message.error('Ошибка регистрации')
    }
  }

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 64px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '24px',
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth: '450px',
          borderRadius: '20px',
          boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
          border: 'none',
        }}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <Title level={2} style={{ marginBottom: '8px', color: '#1a1a1a' }}>
              Регистрация
            </Title>
            <Text type="secondary">Создайте новый аккаунт</Text>
          </div>

          {error && (
            <div
              style={{
                padding: '12px',
                background: '#fff2f0',
                border: '1px solid #ffccc7',
                borderRadius: '12px',
                color: '#ff4d4f',
              }}
            >
              {error}
            </div>
          )}

          <Form form={form} onFinish={handleRegister} layout="vertical" size="large">
            <Form.Item
              name="name"
              rules={[{ required: true, message: 'Введите имя' }]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="Имя"
                style={{ borderRadius: '12px' }}
              />
            </Form.Item>

            <Form.Item
              name="email"
              rules={[
                { required: true, message: 'Введите email' },
                { type: 'email', message: 'Некорректный email' },
              ]}
            >
              <Input
                prefix={<MailOutlined />}
                placeholder="Email"
                style={{ borderRadius: '12px' }}
              />
            </Form.Item>

            <Form.Item
              name="phone"
              rules={[{ pattern: /^\+?[0-9]{10,15}$/, message: 'Некорректный телефон' }]}
            >
              <Input
                prefix={<PhoneOutlined />}
                placeholder="Телефон (необязательно)"
                style={{ borderRadius: '12px' }}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: 'Введите пароль' },
                { min: 6, message: 'Пароль должен быть не менее 6 символов' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Пароль"
                style={{ borderRadius: '12px' }}
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              dependencies={['password']}
              rules={[
                { required: true, message: 'Подтвердите пароль' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve()
                    }
                    return Promise.reject(new Error('Пароли не совпадают'))
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Подтвердите пароль"
                style={{ borderRadius: '12px' }}
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                style={{
                  borderRadius: '12px',
                  height: '48px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '16px',
                }}
              >
                Зарегистрироваться
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center' }}>
            <Text type="secondary">
              Уже есть аккаунт?{' '}
              <Link
                to="/login"
                style={{
                  color: '#667eea',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                Войти
              </Link>
            </Text>
          </div>
        </Space>
      </Card>
    </div>
  )
}

export default RegisterPage

