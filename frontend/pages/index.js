import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const resolveApiBaseUrl = () => {
  const envBase = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (typeof window === 'undefined') {
    return envBase || 'http://backend:4000';
  }

  if (envBase && !envBase.includes('backend')) {
    return envBase;
  }

  const { protocol, hostname } = window.location;
  return `${protocol}//${hostname}:4000`;
};

const API_BASE_URL = resolveApiBaseUrl();

const emptyForm = {
  name: '',
  position: '',
  department: '',
  salary: '',
  hireDate: '',
};

export default function Home() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const title = useMemo(
    () => (editingId ? 'Editar empleado' : 'Crear nuevo empleado'),
    [editingId]
  );

  const fetchEmployees = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/employees`);
      setEmployees(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'No se pudieron obtener los empleados.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      ...form,
      salary: Number(form.salary),
      hireDate: form.hireDate || undefined,
    };

    try {
      if (editingId) {
        await axios.put(`${API_BASE_URL}/api/employees/${editingId}`, payload);
      } else {
        await axios.post(`${API_BASE_URL}/api/employees`, payload);
      }

      resetForm();
      await fetchEmployees();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Ocurrió un error al guardar el empleado.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (employee) => {
    setForm({
      name: employee.name,
      position: employee.position,
      department: employee.department,
      salary: employee.salary,
      hireDate: employee.hireDate
        ? new Date(employee.hireDate).toISOString().slice(0, 10)
        : '',
    });
    setEditingId(employee._id);
  };

  const handleDelete = async (employeeId) => {
    const confirmDelete = window.confirm(
      '¿Seguro que deseas eliminar este empleado?'
    );
    if (!confirmDelete) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await axios.delete(`${API_BASE_URL}/api/employees/${employeeId}`);
      if (editingId === employeeId) {
        resetForm();
      }
      await fetchEmployees();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Ocurrió un error al eliminar el empleado.'
      );
    } finally {
      setLoading(false);
    }
  };

  const buttonLabel = editingId ? 'Actualizar' : 'Crear';

  return (
    <main className="container">
      <section className="form-card">
        <h1>{title}</h1>
        <form onSubmit={handleSubmit} className="form">
          <label>
            Nombre
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Jane Doe"
            />
          </label>
          <label>
            Puesto
            <input
              type="text"
              name="position"
              value={form.position}
              onChange={handleChange}
              required
              placeholder="Desarrollador/a"
            />
          </label>
          <label>
            Departamento
            <input
              type="text"
              name="department"
              value={form.department}
              onChange={handleChange}
              required
              placeholder="Tecnología"
            />
          </label>
          <label>
            Salario
            <input
              type="number"
              name="salary"
              value={form.salary}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
              placeholder="50000"
            />
          </label>
          <label>
            Fecha de contratación
            <input
              type="date"
              name="hireDate"
              value={form.hireDate}
              onChange={handleChange}
            />
          </label>
          <div className="actions">
            <button type="submit" disabled={loading}>
              {loading ? 'Guardando...' : buttonLabel}
            </button>
            {editingId && (
              <button
                type="button"
                className="secondary"
                onClick={resetForm}
                disabled={loading}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      <section className="list-card">
        <h2>Empleados</h2>
        {loading && !employees.length ? (
          <p>Cargando...</p>
        ) : employees.length ? (
          <ul className="employee-list">
            {employees.map((employee) => (
              <li key={employee._id} className="employee-item">
                <div>
                  <strong>{employee.name}</strong>
                  <p>
                    {employee.position} · {employee.department}
                  </p>
                  <p>
                    Salario: ${employee.salary?.toLocaleString('es-ES')}{' '}
                    {employee.hireDate && (
                      <span>
                        · Desde{' '}
                        {new Date(employee.hireDate).toLocaleDateString('es-ES')}
                      </span>
                    )}
                  </p>
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    onClick={() => handleEdit(employee)}
                    disabled={loading}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => handleDelete(employee._id)}
                    disabled={loading}
                  >
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>No hay empleados registrados.</p>
        )}
      </section>
    </main>
  );
}
