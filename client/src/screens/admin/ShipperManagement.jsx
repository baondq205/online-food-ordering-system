import { useMemo, useState } from 'react'
import { Form } from 'react-bootstrap'
import {
  PageHeader,
  StatusBadge,
} from './AdminComponents'
import { formatVND, shippers } from './mockData'
import FilterBar from '../../components/admin/FilterBar'
import DataTable from '../../components/admin/DataTable'

const SHIPPER_COLUMNS = [
  {
    key: 'name',
    label: 'Shipper',
    render: (value, shipper) => (
      <span className="stacked-cell">
        <strong>{value}</strong>
        <small>{shipper.phone}</small>
      </span>
    ),
  },
  { key: 'area', label: 'Khu vực' },
  {
    key: 'verified',
    label: 'Xác minh',
    render: (value) => <StatusBadge>{value}</StatusBadge>,
  },
  {
    key: 'work',
    label: 'Làm việc',
    render: (value) => <StatusBadge>{value}</StatusBadge>,
  },
  { key: 'delivered', label: 'Đã giao' },
  { key: 'income', label: 'Thu nhập', render: formatVND },
  { key: 'rating', label: 'Đánh giá' },
]

function ShipperManagement() {
  const [search, setSearch] = useState('')
  const [verificationStatus, setVerificationStatus] = useState('')

  const rows = useMemo(() => {
    const normalizedSearch = search.toLowerCase()

    return shippers.filter((shipper) => {
      const matchesVerification = !verificationStatus || shipper.verified === verificationStatus
      const searchableText = `${shipper.name} ${shipper.phone} ${shipper.area}`.toLowerCase()

      return matchesVerification && searchableText.includes(normalizedSearch)
    })
  }, [search, verificationStatus])

  const handleReset = () => {
    setSearch('')
    setVerificationStatus('')
  }

  return (
    <div className="admin-container container-fluid">
      <PageHeader
        title="Đội ngũ shipper"
        description="Duyệt hồ sơ và theo dõi năng lực giao hàng."
      />

      <FilterBar search={search} setSearch={setSearch} onReset={handleReset}>
        <Form.Select
          value={verificationStatus}
          onChange={(event) => setVerificationStatus(event.target.value)}
          aria-label="Trạng thái xác minh"
        >
          <option value="">Mọi trạng thái</option>
          <option>Đã xác minh</option>
          <option>Chờ duyệt</option>
        </Form.Select>
      </FilterBar>

      <section className="table-panel" aria-label="Danh sách shipper">
        <DataTable columns={SHIPPER_COLUMNS} rows={rows} onView={() => {}} />
       
      </section>
    </div>
  )
}

export default ShipperManagement
