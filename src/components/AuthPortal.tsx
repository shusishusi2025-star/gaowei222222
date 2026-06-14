import React, { useState, useEffect } from 'react';
import { Mail, Lock, User, ShieldCheck, CheckSquare, ArrowRight } from 'lucide-react';

interface AuthPortalProps {
  onLoginSuccess: (user: any) => void;
  localText: (en: string, zh: string) => string;
}

export function AuthPortal({ onLoginSuccess }: AuthPortalProps) {
  const [tab, setTab] = useState<'login' | 'register' | 'forgot' | 'verify'>('login');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role] = useState<'Merchant Owner'>('Merchant Owner');
  const [resetCode, setResetCode] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [sentCode, setSentCode] = useState('');
  const [countdown, setCountdown] = useState(0);
  
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const t = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [countdown]);

  const handleSendVerificationCode = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!email) {
      setError('请输入邮箱');
      return;
    }
    setLoading(true);
    setError('');
    
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setSentCode(code);
    
    try {
      await fetch('/api/auth/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      });
      setCountdown(60);
      setInfo(`验证码已发：[${code}]`);
      if (tab !== 'forgot') {
        setTab('verify');
      }
    } catch {
      setError('发送失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name) {
      setError('请完整填写');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, role })
      });
      const data = await res.json();

      if (data.success) {
        setInfo('注册成功，请激活');
        setTab('verify');
      } else {
        setError(data.message || '注册失败');
      }
    } catch {
      setError('注册失败');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verificationCode !== sentCode) {
      setError('验证码不正确');
      return;
    }
    setError('');
    setInfo('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();

      if (data.success) {
        setInfo('激活成功');
        setTab('login');
      } else {
        setError(data.message || '激活失败');
      }
    } catch {
      setError('激活失败');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('请输入账密');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('cfg_token', data.token);
        localStorage.setItem('cfg_role', data.user.role);
        localStorage.setItem('cfg_profile_name', data.user.name);
        localStorage.setItem('cfg_profile_email', data.user.email);
        onLoginSuccess(data.user);
      } else {
        setError(data.message || '密码错误或尚未激活');
      }
    } catch {
      setError('连接失败');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !resetCode || !password) {
      setError('请填完整');
      return;
    }
    if (resetCode !== sentCode) {
      setError('验证码有误');
      return;
    }
    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (data.success) {
        setInfo('密码重置成功');
        setTab('login');
      } else {
        setError(data.message || '重置失败');
      }
    } catch {
      setError('重置失败');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleOAuthCode = async () => {
    setLoading(true);
    setError('');
    setInfo('授权单点登入...');
    
    setTimeout(async () => {
      try {
        const res = await fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            email: 'admin@modaui.com',
            name: '主理人',
            role: 'Merchant Owner'
          })
        });
        const data = await res.json();
        if (data.success) {
          localStorage.setItem('cfg_token', data.token);
          localStorage.setItem('cfg_role', data.user.role);
          localStorage.setItem('cfg_profile_name', data.user.name);
          localStorage.setItem('cfg_profile_email', data.user.email);
          onLoginSuccess(data.user);
        }
      } catch {
        setError('登录失败');
      } finally {
        setLoading(false);
      }
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4">
      <div className="bg-white border border-slate-100 rounded-[24px] shadow-2xl max-w-sm w-full p-6 space-y-4">
        
        <div className="space-y-1 text-center">
          <h2 className="text-xl font-extrabold text-slate-900">
            {tab === 'login' && '智脑登录'}
            {tab === 'register' && '开启账户'}
            {tab === 'forgot' && '找回密码'}
            {tab === 'verify' && '双重激活'}
          </h2>
          <p className="text-slate-400 text-xs">安全防护就绪</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800 font-semibold text-center">
            {error}
          </div>
        )}

        {info && (
          <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-800 font-semibold text-center">
            {info}
          </div>
        )}

        {tab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-3">
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="工作邮箱"
                className="w-[100%] text-xs font-semibold pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-[20px] focus:outline-none focus:bg-white"
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="密码"
                className="w-[100%] text-xs font-semibold pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-[20px] focus:outline-none focus:bg-white"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition cursor-pointer"
            >
              登录
            </button>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="姓名"
              className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
              required
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="邮箱"
              className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="新密码"
              className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition"
            >
              提交注册
            </button>
          </form>
        )}

        {tab === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="space-y-3">
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="工作邮箱"
                className="flex-1 text-xs font-semibold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                required
              />
              <button
                type="button"
                disabled={countdown > 0}
                onClick={handleSendVerificationCode}
                className="px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl"
              >
                {countdown > 0 ? `${countdown}s` : '获取'}
              </button>
            </div>
            <input
              type="text"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              placeholder="两步验证码"
              className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="新密码"
              className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
              required
            />
            <button
              type="submit"
              className="w-full bg-slate-900 text-white font-bold text-xs py-3 rounded-xl"
            >
              更新
            </button>
          </form>
        )}

        {tab === 'verify' && (
          <form onSubmit={handleVerifyCode} className="space-y-3">
            <input
              type="text"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              placeholder="验证码"
              className="w-full text-center font-bold text-sm tracking-wider p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
              required
            />
            <button
              type="submit"
              className="w-full bg-slate-900 text-white font-bold text-xs py-3 rounded-xl"
            >
              深度激活
            </button>
          </form>
        )}

        {tab === 'login' && (
          <div className="space-y-3 border-t border-slate-50 pt-3">
            <button
              onClick={handleGoogleOAuthCode}
              className="w-full bg-slate-50 border border-slate-100 hover:bg-slate-100 text-slate-700 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Google 登录</span>
            </button>

            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <button onClick={() => setTab('register')} className="hover:text-slate-600 underline">
                立即注册
              </button>
              <button onClick={() => setTab('forgot')} className="hover:text-slate-600 underline">
                忘记密码
              </button>
            </div>
          </div>
        )}

        {tab !== 'login' && (
          <div className="text-center pt-2">
            <button
              onClick={() => { setError(''); setInfo(''); setTab('login'); }}
              className="text-xs text-slate-500 hover:text-slate-800 underline"
            >
              返回登录
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
