import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import Swal from 'sweetalert2';
import { ArrowLeft, Save, FileText, CheckCircle, AlertCircle, Info, CheckSquare, Clock, Edit3, BarChart2 } from 'lucide-react';

const EvaluatorScoring = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [assignment, setAssignment] = useState(null);
    const [scores, setScores] = useState({});
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('scoring');

    useEffect(() => {
        fetchAssignment();
    }, [id]);

    const fetchAssignment = async () => {
        try {
            const res = await api.get(`/evaluator/assignments/${id}`);
            setAssignment(res.data.assignment);

            const savedScores = {};
            res.data.results.forEach(r => {
                savedScores[r.indicatorId] = r.score;
            });
            setScores(savedScores);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const submitScore = async (indicatorId, score) => {
        try {
            await api.post(`/evaluator/assignments/${id}/score`, { indicatorId, score });
            setScores({ ...scores, [indicatorId]: score });
        } catch (err) {
            Swal.fire('ข้อผิดพลาด', err.response?.data?.message || 'บันทึกคะแนนล้มเหลว', 'error');
        }
    };

    const handleFinish = () => {
        let total = 0;
        assignment.evaluation.topics.forEach(t => total += t.indicators.length);
        const scored = Object.keys(scores).length;

        if (scored < total) {
            Swal.fire('ยังประเมินไม่ครบ', `คุณให้คะแนนไปแล้ว ${scored} จากทั้งหมด ${total} ข้อ\nกรุณาให้คะแนนให้ครบถ้วน`, 'warning');
        } else {
            Swal.fire('เสร็จสมบูรณ์', 'คุณได้ทำการประเมินครบถ้วนแล้ว', 'success').then(() => navigate(-1));
        }
    };

    if (loading) return <div className="p-8 text-center text-primary font-bold">กำลังโหลดแบบประเมิน...</div>;

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-primary">กำลังประเมิน: {assignment.evaluatee.name}</h1>
                    <p className="text-gray-500 font-semibold italic">{assignment.evaluation.name}</p>
                </div>
            </div>

            <div className="card !p-0 overflow-hidden mb-6">
                <div className="flex border-b border-gray-100">
                    <button
                        onClick={() => setActiveTab('scoring')}
                        className={`px-6 py-4 font-bold flex items-center gap-2 border-b-2 transition-all ${activeTab === 'scoring' ? 'border-primary text-primary bg-blue-50' : 'border-transparent text-gray-400'}`}
                    >
                        <Edit3 size={18} /> แบบฟอร์มให้คะแนน
                    </button>
                    <button
                        onClick={() => setActiveTab('results')}
                        className={`px-6 py-4 font-bold flex items-center gap-2 border-b-2 transition-all ${activeTab === 'results' ? 'border-primary text-primary bg-blue-50' : 'border-transparent text-gray-400'}`}
                    >
                        <BarChart2 size={18} /> สรุปผลคะแนน
                    </button>
                </div>
            </div>

            {activeTab === 'scoring' ? (
                <div className="space-y-8">
                    <div className="card bg-blue-50 border-blue-100">
                        <div className="flex gap-3">
                            <Info className="text-primary mt-1" size={20} />
                            <div>
                                <p className="font-bold text-primary">คำแนะนำ</p>
                                <ul className="text-sm text-blue-800 list-disc list-inside mt-2 space-y-1">
                                    <li>คะแนนจะถูกบันทึกอัตโนมัติเมื่อเลือก</li>
                                    <li>บางตัวชี้วัดจำเป็นต้องมีหลักฐานที่จะอัปโหลดโดยผู้รับการประเมินก่อนให้คะแนน</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {assignment.evaluation.topics.map(topic => (
                        <div key={topic.id} className="card !p-0 overflow-hidden shadow-lg border-2 border-primary border-opacity-10">
                            <div className="bg-primary px-6 py-3">
                                <h3 className="text-white font-bold flex items-center gap-2">
                                    <CheckSquare size={18} /> {topic.name}
                                </h3>
                            </div>
                            <div className="p-6">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-xs text-gray-400 font-bold uppercase">
                                            <th className="pb-4">ตัวชี้วัด</th>
                                            <th className="pb-4 text-center">การให้คะแนน</th>
                                            <th className="pb-4 text-right">สถานะ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {topic.indicators.map(ind => (
                                            <tr key={ind.id}>
                                                <td className="py-4">
                                                    <p className="font-bold text-gray-800 flex items-center gap-2">
                                                        {ind.name}
                                                        {ind.requireEvidence && <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded font-black italic uppercase">ต้องอิงหลักฐาน</span>}
                                                    </p>
                                                    {ind.evidence && ind.evidence.length > 0 && (
                                                        <a href={`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3306'}/${ind.evidence[0].filePath.replace(/\\/g, '/')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 mt-2 rounded font-bold hover:bg-blue-100 transition-colors w-fit">
                                                            <FileText size={12} /> ดูไฟล์หลักฐาน
                                                        </a>
                                                    )}
                                                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mt-1">น้ำหนัก: {ind.weight}%</p>
                                                </td>
                                                <td className="py-4 text-center">
                                                    {ind.type === 'SCALE_1_4' ? (
                                                        <div className="flex justify-center gap-2">
                                                            {[1, 2, 3, 4].map(s => (
                                                                <button
                                                                    key={s}
                                                                    onClick={() => submitScore(ind.id, s)}
                                                                    className={`w-8 h-8 rounded-full font-bold transition-all ${scores[ind.id] === s ? 'bg-primary text-white scale-110 shadow-md' : 'bg-gray-100 text-gray-400 hover:bg-blue-100'
                                                                        }`}
                                                                >
                                                                    {s}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="flex justify-center gap-2">
                                                            <button
                                                                onClick={() => submitScore(ind.id, 1)}
                                                                className={`px-4 py-1 rounded-full text-xs font-bold transition-all ${scores[ind.id] === 1 ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-400'}`}
                                                            >
                                                                YES
                                                            </button>
                                                            <button
                                                                onClick={() => submitScore(ind.id, 0)}
                                                                className={`px-4 py-1 rounded-full text-xs font-bold transition-all ${scores[ind.id] === 0 ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-400'}`}
                                                            >
                                                                NO
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-4 text-right">
                                                    {scores[ind.id] !== undefined ? (
                                                        <span className="text-green-600 flex items-center justify-end gap-1 font-bold text-xs">
                                                            <CheckCircle size={14} /> บันทึกแล้ว
                                                        </span>
                                                    ) : (
                                                        <span className="text-orange-600 flex items-center justify-end gap-1 font-bold text-xs uppercase italic">
                                                            <Clock size={14} /> รอดำเนินการ
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}

                    <div className="flex justify-end pt-4">
                        <button onClick={handleFinish} className="btn-primary w-full md:w-auto px-12 py-3 shadow-xl">
                            เสร็จสิ้นการประเมิน
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-8">
                    {(() => {
                        const totalIndicators = assignment.evaluation.topics.reduce((acc, t) => acc + t.indicators.length, 0);
                        const scoredCount = Object.keys(scores).length;
                        const isCompleted = totalIndicators > 0 && scoredCount === totalIndicators;

                        if (!isCompleted) {
                            return (
                                <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed text-gray-400">
                                    <BarChart2 size={64} className="mx-auto mb-4 text-gray-200" />
                                    <p className="text-xl font-bold uppercase tracking-widest italic">รอการประเมินเสร็จสิ้น</p>
                                    <p className="text-sm mt-2">ผลคะแนนสรุปจะแสดงเมื่อคุณให้คะแนนครบทุกข้อแล้ว</p>
                                </div>
                            );
                        }

                        let totalScore = 0;
                        let maxScore = 0;

                        return (
                            <>
                                <div className="bg-green-50 text-green-700 p-4 rounded border border-green-200 flex items-center gap-3">
                                    <CheckCircle size={24} />
                                    <div>
                                        <p className="font-bold">สรุปผลการประเมิน</p>
                                        <p className="text-sm border-t border-green-200 mt-1 pt-1">นี่คือคะแนนทั้งหมดที่คุณได้ประเมินให้บุคลากรท่านนี้</p>
                                    </div>
                                </div>

                                {assignment.evaluation.topics.map(topic => (
                                    <div key={topic.id} className="card !p-0 overflow-hidden shadow-sm border border-gray-100">
                                        <h3 className="text-lg font-bold text-gray-700 bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                                            <CheckSquare size={18} className="text-primary" /> {topic.name}
                                        </h3>
                                        <table className="w-full">
                                            <thead>
                                                <tr className="bg-white text-left text-xs font-bold text-gray-500 uppercase">
                                                    <th className="p-3 border-b border-gray-100">ตัวชี้วัด</th>
                                                    <th className="p-3 text-center border-b border-gray-100">ค่าน้ำหนัก</th>
                                                    <th className="p-3 text-center border-b border-gray-100">คะแนนที่ให้</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {topic.indicators.map(ind => {
                                                    const score = scores[ind.id];
                                                    const isYesNo = ind.type === 'YES_NO';

                                                    // Calculate points for info
                                                    if (score !== undefined) {
                                                        maxScore += ind.weight;
                                                        if (isYesNo) {
                                                            totalScore += score === 1 ? ind.weight : 0;
                                                        } else {
                                                            totalScore += (score / 4) * ind.weight;
                                                        }
                                                    }

                                                    return (
                                                        <tr key={ind.id} className="hover:bg-gray-50 transition-colors">
                                                            <td className="p-3 font-bold text-gray-700">{ind.name}</td>
                                                            <td className="p-3 text-center text-sm font-semibold text-gray-500">{ind.weight}%</td>
                                                            <td className="p-3 text-center">
                                                                {isYesNo ? (
                                                                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${score === 1 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                                        {score === 1 ? 'ผ่าน / ใช่' : 'ไม่ผ่าน / ไม่ใช่'}
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-xl font-black text-primary">
                                                                        {score} <span className="text-xs text-gray-400">/ 4</span>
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
                            </>
                        );
                    })()}
                </div>
            )}
        </div>
    );
};

export default EvaluatorScoring;
