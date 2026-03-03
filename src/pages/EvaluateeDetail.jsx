import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import Swal from 'sweetalert2';
import { ArrowLeft, Upload, FileText, CheckCircle, Clock, BarChart2, CheckSquare } from 'lucide-react';

const EvaluateeDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [evaluation, setEvaluation] = useState(null);
    const [activeTab, setActiveTab] = useState('evidence');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDetail();
    }, [id]);

    const fetchDetail = async () => {
        try {
            const res = await api.get('/me/evaluations');
            const found = res.data.find(ev => ev.id === parseInt(id));
            setEvaluation(found);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (indicatorId, file) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('indicatorId', indicatorId);

        try {
            await api.post(`/me/evaluations/${id}/evidence`, formData);
            Swal.fire({
                icon: 'success',
                title: 'อัปโหลดหลักฐานสำเร็จ',
                showConfirmButton: false,
                timer: 1500
            });
            fetchDetail();
        } catch (err) {
            Swal.fire('ข้อผิดพลาด', 'การอัปโหลดหลักฐานล้มเหลว', 'error');
        }
    };

    if (loading) return <div className="p-8 text-center">กำลังโหลด...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/me/evaluations')} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-primary italic">{evaluation.name}</h1>
                    <p className="text-gray-500 font-semibold italic">ผู้ประเมิน: <span className="text-gray-800">{evaluation.evaluatorName}</span></p>
                </div>
            </div>

            <div className="card !p-0 overflow-hidden">
                <div className="flex border-b border-gray-100">
                    <button
                        onClick={() => setActiveTab('evidence')}
                        className={`px-6 py-4 font-bold flex items-center gap-2 border-b-2 transition-all ${activeTab === 'evidence' ? 'border-primary text-primary bg-blue-50' : 'border-transparent text-gray-400'}`}
                    >
                        <Upload size={18} /> การส่งหลักฐาน
                    </button>
                    <button
                        onClick={() => setActiveTab('result')}
                        className={`px-6 py-4 font-bold flex items-center gap-2 border-b-2 transition-all ${activeTab === 'result' ? 'border-primary text-primary bg-blue-50' : 'border-transparent text-gray-400'}`}
                    >
                        <BarChart2 size={18} /> ผลการประเมินของฉัน
                    </button>
                </div>

                <div className="p-6">
                    {activeTab === 'evidence' ? (
                        <div className="space-y-8">
                            {evaluation.topics.map(topic => (
                                <div key={topic.id} className="space-y-4">
                                    <h3 className="text-lg font-bold text-gray-700 flex items-center gap-2">
                                        <CheckSquare size={18} className="text-primary" /> {topic.name}
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {topic.indicators.map(ind => (
                                            <div key={ind.id} className="border border-gray-100 p-4 rounded-xl flex flex-col justify-between hover:bg-gray-50 transition-colors">
                                                <div>
                                                    <div className="flex justify-between items-start">
                                                        <p className="font-bold text-gray-800">{ind.name}</p>
                                                        {ind.requireEvidence && <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded font-black italic uppercase">ต้องใช้หลักฐานประกอบ</span>}
                                                    </div>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">น้ำหนัก: {ind.weight}% | ประเภท: {ind.type}</p>
                                                </div>

                                                {ind.requireEvidence && (
                                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                                        {ind.evidence && ind.evidence.length > 0 && (
                                                            <div className="mb-3 p-2 bg-green-50 border border-green-200 rounded flex items-center gap-2 text-green-700 text-sm">
                                                                <CheckCircle size={16} /> <span className="font-bold">อัปโหลดหลักฐานอ้างอิงล่าสุดเรียบร้อยแล้ว</span>
                                                            </div>
                                                        )}
                                                        <input
                                                            type="file"
                                                            id={`upload-${ind.id}`}
                                                            className="hidden"
                                                            onChange={(e) => handleUpload(ind.id, e.target.files[0])}
                                                        />
                                                        <label
                                                            htmlFor={`upload-${ind.id}`}
                                                            className={`w-full btn-primary !py-1.5 flex items-center justify-center gap-2 text-xs cursor-pointer ${ind.evidence && ind.evidence.length > 0 ? '!bg-gray-600 hover:!bg-gray-700' : ''}`}
                                                        >
                                                            <Upload size={14} /> {ind.evidence && ind.evidence.length > 0 ? 'เปลี่ยนแปลง/อัปโหลดไฟล์ใหม่' : 'อัปโหลดไฟล์ (จำเป็น)'}
                                                        </label>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        (() => {
                            const totalIndicators = evaluation.topics.reduce((acc, t) => acc + t.indicators.length, 0);
                            const scored = evaluation.results ? evaluation.results.length : 0;
                            const isCompleted = totalIndicators > 0 && scored === totalIndicators;

                            if (!isCompleted) {
                                return (
                                    <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed">
                                        <BarChart2 size={64} className="mx-auto mb-4 text-gray-200" />
                                        <p className="text-xl font-bold text-gray-400 uppercase tracking-widest italic">รอการประเมินเสร็จสิ้น</p>
                                        <p className="text-sm text-gray-400 mt-2">ผลคะแนนจะสามารถดูได้อย่างเป็นทางการหลังจากผู้ประเมินให้คะแนนครบถ้วน</p>
                                    </div>
                                );
                            }

                            return (
                                <div className="space-y-8">
                                    <div className="bg-green-50 text-green-700 p-4 rounded border border-green-200 flex items-center gap-3">
                                        <CheckCircle size={24} />
                                        <div>
                                            <p className="font-bold">การประเมินเสร็จสมบูรณ์</p>
                                            <p className="text-sm border-t border-green-200 mt-1 pt-1">ผลคะแนนของคุณได้รับการยืนยันแล้ว สามารถตรวจสอบรายละเอียดได้ด้านล่าง</p>
                                        </div>
                                    </div>

                                    {evaluation.topics.map(topic => (
                                        <div key={topic.id} className="space-y-4">
                                            <h3 className="text-lg font-bold text-gray-700 flex items-center gap-2">
                                                <CheckSquare size={18} className="text-primary" /> {topic.name}
                                            </h3>
                                            <table className="w-full border-collapse">
                                                <thead>
                                                    <tr className="bg-gray-50 border-b border-gray-100 text-left text-xs font-bold text-gray-500 uppercase">
                                                        <th className="p-3">ตัวชี้วัด</th>
                                                        <th className="p-3 text-center">คะแนนเต็ม/น้ำหนัก</th>
                                                        <th className="p-3 text-center">ผลลัพธ์</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {topic.indicators.map(ind => {
                                                        const result = evaluation.results.find(r => r.indicatorId === ind.id);
                                                        const isYesNo = ind.type === 'YES_NO';
                                                        return (
                                                            <tr key={ind.id} className="border-b border-gray-50 hover:bg-gray-50">
                                                                <td className="p-3 font-bold text-gray-700">{ind.name}</td>
                                                                <td className="p-3 text-center text-sm font-semibold text-gray-500">{ind.weight}%</td>
                                                                <td className="p-3 text-center">
                                                                    {isYesNo ? (
                                                                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${result?.score === 1 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                                            {result?.score === 1 ? 'ผ่าน / ใช่' : 'ไม่ผ่าน / ไม่ใช่'}
                                                                        </span>
                                                                    ) : (
                                                                        <span className="text-lg font-black text-primary">
                                                                            {result?.score} <span className="text-xs text-gray-400">/ 4</span>
                                                                        </span>
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    ))}
                                </div>
                            );
                        })()
                    )}
                </div>
            </div>
        </div>
    );
};

export default EvaluateeDetail;
