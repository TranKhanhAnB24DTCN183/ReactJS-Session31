import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Input, Select, Modal, Form } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import axios from 'axios';
import { API_URL } from '../apis';

const { Search, TextArea } = Input;

interface Post {
  id?: number;
  title: string;
  image: string;
  date: string;
  status: string;
  content: string;
}

export default function Manager() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchPosts = async () => {
    try {
      let query = `${API_URL}?q=${searchText}`;
      if (filterStatus !== 'all') {
        const statusValue = filterStatus === 'published' ? 'Đã xuất bản' : 'Ngừng xuất bản';
        query += `&status=${encodeURIComponent(statusValue)}`;
      }

      const res = await axios.get<Post[]>(query);
      setPosts(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [searchText, filterStatus]);

  const handleSavePost = async () => {
    try {
      const values = await form.validateFields();
      const newPost: Omit<Post, 'id'> = {
        title: values.title,
        image: values.image,
        date: new Date().toLocaleDateString('vi-VN'),
        status: 'Đã xuất bản',
        content: values.content
      };

      if (editingPost) {
        await axios.put(`${API_URL}/${editingPost.id}`, {
          ...editingPost,
          ...newPost
        });
      } else {
        await axios.post(API_URL, newPost);
      }

      fetchPosts();
      setIsModalOpen(false);
      form.resetFields();
      setEditingPost(null);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async () => {
    if (!selectedPost) return;
    try {
      await axios.delete(`${API_URL}/${selectedPost.id}`);
      fetchPosts();
      setIsDeleteModalOpen(false);
      setSelectedPost(null);
    } catch (error) {
      console.error(error);
    }
  };

  const handleBlock = async () => {
    if (!selectedPost) return;
    try {
      await axios.put(`${API_URL}/${selectedPost.id}`, {
        ...selectedPost,
        status: 'Ngừng xuất bản'
      });
      fetchPosts();
      setIsBlockModalOpen(false);
      setSelectedPost(null);
    } catch (error) {
      console.error(error);
    }
  };

  const handleEdit = (record: Post) => {
    setEditingPost(record);
    setIsModalOpen(true);
    form.setFieldsValue({
      title: record.title,
      image: record.image,
      content: record.content
    });
  };

  const columns = [
    { title: 'STT', dataIndex: 'id', key: 'id', width: 70 },
    { title: 'Tiêu đề', dataIndex: 'title', key: 'title' },
    {
      title: 'Hình ảnh',
      dataIndex: 'image',
      key: 'image',
      render: (img: string) => <img src={img} alt="thumb" style={{ width: 50, height: 50, borderRadius: 10 }} />
    },
    { title: 'Ngày viết', dataIndex: 'date', key: 'date' },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => <Tag color={status === 'Ngừng xuất bản' ? 'red' : 'green'}>{status}</Tag>
    },
    {
      title: 'Chức năng',
      key: 'action',
      render: (_: unknown, record: Post) => (
        <Space>
          <Button
            size="small"
            style={{ backgroundColor: '#f5a623', color: '#fff', border: 'none' }}
            onClick={() => {
              setSelectedPost(record);
              setIsBlockModalOpen(true);
            }}
          >
            Chặn
          </Button>

          <Button
            size="small"
            style={{
              backgroundColor: '#fff7e6',
              color: '#fa8c16',
              border: '1px solid #ffd591'
            }}
            onClick={() => handleEdit(record)}
          >
            Sửa
          </Button>

          <Button
            size="small"
            style={{
              backgroundColor: '#fff1f0',
              color: '#f5222d',
              border: '1px solid #ffa39e'
            }}
            onClick={() => {
              setSelectedPost(record);
              setIsDeleteModalOpen(true);
            }}
          >
            Xóa
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: 20 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 16
        }}
      >
        <Space>
          <Search placeholder="Nhập từ khóa tìm kiếm" style={{ width: 250 }} allowClear onSearch={value => setSearchText(value)} onChange={e => setSearchText(e.target.value)} />
          <Select defaultValue="all" style={{ width: 150 }} onChange={value => setFilterStatus(value)}>
            <Select.Option value="all">Tất cả</Select.Option>
            <Select.Option value="published">Đã xuất bản</Select.Option>
            <Select.Option value="blocked">Ngừng xuất bản</Select.Option>
          </Select>
        </Space>

        <Button
          type="primary"
          onClick={() => {
            setIsModalOpen(true);
            setEditingPost(null);
          }}
          icon={<PlusOutlined />}
        >
          Thêm mới bài viết
        </Button>
      </div>

      <Table columns={columns} dataSource={posts} rowKey="id" pagination={{ pageSize: 3 }} />

      <Modal
        title={editingPost ? 'Cập nhật bài viết' : 'Thêm mới bài viết'}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
          setEditingPost(null);
        }}
        footer={[
          <Button key="reset" onClick={() => form.resetFields()}>
            Làm mới
          </Button>,
          <Button key="submit" type="primary" onClick={handleSavePost}>
            {editingPost ? 'Cập nhật' : 'Xuất bản'}
          </Button>
        ]}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="Tên bài viết" rules={[{ required: true, message: 'Vui lòng nhập tên bài viết!' }]}>
            <Input placeholder="Nhập tiêu đề" />
          </Form.Item>

          <Form.Item name="image" label="Đường dẫn ảnh" rules={[{ required: true, message: 'Vui lòng nhập link ảnh!' }]}>
            <Input placeholder="Nhập URL ảnh" />
          </Form.Item>

          <Form.Item name="content" label="Nội dung" rules={[{ required: true, message: 'Vui lòng nhập nội dung!' }]}>
            <TextArea rows={6} placeholder="Nhập nội dung" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="Xác nhận xóa" open={isDeleteModalOpen} onOk={handleDelete} onCancel={() => setIsDeleteModalOpen(false)} okText="Xóa" cancelText="Hủy" okButtonProps={{ danger: true }} style={{ top: 20 }}>
        <p>Bạn có chắc muốn xóa bài viết "{selectedPost?.title}"?</p>
      </Modal>

      <Modal
        title="Xác nhận chặn"
        open={isBlockModalOpen}
        onOk={handleBlock}
        onCancel={() => setIsBlockModalOpen(false)}
        okText="Chặn"
        cancelText="Hủy"
        okButtonProps={{
          style: { backgroundColor: '#f5a623', border: 'none' }
        }}
      >
        <p>Bạn có chắc muốn chặn bài viết "{selectedPost?.title}"?</p>
      </Modal>
    </div>
  );
}
