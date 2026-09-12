import { Plus } from '@phosphor-icons/react'
import { Button } from 'react-bootstrap'
import { useParams } from 'react-router-dom'
import { EmptyState, PageHeader } from './AdminComponents'
import './style/ResourceManagement.css'

const RESOURCE_META = {
  foods: {
    title: 'Món ăn',
    description: 'Quản lý thực đơn từ toàn bộ nhà hàng.',
    emptyTitle: 'Chưa có món ăn nào',
    emptyDescription: 'Món ăn từ các nhà hàng sẽ xuất hiện tại đây để bạn theo dõi và quản lý.',
  },
  categories: {
    title: 'Danh mục món ăn',
    description: 'Chuẩn hóa nhóm món và khả năng khám phá.',
    emptyTitle: 'Chưa có danh mục nào',
    emptyDescription: 'Tạo danh mục đầu tiên để sắp xếp thực đơn rõ ràng và nhất quán.',
  },
  promotions: {
    title: 'Khuyến mãi',
    description: 'Quản lý voucher hệ thống và voucher nhà hàng.',
    emptyTitle: 'Chưa có chương trình khuyến mãi',
    emptyDescription: 'Các chương trình giảm giá và voucher đang áp dụng sẽ được quản lý tại đây.',
  },
  payments: {
    title: 'Thanh toán',
    description: 'Đối soát phương thức và trạng thái thanh toán.',
    emptyTitle: 'Chưa có dữ liệu thanh toán',
    emptyDescription: 'Các phương thức và giao dịch thanh toán sẽ được hiển thị khi có dữ liệu.',
  },
  transactions: {
    title: 'Ví và giao dịch',
    description: 'Theo dõi dòng tiền, hoàn tiền và quyết toán.',
    emptyTitle: 'Chưa có giao dịch nào',
    emptyDescription: 'Các khoản thu, hoàn tiền và quyết toán sẽ được tổng hợp tại đây.',
  },
  reviews: {
    title: 'Đánh giá',
    description: 'Kiểm duyệt phản hồi của khách hàng.',
    emptyTitle: 'Chưa có đánh giá nào',
    emptyDescription: 'Phản hồi của khách hàng về món ăn và nhà hàng sẽ xuất hiện tại đây.',
  },
  roles: {
    title: 'Vai trò và quyền hạn',
    description: 'Cấu hình role và permission động.',
    emptyTitle: 'Chưa có vai trò nào',
    emptyDescription: 'Tạo vai trò để phân quyền truy cập phù hợp cho từng nhóm người dùng.',
  },
  reports: {
    title: 'Báo cáo thống kê',
    description: 'Phân tích hiệu quả vận hành theo kỳ.',
    emptyTitle: 'Chưa có báo cáo để hiển thị',
    emptyDescription: 'Báo cáo vận hành sẽ xuất hiện tại đây khi dữ liệu được tổng hợp.',
  },
  settings: {
    title: 'Cài đặt',
    description: 'Thiết lập chính sách và thông số hệ thống.',
    emptyTitle: 'Chưa có cấu hình nào',
    emptyDescription: 'Các thiết lập hệ thống sẽ được hiển thị tại đây để bạn cập nhật khi cần.',
  },
}

const FALLBACK_RESOURCE = {
  title: 'Quản trị hệ thống',
  description: 'Khu vực quản trị hệ thống.',
  emptyTitle: 'Nội dung đang được chuẩn bị',
  emptyDescription: 'Chọn một mục từ thanh điều hướng để tiếp tục quản lý hệ thống.',
}

const RESOURCES_WITHOUT_CREATE_ACTION = new Set(['reports', 'settings'])

function ResourceManagement() {
  const { resource } = useParams()
  const resourceMeta = RESOURCE_META[resource] ?? FALLBACK_RESOURCE
  const canCreate = !RESOURCES_WITHOUT_CREATE_ACTION.has(resource)

  const createAction = canCreate ? (
    <Button
      className="resource-create-button"
      variant="dark"
      type="button"
    >
      <Plus size={17} weight="bold" aria-hidden="true" />
      Tạo mới
    </Button>
  ) : null

  return (
    <div className="admin-container container-fluid resource-management-page">
      <PageHeader
        title={resourceMeta.title}
        description={resourceMeta.description}
        actions={createAction}
      />

      <section
        className="table-panel resource-management-content"
        aria-labelledby="resource-content-title"
      >
        <div className="resource-management-content__header">
          <div>
            <p className="resource-management-content__eyebrow">Dữ liệu quản lý</p>
            <h2 id="resource-content-title">Danh sách {resourceMeta.title.toLowerCase()}</h2>
          </div>
          <p>Danh sách, tìm kiếm và bộ lọc sẽ được hiển thị tại đây.</p>
        </div>

        <EmptyState
          title={resourceMeta.emptyTitle}
          description={resourceMeta.emptyDescription}
        />
      </section>
    </div>
  )
}

export default ResourceManagement
