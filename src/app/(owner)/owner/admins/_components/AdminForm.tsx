"use client";

import React, { useState } from "react";
import { UserPlus, Lock, Eye, EyeOff, Copy, RefreshCw, CheckCircle2 } from "lucide-react";
import { createAdminAction } from "@/app/actions/owner";

export default function AdminForm() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const generatePassword = () => {
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";
    
    // Ensure at least one of each
    let generated = "";
    generated += uppercase[Math.floor(Math.random() * uppercase.length)];
    generated += lowercase[Math.floor(Math.random() * lowercase.length)];
    generated += numbers[Math.floor(Math.random() * numbers.length)];
    generated += symbols[Math.floor(Math.random() * symbols.length)];
    
    // Fill the rest to 12 characters
    const allChars = uppercase + lowercase + numbers + symbols;
    for (let i = 0; i < 8; i++) {
      generated += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    // Shuffle
    const shuffled = generated.split('').sort(() => 0.5 - Math.random()).join('');
    setPassword(shuffled);
    setShowPassword(true);
  };

  const copyToClipboard = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="card-glass p-6" style={{ width: '400px' }}>
      <h3 className="font-bold mb-4 flex items-center gap-2">
        <UserPlus size={18} className="text-primary" /> Thêm Admin Mới
      </h3>
      <form action={async (formData) => {
        await createAdminAction(formData);
        // Reset form on success (optional, but good UX)
        // Since it's a server action with revalidatePath, the page will refresh anyway.
      }} className="flex-col gap-4">
        <input 
          name="name" 
          type="text" 
          placeholder="Họ và tên" 
          className="form-input" 
          required 
        />
        <input 
          name="email" 
          type="email" 
          placeholder="Email" 
          className="form-input" 
          required 
        />
        
        <div className="flex-col gap-2">
          <div className="relative flex items-center">
            <input 
              name="password" 
              type={showPassword ? "text" : "password"} 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mật khẩu" 
              className="form-input pr-10 w-full" 
              required 
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 text-muted hover:text-primary transition-colors"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          
          <div className="flex-row gap-2">
            <button 
              type="button" 
              onClick={generatePassword}
              className="btn-outline flex-1 flex items-center justify-center gap-2 text-xs py-2"
            >
              <RefreshCw size={14} /> Tự động tạo
            </button>
            <button 
              type="button" 
              onClick={copyToClipboard}
              disabled={!password}
              className={`btn-outline flex items-center justify-center gap-2 text-xs py-2 px-4 ${copied ? 'text-success border-success' : ''}`}
            >
              {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
              {copied ? 'Đã copy' : 'Copy'}
            </button>
          </div>
          
          <p style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
            * Tối thiểu 8 ký tự, gồm chữ hoa, số và ký tự đặc biệt.
          </p>
        </div>
        
        <button type="submit" className="btn-primary w-full mt-2 py-3">Tạo Tài Khoản</button>
      </form>
    </div>
  );
}
