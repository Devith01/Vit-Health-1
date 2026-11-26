import React, { useEffect, useState } from 'react';
import { Building2, Navigation, ShieldAlert, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createEmergencyApi } from '../api/emergency.api';
import { LiveAmbulanceMap } from '../components/LiveAmbulanceMap';
import { HostelId, HOSTEL_DESTINATIONS } from '../services/routingService';

const DISPATCH_STORAGE_KEY = 'vithealth_active_ambulance_dispatch';

export const EmergencyPage: React.FC = () => {
  const { user } = useAuth();
  const userRoom = user?.studentProfile?.room;
  const initialHostel: HostelId = userRoom?.floor?.block?.name?.toLowerCase().includes('girls') ? 'GIRLS_HOSTEL_1' : 'BOYS_HOSTEL_1';
  const [hostelId, setHostelId] = useState<HostelId>(initialHostel);
  const [roomNumber, setRoomNumber] = useState(userRoom?.roomNum || '');
  const [description, setDescription] = useState('');
  const [isThirdParty, setIsThirdParty] = useState(false);
  const [reporterName, setReporterName] = useState('');
  const [studentRegNo, setStudentRegNo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDispatched, setIsDispatched] = useState(false);
  const [message, setMessage] = useState('');
  const destination = HOSTEL_DESTINATIONS[hostelId];

  useEffect(() => {
    if (!userRoom) return;
    setRoomNumber(userRoom.roomNum || '');
    setHostelId(userRoom.floor?.block?.name?.toLowerCase().includes('girls') ? 'GIRLS_HOSTEL_1' : 'BOYS_HOSTEL_1');
  }, [userRoom]);

  const handleDispatch = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setIsLoading(true);
    const location = `${destination.label} - Room ${roomNumber.trim()}`;

    try {
      const response = await createEmergencyApi({
        location,
        description,
        severity: 'CRITICAL',
        isThirdPartyReport: isThirdParty,
        reporterName: isThirdParty ? reporterName : user?.fullName,
        studentRegistrationNo: isThirdParty ? studentRegNo : undefined,
      });
      const dispatch = { emergencyId: response.data.emergency.id, hostelId, roomNumber: roomNumber.trim(), description, dispatchedAt: new Date().toISOString() };
      localStorage.setItem(DISPATCH_STORAGE_KEY, JSON.stringify(dispatch));
      setIsDispatched(true);
      setMessage(`Ambulance dispatched from Campus Clinic to ${location}.`);
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Unable to dispatch the ambulance. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto text-[#000000]">
      <section className="p-8 rounded-[30px] bg-[#fb4903] text-white border border-[#000000] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex px-3.5 py-1 rounded-full text-xs font-extrabold bg-[#ffffff] text-[#000000] border border-[#000000] uppercase">Smart Emergency Dispatch</span>
          <h2 className="text-3xl font-extrabold font-['Space_Grotesk']">Ambulance Dispatch</h2>
          <p className="text-xs font-bold max-w-xl">Choose the hostel and room first. The ambulance stays at the Campus Clinic until you dispatch it.</p>
        </div>
        <div className="p-4 rounded-[20px] bg-[#ffffff] text-[#000000] border border-[#000000] text-center shrink-0">
          <p className="text-sm font-extrabold">{isDispatched ? 'DISPATCHED' : 'STANDBY'}</p>
          <p className="text-[10px] uppercase font-extrabold">Ambulance MP-04-VT-1001</p>
        </div>
      </section>

      {message && <div className={`p-4 rounded-[20px] border border-[#000000] text-xs font-bold flex items-center gap-3 ${isDispatched ? 'bg-[#55db9c]' : 'bg-[#ffd731]'}`}><ShieldAlert className="h-5 w-5" />{message}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <section className="lg:col-span-1 p-8 rounded-[30px] bg-[#ffffff] border border-[#000000] space-y-5 h-fit">
          <div className="flex items-center gap-2 border-b border-[#000000] pb-3">
            <Truck className="h-5 w-5 text-[#fb4903]" />
            <h3 className="text-base font-extrabold">Dispatch Details</h3>
          </div>

          <form onSubmit={handleDispatch} className="space-y-4 text-xs">
            <fieldset className="space-y-2">
              <legend className="font-bold uppercase tracking-wider text-[10px]">Select Hostel</legend>
              <div className="grid grid-cols-2 gap-2">
                {(Object.values(HOSTEL_DESTINATIONS)).map(hostel => (
                  <button key={hostel.id} type="button" onClick={() => { setHostelId(hostel.id); setIsDispatched(false); }} className={`p-3 rounded-[14px] border border-[#000000] text-left font-bold ${hostelId === hostel.id ? 'bg-[#000000] text-white' : 'bg-[#ffffff] hover:bg-[#dceeff]'}`}>
                    <span className="block">{hostel.label}</span>
                    <span className={`text-[10px] ${hostelId === hostel.id ? 'text-[#ffd731]' : 'text-[#fb4903]'}`}>{hostel.estimatedMinutes} min from clinic</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="block font-bold uppercase tracking-wider text-[10px]">Room Number
              <input required value={roomNumber} onChange={event => { setRoomNumber(event.target.value); setIsDispatched(false); }} placeholder="e.g. 301" className="mt-1.5 w-full px-4 py-3 rounded-[14px] border border-[#000000] font-bold outline-none" />
            </label>

            <label className="block font-bold uppercase tracking-wider text-[10px]">Emergency Description
              <textarea required rows={3} value={description} onChange={event => setDescription(event.target.value)} placeholder="Describe the emergency" className="mt-1.5 w-full p-3 rounded-[14px] border border-[#000000] font-bold outline-none" />
            </label>

            <label className="flex items-center gap-2 p-3 rounded-[14px] bg-[#dceeff] border border-[#000000] font-bold normal-case tracking-normal text-[11px]">
              <input type="checkbox" checked={isThirdParty} onChange={event => setIsThirdParty(event.target.checked)} className="h-4 w-4 accent-[#000000]" /> Reporting for another student
            </label>

            {isThirdParty && <div className="space-y-3">
              <input required value={studentRegNo} onChange={event => setStudentRegNo(event.target.value)} placeholder="Student registration number" className="w-full px-4 py-3 rounded-[14px] border border-[#000000] font-bold outline-none" />
              <input required value={reporterName} onChange={event => setReporterName(event.target.value)} placeholder="Your name" className="w-full px-4 py-3 rounded-[14px] border border-[#000000] font-bold outline-none" />
            </div>}

            <button type="submit" disabled={isLoading} className="w-full py-4 rounded-full bg-[#000000] text-white font-extrabold text-xs border border-[#000000] flex items-center justify-center gap-2 disabled:opacity-60">
              <ShieldAlert className="h-4 w-4 text-[#fb4903]" />{isLoading ? 'DISPATCHING...' : 'DISPATCH AMBULANCE'}
            </button>
          </form>
        </section>

        <section className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Object.values(HOSTEL_DESTINATIONS).map(hostel => <div key={hostel.id} className="p-5 rounded-[20px] bg-[#ffffff] border border-[#000000] flex items-center gap-3">
              <Building2 className={`h-6 w-6 ${hostel.id === 'BOYS_HOSTEL_1' ? 'text-[#ffd731]' : 'text-[#55db9c]'}`} />
              <div><p className="text-xs font-extrabold">Campus Clinic to {hostel.label}</p><p className="text-2xl font-extrabold text-[#fb4903]">{hostel.estimatedMinutes} min</p><p className="text-[10px] font-bold">Estimated emergency travel time</p></div>
            </div>)}
          </div>

          <div className="p-8 rounded-[30px] bg-[#ffffff] border border-[#000000] space-y-4">
            <h3 className="text-base font-extrabold flex items-center gap-2"><Navigation className="h-5 w-5 text-[#4da2ff]" />Live Ambulance Tracking</h3>
            <LiveAmbulanceMap destination={destination} roomNumber={roomNumber} isDispatched={isDispatched} />
          </div>
        </section>
      </div>
    </div>
  );
};
