import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';
import { LogIn } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(email, password);
            Swal.fire({
                icon: 'success',
                title: 'เข้าสู่ระบบสำเร็จ',
                showConfirmButton: false,
                timer: 1500
            });
            navigate('/home');
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: 'ไม่ได้รับอนุญาต',
                text: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
            });
        }
    };

    return (
        <div className="max-w-md mx-auto mt-20 p-8 bg-white border border-gray-100 rounded-2xl shadow-xl">
            <div className="flex justify-center mb-6 text-primary">
                <LogIn size={48} />
            </div>
            <h2 className="text-3xl font-bold text-center text-primary mb-8">เข้าสู่ระบบ</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">อีเมล</label>
                    <input
                        type="email"
                        className="input-field"
                        placeholder="admin@test.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">รหัสผ่าน</label>
                    <input
                        type="password"
                        className="input-field"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                <button type="submit" className="w-full btn-primary py-3">
                    เข้าสู่ระบบ
                </button>
            </form>
            <p className="text-center mt-6 text-gray-600">
                ยังไม่มีบัญชี? <Link to="/register" className="text-primary font-bold hover:underline">ลงทะเบียนที่นี่</Link>
            </p>
        </div>
    );
};

export default Login;
