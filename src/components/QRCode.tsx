import { Card, Typography } from 'antd'
import { QrcodeOutlined } from '@ant-design/icons'

const { Text } = Typography

interface QRCodeProps {
  value: string
  size?: number
}

const QRCode = ({ value, size = 200 }: QRCodeProps) => {
  // В реальном приложении здесь будет библиотека для генерации QR-кода
  // Например: qrcode.react или react-qr-code
  // Для демо используем простую визуализацию

  return (
    <Card
      style={{
        width: size,
        height: size,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f5f5f5',
        border: '2px solid #d9d9d9',
      }}
    >
      <QrcodeOutlined style={{ fontSize: size * 0.6, color: '#1890ff' }} />
      <Text
        type="secondary"
        style={{
          fontSize: '10px',
          wordBreak: 'break-all',
          textAlign: 'center',
          marginTop: '8px',
        }}
      >
        {value.substring(0, 20)}...
      </Text>
    </Card>
  )
}

export default QRCode

