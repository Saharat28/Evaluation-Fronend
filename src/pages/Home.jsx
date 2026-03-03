import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { Users, FileText, CheckCircle, ArrowRight } from 'lucide-react';
import { ClipboardList } from 'lucide-react';

const home = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        evaluations: 0,
        evaluators: 0,
        evaluatees: 0,
        assignments: 0,
        evaluateeEvals: 0
    });

    useEffect(() => {
        if (user?.role === 'ADMIN') {
            fetchAdminStats();
        } else if (user?.role === 'EVALUATOR') {
            fetchEvaluatorStats();
        } else if (user?.role === 'EVALUATEE') {
            fetchEvaluateeStats();
        }
    }, [user]);

    const fetchAdminStats = async () => {
        try {
            const res = await api.get('/admin/evaluations');
            setStats(prev => ({
                ...prev,
                evaluations: res.data.length,
            }));
        } catch (err) {
            console.error(err);
        }
    };

    const fetchEvaluatorStats = async () => {
        try {
            const res = await api.get('/evaluator/evaluations');
            const openEvals = res.data.filter(ev => ev.status === 'OPEN').length;
            setStats(prev => ({ ...prev, assignments: openEvals }));
        } catch (err) {
            console.error(err);
        }
    };

    const fetchEvaluateeStats = async () => {
        try {
            const res = await api.get('/me/evaluations');
            setStats(prev => ({ ...prev, evaluateeEvals: res.data.length }));
        } catch (err) {
            console.error(err);
        }
    };

    const Card = ({ title, value, icon: Icon, color, link, linkText }) => (
        <div className="card flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <p className="text-gray-500 text-sm font-semibold uppercase">{title}</p>
                    <p className="text-3xl font-bold mt-1">{value}</p>
                </div>
                <div className={`p-3 rounded-xl bg-${color}-50 text-${color}-600`}>
                    <Icon size={24} />
                </div>
            </div>
            {link && (
                <button
                    onClick={() => navigate(link)}
                    className="flex items-center gap-2 text-primary font-bold hover:underline mt-4"
                >
                    {linkText} <ArrowRight size={16} />
                </button>
            )}
        </div>
    );

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-gray-800">ยินดีต้อนรับ, {user?.name}</h1>
                <p className="text-gray-600 mt-1 uppercase tracking-wider font-semibold text-sm">บทบาท: {user?.role}</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {user?.role === 'ADMIN' && (
                    <>
                        <Card title="การประเมินทั้งหมด" value={stats.evaluations} icon={FileText} color="blue" link="/admin/evaluations" linkText="การจัดการ" />
                        <Card title="ผู้ประเมิน" value={stats.evaluators} icon={Users} color="indigo" />
                        <Card title="ผู้ถูกประเมิน" value={stats.evaluatees} icon={Users} color="green" />
                        <Card title="งานที่เปิดอยู่" value="5" icon={CheckCircle} color="red" />
                    </>
                )}

                {user?.role === 'EVALUATOR' && (
                    <>
                        <Card title="งานที่ได้รับมอบหมาย" value={stats.assignments} icon={ClipboardList} color="blue" link="/evaluator/evaluations" linkText="ดูทั้งหมด" />
                    </>
                )}

                {user?.role === 'EVALUATEE' && (
                    <>
                        <Card title="การประเมินของฉัน" value={stats.evaluateeEvals} icon={FileText} color="blue" link="/me/evaluations" linkText="รายละเอียด" />
                    </>
                )}
            </div>

            <div className="card bg-primary text-white p-8 overflow-hidden relative">
                <div className="relative z-10">
                    <h2 className="text-2xl font-bold mb-4 text-white">เริ่มต้นใช้งาน</h2>
                    <p className="max-w-2xl text-blue-100">
                        ยินดีต้อนรับสู่ระบบประเมินผลสัมฤทธิ์การปฏิบัติงาน ใช้แถบนำทางด้านบนหรือการ์ดแดชบอร์ดเพื่อเริ่มงานประเมินการปฏิบัติงานของคุณ
                    </p>
                </div>
                <ClipboardList className="absolute -right-8 -bottom-8 w-64 h-64 text-blue-800 opacity-20" />
            </div>
        </div>
    );
};

export default home;
