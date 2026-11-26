import React, { useEffect, useState } from 'react';
import { AlertCircle, FileText, HeartPulse, ShieldCheck, Stethoscope, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMyHealthRecordsApi, HealthRecord } from '../api/healthRecords.api';

const outcomeStyle = (outcome?: string) => {
  switch (outcome) {
    case 'Emergency': return 'bg-[#fb4903] text-white';
    case 'Hospital Visit Required': return 'bg-[#ffd731] text-[#000000]';
    case 'Teleconsultation': return 'bg-[#4da2ff] text-white';
    default: return 'bg-[#55db9c] text-[#000000]';
  }
};

export const HealthRecordsPage: React.FC = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<HealthRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyHealthRecordsApi()
      .then(response => { setRecords(response.data.records); setSelectedRecord(response.data.records[0] || null); })
      .catch(err => setError(err?.response?.data?.message || 'Unable to load your health records.'))
      .finally(() => setIsLoading(false));
  }, []);

  const room = user?.studentProfile?.room;
  const location = room ? `${room.floor?.block?.name || 'Block'} - Room ${room.roomNum}` : 'Not recorded';
  const regNo = user?.studentProfile?.registrationNo || 'Not recorded';

  return <div className="space-y-8 text-[#000000]">
    <div className="p-8 rounded-[30px] bg-[#ffffff] border border-[#000000] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
      <div className="space-y-2"><div className="flex items-center gap-2"><span className="px-3.5 py-1 rounded-[1600px] text-xs font-bold bg-[#e9ccff] border border-[#000000]">OFFICIAL ELECTRONIC HEALTH RECORD</span></div><h2 className="text-3xl font-extrabold font-['Space_Grotesk']">My Health Records</h2><p className="text-xs max-w-2xl font-medium">Your saved AI symptom assessments and triage recommendations from the campus health portal.</p></div>
      <div className="p-4 rounded-[20px] bg-[#ffd731] border border-[#000000] text-xs text-right font-extrabold"><div className="flex justify-end gap-1.5"><ShieldCheck className="h-4 w-4" />Encrypted Student Record</div><p className="uppercase">Reg No: {regNo}</p></div>
    </div>

    <div className="p-6 rounded-[24px] bg-[#ffffff] border border-[#000000] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
      <div className="p-4 rounded-[16px] bg-[#dceeff] border border-[#000000]"><User className="h-4 w-4 text-[#fb4903] mb-2" /><p className="font-extrabold">{user?.fullName || 'Student'}</p><p className="font-bold text-[10px]">{regNo}</p></div>
      <div className="p-4 rounded-[16px] bg-[#dceeff] border border-[#000000]"><HeartPulse className="h-4 w-4 text-[#5c4ade] mb-2" /><p className="font-extrabold">Hostel Location</p><p className="font-bold text-[10px]">{location}</p></div>
      <div className="p-4 rounded-[16px] bg-[#dceeff] border border-[#000000]"><FileText className="h-4 w-4 text-[#4da2ff] mb-2" /><p className="font-extrabold">Saved Assessments</p><p className="font-bold text-[10px]">{records.length} record{records.length === 1 ? '' : 's'}</p></div>
    </div>

    {error && <div role="alert" className="p-4 rounded-[20px] bg-[#fb4903] text-white border border-[#000000] text-xs font-bold flex gap-2"><AlertCircle className="h-4 w-4" />{error}</div>}
    {isLoading ? <div className="p-8 rounded-[24px] bg-[#ffffff] border border-[#000000] text-xs font-bold">Loading your health records...</div> : (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <section className="lg:col-span-1 p-6 rounded-[24px] bg-[#ffffff] border border-[#000000] space-y-4"><div className="flex justify-between border-b border-[#000000] pb-3"><h3 className="text-sm font-extrabold flex gap-2"><FileText className="h-4 w-4 text-[#5c4ade]" />Assessment History</h3><span className="text-[10px] font-bold">{records.length}</span></div>{records.length === 0 ? <p className="p-5 rounded-[16px] bg-[#dceeff] border border-[#000000] text-xs font-bold">No saved assessments yet. Complete the symptom checker to create your first health record.</p> : records.map(record => <button key={record.id} onClick={() => setSelectedRecord(record)} className={`w-full p-4 rounded-[16px] border border-[#000000] text-left text-xs space-y-2 ${selectedRecord?.id === record.id ? 'bg-[#e9ccff]' : 'bg-[#ffffff] hover:bg-[#dceeff]'}`}><div className="flex justify-between gap-2"><span className="font-extrabold">{new Date(record.createdAt).toLocaleDateString()}</span><span className={`px-2 py-0.5 rounded-[1600px] border border-[#000000] text-[9px] font-black ${outcomeStyle(record.aiPrediction?.recommendedAction)}`}>{record.aiPrediction?.recommendedAction || 'Assessment'}</span></div><p className="font-medium line-clamp-2">{record.freeTextSymptoms || 'Structured symptom assessment'}</p></button>)}</section>
        <section className="lg:col-span-2 p-6 rounded-[24px] bg-[#ffffff] border border-[#000000] space-y-5">{selectedRecord ? <><div className="flex items-center gap-3 border-b border-[#000000] pb-3"><div className="p-2 rounded-[1600px] bg-[#dceeff] border border-[#000000]"><Stethoscope className="h-5 w-5 text-[#5c4ade]" /></div><div><h3 className="text-base font-extrabold">AI Triage Assessment</h3><p className="text-[11px] font-bold">{new Date(selectedRecord.createdAt).toLocaleString()}</p></div></div><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><div className="p-4 rounded-[16px] bg-[#dceeff] border border-[#000000]"><p className="text-[10px] uppercase font-bold">Triage Outcome</p><span className={`inline-block mt-2 px-3 py-1 rounded-[1600px] border border-[#000000] text-xs font-black ${outcomeStyle(selectedRecord.aiPrediction?.recommendedAction)}`}>{selectedRecord.aiPrediction?.recommendedAction || 'Not available'}</span></div><div className="p-4 rounded-[16px] bg-[#dceeff] border border-[#000000]"><p className="text-[10px] uppercase font-bold">AI Confidence</p><p className="mt-2 text-xl font-extrabold">{selectedRecord.aiPrediction ? `${(selectedRecord.aiPrediction.severityScore * 100).toFixed(1)}%` : 'Not available'}</p></div></div><div className="p-4 rounded-[16px] bg-[#ffffff] border border-[#000000] text-xs space-y-2"><p className="font-extrabold uppercase">Reported Symptoms</p><p>{selectedRecord.freeTextSymptoms || 'Structured symptom assessment'}</p><p><strong>Pain score:</strong> {selectedRecord.painScale}/10 &nbsp; <strong>Duration:</strong> {selectedRecord.durationDays} day(s)</p></div><div className="p-4 rounded-[16px] bg-[#ffd731] border border-[#000000] text-xs font-bold"><strong>Recommended Action:</strong> {selectedRecord.aiPrediction?.recommendedAction || 'No action available.'}</div><div className="p-4 rounded-[16px] bg-[#ffffff] border border-[#000000] text-[11px] font-medium">This is an AI-assisted triage assessment and does not replace professional medical diagnosis.</div></> : <div className="p-8 rounded-[16px] bg-[#dceeff] border border-[#000000] text-xs font-bold">Select a health record to view its details.</div>}</section>
      </div>
    )}
  </div>;
};
