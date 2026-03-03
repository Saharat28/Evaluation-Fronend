import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { ClipboardList, ArrowRight, User, AlertCircle, ArrowLeft } from 'lucide-react';

const EvaluatorEvaluations = () => {
    const [evaluations, setEvaluations] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        // For simplicity, we fetch all evaluations and the backend filters by role
        fetchEvaluations();
    }, []);

    const fetchEvaluations = async () => {
        try {
            const res = await api.get('/evaluator/evaluations');
            setEvaluations(res.data.filter(ev => ev.status === 'OPEN'));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-primary">การประเมินที่ต้องดำเนินการ</h1>
                    <p className="text-gray-500">รายการการประเมินที่เปิดให้คุณดำเนินการประเมินในขณะนี้</p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <div className="col-span-full py-12 text-center">กำลังโหลด...</div>
                ) : evaluations.length === 0 ? (
                    <div className="col-span-full py-12 text-center card bg-gray-50 border-dashed">
                        <AlertCircle size={48} className="mx-auto mb-4 text-gray-300" />
                        <p className="text-gray-500">ไม่พบการประเมินที่เปิดอยู่ในขณะนี้</p>
                    </div>
                ) : evaluations.map(ev => (
                    <div key={ev.id} className="card hover:shadow-xl transition-shadow border-t-4 border-t-primary">
                        <h3 className="text-xl font-bold text-primary mb-2">{ev.name}</h3>
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4 font-semibold italic">
                            <span>{new Date(ev.startAt).toLocaleDateString()}</span>
                            <span>-</span>
                            <span>{new Date(ev.endAt).toLocaleDateString()}</span>
                        </div>
                        <button
                            onClick={() => navigate(`/evaluator/evaluations/${ev.id}`)}
                            className="w-full btn-primary flex items-center justify-center gap-2"
                        >
                            เริ่มการประเมิน <ArrowRight size={18} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default EvaluatorEvaluations;
