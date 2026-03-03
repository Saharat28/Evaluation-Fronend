import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { ArrowLeft, Clock, CheckSquare, Upload, Download, ExternalLink } from 'lucide-react';

const EvaluateeEvaluations = () => {
    const [evaluations, setEvaluations] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchMyEvaluations();
    }, []);

    const fetchMyEvaluations = async () => {
        try {
            const res = await api.get('/auth/me'); // Optional, keep this if auth needed
            const evRes = await api.get('/me/evaluations');
            setEvaluations(evRes.data.filter(ev => ev.status !== 'DRAFT'));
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
                    <h1 className="text-2xl font-bold text-primary italic">การประเมินของฉัน</h1>
                    <p className="text-gray-500">ติดตามผลการประเมินการปฏิบัติงานของคุณและอัปโหลดหลักฐานอ้างอิง</p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <div className="col-span-full py-8 text-center">กำลังโหลด...</div>
                ) : evaluations.map(ev => (
                    <div key={ev.id} className="card hover:shadow-lg transition-all border-l-4 border-l-primary group">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-lg font-bold group-hover:text-primary transition-colors">{ev.name}</h3>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ev.status === 'OPEN' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                {ev.status}
                            </span>
                        </div>
                        <p className="text-xs text-gray-400 font-semibold mb-6 italic">ระยะเวลา: {new Date(ev.startAt).toLocaleDateString()} - {new Date(ev.endAt).toLocaleDateString()}</p>
                        <button
                            onClick={() => navigate(`/me/evaluations/${ev.id}`)}
                            className="w-full py-2 bg-gray-100 group-hover:bg-primary group-hover:text-white rounded font-bold transition-all text-gray-600"
                        >
                            ดูรายละเอียด
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default EvaluateeEvaluations;
