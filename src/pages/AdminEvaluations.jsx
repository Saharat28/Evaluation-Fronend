import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import Swal from 'sweetalert2';
import { Plus, Edit, Trash2, Eye, Calendar, ArrowLeft, Power, PowerOff } from 'lucide-react';

const AdminEvaluations = () => {
    const [evaluations, setEvaluations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        startAt: '',
        endAt: ''
    });
    const navigate = useNavigate();

    useEffect(() => {
        fetchEvaluations();
    }, []);

    const fetchEvaluations = async () => {
        try {
            setLoading(true);
            const res = await api.get('/admin/evaluations');
            setEvaluations(res.data);
        } catch (err) {
            console.error(err);
            Swal.fire('ข้อผิดพลาด', 'ไม่สามารถดึงข้อมูลได้', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/admin/evaluations/${editingId}`, formData);
                Swal.fire('สำเร็จ', 'แก้ไขการประเมินสำเร็จ', 'success');
            } else {
                await api.post('/admin/evaluations', formData);
                Swal.fire('สำเร็จ', 'สร้างการประเมินสำเร็จ', 'success');
            }
            closeModal();
            fetchEvaluations();
        } catch (err) {
            Swal.fire('ข้อผิดพลาด', err.response?.data?.message || 'ไม่สามารถบันทึกได้', 'error');
        }
    };

    const openCreateModal = () => {
        setEditingId(null);
        setFormData({ name: '', startAt: '', endAt: '' });
        setShowModal(true);
    };

    const openEditModal = (ev) => {
        setEditingId(ev.id);
        setFormData({
            name: ev.name,
            // ตรวจสอบค่าก่อนตัด string เพื่อป้องกัน error กรณีค่าเป็น null
            startAt: ev.startAt ? ev.startAt.substring(0, 10) : '',
            endAt: ev.endAt ? ev.endAt.substring(0, 10) : ''
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
        setFormData({ name: '', startAt: '', endAt: '' });
    };

    const deleteEvaluation = async (id) => {
        const result = await Swal.fire({
            title: 'คุณแน่ใจหรือไม่?',
            text: "ข้อมูลนี้จะลบหัวข้อและการมอบหมายงานทั้งหมด!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#D12B2B',
            confirmButtonText: 'ใช่, ลบเลย!',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/admin/evaluations/${id}`);
                Swal.fire('ลบแล้ว!', 'การประเมินถูกลบสำเร็จ', 'success');
                fetchEvaluations();
            } catch (err) {
                Swal.fire('ข้อผิดพลาด', 'ไม่สามารถลบได้', 'error');
            }
        }
    };

    const toggleStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'OPEN' ? 'CLOSED' : 'OPEN';
        try {
            await api.put(`/admin/evaluations/${id}/status`, { status: newStatus });
            fetchEvaluations();
            Swal.fire('สำเร็จ', `เปลี่ยนสถานะเป็น ${newStatus} แล้ว`, 'success');
        } catch (err) {
            Swal.fire('ข้อผิดพลาด', 'ไม่สามารถเปลี่ยนสถานะได้', 'error');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <div className="flex-1 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-primary">จัดการการประเมิน</h1>
                    <button
                        onClick={openCreateModal}
                        className="btn-primary flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all"
                    >
                        <Plus size={20} /> สร้างการประเมินใหม่
                    </button>
                </div>
            </div>

            {/* Table Section */}
            <div className="card overflow-x-auto bg-white shadow rounded-xl">
                <table className="w-full text-left border-collapse">
                    <thead className="border-b border-gray-100 uppercase text-xs font-bold text-gray-500 bg-gray-50">
                        <tr>
                            <th className="py-4 px-4">ลำดับ</th>
                            <th className="py-4 px-2">ชื่อการประเมิน</th>
                            <th className="py-4 px-2">สถานะ</th>
                            <th className="py-4 px-2">ช่วงเวลา</th>
                            <th className="py-4 px-4 text-right">การจัดการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {loading ? (
                            <tr><td colSpan="5" className="py-8 text-center">กำลังโหลด...</td></tr>
                        ) : evaluations.length === 0 ? (
                            <tr><td colSpan="5" className="py-8 text-center text-gray-400">ไม่พบข้อมูลการประเมิน</td></tr>
                        ) : evaluations.map((ev, index) => (
                            <tr key={ev.id} className="hover:bg-gray-50 transition-colors">
                                <td className="py-4 px-4 font-semibold text-gray-400">{index + 1}</td>
                                <td className="py-4 px-2 font-bold text-primary">{ev.name}</td>
                                <td className="py-4 px-2">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${ev.status === 'OPEN' ? 'bg-green-100 text-green-700' :
                                            ev.status === 'CLOSED' ? 'bg-gray-100 text-gray-700' : 'bg-blue-100 text-blue-700'
                                        }`}>
                                        {ev.status}
                                    </span>
                                </td>
                                <td className="py-4 px-2 text-sm text-gray-600">
                                    <div className="flex items-center gap-1"><Calendar size={14} /> {new Date(ev.startAt).toLocaleDateString('th-TH')}</div>
                                    <div className="flex items-center gap-1"><Calendar size={14} /> {new Date(ev.endAt).toLocaleDateString('th-TH')}</div>
                                </td>
                                <td className="py-4 px-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button
                                            onClick={() => toggleStatus(ev.id, ev.status)}
                                            className={`p-2 rounded-lg transition-colors ${ev.status === 'OPEN'
                                                    ? 'text-orange-600 hover:bg-orange-50'
                                                    : 'text-green-600 hover:bg-green-50'
                                                }`}
                                            title={ev.status === 'OPEN' ? 'ปิดการประเมิน' : 'เปิดการประเมิน'}
                                        >
                                            {ev.status === 'OPEN' ? <PowerOff size={20} /> : <Power size={20} />}
                                        </button>
                                        <button
                                            onClick={() => navigate(`/admin/evaluations/${ev.id}`)}
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            title="View Details"
                                        >
                                            <Eye size={20} />
                                        </button>
                                        <button
                                            onClick={() => openEditModal(ev)}
                                            className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                                            title="Edit Dates"
                                        >
                                            <Edit size={20} />
                                        </button>
                                        <button
                                            onClick={() => deleteEvaluation(ev.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal Section */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
                        <h2 className="text-2xl font-bold text-primary mb-6">
                            {editingId ? 'แก้ไขการประเมิน' : 'สร้างการประเมินใหม่'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">ชื่อการประเมิน</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">วันที่เริ่มต้น</label>
                                    <input
                                        type="date"
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={formData.startAt}
                                        onChange={(e) => setFormData({ ...formData, startAt: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">วันที่สิ้นสุด</label>
                                    <input
                                        type="date"
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={formData.endAt}
                                        onChange={(e) => setFormData({ ...formData, endAt: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={closeModal} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-bold text-gray-600 hover:bg-gray-50">
                                    ยกเลิก
                                </button>
                                <button type="submit" className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-700">
                                    บันทึก
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminEvaluations;