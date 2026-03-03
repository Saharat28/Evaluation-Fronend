import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { ClipboardList, ArrowRight, CheckCircle, Clock, ArrowLeft } from 'lucide-react';

const EvaluatorAssignments = () => {
    const { id } = useParams();
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchAssignments();
    }, [id]);

    const fetchAssignments = async () => {
        try {
            const res = await api.get(`/evaluator/evaluations/${id}`);
            setAssignments(res.data);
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
                    <h1 className="text-2xl font-bold text-primary">รายชื่อผู้รับการประเมิน</h1>
                    <p className="text-gray-500 font-semibold italic">เลือกบุคลากรเพื่อเริ่มการประเมิน</p>
                </div>
            </header>

            <div className="card">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-gray-100 text-xs font-bold text-gray-400 uppercase">
                            <th className="py-4 px-2">ลำดับ</th>
                            <th className="py-4 px-2">ชื่อบุคลากร</th>
                            <th className="py-4 px-2">บทบาท</th>
                            <th className="py-4 px-2">ความคืบหน้า</th>
                            <th className="py-4 px-2">สถานะ</th>
                            <th className="py-4 px-2 text-right">การจัดการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {loading ? (
                            <tr><td colSpan="6" className="py-8 text-center text-gray-500">กำลังโหลดข้อมูล...</td></tr>
                        ) : assignments.length === 0 ? (
                            <tr><td colSpan="6" className="py-8 text-center text-gray-500">ไม่มีบุคลากรที่ได้รับมอบหมายให้คุณประเมิน</td></tr>
                        ) : assignments.map((as, i) => {
                            const totalIndicators = as.evaluation.topics.reduce((acc, t) => acc + t.indicators.length, 0);
                            const scored = as.results ? as.results.length : 0;
                            const percent = totalIndicators > 0 ? Math.round((scored / totalIndicators) * 100) : 0;
                            const isCompleted = percent === 100 && totalIndicators > 0;

                            return (
                                <tr key={as.id}>
                                    <td className="py-4 px-2 text-gray-400">{i + 1}</td>
                                    <td className="py-4 px-2 font-bold text-gray-800">{as.evaluatee.name}</td>
                                    <td className="py-4 px-2 text-xs font-bold text-gray-500 uppercase">{as.evaluatee.role}</td>
                                    <td className="py-4 px-2 w-48">
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                                                <div className={`h-full ${isCompleted ? 'bg-green-500' : 'bg-primary'}`} style={{ width: `${percent}%` }}></div>
                                            </div>
                                            <span className="text-xs font-bold w-10">{percent}%</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-2">
                                        {isCompleted ? (
                                            <span className="flex w-fit items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded italic">
                                                <CheckCircle size={12} /> เสร็จสิ้น
                                            </span>
                                        ) : percent > 0 ? (
                                            <span className="flex w-fit items-center gap-1 text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded italic">
                                                <Clock size={12} /> กำลังดำเนินการ
                                            </span>
                                        ) : (
                                            <span className="flex w-fit items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded italic">
                                                <Clock size={12} /> รอดำเนินการ
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-4 px-2 text-right">
                                        <button
                                            onClick={() => navigate(`/evaluator/assignment/${as.id}`)}
                                            className={`btn-primary !px-3 !py-1 text-sm ${isCompleted ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                                        >
                                            {isCompleted ? 'ดูข้อมูล/แก้ไข' : (percent > 0 ? 'ประเมินต่อ' : 'เริ่มให้คะแนน')}
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default EvaluatorAssignments;
