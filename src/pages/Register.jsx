import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import Swal from 'sweetalert2';
import { UserPlus } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'EVALUATEE',
        departmentId: ''
    });
    const [departments, setDepartments] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        // In a real app, fetch departments from API
        // For now, using it as IT from seeder
        setDepartments([{ id: 1, name: 'IT' }]);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/register', formData);
            Swal.fire({
                icon: 'success',
                title: 'ลงทะเบียนสำเร็จ',
                text: 'คุณสามารถเข้าสู่ระบบได้แล้ว',
            });
            navigate('/login');
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: 'ลงทะเบียนล้มเหลว',
                text: err.response?.data?.message || 'เกิดข้อผิดพลาด'
            });
        }
    };

    return (
        <div className="max-w-md mx-auto mt-10 p-8 bg-white border border-gray-100 rounded-2xl shadow-xl">
            <div className="flex justify-center mb-6 text-primary">
                <UserPlus size={48} />
            </div>
            <h2 className="text-3xl font-bold text-center text-primary mb-8">สร้างบัญชีใหม่</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">ชื่อ-นามสกุล</label>
                    <input
                        type="text"
                        className="input-field"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">อีเมล</label>
                    <input
                        type="email"
                        className="input-field"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">รหัสผ่าน</label>
                    <input
                        type="password"
                        className="input-field"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">บทบาท</label>
                    <select
                        className="input-field"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    >
                        <option value="EVALUATEE">ผู้ถูกประเมิน</option>
                        <option value="EVALUATOR">ผู้ประเมิน</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">แผนก</label>
                    <select
                        className="input-field"
                        value={formData.departmentId}
                        onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                        required
                    >
                        <option value="">เลือกแผนก</option>
                        {departments.map(dept => (
                            <option key={dept.id} value={dept.id}>{dept.name}</option>
                        ))}
                    </select>
                </div>
                <button type="submit" className="w-full btn-primary py-3 mt-4">
                    ลงทะเบียน
                </button>
            </form>
            <p className="text-center mt-6 text-gray-600">
                มีบัญชีอยู่แล้ว? <Link to="/login" className="text-primary font-bold hover:underline">เข้าสู่ระบบที่นี่</Link>
            </p>
        </div>
    );
};

export default Register;
