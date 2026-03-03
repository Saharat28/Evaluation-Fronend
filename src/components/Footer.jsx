import React from 'react';

const Footer = () => {
    return (
        <footer className="bg-primary text-white py-8 mt-auto">
            <div className="container mx-auto px-4 text-center">
                <p className="font-semibold">&copy; {new Date().getFullYear()} ระบบประเมินผลการปฏิบัติงาน</p>
                <p className="text-sm text-gray-300 mt-2">พัฒนาตามข้อกำหนดของระบบ</p>
            </div>
        </footer>
    );
};

export default Footer;
