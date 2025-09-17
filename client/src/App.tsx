import { useState, useEffect } from 'react';
import { Input, Button, Checkbox, List, Modal, Form, Typography, Space, Spin } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { CheckboxChangeEvent } from 'antd/es/checkbox';

const { Title } = Typography;

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

type FilterType = 'all' | 'completed' | 'ongoing';

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filteredTodos, setFilteredTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTodos();
  }, []);

  useEffect(() => {
    applyFilter();
  }, [todos, filter]);

  const fetchTodos = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/todos');
      if (!response.ok) {
        throw new Error('Không thể fetch dữ liệu');
      }
      const data: Todo[] = await response.json();
      setTodos(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = () => {
    let filtered = todos;
    if (filter === 'completed') {
      filtered = todos.filter(todo => todo.completed);
    } else if (filter === 'ongoing') {
      filtered = todos.filter(todo => !todo.completed);
    }
    setFilteredTodos(filtered);
  };

  const handleFilterChange = (type: FilterType) => {
    setFilter(type);
  };

  const addTodo = async () => {
    if (!newTodo.trim()) return;
    setLoading(true);
    try {
      const newTask = { title: newTodo, completed: false };
      const response = await fetch('http://localhost:8000/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask),
      });
      if (response.ok) {
        fetchTodos();
        setNewTodo('');
      }
    } catch (err) {
      console.error('Lỗi thêm:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateTodo = async (id: number, completed: boolean) => {
    setLoading(true);
    try {
      await fetch(`http://localhost:8000/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...todos.find(t => t.id === id), completed }),
      });
      fetchTodos();
    } catch (err) {
      console.error('Lỗi cập nhật:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteTodo = async (id: number) => {
    setLoading(true);
    try {
      await fetch(`http://localhost:8000/todos/${id}`, { method: 'DELETE' });
      fetchTodos();
    } catch (err) {
      console.error('Lỗi xóa:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteCompleted = async () => {
    setLoading(true);
    const completedIds = todos.filter(todo => todo.completed).map(todo => todo.id);
    try {
      for (const id of completedIds) {
        await fetch(`http://localhost:8000/todos/${id}`, { method: 'DELETE' });
      }
      fetchTodos();
    } catch (err) {
      console.error('Lỗi xóa completed:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteAll = async () => {
    setLoading(true);
    const allIds = todos.map(todo => todo.id);
    try {
      for (const id of allIds) {
        await fetch(`http://localhost:8000/todos/${id}`, { method: 'DELETE' });
      }
      fetchTodos();
    } catch (err) {
      console.error('Lỗi xóa all:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setEditTitle(todo.title);
  };

  const saveEdit = async () => {
    if (!editTitle.trim()) {
      Modal.error({ title: 'Lỗi', content: 'Tên công việc không được để trống!' });
      return;
    }
    if (!editingTodo) return;
    setLoading(true);
    try {
      await fetch(`http://localhost:8000/todos/${editingTodo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editingTodo, title: editTitle }),
      });
      setEditingTodo(null);
      fetchTodos();
    } catch (err) {
      console.error('Lỗi edit:', err);
    } finally {
      setLoading(false);
    }
  };

  if (error) return <div>Lỗi: {error}</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto', background: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
      <Spin spinning={loading} tip="Đang tải dữ liệu...">
        <Title level={4} style={{ textAlign: 'center', marginBottom: '20px' }}>Quản lý công việc</Title>
        <Input
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="Nhập tên công việc"
          style={{ marginBottom: '10px' }}
        />
        <Button type="primary" block onClick={addTodo} style={{ marginBottom: '20px' }}>Thêm công việc</Button>
        <Space style={{ marginBottom: '10px' }}>
          <Checkbox checked={filter === 'all'} onChange={() => handleFilterChange('all')}>Tất cả</Checkbox>
          <Checkbox checked={filter === 'completed'} onChange={() => handleFilterChange('completed')}>Hoàn thành</Checkbox>
          <Checkbox checked={filter === 'ongoing'} onChange={() => handleFilterChange('ongoing')}>Đang thực hiện</Checkbox>
        </Space>
        <List
          bordered
          dataSource={filteredTodos}
          renderItem={(todo) => (
            <List.Item
              actions={[
                <EditOutlined key="edit" style={{ color: '#faad14' }} onClick={() => handleEdit(todo)} />,
                <DeleteOutlined key="delete" style={{ color: '#ff4d4f' }} onClick={() => deleteTodo(todo.id)} />,
              ]}
            >
              <Checkbox
                checked={todo.completed}
                onChange={(e: CheckboxChangeEvent) => updateTodo(todo.id, e.target.checked)}
              >
                {todo.title}
              </Checkbox>
            </List.Item>
          )}
          style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: '20px' }}
        />
        <Space>
          <Button danger onClick={deleteCompleted}>Xóa đã hoàn thành</Button>
          <Button danger onClick={deleteAll}>Xóa tất cả công việc</Button>
        </Space>

        <Modal
          title="Sửa công việc"
          open={!!editingTodo}
          onOk={saveEdit}
          onCancel={() => setEditingTodo(null)}
          okText="Lưu"
          cancelText="Hủy"
        >
          <Form>
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Nhập tên mới"
            />
          </Form>
        </Modal>
      </Spin>
    </div>
  );
}

export default App;