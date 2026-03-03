import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, LayoutDashboard, ClipboardList, CheckSquare, BarChart2 } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav className="bg-primary text-white shadow-lg sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link to="/home" className="flex items-center gap-2">
                    <ClipboardList className="w-8 h-8" />
                    <span className="font-bold text-xl hidden md:block">ระบบประเมินผลการปฏิบัติงาน</span>
                    <span className="font-bold text-xl md:hidden">PES</span>
                </Link>

                {user ? (
                    <div className="flex items-center gap-4 lg:gap-8">
                        <div className="hidden lg:flex items-center gap-6">
                            <Link to="/home" className="hover:text-gray-300 flex items-center gap-1">
                                <LayoutDashboard size={18} /> หน้าหลัก
                            </Link>

                            {user.role === 'ADMIN' && (
                                <Link to="/admin/evaluations" className="hover:text-gray-300 flex items-center gap-1">
                                    <CheckSquare size={18} /> จัดการการประเมิน
                                </Link>
                            )}

                            {user.role === 'EVALUATOR' && (
                                <Link to="/evaluator/evaluations" className="hover:text-gray-300 flex items-center gap-1">
                                    <ClipboardList size={18} /> งานที่ได้รับมอบหมาย
                                </Link>
                            )}

                            {user.role === 'EVALUATEE' && (
                                <Link to="/me/evaluations" className="hover:text-gray-300 flex items-center gap-1">
                                    <BarChart2 size={18} /> ผลการประเมินของฉัน
                                </Link>
                            )}
                        </div>

                        <div className="flex items-center gap-3 border-l border-blue-400 pl-4 lg:pl-8">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-semibold">{user.name}</p>
                                <p className="text-xs text-gray-300 uppercase">{user.role}</p>
                            </div>
                            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center border-2 border-white">
                                <User size={20} />
                            </div>
                            <button
                                onClick={logout}
                                className="bg-secondary p-2 rounded-full hover:bg-red-700 transition-colors tooltip"
                                title="ออกจากระบบ"
                            >
                                <LogOut size={20} />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex gap-4">
                        <Link to="/login" className="hover:text-gray-300 font-semibold">เข้าสู่ระบบ</Link>
                        <Link to="/register" className="bg-secondary px-4 py-1 rounded hover:bg-red-700 transition-colors font-semibold">ลงทะเบียน</Link>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
