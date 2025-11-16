import { Layout, Menu, Button, Space, Dropdown } from 'antd'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { HomeOutlined, SearchOutlined, UserOutlined, LogoutOutlined, LoginOutlined } from '@ant-design/icons'
import { useSelector, useDispatch } from 'react-redux'
import { AppDispatch, RootState } from '../store'
import { logout } from '../store/slices/authSlice'
import type { MenuProps } from 'antd'

const { Header: AntHeader } = Layout

const Header = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  const { user } = useSelector((state: RootState) => state.auth)

  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: <Link to="/">Главная</Link>,
    },
    {
      key: '/search',
      icon: <SearchOutlined />,
      label: <Link to="/search">Поиск билетов</Link>,
    },
  ]

  const handleLogout = () => {
    dispatch(logout())
    navigate('/')
  }

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      label: 'Мои билеты',
      icon: <UserOutlined />,
      onClick: () => navigate('/profile'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: 'Выйти',
      icon: <LogoutOutlined />,
      onClick: handleLogout,
    },
  ]

  return (
    <AntHeader
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '0 24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      }}
    >
      <div
        style={{
          color: 'white',
          fontSize: '24px',
          fontWeight: 'bold',
          cursor: 'pointer',
        }}
        onClick={() => navigate('/')}
      >
        🎫 Multi-Ticket
      </div>
      <Menu
        theme="dark"
        mode="horizontal"
        selectedKeys={[location.pathname]}
        items={menuItems}
        style={{
          flex: 1,
          minWidth: 0,
          justifyContent: 'center',
          background: 'transparent',
          border: 'none',
        }}
      />
      <Space>
        {user ? (
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Button
              type="text"
              icon={<UserOutlined />}
              style={{
                color: 'white',
                borderRadius: '12px',
                fontWeight: 600,
              }}
            >
              {user.name}
            </Button>
          </Dropdown>
        ) : (
          <Space>
            <Button
              type="text"
              icon={<LoginOutlined />}
              onClick={() => navigate('/login')}
              style={{
                color: 'white',
                borderRadius: '12px',
                fontWeight: 600,
              }}
            >
              Вход
            </Button>
            <Button
              type="primary"
              onClick={() => navigate('/register')}
              style={{
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.2)',
                border: '1px solid rgba(255,255,255,0.3)',
                fontWeight: 600,
              }}
            >
              Регистрация
            </Button>
          </Space>
        )}
      </Space>
    </AntHeader>
  )
}

export default Header
