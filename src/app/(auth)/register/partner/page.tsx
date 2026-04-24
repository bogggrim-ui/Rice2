"use client";

import { useState } from "react";
import { 
  ChevronRight, 
  ChevronLeft, 
  Camera, 
  Upload, 
  Globe, 
  Users, 
  MapPin, 
  Star,
  Check,
  Loader2,
  BookOpen,
  Briefcase,
  ShieldCheck,
  User,
  MapIcon
} from "lucide-react";
import Link from "next/link";
import { loginWithGoogle, registerWithCredentials } from "@/app/actions/auth";
import "../partner-onboarding.css";

export default function PartnerOnboarding() {
  const [step, setStep] = useState(1);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  return (
    <div className="onboarding-layout">
      {/* Centered Header */}
      <div className="onboarding-header">
        <h1 className="font-display-nexus onboarding-title">Gia Nhập Mạng Lưới</h1>
        <p className="onboarding-subtitle">
          Hoàn tất đăng ký để trở thành cộng tác viên được chứng nhận. Dữ liệu<br />
          của bạn được mã hóa và lưu trữ an toàn.
        </p>
      </div>

      {/* Centered Stepper */}
      <div className="progress-stepper">
        <div className={`step-item ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
          <div className="step-circle">{step > 1 ? '' : "1"}</div>
          <span className="step-label">Danh tính</span>
        </div>
        <div className={`step-line ${step > 1 ? 'completed' : ''}`} />
        <div className={`step-item ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
          <div className="step-circle">{step > 2 ? '' : "2"}</div>
          <span className="step-label">Thỏa thuận</span>
        </div>
        <div className={`step-line ${step > 2 ? 'completed' : ''}`} />
        <div className={`step-item ${step >= 3 ? 'active' : ''}`}>
          <div className="step-circle">3</div>
          <span className="step-label">Phê duyệt</span>
        </div>
      </div>

      <main className="onboarding-main">
        {step === 1 && <IdentityStep onNext={nextStep} isLoggingIn={isLoggingIn} setIsLoggingIn={setIsLoggingIn} />}
        {step === 2 && <ProfileStep onNext={nextStep} onBack={prevStep} />}
        {step === 3 && <SuccessStep />}
      </main>
    </div>
  );
}

import { useTransition } from "react";

function IdentityStep({ 
  onNext, 
  isLoggingIn, 
  setIsLoggingIn 
}: { 
  onNext: () => void, 
  isLoggingIn: boolean, 
  setIsLoggingIn: (val: boolean) => void 
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    password: "",
    confirmPassword: "",
    referralCode: "",
    role: "ctv"
  });

  const handleGoogleLogin = () => {
    setIsLoggingIn(true);
    startTransition(() => {
      loginWithGoogle(formData.role, formData.referralCode);
    });
  };

  const handleManualRegister = async () => {
    if (formData.password !== formData.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }

    setIsLoggingIn(true);
    const result = await registerWithCredentials({
      email: formData.email,
      password: formData.password,
      name: formData.name,
      role: formData.role,
      adminReferral: formData.referralCode
    });

    setIsLoggingIn(false);
    if (result.error) {
      setError(result.error);
    } else {
      onNext();
    }
  };

  return (
    <>
      <div className="form-card animate-fade-in">
        <div className="form-card-header">
          <User size={20} color="#14532d" />
          <h3 className="form-card-title">Thông tin cá nhân & Tài khoản</h3>
        </div>

        {error && (
          <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#991b1b', fontSize: '13px', marginBottom: '20px', fontWeight: '600' }}>
            {error}
          </div>
        )}

        <div className="input-group">
          <label className="input-label">Bạn đăng ký với vai trò <span>*</span></label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
             <button 
               onClick={() => setFormData({...formData, role: 'ctv'})}
               style={{ 
                 padding: '12px', 
                 borderRadius: '8px', 
                 border: formData.role === 'ctv' ? '2px solid #14532d' : '1px solid #e2e8f0',
                 background: formData.role === 'ctv' ? '#f0fdf4' : 'white',
                 fontWeight: '800',
                 fontSize: '13px',
                 color: formData.role === 'ctv' ? '#14532d' : '#64748b'
               }}
             >
                CỘNG TÁC VIÊN
             </button>
             <button 
               onClick={() => setFormData({...formData, role: 'agency'})}
               style={{ 
                 padding: '12px', 
                 borderRadius: '8px', 
                 border: formData.role === 'agency' ? '2px solid #14532d' : '1px solid #e2e8f0',
                 background: formData.role === 'agency' ? '#f0fdf4' : 'white',
                 fontWeight: '800',
                 fontSize: '13px',
                 color: formData.role === 'agency' ? '#14532d' : '#64748b'
               }}
             >
                ĐẠI LÝ PHÂN PHỐI
             </button>
          </div>
        </div>

        <button 
          type="button"
          onClick={handleGoogleLogin}
          disabled={isPending || isLoggingIn}
          className="btn-google"
          style={{ width: '100%', marginTop: '20px' }}
        >
          {isPending || isLoggingIn ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <svg viewBox="0 0 48 48" style={{ width: '20px', height: '20px' }}>
              <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
              <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
              <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
              <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
            </svg>
          )}
          {isPending || isLoggingIn ? "Đang kết nối..." : "Đăng ký nhanh với Google"}
        </button>

        <div className="divider">HOẶC NHẬP THỦ CÔNG</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="input-group">
            <label className="input-label">Họ và Tên <span>*</span></label>
            <input 
              type="text" 
              placeholder="Như trên CCCD/CMND" 
              className="input-premium-light" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div className="input-group">
            <label className="input-label">Số Điện Thoại <span>*</span></label>
            <input 
              type="text" 
              placeholder="+84" 
              className="input-premium-light" 
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="input-group">
            <label className="input-label">Địa Chỉ Email <span>*</span></label>
            <input 
              type="email" 
              placeholder="your@email.com" 
              className="input-premium-light" 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>
          <div className="input-group">
            <label className="input-label">Mã Giới Thiệu (Admin)</label>
            <input 
              type="text" 
              placeholder="Nhập mã nếu có" 
              className="input-premium-light" 
              value={formData.referralCode}
              onChange={(e) => setFormData({...formData, referralCode: e.target.value})}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="input-group">
            <label className="input-label">Mật Khẩu <span>*</span></label>
            <input 
              type="password" 
              placeholder="••••••••" 
              className="input-premium-light" 
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>
          <div className="input-group">
            <label className="input-label">Xác Nhận Mật Khẩu <span>*</span></label>
            <input 
              type="password" 
              placeholder="••••••••" 
              className="input-premium-light" 
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
            />
          </div>
        </div>

        <div className="input-group">
          <label className="input-label">Địa Chỉ Thường Trú <span>*</span></label>
          <input 
            type="text" 
            placeholder="Số nhà, Phường/Xã, Quận/Huyện, Tỉnh/Thành" 
            className="input-premium-light" 
            value={formData.address}
            onChange={(e) => setFormData({...formData, address: e.target.value})}
          />
        </div>
      </div>

      <div className="ekyc-card animate-fade-in">
        <div className="ekyc-header-bg" />
        
        <div className="ekyc-card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
             <Briefcase size={20} color="#14532d" />
             <h3 className="form-card-title" style={{ marginBottom: 0 }}>Xác thực danh tính (e-KYC)</h3>
          </div>
          <div className="bank-grade-badge">
             <ShieldCheck size={14} /> Bảo mật cấp ngân hàng
          </div>
        </div>

        <p style={{ position: 'relative', zIndex: 1, fontSize: '13px', color: '#475569', lineHeight: '1.6' }}>
          Vui lòng tải lên ảnh rõ nét của CMND/CCCD hoặc Hộ chiếu. Đảm bảo tất cả các chi tiết đều có thể đọc được và không bị lóa.
        </p>

        <div className="kyc-upload-grid">
          <div className="kyc-upload-btn">
             <div className="kyc-upload-icon"><Camera size={20} /></div>
             <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a', marginBottom: '4px' }}>Tải lên mặt trước CCCD</span>
             <span style={{ fontSize: '11px', color: '#94a3b8' }}>JPG, PNG tối đa 5MB</span>
          </div>
          <div className="kyc-upload-btn">
             <div className="kyc-upload-icon"><Upload size={20} /></div>
             <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a', marginBottom: '4px' }}>Tải lên mặt sau CCCD</span>
             <span style={{ fontSize: '11px', color: '#94a3b8' }}>JPG, PNG tối đa 5MB</span>
          </div>
        </div>
      </div>

      <div className="actions-footer">
        <button className="btn-draft">Lưu Nháp</button>
        <button 
          onClick={handleManualRegister} 
          disabled={isLoggingIn || !formData.email || !formData.password}
          className="onboarding-btn-next"
        >
          {isLoggingIn ? <Loader2 className="animate-spin" size={16} /> : "Đăng ký & Tiếp tục"} <ChevronRight size={16} />
        </button>
      </div>
    </>
  );
}

function ProfileStep({ onNext, onBack }: { onNext: () => void, onBack: () => void }) {
  return (
    <>
      <div className="form-card animate-fade-in">
        <div className="form-card-header">
          <Briefcase size={20} color="#14532d" />
          <h3 className="form-card-title">Chi tiết Kinh doanh & Mạng lưới</h3>
        </div>
        <p style={{ fontSize: '13px', color: '#475569', marginBottom: '24px' }}>Cho chúng tôi biết về kinh nghiệm của bạn và cách bạn dự định hoạt động trong hệ sinh thái Digital Harvest.</p>

        <div className="input-group">
          <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Star size={16} color="#14532d" /> Kinh nghiệm & Bối cảnh
          </label>
          <div style={{ height: '1px', background: '#e2e8f0', margin: '8px 0 16px 0' }} />
          
          <label className="input-label" style={{ fontWeight: '600', marginBottom: '8px' }}>Kinh nghiệm trước đây trong Nông nghiệp hoặc Bán hàng</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
             <div style={{ padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer' }}>
                <span style={{ fontSize: '13px', fontWeight: '800', display: 'block', marginBottom: '4px' }}>Có, tôi có kinh nghiệm</span>
                <span style={{ fontSize: '11px', color: '#64748b' }}>Nông nghiệp, phân phối hoặc bán hàng</span>
             </div>
             <div style={{ padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer' }}>
                <span style={{ fontSize: '13px', fontWeight: '800', display: 'block', marginBottom: '4px' }}>Không, tôi là người mới</span>
                <span style={{ fontSize: '11px', color: '#64748b' }}>Sẵn sàng học hỏi và phát triển</span>
             </div>
          </div>

          <label className="input-label" style={{ fontWeight: '600', marginBottom: '8px' }}>Mô tả ngắn gọn về bối cảnh liên quan của bạn</label>
          <textarea 
            placeholder="VD: Đã quản lý một mạng lưới phân phối gạo nhỏ ở Đồng bằng sông Cửu Long..." 
            className="input-premium-light"
            style={{ minHeight: '100px', resize: 'vertical' }}
          />
        </div>

        <div className="input-group" style={{ marginTop: '32px' }}>
          <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={16} color="#14532d" /> Mạng lưới & Tiếp cận
          </label>
          <div style={{ height: '1px', background: '#e2e8f0', margin: '8px 0 16px 0' }} />

          <label className="input-label" style={{ fontWeight: '600', marginBottom: '8px' }}>Kênh Mạng xã hội Chính</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
             {["Facebook", "TikTok", "Zalo", "Khác"].map(tag => (
               <span key={tag} style={{ padding: '6px 16px', borderRadius: '20px', border: '1px solid #e2e8f0', fontSize: '13px', color: '#475569', cursor: 'pointer' }}>{tag}</span>
             ))}
          </div>

          <label className="input-label" style={{ fontWeight: '600', marginBottom: '8px' }}>Ước tính Tổng số Người theo dõi/Liên hệ</label>
          <div style={{ position: 'relative' }}>
             <select className="input-premium-light" style={{ width: '100%', appearance: 'none' }}>
                <option>Chọn một ước tính...</option>
                <option>Dưới 1.000</option>
                <option>1.000 - 5.000</option>
                <option>Hơn 5.000</option>
             </select>
             <ChevronRight size={16} style={{ position: 'absolute', right: '16px', top: '16px', color: '#94a3b8', transform: 'rotate(90deg)' }} />
          </div>
        </div>

        <div className="input-group" style={{ marginTop: '32px' }}>
          <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={16} color="#14532d" /> Khu vực Hoạt động
          </label>
          <div style={{ height: '1px', background: '#e2e8f0', margin: '8px 0 16px 0' }} />

          <label className="input-label" style={{ fontWeight: '600', marginBottom: '8px' }}>Khu vực hoạt động mong muốn</label>
          <div style={{ position: 'relative' }}>
             <MapIcon size={16} style={{ position: 'absolute', left: '16px', top: '16px', color: '#94a3b8' }} />
             <input type="text" placeholder="Nhập tỉnh hoặc quận chính" className="input-premium-light" style={{ paddingLeft: '44px', width: '100%' }} />
          </div>
        </div>
      </div>

      <div className="actions-footer" style={{ justifyContent: 'space-between' }}>
        <button onClick={onBack} className="btn-draft">
          Quay lại Bước 1
        </button>
        <button onClick={onNext} className="onboarding-btn-next">
          Gửi Hồ Sơ <ChevronRight size={16} />
        </button>
      </div>
    </>
  );
}

function SuccessStep() {
  return (
    <div className="form-card animate-fade-in" style={{ padding: '80px 40px', textAlign: 'center' }}>
       <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
          <div style={{ width: '80px', height: '80px', background: '#14532d', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
             <Check size={40} />
          </div>
          <h2 className="font-display-nexus" style={{ fontSize: '36px', fontWeight: '800', color: '#0f172a' }}>Đã Gửi Đăng Ký</h2>
          <p style={{ maxWidth: '500px', fontSize: '15px', color: '#64748b', lineHeight: '1.6' }}>
            Chào mừng bạn đến với mùa màng mới. Đơn đăng ký của bạn hiện đang được nhóm của chúng tôi xem xét (thường mất từ 24-48 giờ).
          </p>

          <div style={{ display: 'flex', gap: '16px', marginTop: '20px' }}>
             <button className="onboarding-btn-next" style={{ padding: '16px 32px' }}>
                <BookOpen size={18} /> Truy cập Đào tạo
             </button>
          </div>
       </div>
    </div>
  );
}
