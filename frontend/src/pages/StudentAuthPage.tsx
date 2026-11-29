import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, HeartPulse, Lock, UserPlus, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface PasswordInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

const PasswordInput: React.FC<PasswordInputProps> = ({ label, value, onChange }) => {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block text-xs font-bold">
      {label}
      <div className="relative mt-1">
        <input
          required
          minLength={6}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full px-3 py-3 pr-10 rounded-[14px] border border-[#000000] text-sm"
        />
        <button
          type="button"
          onClick={() => setVisible(previous => !previous)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-600 hover:text-black"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </label>
  );
};

export const StudentAuthPage: React.FC = () => {
  const { login, register, isLoading } = useAuth();
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [form, setForm] = useState({ registrationNo: '', fullName: '', blockName: '', roomNum: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const update = (key: keyof typeof form, value: string) => setForm(previous => ({ ...previous, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      if (isRegistering) {
        if (form.password !== form.confirmPassword) throw new Error('Passwords do not match.');
        await register({ registrationNo: form.registrationNo, fullName: form.fullName, blockName: form.blockName, roomNum: form.roomNum, password: form.password });
      } else {
        await login(form.registrationNo, form.password);
      }
      navigate('/student/dashboard', { replace: true });
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || '';
      if (/prisma|database server|connection/i.test(message)) {
        setError('try again ma');
      } else if (!isRegistering && (/registration number not found|incorrect password|invalid|not found|put correct info/i.test(message))) {
        setError('Put correct info MA');
      } else {
        setError(message || 'Unable to continue. Please try again.');
      }
    }
  };

  return <main className="min-h-screen bg-[#dceeff] flex items-center justify-center p-5 text-[#000000]">
    <section className="w-full max-w-md p-7 rounded-[24px] bg-[#ffffff] border border-[#000000] space-y-6">
      <div className="space-y-2"><div className="inline-flex items-center gap-2 px-3 py-1 rounded-[1600px] bg-[#e9ccff] border border-[#000000] text-[10px] font-bold">STUDENT HEALTH PORTAL</div><h1 className="text-2xl font-extrabold flex items-center gap-2 font-['Space_Grotesk']"><HeartPulse className="h-6 w-6 text-[#fb4903]" />VIT-HEALTH</h1><p className="text-xs font-medium">{isRegistering ? 'Create your student health account.' : 'Sign in using your registration number.'}</p></div>
      <div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => { setIsRegistering(false); setError(''); }} className={`py-2.5 rounded-[1600px] border border-[#000000] text-xs font-bold ${!isRegistering ? 'bg-[#000000] text-white' : 'bg-[#ffffff]'}`}>Login</button><button type="button" onClick={() => { setIsRegistering(true); setError(''); }} className={`py-2.5 rounded-[1600px] border border-[#000000] text-xs font-bold ${isRegistering ? 'bg-[#000000] text-white' : 'bg-[#ffffff]'}`}>Register</button></div>
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-xs font-bold">Registration Number<input required value={form.registrationNo} onChange={e => update('registrationNo', e.target.value.toUpperCase())} className="mt-1 w-full px-3 py-3 rounded-[14px] border border-[#000000] text-sm font-bold" placeholder="23BCE1234" /></label>
        {isRegistering && <><label className="block text-xs font-bold">Student Name<input required value={form.fullName} onChange={e => update('fullName', e.target.value)} className="mt-1 w-full px-3 py-3 rounded-[14px] border border-[#000000] text-sm" /></label><div className="grid grid-cols-2 gap-3"><label className="block text-xs font-bold">Block<input required value={form.blockName} onChange={e => update('blockName', e.target.value)} className="mt-1 w-full px-3 py-3 rounded-[14px] border border-[#000000] text-sm" placeholder="A" /></label><label className="block text-xs font-bold">Room Number<input required value={form.roomNum} onChange={e => update('roomNum', e.target.value)} className="mt-1 w-full px-3 py-3 rounded-[14px] border border-[#000000] text-sm" placeholder="204" /></label></div></>}
        <PasswordInput label="Password" value={form.password} onChange={value => update('password', value)} />
        {isRegistering && <PasswordInput label="Confirm Password" value={form.confirmPassword} onChange={value => update('confirmPassword', value)} />}
        {error && <div role="alert" className="p-3 rounded-[14px] bg-[#fb4903] text-white border border-[#000000] text-xs font-bold">{error}</div>}
        <button disabled={isLoading} className="w-full py-3.5 rounded-[1600px] bg-[#000000] text-white border border-[#000000] text-xs font-extrabold flex items-center justify-center gap-2 disabled:opacity-50">{isRegistering ? <UserPlus className="h-4 w-4 text-[#ffd731]" /> : <LogIn className="h-4 w-4 text-[#ffd731]" />}<span>{isLoading ? 'Please wait...' : isRegistering ? 'Create Student Account' : 'Login'}</span></button>
      </form>
      <p className="flex items-center gap-2 text-[10px] font-bold"><Lock className="h-3.5 w-3.5 text-[#5c4ade]" />Your password is securely hashed and never stored in plain text.</p>
    </section>
  </main>;
};
