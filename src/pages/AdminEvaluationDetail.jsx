import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import Swal from 'sweetalert2';
import { Layers, Users, BarChart, ChevronLeft, Plus, Trash2, Info, Edit } from 'lucide-react';

const AdminEvaluationDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [evaluation, setEvaluation] = useState(null);
    const [activeTab, setActiveTab] = useState('topics');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDetail();
    }, [id]);

    const fetchDetail = async () => {
        try {
            const res = await api.get('/admin/evaluations');
            const found = res.data.find(ev => ev.id === parseInt(id));
            setEvaluation(found);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center">กำลังโหลด...</div>;
    if (!evaluation) return <div className="p-8 text-center text-red-500 font-bold">ไม่พบข้อมูลการประเมิน</div>;

    const TabButton = ({ tab, label, icon: Icon }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-2 px-6 py-4 font-bold border-b-2 transition-colors ${activeTab === tab
                ? 'border-primary text-primary bg-blue-50'
                : 'border-transparent text-gray-500 hover:text-primary hover:bg-gray-50'
                }`}
        >
            <Icon size={20} />
            {label}
        </button>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/admin/evaluations')}
                    className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors"
                >
                    <ChevronLeft size={24} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-primary">{evaluation.name}</h1>
                    <p className="text-sm text-gray-500 flex items-center gap-1 font-semibold">
                        <Info size={14} /> ID: {evaluation.id} | Status: {evaluation.status}
                    </p>
                </div>
            </div>

            <div className="card !p-0 overflow-hidden">
                <div className="flex border-b border-gray-100">
                    <TabButton tab="topics" label="หัวข้อและตัวชี้วัด" icon={Layers} />
                    <TabButton tab="assignments" label="การมอบหมาย" icon={Users} />
                    <TabButton tab="results" label="ผลคะแนน" icon={BarChart} />
                </div>

                <div className="p-6">
                    {activeTab === 'topics' && <TopicsTab evaluationId={id} topics={evaluation.topics} refresh={fetchDetail} />}
                    {activeTab === 'assignments' && <AssignmentsTab evaluationId={id} refresh={fetchDetail} />}
                    {activeTab === 'results' && <ResultsTab evaluationId={id} />}
                </div>
            </div>
        </div>
    );
};

// --- Tab Components ---

const TopicsTab = ({ evaluationId, topics, refresh }) => {
    const [showAddTopic, setShowAddTopic] = useState(false);
    const [topicName, setTopicName] = useState('');

    const addTopic = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/admin/evaluations/${evaluationId}/topics`, { name: topicName });
            setTopicName('');
            setShowAddTopic(false);
            refresh();
            Swal.fire('สำเร็จ', 'สร้างหัวข้อการประเมินแล้ว', 'success');
        } catch (err) {
            Swal.fire('ข้อผิดพลาด', 'ไม่สามารถสร้างหัวข้อได้', 'error');
        }
    };

    const deleteTopic = async (id) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: "คุณต้องการลบหัวข้อการประเมินและตัวชี้วัดภายในทั้งหมดใช่หรือไม่?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'ลบเลย',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/admin/topics/${id}`);
                refresh();
                Swal.fire('สำเร็จ', 'ลบหัวข้อการประเมินเรียบร้อยแล้ว', 'success');
            } catch (err) {
                Swal.fire('ข้อผิดพลาด', err.response?.data?.message || 'ไม่สามารถลบหัวข้อได้', 'error');
            }
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-700 uppercase tracking-widest">หัวข้อการประเมิน</h3>
                <button onClick={() => setShowAddTopic(true)} className="btn-primary flex items-center gap-2 text-sm">
                    <Plus size={16} /> สร้างหัวข้อ
                </button>
            </div>

            {showAddTopic && (
                <form onSubmit={addTopic} className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-4 animate-in slide-in-from-top-2 duration-200">
                    <input
                        className="input-field flex-grow"
                        placeholder="ชื่อหัวข้อ (เช่น ทักษะวิชาชีพ)"
                        value={topicName}
                        onChange={e => setTopicName(e.target.value)}
                        required
                        autoFocus
                    />
                    <button type="submit" className="btn-primary">เพิ่ม</button>
                    <button type="button" onClick={() => setShowAddTopic(false)} className="px-4 py-2 text-gray-500 font-bold">ยกเลิก</button>
                </form>
            )}

            <div className="space-y-6">
                {topics.map(topic => (
                    <div key={topic.id} className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                        <div className="bg-gray-50 px-6 py-3 flex justify-between items-center border-b border-gray-100">
                            <span className="font-bold text-primary italic"># {topic.name}</span>
                            <button onClick={() => deleteTopic(topic.id)} className="text-secondary hover:text-red-700 transition-colors" title="ลบหัวข้อนี้"><Trash2 size={16} /></button>
                        </div>
                        <div className="p-4">
                            <IndicatorsTable topic={topic} refresh={refresh} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const IndicatorsTable = ({ topic, refresh }) => {
    const [newIndicator, setNewIndicator] = useState({
        name: '', type: 'SCALE_1_4', weight: '', requireEvidence: false
    });

    const [editingId, setEditingId] = useState(null);
    const [editFormData, setEditFormData] = useState({});

    const totalWeight = topic.indicators.reduce((acc, i) => acc + i.weight, 0);

    const addIndicator = async (e) => {
        if (e) e.preventDefault();

        if (!newIndicator.name.trim()) {
            return Swal.fire('คำเตือน', 'กรุณากรอกชื่อตัวชี้วัด', 'warning');
        }

        const weightVal = parseFloat(newIndicator.weight);
        if (isNaN(weightVal) || weightVal <= 0) {
            return Swal.fire('คำเตือน', 'น้ำหนักต้องเป็นตัวเลขที่มากกว่า 0', 'warning');
        }

        // Frontend check for topic weight
        if (totalWeight + weightVal > 100) {
            return Swal.fire('ข้อผิดพลาด', 'น้ำหนักรวมในหัวข้อนี้เกิน 100%', 'error');
        }
        try {
            await api.post(`/admin/topics/${topic.id}/indicators`, newIndicator);
            setNewIndicator({ name: '', type: 'SCALE_1_4', weight: '', requireEvidence: false });
            refresh();
        } catch (err) {
            Swal.fire('ข้อผิดพลาด', err.response?.data?.message || 'ไม่สามารถเพิ่มตัวชี้วัดได้', 'error');
        }
    };

    const handleEdit = (ind) => {
        setEditingId(ind.id);
        setEditFormData({ name: ind.name, type: ind.type, weight: ind.weight, requireEvidence: ind.requireEvidence });
    };

    const handleSaveEdit = async (id) => {
        if (!editFormData.name.trim()) return Swal.fire('คำเตือน', 'กรุณากรอกชื่อตัวชี้วัด', 'warning');

        const weightVal = parseFloat(editFormData.weight);
        if (isNaN(weightVal) || weightVal <= 0) return Swal.fire('คำเตือน', 'น้ำหนักต้องมากกว่า 0', 'warning');

        try {
            await api.put(`/admin/indicators/${id}`, editFormData);
            setEditingId(null);
            refresh();
            Swal.fire('สำเร็จ', 'บันทึกการแก้ไขเรียบร้อย', 'success');
        } catch (err) {
            Swal.fire('ข้อผิดพลาด', err.response?.data?.message || 'ไม่สามารถแก้ไขตัวชี้วัดได้', 'error');
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: "คุณต้องการลบตัวชี้วัดนี้ใช่หรือไม่? ข้อมูลผลการประเมินที่เกี่ยวข้องอาจถูกลบด้วย",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'ลบเลย',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/admin/indicators/${id}`);
                refresh();
                Swal.fire('สำเร็จ', 'ลบตัวชี้วัดเรียบร้อยแล้ว', 'success');
            } catch (err) {
                Swal.fire('ข้อผิดพลาด', err.response?.data?.message || 'ไม่สามารถลบตัวชี้วัดได้', 'error');
            }
        }
    };

    return (
        <table className="w-full text-sm">
            <thead className="text-gray-400 font-bold uppercase truncate">
                <tr>
                    <th className="pb-4 text-left px-2">ลำดับ</th>
                    <th className="pb-4 text-left px-2">ชื่อตัวชี้วัด</th>
                    <th className="pb-4 text-left px-2">ประเภท</th>
                    <th className="pb-4 text-center px-2">น้ำหนัก</th>
                    <th className="pb-4 text-center px-2">หลักฐาน</th>
                    <th className="pb-4 text-right px-2">การจัดการ</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
                {topic.indicators.map((ind, i) => {
                    if (editingId === ind.id) {
                        return (
                            <tr key={ind.id} className="bg-yellow-50">
                                <td className="py-3 px-2 text-gray-400">{i + 1}</td>
                                <td className="py-3 px-2">
                                    <input
                                        className="input-field !py-1 text-xs"
                                        value={editFormData.name}
                                        onChange={e => setEditFormData({ ...editFormData, name: e.target.value })}
                                        required
                                    />
                                </td>
                                <td className="py-3 px-2">
                                    <select
                                        className="input-field !py-1 text-xs"
                                        value={editFormData.type}
                                        onChange={e => setEditFormData({ ...editFormData, type: e.target.value })}
                                    >
                                        <option value="SCALE_1_4">ระดับ 1-4</option>
                                        <option value="YES_NO">ใช่ / ไม่ใช่</option>
                                    </select>
                                </td>
                                <td className="py-3 px-2">
                                    <input
                                        type="number"
                                        className="input-field !py-1 text-xs text-center"
                                        value={editFormData.weight}
                                        onChange={e => setEditFormData({ ...editFormData, weight: e.target.value })}
                                        required
                                    />
                                </td>
                                <td className="py-3 px-2 text-center">
                                    <input
                                        type="checkbox"
                                        checked={editFormData.requireEvidence}
                                        onChange={e => setEditFormData({ ...editFormData, requireEvidence: e.target.checked })}
                                        className="w-4 h-4 text-primary rounded"
                                    />
                                </td>
                                <td className="py-3 px-2 text-right space-x-2">
                                    <button onClick={() => setEditingId(null)} className="text-gray-400 hover:text-gray-600 text-xs font-bold">ยกเลิก</button>
                                    <button onClick={() => handleSaveEdit(ind.id)} className="text-primary hover:text-blue-700 text-xs font-bold">บันทึก</button>
                                </td>
                            </tr>
                        );
                    }
                    return (
                        <tr key={ind.id}>
                            <td className="py-3 px-2 text-gray-400">{i + 1}</td>
                            <td className="py-3 px-2 font-bold">{ind.name}</td>
                            <td className="py-3 px-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ind.type === 'SCALE_1_4' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                                    {ind.type === 'SCALE_1_4' ? '1-4 SCALE' : 'YES/NO'}
                                </span>
                            </td>
                            <td className="py-3 px-2 text-center font-bold text-gray-600">{ind.weight}%</td>
                            <td className="py-3 px-2 text-center">
                                {ind.requireEvidence ? <span className="text-secondary font-bold text-xs">REQUIRED</span> : <span className="text-gray-300">NONE</span>}
                            </td>
                            <td className="py-3 px-2 text-right">
                                <button onClick={() => handleEdit(ind)} className="text-gray-400 hover:text-primary mr-3" title="แก้ไข">
                                    <Edit size={16} />
                                </button>
                                <button onClick={() => handleDelete(ind.id)} className="text-gray-400 hover:text-red-700" title="ลบ">
                                    <Trash2 size={16} />
                                </button>
                            </td>
                        </tr>
                    );
                })}
                {/* Inline Add Form */}
                <tr className="bg-gray-50">
                    <td className="py-3 px-2"></td>
                    <td className="py-3 px-2">
                        <input
                            className="input-field !py-1 text-xs"
                            placeholder="เพิ่มตัวชี้วัดใหม่"
                            value={newIndicator.name}
                            onChange={e => setNewIndicator({ ...newIndicator, name: e.target.value })}
                            required
                        />
                    </td>
                    <td className="py-3 px-2">
                        <select
                            className="input-field !py-1 text-xs"
                            value={newIndicator.type}
                            onChange={e => setNewIndicator({ ...newIndicator, type: e.target.value })}
                        >
                            <option value="SCALE_1_4">ระดับ 1-4</option>
                            <option value="YES_NO">ใช่ / ไม่ใช่</option>
                        </select>
                    </td>
                    <td className="py-3 px-2">
                        <input
                            type="number"
                            className="input-field !py-1 text-xs text-center"
                            placeholder="%"
                            value={newIndicator.weight}
                            onChange={e => setNewIndicator({ ...newIndicator, weight: e.target.value })}
                            required
                        />
                    </td>
                    <td className="py-3 px-2 text-center">
                        <input
                            type="checkbox"
                            checked={newIndicator.requireEvidence}
                            onChange={e => setNewIndicator({ ...newIndicator, requireEvidence: e.target.checked })}
                            className="w-4 h-4 text-primary rounded"
                        />
                    </td>
                    <td className="py-3 px-2 text-right">
                        <button onClick={addIndicator} className="btn-primary !py-1 text-xs">เพิ่ม</button>
                    </td>
                </tr>
            </tbody>
        </table>
    );
};

const AssignmentsTab = ({ evaluationId, refresh }) => {
    const [users, setUsers] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [formData, setFormData] = useState({ evaluatorId: '', evaluateeId: '' });

    useEffect(() => {
        fetchUsers();
        fetchAssignments();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/admin/users');
            setUsers(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchAssignments = async () => {
        try {
            const res = await api.get('/admin/evaluations');
            const found = res.data.find(ev => ev.id === parseInt(evaluationId));
            setAssignments(found.assignments || []);
        } catch (err) { console.error(err); }
    };

    const handleAssign = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/assignments', { ...formData, evaluationId: parseInt(evaluationId) });
            Swal.fire('สำเร็จ', 'มอบหมายการประเมินเรียบร้อยแล้ว', 'success');
            fetchAssignments();
        } catch (err) {
            const msg = err.response?.data?.message;
            if (msg === 'DUPLICATE_ASSIGNMENT') {
                Swal.fire('ห้ามซ้ำซ้อน', 'มีการมอบหมายคู่ประเมินนี้ไปแล้ว', 'error');
            } else if (msg === 'Evaluator and Evaluatee must be different') {
                Swal.fire('ข้อผิดพลาด', 'ผู้ประเมินและผู้ถูกประเมินต้องเป็นคนละคนกัน', 'error');
            } else {
                Swal.fire('เกิดข้อผิดพลาด', msg || 'ไม่สามารถมอบหมายได้', 'error');
            }
        }
    };

    const handleDeleteAssignment = async (id) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: "คุณต้องการยกเลิกการมอบหมายคู่นี้หรือไม่?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'ลบเลย',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/admin/assignments/${id}`);
                Swal.fire('สำเร็จ', 'ลบการจับคู่เรียบร้อยแล้ว', 'success');
                fetchAssignments();
            } catch (err) {
                Swal.fire('ข้อผิดพลาด', err.response?.data?.message || 'ไม่สามารถลบได้', 'error');
            }
        }
    };

    return (
        <div className="space-y-6">
            <h3 className="text-lg font-bold text-gray-700 uppercase tracking-widest">จัดการการจับคู่การประเมิน</h3>
            <form onSubmit={handleAssign} className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div>
                    <label className="block text-xs font-bold text-gray-400 mb-1">ผู้ประเมิน</label>
                    <select
                        className="input-field !py-1.5 text-sm"
                        value={formData.evaluatorId}
                        onChange={e => setFormData({ ...formData, evaluatorId: e.target.value })}
                        required
                    >
                        <option value="">เลือกผู้ประเมิน</option>
                        {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-400 mb-1">ผู้ถูกประเมิน</label>
                    <select
                        className="input-field !py-1.5 text-sm"
                        value={formData.evaluateeId}
                        onChange={e => setFormData({ ...formData, evaluateeId: e.target.value })}
                        required
                    >
                        <option value="">เลือกผู้ถูกประเมิน</option>
                        {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                </div>
                <div className="flex items-end">
                    <button type="submit" className="btn-primary w-full !py-1.5">ยืนยันการจับคู่</button>
                </div>
            </form>

            <div className="overflow-hidden rounded-xl border border-gray-100">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-xs font-bold text-gray-400 uppercase">
                        <tr>
                            <th className="py-3 px-4">ลำดับ</th>
                            <th className="py-3 px-4">ผู้ประเมิน</th>
                            <th className="py-3 px-4">ผู้ถูกประเมิน</th>
                            <th className="py-3 px-4 text-right">การจัดการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                        {assignments.map((as, i) => (
                            <tr key={as.id}>
                                <td className="py-3 px-4 text-gray-400">{i + 1}</td>
                                <td className="py-3 px-4 font-bold text-primary">{as.evaluator.name}</td>
                                <td className="py-3 px-4 font-bold text-gray-700">{as.evaluatee.name}</td>
                                <td className="py-3 px-4 text-right">
                                    <button
                                        onClick={() => handleDeleteAssignment(as.id)}
                                        className="text-secondary hover:underline font-bold"
                                    >ลบออก</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const ResultsTab = ({ evaluationId }) => {
    const [results, setResults] = useState([]);

    useEffect(() => {
        fetchResults();
    }, []);

    const fetchResults = async () => {
        try {
            const res = await api.get(`/reports/evaluation/${evaluationId}/result`);
            setResults(res.data);
        } catch (err) { console.error(err); }
    };

    return (
        <div className="space-y-6">
            <h3 className="text-lg font-bold text-gray-700 uppercase tracking-widest">ความคืบหน้าและผลคะแนน</h3>
            <div className="grid grid-cols-1 gap-4">
                {results.map(res => (
                    <div key={res.assignmentId} className="border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <p className="font-bold text-primary">{res.evaluatee}</p>
                                <p className="text-xs text-gray-400 font-semibold">ประเมินโดย {res.evaluator}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold text-primary">{res.totalScore}%</p>
                                <p className="text-[10px] text-gray-400 font-bold uppercase">คะแนนรวม</p>
                            </div>
                        </div>
                        <div className="progress-bar-container">
                            <div className="progress-bar bg-primary" style={{ width: `${res.totalScore}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminEvaluationDetail;
